// T-P3-018 技能/资源列表搜索、分类、排序、分页与视图切换回归。
// 覆盖：schema 白名单与非法回落、q/query 别名、列表请求参数投影、
// native 资源不渲染分类控件、列表/卡片视图切换、空态清除筛选；
// source / API Key 维度无后端列证据，不注册对应请求控件。
// 外部依赖一律 MSW；不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { listApps } from "@/apis";
import { ResourceListView } from "@/components/common";
import { listQuerySchema, parseListQueryParams } from "@/schemas";
import type { AppSummary, CategorySummary, PageResult, ResourceSummary } from "@/types";
import { server } from "./setup";

function summary(id: string, name: string): ResourceSummary {
  return {
    id,
    type: "skill",
    name,
    slug: id,
    href: `/skills/E1001/${id}`,
    description: `${name} 摘要`,
    iconUrl: null,
    owner: { employeeId: "E1001", displayName: "林知行", avatarUrl: null, departmentName: null },
    tags: [],
    stars: 3,
    updatedAt: "2026-08-26T08:00:00.000Z",
    status: "published",
    isStarred: false,
  };
}

const filledPage: PageResult<ResourceSummary> = {
  items: [summary("skill-1", "需求拆解专家"), summary("skill-2", "数据报告润色")],
  page: 1,
  pageSize: 24,
  total: 2,
};

const emptyPage: PageResult<AppSummary> = { items: [], page: 1, pageSize: 24, total: 0 };

function renderList(
  initialEntry: string,
  data: PageResult<ResourceSummary>,
  options: { categorySupported?: boolean; categories?: CategorySummary[] } = {},
) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <ResourceListView
          title="全部技能"
          description="测试列表"
          data={data}
          pending={false}
          error={false}
          retry={() => undefined}
          display="list"
          onDisplayChange={() => undefined}
          categories={options.categories ?? []}
          categorySupported={options.categorySupported ?? false}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("T-P3-018 列表 URL 参数归一化", () => {
  it("后端白名单排序值原样通过；trending/newest/非法值回落 score", () => {
    for (const value of ["score", "updated_at", "stars", "downloads", "installs", "latest", "name"]) {
      expect(listQuerySchema.parse({ sortBy: value }).sortBy).toBe(value);
    }
    for (const illegal of ["trending", "newest", "bogus", ""]) {
      expect(listQuerySchema.parse({ sortBy: illegal }).sortBy).toBe("score");
    }
  });

  it("q 优先；旧 query 别名兼容；非法分页与越界页大小回落默认值", () => {
    expect(parseListQueryParams(new URLSearchParams("q=会议&query=旧词")).q).toBe("会议");
    expect(parseListQueryParams(new URLSearchParams("query=旧词")).q).toBe("旧词");
    expect(listQuerySchema.parse({ page: "0" }).page).toBe(1);
    expect(listQuerySchema.parse({ page: "abc" }).page).toBe(1);
    expect(listQuerySchema.parse({ pageSize: "1000" }).pageSize).toBe(24);
    expect(listQuerySchema.parse({ pageSize: "0" }).pageSize).toBe(24);
  });

  it("分类去空白；超长回落 undefined", () => {
    expect(listQuerySchema.parse({ category: "  fx-1  " }).category).toBe("fx-1");
    expect(listQuerySchema.parse({ category: "x".repeat(51) }).category).toBeUndefined();
  });
});

describe("T-P3-018 列表请求参数投影", () => {
  it("发出 q / category / 合法 sortBy / 分页参数；不再携带旧 query 别名", async () => {
    const holder: { url: URL | null } = { url: null };
    server.use(
      http.get("/internal/portal/apps", ({ request }) => {
        holder.url = new URL(request.url);
        return HttpResponse.json({ items: [], total: 0, page: 2, pageSize: 24 });
      }),
    );

    await listApps({ q: "合同", category: "fx-app-1", sortBy: "updated_at", page: 2, pageSize: 24 });

    expect(holder.url).not.toBeNull();
    if (!holder.url) throw new Error("未捕获列表请求");
    const url = holder.url;
    expect(url.searchParams.get("q")).toBe("合同");
    expect(url.searchParams.get("category")).toBe("fx-app-1");
    expect(url.searchParams.get("sortBy")).toBe("updated_at");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("pageSize")).toBe("24");
    expect(url.searchParams.has("query")).toBe(false);
  });
});

describe("T-P3-018 列表控件与证据边界", () => {
  const categories = [{ categoryId: "fx-app-1", name: "效率", isHot: false }];

  it("native 资源无分类列证据：不渲染分类选择器，也不注册来源 / API Key 控件", () => {
    renderList("/skills", filledPage, { categories });
    expect(screen.queryByLabelText("分类")).not.toBeInTheDocument();
    expect(screen.queryByText("所有来源")).not.toBeInTheDocument();
    expect(screen.queryByText("不限 API Key")).not.toBeInTheDocument();
  });

  it("app 链路支持分类：渲染分类选择器；空态保留清除筛选入口", () => {
    renderList("/apps?category=fx-app-1", emptyPage, { categorySupported: true, categories });
    expect(screen.getByLabelText("分类")).toBeInTheDocument();
    expect(screen.getByText("清除筛选")).toBeInTheDocument();
  });

  it("列表 / 卡片视图切换写入 data-view 标识", () => {
    function Controlled() {
      const [display, setDisplay] = useState<"grid" | "list">("list");
      return (
        <ResourceListView
          title="全部技能"
          description="测试列表"
          data={filledPage}
          pending={false}
          error={false}
          retry={() => undefined}
          display={display}
          onDisplayChange={setDisplay}
        />
      );
    }
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={["/skills"]}>
          <Controlled />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    const region = screen.getByTestId("resource-state-region");
    expect(region.querySelector("[data-view]")).toHaveAttribute("data-view", "list");
    fireEvent.click(screen.getByRole("radio", { name: "卡片显示" }));
    expect(region.querySelector("[data-view]")).toHaveAttribute("data-view", "grid");
  });
});
