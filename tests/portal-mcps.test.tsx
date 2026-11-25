// T-P3-025 native MCP 列表/详情字段白名单回归：
// 只投影通用字段 + 行内 redacted metadata 自由键；publisher/publisherType/repoUrl/
// stats 无列不伪造；tools[] 仅行内 metadata 自由键且元素经 isMcpToolInfo 守卫，
// 非法剔除；connectionType/healthStatus/configTemplate/authentication/tags 按自由键
// 收敛，不整包泄露凭据；详情路由 /mcps/:slug 不带 owner 段；无独立分类、order 方向
// 与 readme 子端点；匿名公开读不弹窗；404 走错误边界。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { getMcp, listMcps } from "@/apis";
import McpsPage from "@/pages/source/McpsPage";
import McpDetailPage from "@/pages/source/McpDetailPage";
import { useLoginDialogStore } from "@/store";
import type { PortalResourceItemDto } from "@/types";
import { server } from "./setup";

function mcpDto(overrides: Partial<PortalResourceItemDto> = {}): PortalResourceItemDto {
  return {
    resourceId: "mcp-1",
    resourceType: "mcp",
    ownerEmployeeId: "M4001",
    ownerName: "数据库平台组",
    slug: "postgres-readonly",
    name: "PostgreSQL Readonly",
    summary: "通过只读连接安全查询授权数据库。",
    status: "published",
    metadata: {
      publisher: "DBA 团队",
      publisherType: "organization",
      repoUrl: "https://git.example.internal/mcp",
      stats: { connections: 12, calls: 3400 },
      iconUrl: "https://example.dev/icon.png",
      ownerAvatarUrl: "https://example.dev/avatar.png",
      connectionType: "stdio",
      healthStatus: "healthy",
      overview: "## 被忽略的概述",
      readme: "# README 正文",
      summaryHtml: "<p>被忽略的 html</p>",
      version: "1.6.0",
      compatibility: ["Web"],
      screenshots: ["https://example.dev/shot.png"],
      securityStatus: "passed",
      publishedAt: "2026-06-18T08:00:00.000Z",
      tags: ["PostgreSQL"],
      tools: [
        { name: "search", description: "按权限查询可用内容。" },
        { name: "get_row", description: "读取授权行。" },
        null,
        { name: 123, description: "数字名称非法" },
        { description: "缺名字" },
        { name: "no-desc" },
        { name: "broken", description: 42 },
      ],
      configTemplate: '{"mcpServers":{"postgres":{}}}',
      authentication: "企业 SSO 委托凭证",
    },
    favoriteCount: 18,
    isFavorited: false,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-26T08:00:00.000Z",
    ...overrides,
  };
}

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

