// T-P1-007 适配层边界针对性测试
// 覆盖：匿名合法 401（actor）不派发未登录 / 会话失效事件。
// 其余 401 分支（公开读会话失效重试一次、连续 401 不重试、写端点派发 unauthorized）
// 见 tests/portal.test.tsx 既有套件，本文件不重复断言。
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import {
  getCurrentActor,
  SESSION_INVALID_EVENT,
  UNAUTHORIZED_EVENT,
} from "@/apis";
import { server } from "./setup";

describe("Portal adapter boundary (T-P1-007)", () => {
  it("actor 匿名合法 401 不派发 portal:unauthorized 或 portal:session-invalid 事件", async () => {
    const unauthorizedListener = vi.fn();
    const sessionInvalidListener = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
    window.addEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    server.use(
      http.get("/internal/identity/actor", () =>
        HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
      ),
    );
    try {
      await expect(getCurrentActor()).rejects.toMatchObject({
        status: 401,
        code: "SESSION_REQUIRED",
      });
      expect(unauthorizedListener).not.toHaveBeenCalled();
      expect(sessionInvalidListener).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
      window.removeEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    }
  });
});
