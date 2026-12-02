import { useQuery } from "@tanstack/react-query";
import { getMcp, getPlugin, listMcps, listPlugins } from "@/apis";
import { sourceKeys } from "@/hooks/keys";
import type { ListQuery } from "@/types";

// key 定义集中在零依赖的 @/hooks/keys，这里 re-export 以保持既有导入路径可用。
export { sourceKeys } from "@/hooks/keys";

// 公开读端点：401 匿名重试已由 apiFetch 完成，retry:false 避免 React Query 重试叠加（匿名限流敏感）。
export const usePluginsQuery = (query: ListQuery) => useQuery({ queryKey: sourceKeys.plugins(query), queryFn: () => listPlugins(query), retry: false });
export const usePluginQuery = (userId: string, slug: string) => useQuery({ queryKey: sourceKeys.plugin(userId, slug), queryFn: () => getPlugin(userId, slug), retry: false });
export const useMcpsQuery = (query: ListQuery) => useQuery({ queryKey: sourceKeys.mcps(query), queryFn: () => listMcps(query), retry: false });
export const useMcpQuery = (slug: string) => useQuery({ queryKey: sourceKeys.mcp(slug), queryFn: () => getMcp(slug), retry: false });
