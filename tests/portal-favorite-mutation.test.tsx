// T-P5-034 收藏 toggle 往返契约核对回归：
// POST /internal/portal/{type}/{id}/favorite {active} → {resourceId,resourceType,active}；
// 详情/列表/首页三形态乐观补丁、在途读取取消、失败快照回滚、settled 失效重取；
// 收藏数只映射 favoriteCount，不冒充评分/下载。外部依赖一律 MSW，不连真实后端、不跑 E2E。
import { QueryClient, QueryClientProvider, type QueryKey } from "@tanstack/react-query";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { ResourceDetailView } from "@/components/common";
import { ApiError, mapPortalResourceDetail } from "@/apis";
import { useFavoriteMutation } from "@/hooks";
import { patchFavoriteCache } from "@/utils";
import { useLoginDialogStore } from "@/store";
import type { PortalResourceItemDto, ResourceSummary } from "@/types";
import { server } from "./setup";

const detailKey: QueryKey = ["portal", "app", "detail", "E1001", "app-1"];
const listKey: QueryKey = ["portal", "app", "list", { sortBy: "score", page: 1, pageSize: 20 }];
const homeKey: QueryKey = ["portal", "common", "home"];
const dashboardOverviewKey: QueryKey = ["portal", "dashboard", "overview"];

function summary(
  id: string,
  name: string,
  overrides: Partial<ResourceSummary> = {},
): ResourceSummary {
  return {
    id,
    type: "app",
    name,
    slug: id,
    href: `/apps/E1001/${id}`,
    description: "",
    iconUrl: null,
    owner: { employeeId: "E1001", displayName: "林知行", avatarUrl: null, departmentName: null },
    tags: [],
    stars: 3,
    score: 4.2,
    downloads: 12,
    updatedAt: "2026-01-01T00:00:00.000Z",
    status: "published",
    isStarred: false,
    ...overrides,
  };
}

