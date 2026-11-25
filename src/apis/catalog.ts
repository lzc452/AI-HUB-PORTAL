import { apiFetch, useFixtures } from "@/apis/common";
import { fixtureCategories } from "@/apis/fixtures";
import type { CategorySummary } from "@/types";

/** 目录条目 wire 字段（适配层宽容投影：缺 id / 名的条目丢弃，不伪造分类）。 */
interface CategoryItemDto {
  categoryId?: unknown;
  name?: unknown;
  isHot?: unknown;
}

/** `GET /internal/portal/categories` 响应：`count = items.length`，仅返回本机启用项。 */
interface CategoryListResponseDto {
  count?: number;
  items?: CategoryItemDto[];
}

function toCategorySummary(item: CategoryItemDto): CategorySummary | undefined {
  const categoryId = typeof item.categoryId === "string" ? item.categoryId.trim() : "";
  const name = typeof item.name === "string" ? item.name.trim() : "";
  if (!categoryId || !name) return undefined;
  return { categoryId, name, isHot: item.isHot === true };
}

/**
 * 拉取目录筛选选项。
 *
 * 公开读端点：401 匿名重试由 apiFetch 完成；生产失败时 hook 返回错误态，
 * 页面隐藏选择器，不回退、不伪造静态分类。fixture 分支仅用于 dev / 测试离线态。
 */
export async function listCategories(): Promise<CategorySummary[]> {
  if (useFixtures) return fixtureCategories();
  const result = await apiFetch<CategoryListResponseDto>(
    "/internal/portal/categories",
    {},
    { allowAnonymousRetry: true },
  );
  const items = Array.isArray(result?.items) ? result.items : [];
  return items
    .map(toCategorySummary)
    .filter((item): item is CategorySummary => item !== undefined);
}
