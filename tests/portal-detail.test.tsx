// T-P3-019 详情读链路回归：头部/概述/侧栏字段投影、ISO 时间、布尔与计数、
// 404 异常与空态未知兜底；详情首屏只发一条公开详情请求，不触达
// recommendations / token-usage / starred 无契约子端点。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { getSkill, mapPortalResourceDetail } from "@/apis";
import SkillDetailPage from "@/pages/skills/SkillDetailPage";
import type { PortalResourceItemDto } from "@/types";
import { server } from "./setup";

// 详情页内的登录守卫探针：匿名 401 降级，不弹窗、不重试写链路。
beforeEach(() => {
  server.use(
    http.get("/internal/identity/actor", () =>
      HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
    ),
  );
});

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function detailDto(metadata: Record<string, unknown>, overrides: Partial<PortalResourceItemDto> = {}): PortalResourceItemDto {
  return {
    resourceId: "skill-1",
    resourceType: "skill",
    ownerEmployeeId: "E1001",
    ownerName: "林知行",
    slug: "requirement-decomposer",
    name: "需求拆解专家",
    summary: "摘要描述",
    status: "published",
    currentVersionId: null,
    metadata,
    favoriteCount: 9,
    isFavorited: false,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-26T08:00:00.000Z",
    ...overrides,
  };
}

const fullMetadata: Record<string, unknown> = {
  iconUrl: "https://example.dev/icon.png",
  overview: "## 概述正文",
  readme: "README 正文",
  summaryHtml: "<p>html 摘要</p>",
  version: "1.2.0",
  compatibility: ["Web", "Windows"],
  screenshots: ["https://example.dev/shot.png"],
  tags: ["规划"],
  customTagNames: ["自定义标签"],
  securityStatus: "passed",
  publishedAt: "2026-06-18T08:00:00.000Z",
};

describe("T-P3-019 mapPortalResourceDetail 字段投影", () => {
  it("概述按 overview → readme → summaryHtml → summary 顺序回退", () => {
    expect(mapPortalResourceDetail(detailDto({ overview: "概览" })).overview).toBe("概览");
    expect(
      mapPortalResourceDetail(detailDto({ readme: "README" })).overview,
    ).toBe("README");
    expect(
      mapPortalResourceDetail(detailDto({ summaryHtml: "<p>html</p>" })).overview,
    ).toBe("<p>html</p>");
    expect(mapPortalResourceDetail(detailDto({})).overview).toBe("摘要描述");
  });

  it("标签优先 metadata.tags，缺失时回退 customTagNames", () => {
    expect(mapPortalResourceDetail(detailDto({ tags: ["规划"] })).tags).toEqual(["规划"]);
    expect(
      mapPortalResourceDetail(detailDto({ tags: [], customTagNames: ["自定义标签"] })).tags,
    ).toEqual(["自定义标签"]);
    expect(mapPortalResourceDetail(detailDto({})).tags).toEqual([]);
  });

  it("安全标识白名单收敛，未知值回落 unknown", () => {
    for (const status of ["passed", "pending", "failed"] as const) {
      expect(
        mapPortalResourceDetail(detailDto({ securityStatus: status })).securityStatus,
      ).toBe(status);
    }
    expect(mapPortalResourceDetail(detailDto({ securityStatus: "bogus" })).securityStatus).toBe("unknown");
    expect(mapPortalResourceDetail(detailDto({})).securityStatus).toBe("unknown");
  });

  it("收藏计数为数字、收藏态为布尔，更新时间保持 ISO 字符串透传", () => {
    const detail = mapPortalResourceDetail(detailDto({}, { favoriteCount: 9, isFavorited: true }));
    expect(detail.stars).toBe(9);
    expect(typeof detail.stars).toBe("number");
    expect(detail.isStarred).toBe(true);
    expect(typeof detail.isStarred).toBe("boolean");
    expect(detail.updatedAt).toBe("2026-08-26T08:00:00.000Z");
    expect(detail.publishedAt).toBeNull();
    expect(detail.version).toBeNull();
  });

  it("无证据字段不投影：下载量、独立评分、tokens 预估均保持 undefined / 不建字段", () => {
    const detail = mapPortalResourceDetail(detailDto(fullMetadata));
    expect(detail.downloads).toBeUndefined();
    expect("rating" in detail).toBe(false);
    expect("tokens" in detail).toBe(false);
    expect("estimated" in detail).toBe(false);
    expect("model" in detail).toBe(false);
  });

  it("兼容环境与截图过滤非字符串项；文件清单原样透传", () => {
    const detail = mapPortalResourceDetail(
      detailDto({ compatibility: ["Web", 42], screenshots: ["shot"], files: [{ id: "f-1", name: "SKILL.md", path: "SKILL.md", type: "file" }] }),
    );
    expect(detail.compatibility).toEqual(["Web"]);
    expect(detail.screenshots).toEqual(["shot"]);
    expect(detail.files).toHaveLength(1);
  });
});