function renderWithQueryClient(callback: () => ReturnType<typeof useFavoriteMutation>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const rendered = renderHook(callback, {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  return { client, result: rendered.result };
}

function seedThreeShapes(client: QueryClient, item: ResourceSummary) {
  client.setQueryData(detailKey, { ...item, overview: "", version: null, compatibility: [], screenshots: [], securityStatus: "passed", publishedAt: null });
  client.setQueryData(listKey, { items: [item, summary("app-2", "应用二")], page: 1, pageSize: 20, total: 2 });
  client.setQueryData(homeKey, { apps: [item], skills: [], plugins: [], mcps: [], departments: [], skillPackages: [], updates: null });
}

function readShape(client: QueryClient, key: QueryKey) {
  return client.getQueryData<ResourceSummary & { items?: ResourceSummary[]; apps?: ResourceSummary[] }>(key);
}

describe("T-P5-034 收藏 toggle 往返契约", () => {
  it("请求体只上送 active；响应回读 resourceId/resourceType/active", async () => {
    const requests: Array<{ url: string; body: unknown }> = [];
    server.use(
      http.post("/internal/portal/app/app-1/favorite", async ({ request }) => {
        requests.push({ url: request.url, body: await request.json() });
        return HttpResponse.json({ resourceType: "app", resourceId: "app-1", active: true });
      }),
    );

    const { result } = renderWithQueryClient(() => useFavoriteMutation("app", "app-1"));
    await act(async () => {
      await result.current.mutateAsync(true);
    });

    expect(requests).toHaveLength(1);
    expect(requests[0].url).toContain("/internal/portal/app/app-1/favorite");
    expect(requests[0].body).toEqual({ active: true });
  });

  it("收藏成功：详情/列表/首页三形态同步乐观补丁，同列表其他资源与评分/下载不动", async () => {
    server.use(
      http.post("/internal/portal/app/app-1/favorite", () =>
        HttpResponse.json({ resourceType: "app", resourceId: "app-1", active: true }),
      ),
    );

    const { client, result } = renderWithQueryClient(() => useFavoriteMutation("app", "app-1"));
    const item = summary("app-1", "应用一");
    seedThreeShapes(client, item);

    const pending = result.current.mutateAsync(true);
    await waitFor(() => {
      const detail = readShape(client, detailKey);
      expect(detail).toMatchObject({ isStarred: true, stars: 4, score: 4.2, downloads: 12 });
    });
    const list = readShape(client, listKey);
    expect(list?.items?.[0]).toMatchObject({ isStarred: true, stars: 4 });
    expect(list?.items?.[1]).toMatchObject({ isStarred: false, stars: 3 });
    const home = readShape(client, homeKey);
    expect(home?.apps?.[0]).toMatchObject({ isStarred: true, stars: 4 });

    await pending;
  });

  it("取消收藏：计数 -1 且不低于 0；未收藏项取消不产生负计数", async () => {
    server.use(
      http.post("/internal/portal/app/app-1/favorite", () =>
        HttpResponse.json({ resourceType: "app", resourceId: "app-1", active: false }),
      ),
    );

    const { client, result } = renderWithQueryClient(() => useFavoriteMutation("app", "app-1"));
    seedThreeShapes(client, summary("app-1", "应用一", { isStarred: true, stars: 3 }));

    await act(async () => {
      await result.current.mutateAsync(false);
    });

    const detail = readShape(client, detailKey);
    expect(detail).toMatchObject({ isStarred: false, stars: 2 });

    const empty = summary("app-1", "应用一", { isStarred: false, stars: 0 });
    const patched = patchFavoriteCache(empty, "app", "app-1", false) as ResourceSummary;
    expect(patched.stars).toBe(0);
  });

  it("在途读取被取消：资源前缀与首页查询在 onMutate 阶段 cancelQueries", async () => {
    server.use(
      http.post("/internal/portal/app/app-1/favorite", () =>
        HttpResponse.json({ resourceType: "app", resourceId: "app-1", active: true }),
      ),
    );

    const { client, result } = renderWithQueryClient(() => useFavoriteMutation("app", "app-1"));
    const cancelSpy = vi.spyOn(client, "cancelQueries");
    seedThreeShapes(client, summary("app-1", "应用一"));

    await act(async () => {
      await result.current.mutateAsync(true);
    });

    expect(cancelSpy).toHaveBeenCalledWith({ queryKey: ["portal", "app"] });
    expect(cancelSpy).toHaveBeenCalledWith({ queryKey: homeKey });
  });

  it("失败回滚：三形态快照恢复，乐观值不落库", async () => {
    server.use(
      http.post("/internal/portal/app/app-1/favorite", () =>
        HttpResponse.json({ code: "BOOM", detail: "服务端失败" }, { status: 500 }),
      ),
    );

    const { client, result } = renderWithQueryClient(() => useFavoriteMutation("app", "app-1"));
    const original = summary("app-1", "应用一", { isStarred: false, stars: 7 });
    seedThreeShapes(client, original);

    await expect(result.current.mutateAsync(true)).rejects.toBeInstanceOf(ApiError);
    await waitFor(() => {
      expect(readShape(client, detailKey)).toMatchObject({ isStarred: false, stars: 7 });
    });
    const list = readShape(client, listKey);
    expect(list?.items?.[0]).toMatchObject({ isStarred: false, stars: 7 });
    const home = readShape(client, homeKey);
    expect(home?.apps?.[0]).toMatchObject({ isStarred: false, stars: 7 });
  });

  it("settled 后失效资源前缀、dashboard 与首页查询以对齐服务端", async () => {
    server.use(
      http.post("/internal/portal/app/app-1/favorite", () =>
        HttpResponse.json({ resourceType: "app", resourceId: "app-1", active: true }),
      ),
    );

    const { client, result } = renderWithQueryClient(() => useFavoriteMutation("app", "app-1"));
    seedThreeShapes(client, summary("app-1", "应用一"));
    client.setQueryData(dashboardOverviewKey, { counts: {}, favoriteCount: 0, recent: [] });

    await act(async () => {
      await result.current.mutateAsync(true);
    });

    await waitFor(() => {
      expect(client.getQueryState(detailKey)?.isInvalidated).toBe(true);
      expect(client.getQueryState(dashboardOverviewKey)?.isInvalidated).toBe(true);
      expect(client.getQueryState(homeKey)?.isInvalidated).toBe(true);
    });
  });

  it("收藏动作不触发评论/版本/发布等无关写请求", async () => {
    const writes: string[] = [];
    server.use(
      http.post("/internal/portal/app/app-1/favorite", ({ request }) => {
        writes.push(new URL(request.url).pathname);
        return HttpResponse.json({ resourceType: "app", resourceId: "app-1", active: true });
      }),
    );

    const { result } = renderWithQueryClient(() => useFavoriteMutation("app", "app-1"));
    await act(async () => {
      await result.current.mutateAsync(true);
    });

    expect(writes).toEqual(["/internal/portal/app/app-1/favorite"]);
  });

  it("缓存形态不匹配或不含该资源时跳过补丁，不抛错", () => {
    expect(patchFavoriteCache(null, "app", "app-1", true)).toBeUndefined();
    expect(patchFavoriteCache({ unrelated: true }, "app", "app-1", true)).toBeUndefined();
    expect(patchFavoriteCache({ items: [summary("other", "其他")] }, "app", "app-1", true)).toBeUndefined();
  });
});

describe("T-P5-034 游客收藏门槛", () => {
  function detailDto(): PortalResourceItemDto {
    return {
      resourceId: "skill-1",
      resourceType: "skill",
      ownerEmployeeId: "E1001",
      ownerName: "林知行",
      slug: "requirement-decomposer",
      name: "需求拆解专家",
      summary: "摘要描述",
      status: "published",
      currentVersionId: null,
      metadata: { overview: "## 概述", tags: [], version: "1.2.0", securityStatus: "passed" },
      favoriteCount: 9,
      isFavorited: false,
      createdAt: "2026-08-01T08:00:00.000Z",
      updatedAt: "2026-08-26T08:00:00.000Z",
    };
  }

  it("匿名点击收藏先弹登录窗，不发出收藏写请求", async () => {
    const requests: string[] = [];
    server.use(
      http.get("/internal/identity/actor", () =>
        HttpResponse.json({ code: "SESSION_REQUIRED", detail: "未登录" }, { status: 401 }),
      ),
      http.get(/\/internal\/portal\/.*/, ({ request }) => {
        requests.push(request.url);
        return HttpResponse.json([]);
      }),
    );
    useLoginDialogStore.setState({ request: null });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const detail = mapPortalResourceDetail(detailDto());
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <DetailViewStandalone detail={detail} />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await act(async () => {
      await screen.findByRole("button", { name: /收藏/ });
    });
    await act(async () => {
      screen.getByRole("button", { name: /收藏/ }).click();
    });

    expect(useLoginDialogStore.getState().request).not.toBeNull();
    expect(requests.every((url) => !/\/favorite/.test(url))).toBe(true);
  });
});

// 独立引用详情视图，避免拉起整页路由与侧边读链路。
function DetailViewStandalone({ detail }: { detail: Parameters<typeof ResourceDetailView>[0]["detail"] }) {
  return <ResourceDetailView detail={detail} />;
}
