// T-P5-038 我的收藏与我的关注列表轮廓回归：
// 收藏页副标题/类型筛选/搜索/排序/分类/全选/下载/取消收藏轮廓；类型与关键词为
// 当前页客户端过滤，不冒充服务端二次查询；批量下载与真实取消收藏不接写链路。
// 关注仅空态 + CTA + 用户/企业类型草案，无 FollowingPage、无 /dashboard/following
// 路由与导航，不发起关注/取关请求、不编造条目字段。外部依赖一律 MSW。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import StarsPage from "@/pages/dashboard/StarsPage";
import { AuthGuard } from "@/router/guards";
import { FollowingOutline } from "@/components/dashboard/FollowingOutline";
import { server } from "./setup";
import type { PortalResourceItemDto, ResourceType } from "@/types";

const srcDir = path.resolve(process.cwd(), "src");

const actor = {
  employeeId: "E1001",
  displayName: "林知行",
  roleCodes: ["employee"],
  permissions: [],
  departmentIds: ["dept-1"],
  primaryDepartmentId: "dept-1",
  sessionId: "session-1",
};

function starDto(
  id: string,
  resourceType: ResourceType,
  name: string,
  summary: string,
): PortalResourceItemDto {
  return {
    resourceId: id,
    resourceType,
    ownerEmployeeId: "E1001",
    ownerName: "林知行",
    slug: id,
    name,
    summary,
    status: "published",
    currentVersionId: null,
    metadata: {},
    favoriteCount: 3,
    isFavorited: true,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-28T08:00:00.000Z",
  };
}

const starsPage = {
  items: [
    starDto("app-1", "app", "审批助手应用", "审批流程自动化应用"),
    starDto("skill-1", "skill", "数据提取技能", "从文档中提取结构化数据"),
  ],
  page: 1,
  pageSize: 20,
  total: 2,
};

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
}

function wrapper(client: QueryClient) {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

function captureRequests() {
  const requests: string[] = [];
  server.use(
    http.get("/internal/portal/dashboard/stars", ({ request }) => {
      requests.push(`${request.method} ${new URL(request.url).pathname}${new URL(request.url).search}`);
      return HttpResponse.json(starsPage);
    }),
  );
  return requests;
}

beforeEach(() => {
  server.use(http.get("/internal/identity/actor", () => HttpResponse.json(actor)));
});

describe("T-P5-038 收藏页控件轮廓与当前页过滤", () => {
  it("渲染标题、类型筛选、两条收藏条目与禁用的排序/分类/全选/下载/取消收藏轮廓", async () => {
    captureRequests();
    render(
      <MemoryRouter>
        <StarsPage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    expect(await screen.findByRole("heading", { name: "我的收藏" })).toBeInTheDocument();
    expect(screen.getByText("审批助手应用")).toBeInTheDocument();
    expect(screen.getByText("数据提取技能")).toBeInTheDocument();

    expect(screen.getByRole("textbox", { name: "搜索收藏名称或描述" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "排序：最近收藏" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "场景分类：所有场景分类" })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "全选当前页" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "批量下载" })).toBeDisabled();

    const cancel = screen.getByRole("button", { name: "取消收藏 审批助手应用" });
    expect(cancel).toBeDisabled();
  });

  it("关键词只过滤当前页已加载条目，不触发服务端二次查询", async () => {
    const requests = captureRequests();
    render(
      <MemoryRouter>
        <StarsPage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("审批助手应用")).toBeInTheDocument());
    const input = screen.getByRole("textbox", { name: "搜索收藏名称或描述" });
    fireEvent.change(input, { target: { value: "技能" } });

    expect(screen.queryByText("审批助手应用")).not.toBeInTheDocument();
    expect(screen.getByText("数据提取技能")).toBeInTheDocument();
    expect(requests).toHaveLength(1);
    expect(requests[0]).not.toMatch(/q=|category=|sortBy=/);
  });

  it("类型筛选同为当前页客户端过滤；收藏请求只携带分页参数", async () => {
    const requests = captureRequests();
    render(
      <MemoryRouter initialEntries={["/dashboard/stars?resourceType=skill"]}>
        <StarsPage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("数据提取技能")).toBeInTheDocument());
    expect(screen.queryByText("审批助手应用")).not.toBeInTheDocument();
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatch(/page=1/);
    expect(requests[0]).not.toMatch(/resourceType=|q=|category=|sortBy=/);
  });

  it("页面挂载与过滤不触发收藏取消、批量下载等写请求", async () => {
    const requests = captureRequests();
    render(
      <MemoryRouter>
        <StarsPage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(screen.getByText("审批助手应用")).toBeInTheDocument());
    expect(requests.some((entry) => /^(POST|PUT|PATCH|DELETE)\b/.test(entry))).toBe(false);
    expect(requests.some((entry) => /\/favorite|\/download/.test(entry))).toBe(false);
  });
});

