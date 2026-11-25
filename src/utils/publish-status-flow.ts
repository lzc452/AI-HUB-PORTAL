import type { PublishStatus } from "@/types";

/**
 * 提交后审核状态时间线解析。
 *
 * 主流程对齐本机后端状态机（portal.service transition）：
 * draft → in_review → approved → published；withdrawn 可由
 * published/in_review/approved 回退，archived 为终态，二者不进主流程节点。
 *
 * 仅按当前状态标记「已到达 / 当前 / 待推进」：本机草稿/版本/提交读模型不含
 * 审核历史事件与时间戳，因此不展示进度日期、审核时长，也不推断通过结论。
 */
export const PUBLISH_FLOW_STEPS = [
  "draft",
  "in_review",
  "approved",
  "published",
] as const;

export type FlowNodeState = "reached" | "current" | "pending";

export interface FlowNode {
  status: (typeof PUBLISH_FLOW_STEPS)[number];
  state: FlowNodeState;
}

const FLOW_RANK: Record<(typeof PUBLISH_FLOW_STEPS)[number], number> = {
  draft: 0,
  in_review: 1,
  approved: 2,
  published: 3,
};

const MAIN_STATUSES = new Set<string>(PUBLISH_FLOW_STEPS);
const SIDE_STATUSES: readonly PublishStatus[] = ["withdrawn", "archived"];

export interface PublishFlowView {
  nodes: FlowNode[];
  /** 主流程之外的旁支状态（已下架 / 已归档）；主流程节点不据此推断进度。 */
  sideStatus: PublishStatus | null;
  /** 状态为空或不在本机枚举内：回落中性空态，不渲染已到达节点。 */
  unknown: boolean;
}

function pendingNodes(): FlowNode[] {
  return PUBLISH_FLOW_STEPS.map((status) => ({ status, state: "pending" }));
}

export function describePublishFlow(status: string | null | undefined): PublishFlowView {
  if (status === null || status === undefined || status === "") {
    return { nodes: pendingNodes(), sideStatus: null, unknown: true };
  }
  if (!MAIN_STATUSES.has(status)) {
    const sideStatus = (SIDE_STATUSES as readonly string[]).includes(status)
      ? (status as PublishStatus)
      : null;
    return { nodes: pendingNodes(), sideStatus, unknown: sideStatus === null };
  }
  const rank = FLOW_RANK[status as keyof typeof FLOW_RANK];
  return {
    nodes: PUBLISH_FLOW_STEPS.map((step, index) => ({
      status: step,
      state:
        index < rank ? "reached" : index === rank ? "current" : "pending",
    })),
    sideStatus: null,
    unknown: false,
  };
}
