import { useQuery } from "@tanstack/react-query";
import { listCategories } from "@/apis/catalog";
import { catalogKeys } from "@/hooks/keys";

/**
 * 目录筛选选项查询（公开读，匿名也可拉取；401 处理对齐既有公开读边界）。
 * queryKey 集中在零运行时依赖的 @/hooks/keys。
 */
export function useCategoriesQuery() {
  return useQuery({
    queryKey: catalogKeys.categories,
    queryFn: listCategories,
    retry: false,
  });
}
