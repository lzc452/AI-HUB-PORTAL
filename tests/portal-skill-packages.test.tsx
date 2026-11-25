// T-P3-027 专家包列表/详情/批量成员对齐回归：
// 列表分页信封 {items,total,page,pageSize}，q/sortBy latest|updated_at|name/page/pageSize；
// 详情成员只取 published 集合，href 按成员自身作者 + slug 自映射；
// 批量只读 {count,items,missing}，missing 键不补条目；
// 角色/安全/来源/行业/徽章/分类/收藏/下载/评分无列不渲染；匿名公开读不弹窗。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { batchSkills, getSkillPackage, listSkillPackages } from "@/apis";
import SkillPackagesPage from "@/pages/skills/SkillPackagesPage";
import SkillPackageDetailPage from "@/pages/skills/SkillPackageDetailPage";
import { useLoginDialogStore } from "@/store";
import type { PackageQuery } from "@/types";
import { server } from "./setup";

function packageDto(overrides: Record<string, unknown> = {}) {
  return {
    packageId: "pkg-1",
    packageSlug: "data-workflow",
    name: "数据工作流",
    summary: "数据分析技能组合",
    ownerEmployeeId: "E1001",
    ownerName: "林知行",
    skillCount: 2,
    status: "published",
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-26T08:00:00.000Z",
    metadata: {},
    ...overrides,
  };
}

function memberDto(overrides: Record<string, unknown> = {}) {
  return {
    skillId: "skill-1",
    skillSlug: "analysis",
    name: "分析",
    summary: "完成数据分析",
    ownerEmployeeId: "E2001",
    ownerName: "周知远",
    ...overrides,
  };
}

function skillDto(overrides: Record<string, unknown> = {}) {
  return {
    resourceId: "skill-1",
    resourceType: "skill",
    ownerEmployeeId: "E2001",
    ownerName: "周知远",
    slug: "analysis",
    name: "分析",
    summary: "完成数据分析",
    status: "published",
    metadata: {},
    favoriteCount: 3,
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

describe("T-P3-027 专家包列表 API 对齐", () => {
  it("分页信封映射为 items/total/page/pageSize；只投影白名单字段", async () => {
    server.use(
      http.get("/internal/portal/skill-packages", () =>
        HttpResponse.json({ items: [packageDto()], total: 1, page: 1, pageSize: 20 }),
      ),
    );

    const page = await listSkillPackages({ page: 1, pageSize: 20 });

    expect(page.total).toBe(1);
    expect(page.page).toBe(1);
    expect(page.pageSize).toBe(20);
    const [item] = page.items;
    expect(item).toMatchObject({
      id: "pkg-1",
      slug: "data-workflow",
      name: "数据工作流",
      description: "数据分析技能组合",
      owner: { employeeId: "E1001", displayName: "林知行" },
      skillCount: 2,
    });
    expect(item).not.toHaveProperty("stars");
    expect(item).not.toHaveProperty("downloads");
    expect(item).not.toHaveProperty("role");
    expect(item).not.toHaveProperty("security");
    expect(item).not.toHaveProperty("industry");
    expect(item).not.toHaveProperty("badge");
    expect(item).not.toHaveProperty("category");
  });

  it("q/sortBy/page/pageSize 透传；非法排序值被剥离，不发 category/order 参数", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skill-packages", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 });
      }),
    );

    await listSkillPackages({ q: "数据", sortBy: "score" as PackageQuery["sortBy"], page: 2, pageSize: 10 });

    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]);
    expect(url.pathname).toBe("/internal/portal/skill-packages");
    expect(url.searchParams.get("q")).toBe("数据");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("pageSize")).toBe("10");
    expect(url.searchParams.get("sortBy")).toBeNull();
    expect(url.searchParams.get("category")).toBeNull();
    expect(url.searchParams.get("order")).toBeNull();
  });

  it("合法排序白名单 latest/updated_at/name 原样透传", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/portal/skill-packages", ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 });
      }),
    );

    await listSkillPackages({ sortBy: "name" });

    expect(new URL(requests[0]).searchParams.get("sortBy")).toBe("name");
  });

  it("空列表返回空页，不伪造条目或计数", async () => {
    server.use(
      http.get("/internal/portal/skill-packages", () =>
        HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 }),
      ),
    );

    const page = await listSkillPackages({ page: 1, pageSize: 20 });
    expect(page.items).toEqual([]);
    expect(page.total).toBe(0);
  });
});

describe("T-P3-027 专家包详情 API 对齐", () => {
  it("成员 href 按成员自身作者 + slug 自映射；skillCount 取成员数组长度", async () => {
    server.use(
      http.get("/internal/portal/skill-packages/:slug", () =>
        HttpResponse.json({
          packageId: "pkg-1",
          packageSlug: "data-workflow",
          name: "数据工作流",
          summary: "数据分析技能组合",
          ownerEmployeeId: "E1001",
          ownerName: "林知行",
          skills: [memberDto(), memberDto({ skillId: "skill-2", skillSlug: "review", name: "复盘" })],
        }),
      ),
    );

    const detail = await getSkillPackage("data-workflow");

    expect(detail.skillCount).toBe(2);
    expect(detail.skills[0]).toMatchObject({
      id: "skill-1",
      slug: "analysis",
      name: "分析",
      owner: { employeeId: "E2001", displayName: "周知远" },
      href: "/skills/E2001/analysis",
    });
    expect(detail.skills[1].href).toBe("/skills/E2001/review");
  });

  it("包不存在返回 404 信封，按错误边界处理", async () => {
    server.use(
      http.get("/internal/portal/skill-packages/:slug", () =>
        HttpResponse.json(
          { code: "PORTAL_SKILL_PACKAGE_NOT_FOUND", detail: "技能包不存在或不可见" },
          { status: 404 },
        ),
      ),
    );

    await expect(getSkillPackage("missing")).rejects.toMatchObject({ status: 404 });
  });
});

