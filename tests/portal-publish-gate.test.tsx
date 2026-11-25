// T-P4-030 发布页游客路由拦截回归：
// 游客直开 /dashboard/publish 同页见拦截块与登录/注册按钮；不挂载发布表单、
// 不发草稿/版本/提交等写请求；登录/注册沿用全局 LoginDialog 并保留 returnTo；
// 已登录放行既有分支。外部依赖一律 MSW；不连真实后端、不跑 E2E、不执行真实发布。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { AuthGuard } from "@/router/guards";
import { LoginDialog } from "@/components/auth/LoginDialog";
import { useLoginDialogStore } from "@/store";
import { server } from "./setup";

function queryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function ProtectedProbe() {
  const location = useLocation();
  return <output data-testid="protected-branch">{`发布轮廓 ${location.pathname}${location.search}`}</output>;
}

const ANONYMOUS_ACTOR = () =>
  HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 });

const LOGGED_IN_ACTOR = () =>
  HttpResponse.json({
    employeeId: "E1001",
    displayName: "林知行",
    roleCodes: ["employee"],
    departmentIds: ["dept-1"],
    primaryDepartmentId: "dept-1",
    sessionId: "session-1",
  });

function renderGate(initialEntry: string) {
  return render(
    <QueryClientProvider client={queryClient()}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/dashboard/publish" element={<ProtectedProbe />} />
          </Route>
        </Routes>
        <LoginDialog />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  useLoginDialogStore.setState({ request: null });
});

describe("T-P4-030 发布页游客拦截", () => {
  it("匿名游客先见拦截块与登录/注册按钮，不挂载表单且不发写请求", async () => {
    const writeRequests: { method: string; url: string }[] = [];
    server.use(
      http.get("/internal/identity/actor", ANONYMOUS_ACTOR),
      http.get("/internal/identity/login/options", () =>
        HttpResponse.json({ methods: ["password"] }),
      ),
      http.post("/internal/portal/dashboard/publish", ({ request }) => {
        writeRequests.push({ method: request.method, url: request.url });
        return HttpResponse.json({ code: "SESSION_REQUIRED" }, { status: 401 });
      }),
      http.put("/internal/portal/dashboard/publish/:type/:id", ({ request }) => {
        writeRequests.push({ method: request.method, url: request.url });
        return HttpResponse.json({ code: "SESSION_REQUIRED" }, { status: 401 });
      }),
      http.post("/internal/portal/dashboard/publish/:type/:id/versions", ({ request }) => {
        writeRequests.push({ method: request.method, url: request.url });
        return HttpResponse.json({ code: "SESSION_REQUIRED" }, { status: 401 });
      }),
      http.post("/internal/portal/dashboard/publish/:type/:id/submit", ({ request }) => {
        writeRequests.push({ method: request.method, url: request.url });
        return HttpResponse.json({ code: "SESSION_REQUIRED" }, { status: 401 });
      }),
    );

    renderGate("/dashboard/publish");

    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    useLoginDialogStore.setState({ request: null });
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "需要登录才能访问" })).toBeInTheDocument(),
    );
    expect(screen.getByText("该页面需要登录后才能查看，请先登录您的账号")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "立即登录" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "注册账号" })).toBeInTheDocument();

    // 发布表单未挂载：名称/slug/版本输入框均不存在。
    expect(document.querySelector("#publish-name")).toBeNull();
    expect(document.querySelector("#publish-slug")).toBeNull();
    expect(document.querySelector("#publish-version")).toBeNull();
    expect(screen.queryByTestId("protected-branch")).not.toBeInTheDocument();

    expect(writeRequests).toHaveLength(0);
  });

  it("登录按钮打开全局弹窗并保留原路径 returnTo", async () => {
    server.use(
      http.get("/internal/identity/actor", ANONYMOUS_ACTOR),
      http.get("/internal/identity/login/options", () =>
        HttpResponse.json({ methods: ["password"] }),
      ),
    );

    renderGate("/dashboard/publish");
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    useLoginDialogStore.setState({ request: null });
    await waitFor(() => expect(screen.getByRole("button", { name: "立即登录" })).toBeInTheDocument());

    screen.getByRole("button", { name: "立即登录" }).click();
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    expect(useLoginDialogStore.getState().request?.returnTo).toBe("/dashboard/publish");
  });

  it("注册入口同样走全局弹窗并保留 returnTo，不跳转独立注册页", async () => {
    server.use(
      http.get("/internal/identity/actor", ANONYMOUS_ACTOR),
      http.get("/internal/identity/login/options", () =>
        HttpResponse.json({ methods: ["password"] }),
      ),
    );

    renderGate("/dashboard/publish");
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    useLoginDialogStore.setState({ request: null });
    await waitFor(() => expect(screen.getByRole("button", { name: "注册账号" })).toBeInTheDocument());

    screen.getByRole("button", { name: "注册账号" }).click();
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    expect(useLoginDialogStore.getState().request?.returnTo).toBe("/dashboard/publish");
    expect(screen.queryByTestId("protected-branch")).not.toBeInTheDocument();
  });

  it("returnTo 保留查询参数（资源类型/续编 id）", async () => {
    server.use(
      http.get("/internal/identity/actor", ANONYMOUS_ACTOR),
      http.get("/internal/identity/login/options", () =>
        HttpResponse.json({ methods: ["password"] }),
      ),
    );

    renderGate("/dashboard/publish?type=app&resourceId=app-1");
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    useLoginDialogStore.setState({ request: null });
    await waitFor(() => expect(screen.getByRole("button", { name: "立即登录" })).toBeInTheDocument());

    screen.getByRole("button", { name: "立即登录" }).click();
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    expect(useLoginDialogStore.getState().request?.returnTo).toBe("/dashboard/publish?type=app&resourceId=app-1");
  });

  it("已登录放行受保护分支，挂载既有轮廓且不触发写请求", async () => {
    const writeRequests: { method: string; url: string }[] = [];
    server.use(
      http.get("/internal/identity/actor", LOGGED_IN_ACTOR),
      http.post("/internal/portal/dashboard/publish", ({ request }) => {
        writeRequests.push({ method: request.method, url: request.url });
        return HttpResponse.json({ code: "SESSION_REQUIRED" }, { status: 401 });
      }),
    );

    renderGate("/dashboard/publish");

    await waitFor(() =>
      expect(screen.getByTestId("protected-branch")).toHaveTextContent("发布轮廓 /dashboard/publish"),
    );
    expect(writeRequests).toHaveLength(0);
    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});
