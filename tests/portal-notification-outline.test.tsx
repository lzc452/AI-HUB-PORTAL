// T-P5-036 通知面板与未读数轮廓回归：
// 空态、未读数、下拉最近 5 条、按需拉取、错误态、匿名门槛、无未触发写请求；
// 详情/设置页/已读回写契约未验证部分不在本套件补写。外部依赖一律 MSW。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { PortalHeader } from "@/components/common";
import NotificationsPage from "@/pages/dashboard/NotificationsPage";
import type { PortalNotificationRecord } from "@/apis";
import { useLoginDialogStore } from "@/store";
import { server } from "./setup";

const actor = {
  employeeId: "E1001",
  displayName: "林知行",
  roleCodes: ["employee"],
  permissions: ["notification.read"],
  departmentIds: ["dept-1"],
  primaryDepartmentId: "dept-1",
  sessionId: "session-1",
};

const notification = (
  id: string,
  overrides: Partial<PortalNotificationRecord> = {},
): PortalNotificationRecord => ({
  notificationId: id,
  recipientEmployeeId: "E1001",
  eventType: "application.review.decided",
  aggregateId: "app-1",
  idempotencyKey: `application.review.decided:app-1:E1001:${id}`,
  message: `通知 ${id}`,
  payload: { title: `标题 ${id}`, body: `正文 ${id}` },
  readAt: null,
  createdAt: "2026-08-28T08:00:00.000Z",
  ...overrides,
});

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
}

function wrapper(client: QueryClient) {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

beforeEach(() => {
  server.use(http.get("/internal/identity/actor", () => HttpResponse.json(actor)));
});

function captureRequests() {
  const requests: string[] = [];
  server.use(
    http.get("/internal/portal/notifications", ({ request }) => {
      requests.push(`${request.method} ${new URL(request.url).pathname}`);
      return HttpResponse.json([]);
    }),
    http.get("/internal/portal/notifications/summary", ({ request }) => {
      requests.push(`${request.method} ${new URL(request.url).pathname}`);
      return HttpResponse.json({ unreadCount: 0 });
    }),
    http.post(/\/internal\/portal\/notifications\/.*/, ({ request }) => {
      requests.push(`${request.method} ${new URL(request.url).pathname}`);
      return HttpResponse.json(notification("n-x"));
    }),
  );
  return requests;
}

describe("T-P5-036 通知列表空态与最近 5 条", () => {
  it("列表为空时页面渲染「暂无通知」空态", async () => {
    server.use(
      http.get("/internal/portal/notifications", () => HttpResponse.json([])),
      http.get("/internal/portal/notifications/summary", () =>
        HttpResponse.json({ unreadCount: 0 }),
      ),
    );

    render(<NotificationsPage />, { wrapper: wrapper(makeClient()) });

    expect(await screen.findByText("暂无通知")).toBeInTheDocument();
  });

  it("铃铛下拉只展示最近 5 条未读，其余进入查看全部", async () => {
    const records = Array.from({ length: 7 }, (_, index) => notification(`n-${index + 1}`));
    server.use(
      http.get("/internal/portal/notifications", () => HttpResponse.json(records)),
      http.get("/internal/portal/notifications/summary", () =>
        HttpResponse.json({ unreadCount: 7 }),
      ),
    );

    render(
      <MemoryRouter>
        <PortalHeader />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "退出登录" })).toBeInTheDocument(),
    );
    await act(async () => {
      screen.getByRole("button", { name: "通知" }).click();
    });

    await waitFor(() => expect(screen.getByText("标题 n-1")).toBeInTheDocument());
    for (const index of [1, 2, 3, 4, 5]) {
      expect(screen.getByText(`标题 n-${index}`)).toBeInTheDocument();
    }
    expect(screen.queryByText("标题 n-6")).not.toBeInTheDocument();
    expect(screen.queryByText("标题 n-7")).not.toBeInTheDocument();
  });

  it("下拉无未读时渲染「暂无新通知」", async () => {
    server.use(
      http.get("/internal/portal/notifications", () => HttpResponse.json([])),
      http.get("/internal/portal/notifications/summary", () =>
        HttpResponse.json({ unreadCount: 0 }),
      ),
    );

    render(
      <MemoryRouter>
        <PortalHeader />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "退出登录" })).toBeInTheDocument(),
    );
    await act(async () => {
      screen.getByRole("button", { name: "通知" }).click();
    });

    expect(await screen.findByText("暂无新通知")).toBeInTheDocument();
  });
});

describe("T-P5-036 按需拉取与请求边界", () => {
  it("铃铛收起时不拉取列表；展开后才请求列表，未读数常驻请求", async () => {
    const requests = captureRequests();

    render(
      <MemoryRouter>
        <PortalHeader />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() =>
      expect(requests).toContain("GET /internal/portal/notifications/summary"),
    );
    expect(requests).not.toContain("GET /internal/portal/notifications");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "退出登录" })).toBeInTheDocument(),
    );
    await act(async () => {
      screen.getByRole("button", { name: "通知" }).click();
    });

    await waitFor(() =>
      expect(requests).toContain("GET /internal/portal/notifications"),
    );
  });

  it("挂载与展开下拉不触发已读 / 全读等写请求", async () => {
    const requests = captureRequests();

    render(
      <MemoryRouter>
        <PortalHeader />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "退出登录" })).toBeInTheDocument(),
    );
    await act(async () => {
      screen.getByRole("button", { name: "通知" }).click();
    });
    await waitFor(() =>
      expect(requests).toContain("GET /internal/portal/notifications"),
    );

    expect(requests.some((entry) => entry.includes("/read"))).toBe(false);
  });

  it("列表加载失败进入错误态，重试后回到列表", async () => {
    let failOnce = true;
    server.use(
      http.get("/internal/portal/notifications", () => {
        if (failOnce) {
          return HttpResponse.json({ code: "BOOM", detail: "通知失败" }, { status: 500 });
        }
        return HttpResponse.json([notification("n-1")]);
      }),
      http.get("/internal/portal/notifications/summary", () =>
        HttpResponse.json({ unreadCount: 1 }),
      ),
    );

    render(<NotificationsPage />, { wrapper: wrapper(makeClient()) });

    expect(await screen.findByRole("alert")).toBeInTheDocument();

    failOnce = false;
    await act(async () => {
      screen.getByRole("button", { name: /重试/ }).click();
    });
    expect(await screen.findByText("标题 n-1")).toBeInTheDocument();
  });
});

describe("T-P5-036 匿名门槛", () => {
  it("匿名铃铛不拉取通知；点击先弹登录窗，不发通知请求", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/identity/actor", () =>
        HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
      ),
      http.get(/\/internal\/portal\/notifications.*/, ({ request }) => {
        requests.push(`${request.method} ${new URL(request.url).pathname}`);
        return HttpResponse.json([]);
      }),
    );
    const openSpy = vi.fn();
    useLoginDialogStore.setState({ openLoginDialog: openSpy } as never);

    render(
      <MemoryRouter>
        <PortalHeader />
      </MemoryRouter>,
      { wrapper: wrapper(makeClient()) },
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "通知" })).toBeInTheDocument(),
    );
    expect(requests).toEqual([]);

    await act(async () => {
      screen.getByRole("button", { name: "通知" }).click();
    });
    expect(openSpy).toHaveBeenCalled();
    expect(requests).toEqual([]);
  });
});
