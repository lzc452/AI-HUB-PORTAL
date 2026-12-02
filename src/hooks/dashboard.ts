import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPublishDraft,
  getDashboard,
  getDashboardComments,
  getDashboardStars,
  getPublishAppDraft,
  savePublishVersion,
  submitPublishDraft,
  updatePublishDraft,
  type DashboardCommentQuery,
} from "@/apis";
import { appKeys, commonKeys, dashboardKeys, resourceKeys } from "@/hooks/keys";
import type { PublishDraft } from "@/types";

// key 定义集中在零依赖的 @/hooks/keys，这里 re-export 以保持既有导入路径可用。
export { dashboardKeys } from "@/hooks/keys";

export const useDashboardQuery = () => useQuery({ queryKey: dashboardKeys.overview, queryFn: getDashboard });
export const useDashboardStarsQuery = (page: number, pageSize: number) => useQuery({ queryKey: dashboardKeys.stars(page, pageSize), queryFn: () => getDashboardStars(page, pageSize) });
export const useDashboardCommentsQuery = (query: DashboardCommentQuery) => useQuery({ queryKey: dashboardKeys.comments(query), queryFn: () => getDashboardComments(query) });
export const usePublishAppDraftQuery = (resourceId: string | null) =>
  useQuery({
    queryKey: dashboardKeys.appDraft(resourceId ?? ""),
    queryFn: () => getPublishAppDraft(resourceId!),
    enabled: Boolean(resourceId),
    retry: false,
  });

export class PublishFlowError extends Error {
  constructor(readonly cause: unknown, readonly resourceId: string) {
    super(cause instanceof Error ? cause.message : "发布流程失败");
    this.name = "PublishFlowError";
  }
}

export type PublishMutationInput = PublishDraft | { draft: PublishDraft; resourceId?: string };

export function usePublishMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: PublishMutationInput) => {
      const draft = "draft" in input ? input.draft : input;
      let resourceId = "draft" in input ? input.resourceId : undefined;
      try {
        if (!resourceId) resourceId = (await createPublishDraft(draft)).id;
        else await updatePublishDraft(resourceId, draft);
        if (draft.type !== "app") await savePublishVersion(resourceId, draft);
        return { resourceId, resource: await submitPublishDraft(draft.type, resourceId) };
      } catch (error) {
        if (resourceId) throw new PublishFlowError(error, resourceId);
        throw error;
      }
    },
    onSuccess: (_result, input) => {
      const draft = "draft" in input ? input.draft : input;
      client.invalidateQueries({ queryKey: dashboardKeys.all });
      client.invalidateQueries({ queryKey: appKeys.all });
      client.invalidateQueries({ queryKey: resourceKeys.root(draft.type) });
      client.invalidateQueries({ queryKey: commonKeys.home });
    },
  });
}
