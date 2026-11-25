// T-P5-037 工作台侧栏入口与「我的 Skills」轮廓回归：
// 问候 / 四类计数 / 收藏数 / 最近更新读模型保持只读；资料轮廓只读不可编辑；
// 「我的 Skills」空态与列表行形状可渲染；不接目标 skills 端点、不发资料写请求；
// 不恢复「我的关注」「实名认证」「API 密钥」页面 / 路由 / 导航；SessionActor 不扩
// 手机 / 邮箱 / 实名等无证据字段。外部依赖一律 MSW，不执行真实发布或资料写回。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, beforeEach } from "vitest";

import DashboardPage from "@/pages/dashboard/DashboardPage";
import { AuthGuard } from "@/router/guards";
import { MySkillsOutline } from "@/components/dashboard/MySkillsOutline";
import { WorkspaceProfileOutline } from "@/components/dashboard/WorkspaceProfileOutline";
import { server } from "./setup";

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

const dashboardDto = {
  counts: { apps: 3, skills: 2, plugins: 1, mcps: 0, favorites: 4 },
  recentResources: [
    {
      resourceType: "skill",
      resourceId: "skill-1",
      name: "审批助手 Skill",
      status: "published",
      updatedAt: "2026-08-28T08:00:00.000Z",
    },
  ],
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
    http.get("/internal/portal/dashboard", ({ request }) => {
      requests.push(`${request.method} ${new URL(request.url).pathname}`);
      return HttpResponse.json(dashboardDto);
    }),
    http.all(/\/internal\/portal\/(dashboard\/skills|categories).*/, ({ request }) => {
      requests.push(`${request.method} ${new URL(request.url).pathname}`);
      return HttpResponse.json({ code: "NOT_IMPLEMENTED" }, { status: 501 });
    }),
  );
  return requests;
}

beforeEach(() => {
  server.use(http.get("/internal/identity/actor", () => HttpResponse.json(actor)));
});

describe("T-P5-037 工作台读模型与轮廓挂载（登录态）", () => {
  it("渲染问候、四类计数、收藏数与最近更新行；资料轮廓与我的 Skills 空态就位", async () => {
    captureRequests();
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    expect(await screen.findByText("审批助手 Skill")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /林知行/ })).toBeInTheDocument();
    expect(screen.getByText("已收藏 4 项资源")).toBeInTheDocument();
    expect(screen.getByText("@E1001")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "我的 Skills" })).toBeInTheDocument();
    expect(screen.getByText("还没有发布任何 Skill")).toBeInTheDocument();
  });

  it("页面只读取工作台概览；不触发资料保存 / 草稿 / 版本 / 提交等写请求，也不拉取目标 skills 端点", async () => {
    const requests = captureRequests();
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() => expect(requests).toContain("GET /internal/portal/dashboard"));
    expect(requests.some((entry) => /^(POST|PUT|PATCH|DELETE)\b/.test(entry))).toBe(false);
    expect(requests.some((entry) => entry.includes("/dashboard/skills"))).toBe(false);
    expect(requests.some((entry) => entry.includes("/categories"))).toBe(false);
  });
});

describe("T-P5-037 个人资料只读轮廓", () => {
  it("展示昵称与 @工号，并标注不可编辑；不含输入框或保存 / 绑定按钮", () => {
    render(
      <WorkspaceProfileOutline displayName="林知行" employeeId="E1001" />,
    );

    expect(screen.getByText("林知行")).toBeInTheDocument();
    expect(screen.getByText("@E1001")).toBeInTheDocument();
    expect(screen.getByText(/个人资料暂不可编辑/)).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /保存|绑定|解绑|实名认证/ })).not.toBeInTheDocument();
  });

  it("组件不引入请求、本地状态翻转或登录弹窗；不读取无证据字段", () => {
    const source = readFileSync(
      path.join(srcDir, "components/dashboard/WorkspaceProfileOutline.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/apiFetch|useMutation|useState|fetch\(|toast|useRequireLogin|openLoginDialog/);
    expect(source).not.toMatch(/phone|email|realName|verified|binding|avatarUrl|bio/i);
  });
});

describe("T-P5-037 我的 Skills 空态与列表轮廓", () => {
  it("空数组渲染空态文案；传入条目时渲染列表行轮廓", () => {
    const first = render(
      <MemoryRouter>
        <MySkillsOutline items={[]} />
      </MemoryRouter>,
    );
    expect(first.getByText("还没有发布任何 Skill")).toBeInTheDocument();
    first.unmount();

    render(
      <MemoryRouter>
        <MySkillsOutline
          items={[
            { id: "skill-1", name: "审批助手 Skill", updatedAt: "2026-08-28" },
            { id: "skill-2", name: "数据提取 Skill" },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("审批助手 Skill")).toBeInTheDocument();
    expect(screen.getByText("数据提取 Skill")).toBeInTheDocument();
  });

  it("组件不接读端点、不接写链路，也不发起目标分页 / 排序请求", () => {
    const source = readFileSync(
      path.join(srcDir, "components/dashboard/MySkillsOutline.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/apiFetch|useMutation|useState|fetch\(|useQuery|toast/);
  });
});

describe("T-P5-037 禁令边界：关注 / 实名 / 密钥入口不恢复", () => {
  it("未新增 Following / Verify / ApiKey 页面文件", () => {
    for (const name of ["FollowingPage", "VerifyPage", "ApiKeyPage", "KeysPage"]) {
      expect(existsSync(path.join(srcDir, "pages/dashboard", `${name}.tsx`))).toBe(false);
      expect(existsSync(path.join(srcDir, "pages/dashboard", `${name}.ts`))).toBe(false);
    }
  });

  it("Dashboard 路由与侧栏导航不含关注、实名、密钥入口", () => {
    const router = readFileSync(path.join(srcDir, "router/dashboard.tsx"), "utf8");
    const nav = readFileSync(path.join(srcDir, "apis/static-data.ts"), "utf8");
    expect(router).not.toMatch(/following|verify|\/keys/i);
    expect(nav).not.toMatch(/dashboard\/following|dashboard\/verify|dashboard\/keys/i);
    expect(nav).not.toMatch(/我的关注|实名认证|API\s*密钥|API\s*Key/i);
  });

  it("SessionActor 不扩手机 / 邮箱 / 实名 / 绑定等无证据字段", () => {
    const source = readFileSync(path.join(srcDir, "types/common.ts"), "utf8");
    const block = source.match(/interface SessionActor \{[\s\S]*?\n\}/)?.[0] ?? "";
    expect(block).toContain("interface SessionActor");
    expect(block).not.toMatch(/phone|email|realName|verified|binding|avatarUrl|bio/i);
  });

  it("设置页只保留会话与退出，不含资料编辑表单或绑定动作", () => {
    const source = readFileSync(path.join(srcDir, "pages/dashboard/SettingPage.tsx"), "utf8");
    expect(source).not.toMatch(/<input|<textarea/);
    expect(source).not.toMatch(/保存|绑定|解绑|实名认证/i);
  });
});

describe("T-P5-037 登录门槛", () => {
  it("匿名进入工作台先见登录拦截；不加载我的 Skills 轮廓，也不拉取概览数据", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/identity/actor", () =>
        HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
      ),
      http.get("/internal/portal/dashboard", ({ request }) => {
        requests.push(`${request.method} ${new URL(request.url).pathname}`);
        return HttpResponse.json(dashboardDto);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    expect(await screen.findByRole("heading", { name: "需要登录才能访问" })).toBeInTheDocument();
    expect(screen.queryByText("我的 Skills")).not.toBeInTheDocument();
    expect(requests).toEqual([]);
  });
});