describe("T-P5-038 收藏轮廓源码边界", () => {
  it("工具条不含请求 hook / 本地状态 / 写调用，禁用控件保持轮廓", () => {
    const source = readFileSync(
      path.join(srcDir, "components/dashboard/StarsToolbarOutline.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/apiFetch|useMutation|useState|useQuery|fetch\(|favoriteResource/);
    expect(source.match(/disabled/g)?.length).toBeGreaterThanOrEqual(3);
  });

  it("收藏页不接收藏 mutation 与批量下载处理器，取消按钮为禁用轮廓", () => {
    const source = readFileSync(path.join(srcDir, "pages/dashboard/StarsPage.tsx"), "utf8");
    expect(source).not.toMatch(/useFavoriteMutation|favoriteResource\(|useMutation/);
    expect(source).not.toMatch(/download/gi);
    expect(source).toMatch(/disabled/);
  });
});

describe("T-P5-038 关注列表草案", () => {
  it("渲染副标题、空态、CTA 与用户/企业两类草案标签", () => {
    render(
      <MemoryRouter>
        <FollowingOutline />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "我的关注" })).toBeInTheDocument();
    expect(screen.getByText("管理你关注的用户与企业")).toBeInTheDocument();
    expect(screen.getByText("还没有关注任何人")).toBeInTheDocument();
    expect(screen.getByText("浏览 Skills 列表或企业专区，关注你感兴趣的作者与企业")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "浏览 Skills" })).toHaveAttribute("href", "/skills");
    expect(screen.getByText("用户")).toBeInTheDocument();
    expect(screen.getByText("企业")).toBeInTheDocument();
  });

  it("草案不接读端点、不接关注/取关写链路，不编造关注条目字段", () => {
    const source = readFileSync(
      path.join(srcDir, "components/dashboard/FollowingOutline.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/apiFetch|useMutation|useState|useQuery|fetch\(|followersCount|isFollowed/);
    expect(source).not.toMatch(/\/follow|\/following/i);
  });
});

describe("T-P5-038 关注禁令边界", () => {
  it("未新增 FollowingPage 文件，路由与侧栏导航不含关注入口", () => {
    expect(existsSync(path.join(srcDir, "pages/dashboard/FollowingPage.tsx"))).toBe(false);
    expect(existsSync(path.join(srcDir, "pages/dashboard/FollowingPage.ts"))).toBe(false);
    const router = readFileSync(path.join(srcDir, "router/dashboard.tsx"), "utf8");
    const nav = readFileSync(path.join(srcDir, "apis/static-data.ts"), "utf8");
    expect(router).not.toMatch(/following|\/follow/i);
    expect(nav).not.toMatch(/dashboard\/following|我的关注|关注列表/i);
  });

  it("FollowingOutline 未被路由或工作台页面引用挂接", () => {
    const router = readFileSync(path.join(srcDir, "router/dashboard.tsx"), "utf8");
    const page = readFileSync(path.join(srcDir, "pages/dashboard/DashboardPage.tsx"), "utf8");
    expect(router).not.toMatch(/FollowingOutline/);
    expect(page).not.toMatch(/FollowingOutline/);
  });
});

describe("T-P5-038 登录门槛", () => {
  it("匿名进入收藏页先见登录拦截，不拉取收藏列表", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/identity/actor", () =>
        HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
      ),
      http.get("/internal/portal/dashboard/stars", ({ request }) => {
        requests.push(`${request.method} ${new URL(request.url).pathname}`);
        return HttpResponse.json(starsPage);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/dashboard/stars"]}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/dashboard/stars" element={<StarsPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    expect(await screen.findByRole("heading", { name: "需要登录才能访问" })).toBeInTheDocument();
    expect(screen.queryByText("我的收藏")).not.toBeInTheDocument();
    expect(requests).toEqual([]);
  });
});
