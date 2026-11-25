import type { HomePayload, PageResult, ResourceDetail, ResourceSummary, ResourceType } from "@/types";

/**
 * 收藏（favorite）的乐观更新。
 *
 * 同一个资源会同时出现在多种缓存形态里，键前缀互不相同：
 * - 详情：  ["portal", type, "detail", …] → ResourceDetail { id, isStarred, stars }
 * - 列表：  ["portal", type, "list", query] → PageResult<ResourceSummary> { items: [] }
 * - 首页：  ["portal", "common", "home"]     → HomePayload { apps/skills/plugins/mcps: [] }
 *
 * 过去只用 `value?.id === id` 匹配：列表与首页缓存的顶层是 items/数组，没有 id，
 * 因此列表与首页的收藏状态从不乐观更新（要等 onSettled 重新拉取，界面有明显延迟）。
 * 这里按缓存形态分别打补丁，并把首页纳入同一事务。
 */

/** 资源在首页载荷中对应的字段名。 */
const homeCollectionKeys = {
  app: "apps",
  skill: "skills",
  plugin: "plugins",
  mcp: "mcps",
} as const satisfies Record<ResourceType, keyof HomePayload>;

/** 统一收敛的收藏态增量：+1/-1，且不允许降到负数。 */
function withFavorite(next: ResourceSummary, active: boolean): ResourceSummary {
  return {
    ...next,
    isStarred: active,
    stars: Math.max(0, next.stars + (active ? 1 : -1)),
  };
}

function isSameResource(item: { id: string }, id: string): boolean {
  return item.id === id;
}

function patchDetail(value: unknown, id: string, active: boolean): ResourceDetail | undefined {
  if (value === null || typeof value !== "object") return undefined;
  const detail = value as ResourceDetail;
  return isSameResource(detail, id)
    ? { ...detail, isStarred: active, stars: Math.max(0, detail.stars + (active ? 1 : -1)) }
    : undefined;
}

function patchList(value: unknown, id: string, active: boolean): PageResult<ResourceSummary> | undefined {
  if (value === null || typeof value !== "object") return undefined;
  const page = value as PageResult<ResourceSummary>;
  if (!Array.isArray(page.items) || !page.items.some((item) => isSameResource(item, id))) return undefined;
  return { ...page, items: page.items.map((item) => (isSameResource(item, id) ? withFavorite(item, active) : item)) };
}

function patchHome(value: unknown, type: ResourceType, id: string, active: boolean): HomePayload | undefined {
  if (value === null || typeof value !== "object") return undefined;
  const home = value as HomePayload;
  const key = homeCollectionKeys[type];
  const items = home[key];
  if (!Array.isArray(items) || !items.some((item) => isSameResource(item, id))) return undefined;
  return { ...home, [key]: items.map((item) => (isSameResource(item, id) ? withFavorite(item, active) : item)) };
}

/**
 * 对单个缓存条目套用收藏补丁；形态不匹配或不含该资源时返回 undefined（表示跳过）。
 */
export function patchFavoriteCache(entry: unknown, type: ResourceType, id: string, active: boolean): unknown {
  return patchDetail(entry, id, active) ?? patchList(entry, id, active) ?? patchHome(entry, type, id, active);
}
