// T-P3-024 native 插件列表/详情字段白名单回归：
// 只投影 name/summary/owner/resourceId/slug/type/status/favoriteCount/isFavorited/
// createdAt/updatedAt/行内 tags；repositoryUrl/syncStatus/readme/installCommand/
// 头像/兼容/截图/版本/安全状态/文件清单等无证据字段不进模型、不渲染；
// 收藏计数不冒充评分或下载量；插件链路不渲染分类选择器，不请求 verified scope、
// /plugins/categories 或 readme 子端点；匿名公开读不弹登录；404 走错误边界。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { getPlugin, listPlugins } from "@/apis";
import PluginsPage from "@/pages/source/PluginsPage";
import PluginDetailPage from "@/pages/source/PluginDetailPage";
import { useLoginDialogStore } from "@/store";
import type { PortalResourceItemDto } from "@/types";
import { server } from "./setup";

function pluginDto(overrides: Partial<PortalResourceItemDto> = {}): PortalResourceItemDto {
  return {
    resourceId: "plugin-1",
    resourceType: "plugin",
    ownerEmployeeId: "P3001",
    ownerName: "平台工程团队",
    slug: "gitlab-flow",
    name: "GitLab 工作流",
    summary: "查询 Merge Request、Issue 与流水线状态。",
    status: "published",
    metadata: {
      repositoryUrl: "https://git.example.internal/ai-hub/gitlab-flow",
      syncStatus: "synced",
      readme: "# README 正文",
      installCommand: "npx ai-hub plugin add gitlab-flow",
      verified: true,
      topics: ["ci", "gitlab"],
      manifest: { name: "plugin.json" },
      iconUrl: "https://example.dev/icon.png",
      ownerAvatarUrl: "https://example.dev/avatar.png",
      overview: "## 被忽略的概述",
      summaryHtml: "<p>被忽略的 html</p>",
      version: "1.6.0",
      compatibility: ["Web", "Windows"],
      screenshots: ["https://example.dev/shot.png"],
      securityStatus: "passed",
      publishedAt: "2026-06-18T08:00:00.000Z",
      tags: ["GitLab"],
      files: [{ id: "f-1", name: "README.md", path: "README.md", type: "file" }],
    },
    favoriteCount: 24,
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

describe("T-P3-024 插件列表 API 投影白名单", () => {
  it("条目只投影白名单字段；metadata 自由键与无证据字段不进模型", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/plugins", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items: [pluginDto()], total: 1, page: 1, pageSize: 20 });
      }),
    );

    const { items: [item] } = await listPlugins({ sortBy: "stars", page: 1, pageSize: 20 });

    expect(item).toMatchObject({
      id: "plugin-1",
      type: "plugin",
      name: "GitLab 工作流",
      slug: "gitlab-flow",
      href: "/plugins/P3001/gitlab-flow",
      description: "查询 Merge Request、Issue 与流水线状态。",
      owner: { employeeId: "P3001", displayName: "平台工程团队" },
      status: "published",
      stars: 24,
      isStarred: false,
      updatedAt: "2026-08-26T08:00:00.000Z",
      tags: ["GitLab"],
    });
    expect(item.iconUrl).toBeNull();
    expect(item.downloads).toBeUndefined();
    expect(item).not.toHaveProperty("repositoryUrl");
    expect(item).not.toHaveProperty("syncStatus");
    expect(item).not.toHaveProperty("verified");
    expect(item).not.toHaveProperty("topics");
    expect(item).not.toHaveProperty("manifest");
  });

  it("列表请求不携带 verified scope，也不请求插件独立分类端点", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/plugins", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 });
      }),
    );

    await listPlugins({ page: 1, pageSize: 20 });

    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe("/internal/portal/plugins");
    expect(url.searchParams.get("scope")).toBeNull();
    expect(url.searchParams.get("verified")).toBeNull();
    expect(requests.every((item) => !item.includes("/plugins/categories"))).toBe(true);
  });

  it("空列表返回空页，不伪造条目或分类", async () => {
    server.use(
      http.get("/internal/portal/plugins", () =>
        HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 }),
      ),
    );

    const page = await listPlugins({ page: 1, pageSize: 20 });
    expect(page.items).toEqual([]);
    expect(page.total).toBe(0);
  });
});