describe("T-P3-027 批量只读契约", () => {
  it("请求体 ids 透传；count 恒等于 items.length，missing 键原样返回且不补条目", async () => {
    let body: { ids?: string[] } = {};
    server.use(
      http.post("/internal/portal/skills/batch", async ({ request }) => {
        body = (await request.json()) as { ids?: string[] };
        return HttpResponse.json({
          count: 1,
          items: [skillDto()],
          missing: ["skill-2", "skill-3"],
        });
      }),
    );

    const result = await batchSkills(["skill-1", "skill-2", "skill-3"]);

    expect(body).toEqual({ ids: ["skill-1", "skill-2", "skill-3"] });
    expect(result.count).toBe(result.items.length);
    expect(result.items[0]).toMatchObject({ id: "skill-1", type: "skill", name: "分析" });
    expect(result.missing).toEqual(["skill-2", "skill-3"]);
    expect(result.items.some((item) => result.missing.includes(item.id))).toBe(false);
  });

  it("空 ids 允许；响应为空信封，不伪造条目", async () => {
    server.use(
      http.post("/internal/portal/skills/batch", () =>
        HttpResponse.json({ count: 0, items: [], missing: [] }),
      ),
    );

    const result = await batchSkills([]);
    expect(result).toEqual({ count: 0, items: [], missing: [] });
  });
});

describe("T-P3-027 匿名与写链路边界", () => {
  it("列表/详情/批量公开读不触发登录弹窗", async () => {
    server.use(
      http.get("/internal/portal/skill-packages", () =>
        HttpResponse.json({ items: [packageDto()], total: 1, page: 1, pageSize: 20 }),
      ),
      http.get("/internal/portal/skill-packages/:slug", () =>
        HttpResponse.json({
          packageId: "pkg-1",
          packageSlug: "data-workflow",
          name: "数据工作流",
          summary: "数据分析技能组合",
          ownerEmployeeId: "E1001",
          ownerName: "林知行",
          skills: [memberDto()],
        }),
      ),
      http.post("/internal/portal/skills/batch", () =>
        HttpResponse.json({ count: 0, items: [], missing: ["skill-1"] }),
      ),
    );

    await listSkillPackages({});
    await getSkillPackage("data-workflow");
    await batchSkills(["skill-1"]);

    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});

describe("T-P3-027 专家包列表视图", () => {
  function renderList() {
    return render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={["/skillpackage"]}>
          <Routes>
            <Route path="/skillpackage" element={<SkillPackagesPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it("卡片渲染名称/摘要/成员数；不渲染分类选择器、收藏或下载计数", async () => {
    server.use(
      http.get("/internal/portal/skill-packages", () =>
        HttpResponse.json({ items: [packageDto()], total: 1, page: 1, pageSize: 20 }),
      ),
    );

    renderList();

    await waitFor(() => expect(screen.getByText("数据工作流")).toBeInTheDocument());
    expect(screen.getByText("数据分析技能组合")).toBeInTheDocument();
    expect(screen.getByText("2 个 Skill")).toBeInTheDocument();
    expect(screen.queryByLabelText("分类")).not.toBeInTheDocument();
    expect(screen.queryByText(/下载|收藏|评分|星级/)).not.toBeInTheDocument();
  });

  it("空列表进入空态，不伪造卡片", async () => {
    server.use(
      http.get("/internal/portal/skill-packages", () =>
        HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 20 }),
      ),
    );

    renderList();

    await waitFor(() => expect(screen.getByText("没有找到匹配资源")).toBeInTheDocument());
  });
});

describe("T-P3-027 专家包详情视图", () => {
  function renderDetail(initialEntry = "/skillpackage/data-workflow") {
    return render(
      <QueryClientProvider client={queryClient()}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/skillpackage/:packageSlug" element={<SkillPackageDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it("渲染成员卡片与自映射链接；不出现步骤编排措辞", async () => {
    server.use(
      http.get("/internal/portal/skill-packages/:slug", () =>
        HttpResponse.json({
          packageId: "pkg-1",
          packageSlug: "data-workflow",
          name: "数据工作流",
          summary: "数据分析技能组合",
          ownerEmployeeId: "E1001",
          ownerName: "林知行",
          skills: [memberDto()],
        }),
      ),
    );

    renderDetail();

    await waitFor(() => expect(screen.getByText("分析")).toBeInTheDocument());
    const link = screen.getByRole("link", { name: /分析/ });
    expect(link).toHaveAttribute("href", "/skills/E2001/analysis");
    expect(screen.queryByText(/推荐顺序|编排|步骤/)).not.toBeInTheDocument();
  });

  it("成员数组为空进入空态，不渲染占位成员", async () => {
    server.use(
      http.get("/internal/portal/skill-packages/:slug", () =>
        HttpResponse.json({
          packageId: "pkg-1",
          packageSlug: "data-workflow",
          name: "数据工作流",
          summary: "数据分析技能组合",
          ownerEmployeeId: "E1001",
          ownerName: "林知行",
          skills: [],
        }),
      ),
    );

    renderDetail();

    await waitFor(() => expect(screen.getByText("暂无内容")).toBeInTheDocument());
    expect(screen.queryByRole("link", { name: /分析/ })).not.toBeInTheDocument();
  });
});
