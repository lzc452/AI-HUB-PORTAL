import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPortalNotificationSummary,
  listPortalNotifications,
  markAllPortalNotificationsRead,
  markPortalNotificationRead,
} from "@/apis";
import { notificationKeys } from "@/hooks/keys";
import { useCurrentActor } from "@/hooks/common";

// key 定义集中在零依赖的 @/hooks/keys，这里 re-export 以保持既有导入路径可用。
export { notificationKeys } from "@/hooks/keys";

const POLL_INTERVAL_MS = 30_000;

/**
 * 通知列表：仅登录后启用，且由调用方按需开启（铃铛下拉展开时）。
 *
 * 过去这里与未读数一样常驻 30s 轮询：头部只需要未读数，却为 5 条未读提示
 * 每 30 秒拉一次全量列表。改为按需拉取后，未读数仍保持实时，列表只在需要时请求。
 */
export function usePortalNotificationsList(enabled = true) {
  const actor = useCurrentActor();
  return useQuery({
    queryKey: notificationKeys.list,
    queryFn: listPortalNotifications,
    enabled: Boolean(actor.data) && enabled,
    staleTime: POLL_INTERVAL_MS,
    retry: false,
  });
}

/** 未读数：仅登录后启用，30s 轮询（无推送通道，轮询是唯一实时手段）；页面切到后台时暂停。 */
export function usePortalUnreadCount() {
  const actor = useCurrentActor();
  return useQuery({
    queryKey: notificationKeys.summary,
    queryFn: getPortalNotificationSummary,
    enabled: Boolean(actor.data),
    refetchInterval: POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
    retry: false,
  });
}

/** 通知相关写入（单条已读 / 全部已读）后统一失效列表与未读数。 */
function useInvalidateNotifications() {
  const client = useQueryClient();
  return () => {
    client.invalidateQueries({ queryKey: notificationKeys.list });
    client.invalidateQueries({ queryKey: notificationKeys.summary });
  };
}

export function useMarkPortalNotificationRead() {
  const onSuccess = useInvalidateNotifications();
  return useMutation({ mutationFn: markPortalNotificationRead, onSuccess });
}

export function useMarkAllPortalNotificationsRead() {
  const onSuccess = useInvalidateNotifications();
  return useMutation({ mutationFn: markAllPortalNotificationsRead, onSuccess });
}