describe("T-P3-025 MCP 列表 API 投影白名单", () => {
  it("条目只投影通用字段与行内自由键；publisher/repoUrl/stats/头像不进模型", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/mcps", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items: [mcpDto()], total: 1, page: 1, pageSize: 20 });
      }),
    );

    const { items: [item] } = await listMcps({ page: 1, pageSize: 20 });

    expect(item).toMatchObject({
      id: "mcp-1",
      type: "mcp",
      name: "PostgreSQL Readonly",
      slug: "postgres-readonly",
      href: "/mcp/postgres-readonly",
      description: "通过只读连接安全查询授权数据库。",
      owner: { employeeId: "M4001", displayName: "数据库平台组" },
      status: "published",
      stars: 18,
      isStarred: false,
      updatedAt: "2026-08-26T08:00:00.000Z",
      tags: ["PostgreSQL"],
      connectionType: "stdio",
      healthStatus: "healthy",
    });
    expect(item.iconUrl).toBeNull();
    expect(item.downloads).toBeUndefined();
    expect(item).not.toHaveProperty("publisher");
    expect(item).not.toHaveProperty("publisherType");
    expect(item).not.toHaveProperty("repoUrl");
    expect(item).not.toHaveProperty("stats");
  });

  it("connectionType/healthStatus 非法枚举值回落 undefined，不整包透传", async () => {
    server.use(
      http.get("/internal/portal/mcps", () =>
        HttpResponse.json({
          items: [
            mcpDto({
              metadata: {
                connectionType: "grpc",
                healthStatus: "broken",
              },
            }),
          ],
          total: 1,
          page: 1,
          pageSize: 20,
        }),
      ),
    );

    const { items: [item] } = await listMcps({ page: 1, pageSize: 20 });
    expect(item.connectionType).toBeUndefined();
    expect(item.healthStatus).toBeUndefined();
  });

  it("列表请求不带 order 方向与 verified scope，不请求 MCP 独立分类端点", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/mcps", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 });
      }),
    );

    await listMcps({ page: 1, pageSize: 20 });

    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe("/internal/portal/mcps");
    expect(url.searchParams.get("order")).toBeNull();
    expect(url.searchParams.get("scope")).toBeNull();
    expect(url.searchParams.get("verified")).toBeNull();
    expect(requests.every((item) => !item.includes("/mcp/categories"))).toBe(true);
  });

  it("空列表返回空页，不伪造条目或计数", async () => {
    server.use(
      http.get("/internal/portal/mcps", () =>
        HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 }),
      ),
    );

    const page = await listMcps({ page: 1, pageSize: 20 });
    expect(page.items).toEqual([]);
    expect(page.total).toBe(0);
  });
});

describe("T-P3-025 MCP 详情 API 投影白名单", () => {
  it("工具元素经类型守卫收敛；自由键保留，app 专属聚合回落空值与未知态", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/mcps/:slug", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(mcpDto());
      }),
    );

    const detail = await getMcp("postgres-readonly");

    expect(detail).toMatchObject({
      id: "mcp-1",
      type: "mcp",
      name: "PostgreSQL Readonly",
      slug: "postgres-readonly",
      overview: "通过只读连接安全查询授权数据库。",
      version: null,
      compatibility: [],
      screenshots: [],
      securityStatus: "unknown",
      publishedAt: null,
      iconUrl: null,
      stars: 18,
      configTemplate: '{"mcpServers":{"postgres":{}}}',
      authentication: "企业 SSO 委托凭证",
    });
    expect(detail.files).toBeUndefined();
    expect(detail.tools).toEqual([
      { name: "search", description: "按权限查询可用内容。" },
      { name: "get_row", description: "读取授权行。" },
    ]);
    expect(detail).not.toHaveProperty("publisher");
    expect(detail).not.toHaveProperty("publisherType");
    expect(detail).not.toHaveProperty("repoUrl");
    expect(detail).not.toHaveProperty("stats");
    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe("/internal/portal/mcps/postgres-readonly");
    expect(url.pathname.split("/").length).toBe(5);
    expect(requests.every((item) => !item.endsWith("/readme"))).toBe(true);
  });

  it("configTemplate/authentication 缺省回落空串与“未声明”，不补默认模板", async () => {
    server.use(
      http.get("/internal/portal/mcps/:slug", () =>
        HttpResponse.json(mcpDto({ metadata: { tags: ["只读"] } })),
      ),
    );

    const detail = await getMcp("postgres-readonly");
    expect(detail.configTemplate).toBe("");
    expect(detail.authentication).toBe("未声明");
    expect(detail.tools).toEqual([]);
  });

  it("不可见资源返回 404 信封，按错误边界处理，不补齐详情字段", async () => {
    server.use(
      http.get("/internal/portal/mcps/:slug", () =>
        HttpResponse.json(
          { code: "PORTAL_RESOURCE_NOT_FOUND", detail: "资源不存在或不可见" },
          { status: 404 },
        ),
      ),
    );

    await expect(getMcp("missing")).rejects.toMatchObject({
      status: 404,
      code: "PORTAL_RESOURCE_NOT_FOUND",
    });
  });

  it("匿名公开读不触发登录弹窗", async () => {
    server.use(
      http.get("/internal/portal/mcps", () =>
        HttpResponse.json({ items: [mcpDto()], total: 1, page: 1, pageSize: 20 }),
      ),
      http.get("/internal/portal/mcps/:slug", () => HttpResponse.json(mcpDto())),
    );

    await listMcps({ page: 1, pageSize: 20 });
    await getMcp("postgres-readonly");

    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});

