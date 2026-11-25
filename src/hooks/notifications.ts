import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getPortalNotificationSummary,
  listPortalNotifications,
  markAllPortalNotificationsRead,
  markPortalNotificationRead,
} from "@/apis";
import { useCurrentActor } from "@/hooks/common";

export const notificationKeys = {
  list: ["portal", "notifications", "list"] as const,
  summary: ["portal", "notifications", "summary"] as const,
};

const POLL_INTERVAL_MS = 30_000;

/**
 * 通知列表：仅登录后启用，且由调用方按需开启（铃铛下拉展开时）。
 * 全量列表不常驻轮询；未读数由独立 summary 查询保持刷新。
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
