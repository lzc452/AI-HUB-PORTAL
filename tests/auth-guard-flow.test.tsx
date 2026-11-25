import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { StrictMode } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import {
  favoriteResource,
  getCurrentActor,
  handleSessionInvalid,
  handleUnauthorized,
  SESSION_INVALID_EVENT,
  UNAUTHORIZED_EVENT,
} from "@/apis";
import { commonKeys, useCurrentActor, useRequireLogin } from "@/hooks";
import { LoginDialog } from "@/components/auth/LoginDialog";
import { AuthGuard } from "@/router/guards";
import { useLoginDialogStore } from "@/store";
import { server } from "./setup";

function LocationProbe() {
  const location = useLocation();
  return <output>{`${location.pathname}${location.search}${location.hash}`}</output>;
}

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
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

describe("T-P2-009 游客动作登录守卫", () => {
  it("匿名浏览：actor 401 是合法状态，不派发事件、不打开弹窗", async () => {
    useLoginDialogStore.setState({ request: null });
    const unauthorizedListener = vi.fn();
    const sessionInvalidListener = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
    window.addEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    server.use(http.get("/internal/identity/actor", ANONYMOUS_ACTOR));

    try {
      await expect(getCurrentActor()).rejects.toMatchObject({ status: 401 });
      expect(unauthorizedListener).not.toHaveBeenCalled();
      expect(sessionInvalidListener).not.toHaveBeenCalled();
      expect(useLoginDialogStore.getState().request).toBeNull();
    } finally {
      window.removeEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
      window.removeEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    }
  });

  it("主动写动作 401 走 portal:unauthorized，不派发 session-invalid", async () => {
    const unauthorizedListener = vi.fn();
    const sessionInvalidListener = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
    window.addEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    server.use(
      http.post("/internal/portal/app/app-1/favorite", () =>
        HttpResponse.json({ code: "SESSION_EXPIRED", detail: "会话已过期" }, { status: 401 }),
      ),
    );

    try {
      await expect(favoriteResource("app", "app-1", true)).rejects.toMatchObject({ status: 401 });
      expect(unauthorizedListener).toHaveBeenCalledTimes(1);
      expect(sessionInvalidListener).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
      window.removeEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    }
  });

  it("handleSessionInvalid 只失效 actor 查询，不打开登录弹窗", () => {
    useLoginDialogStore.setState({ request: null });
    const invalidateQueries = vi.fn().mockResolvedValue(undefined);

    handleSessionInvalid({ invalidateQueries });

    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: commonKeys.actor });
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("handleUnauthorized 首次触发打开弹窗；弹窗已开时保留原 onSuccess/returnTo，不二次覆盖", () => {
    useLoginDialogStore.setState({ request: null });
    const invalidateQueries = vi.fn().mockResolvedValue(undefined);

    handleUnauthorized({ invalidateQueries });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: commonKeys.actor });
    expect(useLoginDialogStore.getState().request).toMatchObject({ returnTo: "/" });

    const onSuccess = vi.fn();
    useLoginDialogStore.setState({ request: { returnTo: "/apps", onSuccess, dingTalkComplete: false } });
    handleUnauthorized({ invalidateQueries });

    expect(useLoginDialogStore.getState().request).toMatchObject({ returnTo: "/apps", onSuccess });
  });

  it("登录成功后补发原动作 onSuccess，关闭弹窗并跳回 returnTo", async () => {
    useLoginDialogStore.setState({ request: null });
    const onSuccess = vi.fn();
    server.use(
      http.get("/internal/identity/login/options", () => HttpResponse.json({ methods: ["dingtalk_sso"] })),
      http.post("/internal/identity/login/dingtalk/complete", () =>
        HttpResponse.json({
          actor: {
            employeeId: "E1001",
            displayName: "林知行",
            roleCodes: ["employee"],
            departmentIds: ["dept-1"],
            primaryDepartmentId: "dept-1",
            sessionId: "session-1",
          },
          session: {
            sessionId: "session-1",
            employeeId: "E1001",
            deviceLabel: "browser",
            expiresAt: new Date(Date.now() + 60_000).toISOString(),
            revokedAt: null,
          },
        }, { status: 201 }),
      ),
    );
    useLoginDialogStore.setState({ request: { returnTo: "/dashboard", onSuccess, dingTalkComplete: true } });
    const client = makeClient();

    render(
      <StrictMode>
        <QueryClientProvider client={client}>
          <MemoryRouter initialEntries={["/"]}>
            <Routes>
              <Route path="/" element={<LocationProbe />} />
              <Route path="/dashboard" element={<LocationProbe />} />
            </Routes>
            <LoginDialog />
          </MemoryRouter>
        </QueryClientProvider>
      </StrictMode>,
    );

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(useLoginDialogStore.getState().request).toBeNull();
    await waitFor(() => expect(screen.getByText("/dashboard")).toBeInTheDocument());
  });

  it("未登录访问受保护路由展示拦截文案并自动打开登录弹窗", async () => {
    useLoginDialogStore.setState({ request: null });
    server.use(
      http.get("/internal/identity/actor", ANONYMOUS_ACTOR),
      http.get("/internal/identity/login/options", () => HttpResponse.json({ methods: ["password"] })),
    );
    const client = makeClient();

    render(
      <StrictMode>
        <QueryClientProvider client={client}>
          <MemoryRouter initialEntries={["/dashboard"]}>
            <Routes>
              <Route element={<AuthGuard />}>
                <Route path="/dashboard" element={<LocationProbe />} />
              </Route>
            </Routes>
            <LoginDialog />
          </MemoryRouter>
        </QueryClientProvider>
      </StrictMode>,
    );

    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    useLoginDialogStore.setState({ request: null });
    await waitFor(() => expect(screen.getByRole("heading", { name: "需要登录才能访问" })).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "立即登录" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "注册账号" })).toBeInTheDocument();
    useLoginDialogStore.setState({ request: null });
  });

  it("useRequireLogin 未登录暂缓动作并挂起补发回调，已登录直接执行动作", async () => {
    server.use(http.get("/internal/identity/actor", ANONYMOUS_ACTOR));
    const anonymous = makeClient();
    const anonymousRender = renderHook(() => useRequireLogin(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={anonymous}>{children}</QueryClientProvider>
      ),
    });
    await waitFor(() => expect(anonymous.getQueryState(commonKeys.actor)?.status).toBe("error"));

    const deferred = vi.fn();
    act(() => { anonymousRender.result.current(deferred); });
    expect(useLoginDialogStore.getState().request?.onSuccess).toBe(deferred);
    expect(deferred).not.toHaveBeenCalled();
    useLoginDialogStore.setState({ request: null });

    server.use(http.get("/internal/identity/actor", LOGGED_IN_ACTOR));
    const loggedIn = makeClient();
    const loggedInRender = renderHook(() => useRequireLogin(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={loggedIn}>{children}</QueryClientProvider>
      ),
    });
    await waitFor(() => expect(loggedIn.getQueryState(commonKeys.actor)?.status).toBe("success"));

    const direct = vi.fn();
    act(() => { loggedInRender.result.current(direct); });
    expect(direct).toHaveBeenCalledTimes(1);
    expect(useLoginDialogStore.getState().request).toBeNull();
  });

  it("useCurrentActor 匿名 401 后降级为未登录视图，不触发弹窗", async () => {
    useLoginDialogStore.setState({ request: null });
    server.use(http.get("/internal/identity/actor", ANONYMOUS_ACTOR));
    const client = makeClient();

    function ActorProbe() {
      const actor = useCurrentActor();
      return (
        <output data-testid="actor-state">
          {actor.isPending ? "pending" : actor.isError ? "anonymous" : actor.data?.employeeId ?? "no-data"}
        </output>
      );
    }

    render(
      <QueryClientProvider client={client}>
        <ActorProbe />
      </QueryClientProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("actor-state")).toHaveTextContent("anonymous"));
    expect(useLoginDialogStore.getState().request).toBeNull();
  });
});
