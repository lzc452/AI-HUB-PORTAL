import { copy, publishStatusLabels, statusTone } from "@/apis/static-data";
import { describePublishFlow } from "@/utils";
import type { PublishStatus } from "@/types";

type FlowNodeState = "reached" | "current" | "pending";

const NODE_DOT: Record<FlowNodeState, string> = {
  reached: "bg-emerald-200 text-emerald-700",
  current: "bg-violet-200 text-violet-700",
  pending: "bg-slate-200 text-slate-500",
};

const NODE_CAPTION: Record<FlowNodeState, string> = {
  reached: copy.publish.flowReached,
  current: copy.publish.flowCurrent,
  pending: copy.publish.flowPending,
};

/**
 * 提交后审核状态时间线。
 * 只读当前状态派生节点，不发请求、不展示时间戳、不提供审核操作按钮；
 * 旁支状态（已下架 / 已归档）以徽标展示，非法或空状态回落中性空态。
 */
export function PublishStatusTimeline({ status }: { status: PublishStatus | null }) {
  const flow = describePublishFlow(status);

  if (flow.unknown) {
    return <p className="mx-auto max-w-md text-xs text-muted-foreground">{copy.publish.flowUnknown}</p>;
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-3 text-left">
      <p className="text-xs font-semibold text-muted-foreground">{copy.publish.flowTitle}</p>
      <ol className="space-y-2.5">
        {flow.nodes.map((node) => (
          <li className="flex items-center gap-3 text-sm" key={node.status}>
            <span
              className={`grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold ${NODE_DOT[node.state]}`}
            >
              {node.state === "current" ? "●" : node.state === "reached" ? "✓" : "○"}
            </span>
            <span className={node.state === "current" ? "font-semibold" : "text-muted-foreground"}>
              {publishStatusLabels[node.status]}
            </span>
            <span className="ml-auto text-xs text-muted-foreground">{NODE_CAPTION[node.state]}</span>
          </li>
        ))}
      </ol>
      {flow.sideStatus && (
        <span
          className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-xs font-semibold ${statusTone[flow.sideStatus]}`}
        >
          {publishStatusLabels[flow.sideStatus]}
        </span>
      )}
    </div>
  );
}
