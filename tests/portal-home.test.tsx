// T-P3-017 首页公开区块与榜单接口对齐回归。
// 覆盖：游客态正常 / 空态渲染；getHome DTO → 页面模型字段投影；
// 首页专用展示配置与 eager 聚合模块的代码分割边界；未留存字段不补。
// 外部依赖一律 MSW；不连后端、不跑真实 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { getHome } from "@/apis";
import { useLoginDialogStore } from "@/store";
import HomePage from "@/pages/home/HomePage";
import { server } from "./setup";

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function renderHome() {
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter initialEntries={["/"]}>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function resourceDto(
  resourceId: string,
  resourceType: "app" | "skill" | "plugin" | "mcp",
  ownerEmployeeId: string,
  slug: string,
  name: string,
) {
  return {
    resourceId,
    resourceType,
    ownerEmployeeId,
    ownerName: "林知行",
    slug,
    name,
    summary: `${name} 摘要`,
    status: "in_review" as const,
    currentVersionId: null,
    metadata: { iconUrl: "https://example.dev/icon.png" },
    favoriteCount: 12,
    isFavorited: true,
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-08-26T08:00:00.000Z",
  };
}

function homeDto() {
  return {
    apps: [resourceDto("app-1", "app", "E1001", "contract-risk", "合同风险助手")],
    skills: [resourceDto("skill-1", "skill", "S2001", "requirement-decomposer", "需求拆解专家")],
    plugins: [resourceDto("plugin-1", "plugin", "P3001", "gitlab-flow", "GitLab 工作流")],
    mcps: [resourceDto("mcp-1", "mcp", "M4001", "observability-gateway", "Observability Gateway")],
    departments: [
      { departmentId: "dept-1", name: "产品研发部", description: "部门实践", memberCount: 12, applicationCount: 5 },
    ],
    skillPackages: [
      { packageId: "pkg-1", packageSlug: "team-pack", name: "团队效率包", summary: "完整工作流", ownerEmployeeId: "E1001", ownerName: "林知行", skillCount: 4 },
    ],
    updates: {
      pageKey: "updates",
      title: "Portal 一期正式开放",
      summary: "统一发现与发布 App、Skill、Plugin 与 MCP。",
      bodyMarkdown: "正文不投影",
      publishedAt: "2026-08-01T08:00:00.000Z",
      updatedAt: "2026-08-26T08:00:00.000Z",
    },
  };
}

const emptyHomeDto = {
  apps: [],
  skills: [],
  plugins: [],
  mcps: [],
  departments: [],
  skillPackages: [],
  updates: null,
};

function walkSrc(dir: string): string[] {
  const entries = readdirSync(dir);
  return entries.flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return walkSrc(full);
    return [full];
  });
}

describe("T-P3-017 getHome 区块字段投影", () => {
  it("四类资源 / 部门 / 专家包 / 更新日志按 DTO 投影到页面模型，未留存字段不补", async () => {
    server.use(http.get("/internal/portal/home", () => HttpResponse.json(homeDto())));

    const home = await getHome();

    expect(home.apps[0]).toMatchObject({
      id: "app-1",
      type: "app",
      name: "合同风险助手",
      href: "/apps/E1001/contract-risk",
      description: "合同风险助手 摘要",
      iconUrl: "https://example.dev/icon.png",
      stars: 12,
      isStarred: true,
    });
    // DTO 未留存下载量字段：模型保持 undefined，UI 回退「暂无使用统计」，不编造计数。
    expect(home.apps[0].downloads).toBeUndefined();
    expect(home.departments[0]).toMatchObject({
      name: "产品研发部",
      resourceCount: 5,
      memberCount: 12,
      logoUrl: null,
    });
    expect(home.skillPackages[0]).toMatchObject({
      id: "pkg-1",
      slug: "team-pack",
      name: "团队效率包",
      description: "完整工作流",
      skillCount: 4,
    });
    expect(home.updates).toMatchObject({
      title: "Portal 一期正式开放",
      summary: "统一发现与发布 App、Skill、Plugin 与 MCP。",
      updatedAt: "2026-08-26T08:00:00.000Z",
    });
    expect(home.updates && "bodyMarkdown" in home.updates).toBe(false);
  });
});

describe("T-P3-017 首页游客态渲染", () => {
  it("有数据时 Hero / 轮播 / 精选卡片 / 热榜 / 专家包横幅 / 更新日志均渲染，不弹登录", async () => {
    server.use(http.get("/internal/portal/home", () => HttpResponse.json(homeDto())));
    useLoginDialogStore.setState({ request: null });

    renderHome();

    await waitFor(() =>
      expect(screen.getByText("发现、评估、收藏并发布可信的 App、Skill、Plugin 与 MCP")).toBeInTheDocument(),
    );
    expect(screen.getAllByText("应用").length).toBeGreaterThan(0);
    expect(screen.getAllByText("合同风险助手").length).toBeGreaterThan(0);
    expect(screen.getByText("发现正在改变工作方式的应用")).toBeInTheDocument();
    expect(screen.getByText("Portal 一期正式开放")).toBeInTheDocument();
    expect(screen.getAllByText("01").length).toBeGreaterThan(0);
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("空数据时静态区块保留渲染，动态榜单 / 热榜 / 更新日志区块留空态，不崩不弹窗", async () => {
    server.use(http.get("/internal/portal/home", () => HttpResponse.json(emptyHomeDto)));
    useLoginDialogStore.setState({ request: null });

    renderHome();

    await waitFor(() =>
      expect(screen.getByText("发现、评估、收藏并发布可信的 App、Skill、Plugin 与 MCP")).toBeInTheDocument(),
    );
    expect(screen.getAllByText("应用").length).toBeGreaterThan(0);
    expect(screen.getAllByText("技能").length).toBeGreaterThan(0);
    expect(screen.queryByText("合同风险助手")).not.toBeInTheDocument();
    expect(screen.queryByText("员工都在用的应用")).not.toBeInTheDocument();
    expect(screen.queryByText("Portal 一期正式开放")).not.toBeInTheDocument();
    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});

describe("T-P3-017 首页静态文案代码分割边界", () => {
  it("home-content 仅被 lazy HomePage 引用；不回引 static-data；payload 不登记未留存榜单字段", () => {
    const srcDir = path.resolve(process.cwd(), "src");
    const files = walkSrc(srcDir).filter((f) => /\.(ts|tsx)$/.test(f));
    const importers = files
      .filter((file) => readFileSync(file, "utf-8").includes('"@/apis/home-content"'))
      .map((file) => path.relative(srcDir, file).split(path.sep).join("/"));
    expect(importers).toEqual(["pages/home/HomePage.tsx"]);

    const homeContent = readFileSync(path.join(srcDir, "apis/home-content.ts"), "utf-8");
    expect(homeContent).not.toContain('"@/apis/static-data"');

    const staticData = readFileSync(path.join(srcDir, "apis/static-data.ts"), "utf-8");
    expect(staticData).not.toContain('from "@/apis/home-content"');

    const router = readFileSync(path.join(srcDir, "router/index.tsx"), "utf-8");
    expect(router).toContain('lazy(() => import("@/pages/home/HomePage"))');

    const homePayload = readFileSync(path.join(srcDir, "types/common.ts"), "utf-8");
    const payloadBlock = homePayload.slice(
      homePayload.indexOf("export interface HomePayload"),
      homePayload.indexOf("export interface PageResult"),
    );
    for (const draftField of ["trending", "communityTotal", "categories", "enterprises"]) {
      expect(payloadBlock).not.toContain(draftField);
    }
  });
});
