import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { createResourceComment, favoriteResource, getCurrentActor, getHome, listResourceComments, listResourceVersions, logout } from "@/apis";
import { parseListQueryParams } from "@/schemas";
import { patchFavoriteCache } from "@/utils";
import type { ListQuery, PortalCommentSort, ResourceType } from "@/types";

export const commonKeys = {
  actor: ["portal", "common", "actor"] as const,
  home: ["portal", "common", "home"] as const,
  comments: (type: ResourceType, id: string, sort?: string) => ["portal", "common", "comments", type, id, sort ?? "default"] as const,
  versions: (type: ResourceType, id: string) => ["portal", "common", "versions", type, id] as const,
};

export function useCurrentActor() {
  return useQuery({ queryKey: commonKeys.actor, queryFn: getCurrentActor, retry: false });
}

export function useHomeQuery() {
  // 公开读端点：401 匿名重试已由 apiFetch 完成，retry:false 避免 React Query 重试叠加（匿名限流敏感）。
  return useQuery({ queryKey: commonKeys.home, queryFn: getHome, retry: false });
}

/** 退出登录：注销服务端会话后清空缓存并回到门户首页。 */
export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      client.clear();
      window.location.assign("/");
    },
  });
}

export function useListUrlState() {
  const [params, setParams] = useSearchParams();
  const query: ListQuery = parseListQueryParams(params);
  const update = (patch: Partial<Record<keyof ListQuery, string | number | undefined>>) => {
    setParams((current) => {
      Object.entries(patch).forEach(([key, value]) => value === undefined || value === "" ? current.delete(key) : current.set(key, String(value)));
      if (!("page" in patch)) current.set("page", "1");
      return current;
    }, { replace: true });
  };
  return { query, update };
}

export function useResourceComments(type: ResourceType, id: string, sort?: PortalCommentSort) {
  // 公开读端点：401 匿名重试已由 apiFetch 完成，retry:false 避免重试叠加。
  return useQuery({
    queryKey: commonKeys.comments(type, id, sort),
    queryFn: () => listResourceComments(type, id, sort),
    enabled: Boolean(id),
    retry: false,
  });
}

/** 版本历史仅 skill/plugin/mcp 接入；app 走草稿/审核域，不调用本端点。 */
export function useResourceVersions(type: ResourceType, id: string) {
  return useQuery({
    queryKey: commonKeys.versions(type, id),
    queryFn: () => listResourceVersions(type, id),
    enabled: Boolean(id) && type !== "app",
    retry: false,
  });
}

export function useCreateComment(type: ResourceType, id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ body, parentCommentId }: { body: string; parentCommentId: string | null }) => createResourceComment(type, id, body, parentCommentId),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: commonKeys.comments(type, id) });
      client.invalidateQueries({ queryKey: ["portal", "dashboard", "comments"] });
    },
  });
}

/**
 * 收藏切换：先在详情/列表/首页三类缓存上乐观更新，失败回滚，成功后按失效重取对齐服务端。
 * 缓存形态与首页字段映射见 utils/favorite.ts。
 */
export function useFavoriteMutation(type: ResourceType, id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (active: boolean) => favoriteResource(type, id, active),
    onMutate: async (active) => {
      // 取消在途读取，避免旧响应覆盖乐观值；同时快照用于回滚。
      await Promise.all([
        client.cancelQueries({ queryKey: ["portal", type] }),
        client.cancelQueries({ queryKey: commonKeys.home }),
      ]);
      const targets = [
        ...client.getQueriesData({ queryKey: ["portal", type] }),
        ...client.getQueriesData({ queryKey: commonKeys.home }),
      ];
      const snapshots = targets.filter(([, value]) => value !== undefined);
      snapshots.forEach(([key, value]) => {
        const next = patchFavoriteCache(value, type, id, active);
        if (next !== undefined) client.setQueryData(key, next);
      });
      return snapshots;
    },
    onError: (_error, _active, snapshots) => {
      snapshots?.forEach(([key, value]) => client.setQueryData(key, value));
    },
    onSettled: () => {
      client.invalidateQueries({ queryKey: ["portal", type] });
      client.invalidateQueries({ queryKey: ["portal", "dashboard"] });
      client.invalidateQueries({ queryKey: commonKeys.home });
    },
  });
}
