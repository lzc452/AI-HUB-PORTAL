import { z } from "zod";

/**
 * URL 查询参数解析。
 *
 * 这些 schema 直接消费 location.search，属于不可信输入：`?page=0`、`?page=abc`、
 * `?pageSize=1000` 这类手工或过期链接会让 z.coerce 抛 ZodError，
 * 而 useListUrlState 在渲染期调用 → 整页白屏。
 *
 * 约定：URL 参数解析只做「归一化」，不抛错，非法值一律回落到默认值；
 * 真正的用户输入校验由各自的业务 schema（如 publishDraftSchema）负责。
 */

/** 可被 URL 覆盖的分页参数：非法/越界时回落到 fallback，而不是抛错。 */
const pageNumber = (fallback: number) => z.coerce.number().int().min(1).catch(fallback);

const pageSizeNumber = (fallback: number) => z.coerce.number().int().min(1).max(100).catch(fallback);

/** 排序白名单与后端 PortalListSortBy 对齐；白名单外（trending/newest 等）回落 score。 */
const SORT_BY_VALUES = ["score", "updated_at", "stars", "downloads", "installs", "latest", "name"] as const;

export const listQuerySchema = z.object({
  // 注意：可选字段用 .optional().catch(undefined)——zod 4 的 .catch() 不接受 undefined，
  // 直接 .catch(undefined) 无法通过类型检查。
  q: z.string().trim().max(100).optional().catch(undefined),
  sortBy: z.enum(SORT_BY_VALUES).catch("score"),
  category: z.string().trim().max(50).optional().catch(undefined),
  page: pageNumber(1),
  pageSize: pageSizeNumber(24),
});

export const resourceTypeSchema = z.enum(["app", "skill", "plugin", "mcp"]);

/** 从 URLSearchParams 归一化出列表查询状态；缺省/非法值均已由 schema 兜底。 */
export function parseListQueryParams(params: URLSearchParams) {
  return listQuerySchema.parse({
    q: params.get("q") || params.get("query") || undefined,
    sortBy: params.get("sortBy") || undefined,
    category: params.get("category") || undefined,
    page: params.get("page") || undefined,
    pageSize: params.get("pageSize") || undefined,
  });
}
