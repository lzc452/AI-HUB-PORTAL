import { useQuery } from "@tanstack/react-query";
import { getContentPage } from "@/apis";
import { docsKeys } from "@/hooks/keys";
import type { ContentPageSlug } from "@/types";

// key 定义集中在零依赖的 @/hooks/keys，这里 re-export 以保持既有导入路径可用。
export { docsKeys } from "@/hooks/keys";
// 公开读端点：401 匿名重试已由 apiFetch 完成，retry:false 避免 React Query 重试叠加（匿名限流敏感）。
export const useContentPageQuery = (slug: ContentPageSlug) => useQuery({ queryKey: docsKeys.page(slug), queryFn: () => getContentPage(slug), retry: false });