function renderSkillDetail() {
  const client = queryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/skills/E1001/requirement-decomposer"]}>
        <Routes>
          <Route path="/skills/:userId/:skillSlug" element={<SkillDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("T-P3-019 详情页公开读链路", () => {
  it("正常详情渲染头部、概述与侧栏；首屏仅一条详情请求，不发推荐/用量/收藏子端点", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skills/:owner/:slug", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(detailDto(fullMetadata));
      }),
    );

    renderSkillDetail();

    await waitFor(() => expect(screen.getByRole("heading", { name: "需求拆解专家" })).toBeInTheDocument());
    expect(screen.getByText("由 林知行 发布")).toBeInTheDocument();
    expect(screen.getAllByText("规划").length).toBeGreaterThan(0);
    expect(screen.getByText("概述正文")).toBeInTheDocument();
    expect(screen.getByText("v1.2.0")).toBeInTheDocument();
    expect(screen.getByText("扫描通过")).toBeInTheDocument();
    expect(screen.getByText("Web · Windows")).toBeInTheDocument();

    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe("/internal/portal/skills/E1001/requirement-decomposer");
    expect(requests.every((item) => !/recommendations|token-usage|starred/.test(item))).toBe(true);
  });

  it("不存在 / 未发布不可见返回 404 信封时进入错误态，不渲染详情正文", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skills/:owner/:slug", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(
          { code: "PORTAL_RESOURCE_NOT_FOUND", detail: "资源不存在或不可见" },
          { status: 404 },
        );
      }),
    );

    renderSkillDetail();

    await waitFor(() => expect(screen.getByText("技能不存在或当前账号没有查看权限。")).toBeInTheDocument());
    expect(screen.queryByRole("heading", { name: "需求拆解专家" })).not.toBeInTheDocument();
    expect(requests).toHaveLength(1);
    expect(requests.every((item) => !/recommendations|token-usage|starred/.test(item))).toBe(true);
  });

  it("元数据缺失时侧栏保持未知/空态，不伪造版本、兼容环境、安全报告或下载计数", async () => {
    server.use(
      http.get("/internal/portal/skills/:owner/:slug", () => HttpResponse.json(detailDto({}))),
    );

    renderSkillDetail();

    await waitFor(() => expect(screen.getByText("暂无版本号")).toBeInTheDocument());
    expect(screen.getByText("未声明")).toBeInTheDocument();
    expect(screen.getByText("暂无安全报告")).toBeInTheDocument();
    expect(screen.queryByText(/下载/)).not.toBeInTheDocument();
    expect(screen.queryByText(/tokens|Token|预估/)).not.toBeInTheDocument();
  });
});

describe("T-P3-019 详情 API 直连投影", () => {
  it("getSkill 命中本机详情端点并按 DTO 投影，不追加推荐/用量请求", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skills/:owner/:slug", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json(detailDto(fullMetadata));
      }),
    );

    const detail = await getSkill("E1001", "requirement-decomposer");

    expect(detail).toMatchObject({
      id: "skill-1",
      type: "skill",
      name: "需求拆解专家",
      href: "/skills/E1001/requirement-decomposer",
      stars: 9,
      isStarred: false,
      version: "1.2.0",
      securityStatus: "passed",
    });
    expect(requests).toHaveLength(1);
    expect(requests.every((item) => !/recommendations|token-usage|starred/.test(item))).toBe(true);
  });
});