describe("T-P3-024 插件详情 API 投影白名单", () => {
  it("详情不装配 app 专属聚合：概述回落摘要，版本/兼容/截图/安全状态/文件清单为空值与未知态", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/plugins/:owner/:slug", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(pluginDto());
      }),
    );

    const detail = await getPlugin("P3001", "gitlab-flow");

    expect(detail).toMatchObject({
      id: "plugin-1",
      type: "plugin",
      name: "GitLab 工作流",
      slug: "gitlab-flow",
      description: "查询 Merge Request、Issue 与流水线状态。",
      overview: "查询 Merge Request、Issue 与流水线状态。",
      version: null,
      compatibility: [],
      screenshots: [],
      securityStatus: "unknown",
      publishedAt: null,
      iconUrl: null,
      stars: 24,
    });
    expect(detail.files).toBeUndefined();
    expect(detail.downloads).toBeUndefined();
    expect(detail).not.toHaveProperty("readme");
    expect(detail).not.toHaveProperty("installCommand");
    expect(detail).not.toHaveProperty("repositoryUrl");
    expect(detail).not.toHaveProperty("syncStatus");
    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe("/internal/portal/plugins/P3001/gitlab-flow");
    expect(requests.every((item) => !item.endsWith("/readme"))).toBe(true);
  });

  it("不可见资源返回 404 信封，按错误边界处理，不补齐详情字段", async () => {
    server.use(
      http.get("/internal/portal/plugins/:owner/:slug", () =>
        HttpResponse.json(
          { code: "PORTAL_RESOURCE_NOT_FOUND", detail: "资源不存在或不可见" },
          { status: 404 },
        ),
      ),
    );

    await expect(getPlugin("P3001", "missing")).rejects.toMatchObject({
      status: 404,
      code: "PORTAL_RESOURCE_NOT_FOUND",
    });
  });

  it("匿名公开读不触发登录弹窗", async () => {
    server.use(
      http.get("/internal/portal/plugins", () =>
        HttpResponse.json({ items: [pluginDto()], total: 1, page: 1, pageSize: 20 }),
      ),
      http.get("/internal/portal/plugins/:owner/:slug", () => HttpResponse.json(pluginDto())),
    );

    await listPlugins({ page: 1, pageSize: 20 });
    await getPlugin("P3001", "gitlab-flow");

    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});

describe("T-P3-024 插件详情视图", () => {
  function renderPluginDetail() {
    return render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={["/plugins/P3001/gitlab-flow"]}>
          <Routes>
            <Route path="/plugins/:userId/:pluginSlug" element={<PluginDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it("渲染头部与摘要；侧栏版本/兼容/安全状态保持未知占位，不渲染下载计数", async () => {
    server.use(
      http.get("/internal/portal/plugins/:owner/:slug", () => HttpResponse.json(pluginDto())),
    );

    renderPluginDetail();

    await waitFor(() => expect(screen.getByRole("heading", { name: "GitLab 工作流" })).toBeInTheDocument());
    expect(screen.getByText("由 平台工程团队 发布")).toBeInTheDocument();
    expect(screen.getAllByText("查询 Merge Request、Issue 与流水线状态。").length).toBeGreaterThan(0);
    expect(screen.getByText("暂无版本号")).toBeInTheDocument();
    expect(screen.getByText("未声明")).toBeInTheDocument();
    expect(screen.getByText("暂无安全报告")).toBeInTheDocument();
    expect(screen.queryByText(/下载/)).not.toBeInTheDocument();
    expect(document.querySelector("img")).not.toBeInTheDocument();
  });

  it("安装段回落到通用打开入口，不输出插件安装命令", async () => {
    server.use(
      http.get("/internal/portal/plugins/:owner/:slug", () => HttpResponse.json(pluginDto())),
    );

    render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={["/plugins/P3001/gitlab-flow?tab=install"]}>
          <Routes>
            <Route path="/plugins/:userId/:pluginSlug" element={<PluginDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() =>
      expect(screen.getByText("在 AI Hub 中打开 GitLab 工作流")).toBeInTheDocument(),
    );
    expect(screen.queryByText(/npx ai-hub plugin add/)).not.toBeInTheDocument();
  });

  it("404 进入错误态，不渲染详情正文，不弹登录", async () => {
    server.use(
      http.get("/internal/portal/plugins/:owner/:slug", () =>
        HttpResponse.json(
          { code: "PORTAL_RESOURCE_NOT_FOUND", detail: "资源不存在或不可见" },
          { status: 404 },
        ),
      ),
    );

    renderPluginDetail();

    await waitFor(() =>
      expect(screen.getByText("插件不存在或当前账号没有查看权限。")).toBeInTheDocument(),
    );
    expect(screen.queryByRole("heading", { name: "GitLab 工作流" })).not.toBeInTheDocument();
    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});

describe("T-P3-024 插件列表视图", () => {
  function renderPluginList() {
    return render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={["/plugins"]}>
          <Routes>
            <Route path="/plugins" element={<PluginsPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it("卡片展示名称/作者/收藏计数；不渲染分类选择器、下载量、verified 或 topics", async () => {
    server.use(
      http.get("/internal/portal/plugins", () =>
        HttpResponse.json({ items: [pluginDto()], total: 1, page: 1, pageSize: 20 }),
      ),
    );

    renderPluginList();

    await waitFor(() => expect(screen.getByText("GitLab 工作流")).toBeInTheDocument());
    expect(screen.queryByLabelText("分类")).not.toBeInTheDocument();
    expect(screen.queryByText(/verified|已验证/i)).not.toBeInTheDocument();
    expect(screen.queryByText("ci")).not.toBeInTheDocument();
    expect(screen.queryByText("gitlab")).not.toBeInTheDocument();
  });

  it("空列表进入空态，不伪造卡片", async () => {
    server.use(
      http.get("/internal/portal/plugins", () =>
        HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 }),
      ),
    );

    renderPluginList();

    await waitFor(() => expect(screen.getByText("没有找到匹配资源")).toBeInTheDocument());
  });
});