describe("T-P3-025 MCP 详情视图", () => {
  function renderMcpDetail(initialEntry = "/mcp/postgres-readonly") {
    return render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/mcp/:mcpSlug" element={<McpDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it("渲染头部与摘要；侧栏版本/兼容/安全状态保持未知占位，不渲染发布方/仓库/统计", async () => {
    server.use(
      http.get("/internal/portal/mcps/:slug", () => HttpResponse.json(mcpDto())),
    );

    renderMcpDetail();

    await waitFor(() => expect(screen.getByRole("heading", { name: "PostgreSQL Readonly" })).toBeInTheDocument());
    expect(screen.getByText("由 数据库平台组 发布")).toBeInTheDocument();
    expect(screen.getAllByText("通过只读连接安全查询授权数据库。").length).toBeGreaterThan(0);
    expect(screen.getByText("暂无版本号")).toBeInTheDocument();
    expect(screen.getByText("未声明")).toBeInTheDocument();
    expect(screen.getByText("暂无安全报告")).toBeInTheDocument();
    expect(screen.queryByText(/DBA 团队|organization|3400|连接数/)).not.toBeInTheDocument();
    expect(document.querySelector("img")).not.toBeInTheDocument();
  });

  it("安装段渲染配置模板与认证方式，不输出仓库地址或发布方", async () => {
    server.use(
      http.get("/internal/portal/mcps/:slug", () => HttpResponse.json(mcpDto())),
    );

    renderMcpDetail("/mcp/postgres-readonly?tab=install");

    await waitFor(() =>
      expect(screen.getByText('{"mcpServers":{"postgres":{}}}')).toBeInTheDocument(),
    );
    expect(screen.getByText("认证方式：企业 SSO 委托凭证")).toBeInTheDocument();
    expect(screen.queryByText(/git\.example\.internal|DBA 团队/)).not.toBeInTheDocument();
  });

  it("404 进入错误态，不渲染详情正文，不弹登录", async () => {
    server.use(
      http.get("/internal/portal/mcps/:slug", () =>
        HttpResponse.json(
          { code: "PORTAL_RESOURCE_NOT_FOUND", detail: "资源不存在或不可见" },
          { status: 404 },
        ),
      ),
    );

    renderMcpDetail("/mcp/missing");

    await waitFor(() =>
      expect(screen.getByText("MCP不存在或当前账号没有查看权限。")).toBeInTheDocument(),
    );
    expect(screen.queryByRole("heading", { name: "PostgreSQL Readonly" })).not.toBeInTheDocument();
    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});

describe("T-P3-025 MCP 列表视图", () => {
  it("卡片渲染名称/作者/收藏计数；不渲染分类选择器、统计计数或发布方", async () => {
    server.use(
      http.get("/internal/portal/mcps", () =>
        HttpResponse.json({ items: [mcpDto()], total: 1, page: 1, pageSize: 20 }),
      ),
    );

    render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={["/mcp"]}>
          <Routes>
            <Route path="/mcp" element={<McpsPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByText("PostgreSQL Readonly")).toBeInTheDocument());
    expect(screen.queryByLabelText("分类")).not.toBeInTheDocument();
    expect(screen.queryByText(/3400|连接数|发布方/)).not.toBeInTheDocument();
  });

  it("空列表进入空态，不伪造卡片", async () => {
    server.use(
      http.get("/internal/portal/mcps", () =>
        HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 }),
      ),
    );

    render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={["/mcp"]}>
          <Routes>
            <Route path="/mcp" element={<McpsPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByText("没有找到匹配资源")).toBeInTheDocument());
  });
});
