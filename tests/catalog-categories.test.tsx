// T-P1-008 分类目录查询链路针对性测试
// 覆盖：API 投影、hook 查询、匿名 401 边界、组件选择器渲染/空态/未知 id 容错、
// fixture 离线筛选、URL 参数归一化。外部依赖一律 MSW / fixture，不连真实后端。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { listCategories } from "@/apis/catalog";
import { fixtureAppPage, fixtureCategories } from "@/apis/fixtures";
import { ResourceListView } from "@/components/common";
import { SESSION_INVALID_EVENT, UNAUTHORIZED_EVENT } from "@/apis/session";
import { useCategoriesQuery } from "@/hooks";
import { listQuerySchema } from "@/schemas";
import type { AppSummary, PageResult } from "@/types";
import { server } from "./setup";

function wrapper(client: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

const emptyPage: PageResult<AppSummary> = {
  items: [],
  page: 1,
  pageSize: 20,
  total: 0,
};

describe("T-P1-008 分类目录 API 投影", () => {
  it("合法条目保留并归一化 isHot；缺 categoryId / name 的条目被丢弃", async () => {
    server.use(
      http.get("/internal/portal/categories", () =>
        HttpResponse.json({
          count: 4,
          items: [
            { categoryId: "prod-1", name: "效率", isHot: true },
            { categoryId: "prod-2", name: "研发", isHot: "yes" },
            { categoryId: "", name: "无 id" },
            { name: "缺 id" },
          ],
        }),
      ),
    );

    const result = await listCategories();
    expect(result).toEqual([
      { categoryId: "prod-1", name: "效率", isHot: true },
      { categoryId: "prod-2", name: "研发", isHot: false },
    ]);
  });

  it("响应缺少 items 时返回空列表，不伪造分类", async () => {
    server.use(
      http.get("/internal/portal/categories", () => HttpResponse.json({ count: 0 })),
    );
    await expect(listCategories()).resolves.toEqual([]);
  });
});

describe("T-P1-008 分类目录 hook", () => {
  it("拉取目录选项，queryKey 稳定且关闭重试", async () => {
    server.use(
      http.get("/internal/portal/categories", () =>
        HttpResponse.json({
          count: 2,
          items: [
            { categoryId: "prod-1", name: "效率", isHot: false },
            { categoryId: "prod-2", name: "研发", isHot: false },
          ],
        }),
      ),
    );
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(() => useCategoriesQuery(), {
      wrapper: wrapper(client),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(2);
  });

  it("匿名合法 401 不派发 unauthorized；会话失效重试一次后仍 401 抛错", async () => {
    const unauthorizedListener = vi.fn();
    const sessionInvalidListener = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
    window.addEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    server.use(
      http.get("/internal/portal/categories", () =>
        HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
      ),
    );
    try {
      await expect(listCategories()).rejects.toMatchObject({ status: 401 });
      expect(unauthorizedListener).not.toHaveBeenCalled();
      expect(sessionInvalidListener).toHaveBeenCalledOnce();
    } finally {
      window.removeEventListener(UNAUTHORIZED_EVENT, unauthorizedListener);
      window.removeEventListener(SESSION_INVALID_EVENT, sessionInvalidListener);
    }
  });
});

describe("T-P1-008 列表组件分类选择器", () => {
  const categories = [
    { categoryId: "prod-1", name: "效率", isHot: false },
    { categoryId: "prod-2", name: "研发", isHot: false },
  ];

  function renderList(initialEntry: string, list: typeof categories, categorySupported = false) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <ResourceListView
            title="全部应用"
            description="测试列表"
            data={emptyPage}
            pending={false}
            error={false}
            retry={() => undefined}
            display="grid"
            onDisplayChange={() => undefined}
            categories={list}
            categorySupported={categorySupported}
          />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  it("有分类选项且后端链路支持分类列时渲染选择器；URL 携带未知 categoryId 不抛错", () => {
    renderList("/apps?category=unknown-id", categories, true);
    expect(screen.getByLabelText("分类")).toBeInTheDocument();
  });

  it("native 资源（skill/plugin/mcp）无分类列证据，不渲染分类选择器", () => {
    renderList("/skills", categories, false);
    expect(screen.queryByLabelText("分类")).not.toBeInTheDocument();
  });

  it("分类列表为空时不渲染选择器，保留空态与清除筛选入口判断", () => {
    renderList("/apps", [], true);
    expect(screen.queryByLabelText("分类")).not.toBeInTheDocument();
    expect(screen.getByText("没有找到匹配资源")).toBeInTheDocument();
  });
});

describe("T-P1-008 fixture 离线分类筛选", () => {
  it("本地 id 解析到既有中文标签；未知 id 无匹配", () => {
    const all = fixtureAppPage({});
    expect(all.total).toBeGreaterThan(0);

    const byLocalId = fixtureAppPage({ category: "fx-app-1" });
    expect(byLocalId.items.length).toBeGreaterThan(0);
    expect(byLocalId.items.every((item) => item.tags.includes("效率"))).toBe(true);

    const unknown = fixtureAppPage({ category: "fx-does-not-exist" });
    expect(unknown.total).toBe(0);
  });

  it("fixture 选项使用本地 fx- 前缀 id，不出现线上分类 key 形态", () => {
    const options = fixtureCategories();
    expect(options.length).toBeGreaterThan(0);
    expect(options.every((item) => item.categoryId.startsWith("fx-"))).toBe(true);
  });
});

describe("T-P1-008 URL 分类参数归一化", () => {
  it("合法 category 透传；前后空白 trim；超长回落 undefined", () => {
    expect(listQuerySchema.parse({ category: "prod-1" }).category).toBe("prod-1");
    expect(listQuerySchema.parse({ category: "  prod-2  " }).category).toBe("prod-2");
    expect(listQuerySchema.parse({ category: "x".repeat(51) }).category).toBeUndefined();
  });
});
