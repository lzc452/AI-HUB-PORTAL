import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";

// jsdom 未实现 requestAnimationFrame；GSAP 在卸载后可能还有待执行帧回调，
// 用 setTimeout 兜底，避免 teardown 后抛 ReferenceError 造成偶发非零退出。
if (typeof window.requestAnimationFrame !== "function") {
  window.requestAnimationFrame = (callback: FrameRequestCallback) =>
    Number(setTimeout(() => callback(performance.now()), 16));
  window.cancelAnimationFrame = (handle: number) => clearTimeout(handle);
}

// jsdom 未实现 matchMedia；GSAP ScrollTrigger 注册时会读取媒体查询，
// 提供最小桩让依赖动画的页面（如 HomePage）可在测试环境加载。
if (typeof window.matchMedia !== "function") {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

export const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());
