// T-P4-032 提交后审核状态流转时间线回归：
// 状态枚举严格沿本机状态机 draft→in_review→approved→published；withdrawn/archived
// 为旁支终态；非法/空状态回落中性空态。时间线只读当前状态，不发请求、不展示时间戳、
// 不提供审核操作按钮；不进入审核端视角，不推断审核时长或通过结论。
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PublishStatusTimeline } from "@/components/dashboard/PublishStatusTimeline";
import { describePublishFlow, PUBLISH_FLOW_STEPS } from "@/utils/publish-status-flow";
import type { PublishStatus } from "@/types";

function renderTimeline(status: PublishStatus | null) {
  return render(<PublishStatusTimeline status={status} />);
}

describe("T-P4-032 状态机解析", () => {
  it("主流程节点顺序固定为 draft→in_review→approved→published", () => {
    expect(PUBLISH_FLOW_STEPS).toEqual(["draft", "in_review", "approved", "published"]);
  });

  it.each([
    ["draft", { current: "draft", reached: [], pending: ["in_review", "approved", "published"] }],
    ["in_review", { current: "in_review", reached: ["draft"], pending: ["approved", "published"] }],
    ["approved", { current: "approved", reached: ["draft", "in_review"], pending: ["published"] }],
    ["published", { current: "published", reached: ["draft", "in_review", "approved"], pending: [] }],
  ] as const)("%s：当前节点置当前，前置已到达，后置待推进", (status, expect_) => {
    const flow = describePublishFlow(status);
    expect(flow.unknown).toBe(false);
    expect(flow.sideStatus).toBeNull();
    const current = flow.nodes.filter((node) => node.state === "current").map((node) => node.status);
    const reached = flow.nodes.filter((node) => node.state === "reached").map((node) => node.status);
    const pending = flow.nodes.filter((node) => node.state === "pending").map((node) => node.status);
    expect(current).toEqual([expect_.current]);
    expect(reached).toEqual(expect_.reached);
    expect(pending).toEqual(expect_.pending);
  });

  it("withdrawn / archived 为旁支状态：主流程节点不据此推断进度", () => {
    for (const side of ["withdrawn", "archived"] as const) {
      const flow = describePublishFlow(side);
      expect(flow.sideStatus).toBe(side);
      expect(flow.unknown).toBe(false);
      expect(flow.nodes.every((node) => node.state === "pending")).toBe(true);
    }
  });

  it("非法状态回落未知空态：不置任何已到达节点，不识别为旁支", () => {
    for (const bad of ["rejected", "deployed", "", null, undefined]) {
      const flow = describePublishFlow(bad);
      expect(flow.unknown).toBe(true);
      expect(flow.sideStatus).toBeNull();
      expect(flow.nodes.every((node) => node.state === "pending")).toBe(true);
    }
  });
});

describe("T-P4-032 时间线视图", () => {
  it("审核中状态渲染四个节点与当前标记，无时间戳、无审核操作按钮", () => {
    const { container } = renderTimeline("in_review");
    expect(screen.getByText("草稿")).toBeInTheDocument();
    expect(screen.getByText("审核中")).toBeInTheDocument();
    expect(screen.getByText("已批准")).toBeInTheDocument();
    expect(screen.getByText("已发布")).toBeInTheDocument();
    expect(screen.getAllByText("当前状态")).toHaveLength(1);
    expect(screen.getAllByText("已到达")).toHaveLength(1);
    expect(screen.getAllByText("待推进")).toHaveLength(2);
    expect(container.querySelectorAll("button")).toHaveLength(0);
    expect(screen.queryByText(/分钟|小时|天前|2026-/)).toBeNull();
  });

  it("已发布状态前置节点均标记已到达", () => {
    renderTimeline("published");
    expect(screen.getAllByText("已到达")).toHaveLength(3);
    expect(screen.getAllByText("当前状态")).toHaveLength(1);
  });

  it("已下架旁支状态渲染徽标，主流程节点保持待推进", () => {
    renderTimeline("withdrawn");
    expect(screen.getByText("已下架")).toBeInTheDocument();
    expect(screen.getAllByText("待推进")).toHaveLength(4);
    expect(screen.queryByText("已到达")).not.toBeInTheDocument();
  });

  it("空状态回落中性提示，不渲染节点标签", () => {
    renderTimeline(null);
    expect(screen.getByText("当前状态暂未识别，可在个人中心查看最新状态。")).toBeInTheDocument();
    expect(screen.queryByText("审核中")).not.toBeInTheDocument();
  });
});
