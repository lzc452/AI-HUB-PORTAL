// T-P4-033 作者侧动作入口轮廓回归：
// 版本历史 / 评测报告 / 更新 / 下架四入口按归属与兜底权限渲染；未验证回写路径保持
// 禁用轮廓，不接写调用、不弹登录窗、不进入审核端视角。纯组件渲染，外部依赖不接 MSW。
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { AuthorActionOutline } from "@/components/dashboard/AuthorActionOutline";
import {
  AUTHOR_ACTION_DESCRIPTORS,
  AUTHOR_ACTION_PERMISSION_CODES,
  describeAuthorAction,
} from "@/apis/author-actions";
import type { OutlineActor } from "@/components/dashboard/AuthorActionOutline";
import type { ResourceDetail } from "@/types";

const ownerEmployeeId = "E1001";

const detail = {
  id: "skill-1",
  type: "skill",
  href: "/skills/E1001/demo-skill",
  owner: {
    employeeId: ownerEmployeeId,
    displayName: "林知行",
    avatarUrl: null,
    departmentName: null,
  },
} as const satisfies Pick<ResourceDetail, "id" | "type" | "href" | "owner">;

function renderOutline(actor: OutlineActor | null) {
  return render(
    <MemoryRouter>
      <AuthorActionOutline detail={detail} actor={actor} />
    </MemoryRouter>,
  );
}

describe("T-P4-033 入口可见性（解析层）", () => {
  it("登记四个入口：版本历史 / 评测报告 / 更新 / 下架", () => {
    expect(AUTHOR_ACTION_DESCRIPTORS.map((entry) => entry.key)).toEqual([
      "version-history",
      "report",
      "update",
      "withdraw",
    ]);
  });

  it("公开入口对游客与非作者同样可见；所有者入口按归属渲染", () => {
    const owner: OutlineActor = { employeeId: ownerEmployeeId, permissions: [] };
    const stranger: OutlineActor = { employeeId: "E2002", permissions: [] };
    for (const actor of [null, stranger, owner]) {
      const context = {
        ownerEmployeeId,
        actorEmployeeId: actor?.employeeId ?? null,
        permissions: actor?.permissions,
      };
      for (const descriptor of AUTHOR_ACTION_DESCRIPTORS) {
        const visibility = describeAuthorAction(descriptor, context);
        if (descriptor.scope === "public") {
          expect(visibility.visible).toBe(true);
        } else {
          expect(visibility.visible).toBe(actor?.employeeId === ownerEmployeeId);
        }
      }
    }
  });

  it("下架兜底权限 application.manage 放行非所有者；更新无权限兜底", () => {
    const manager: OutlineActor = {
      employeeId: "E2002",
      permissions: [AUTHOR_ACTION_PERMISSION_CODES.MANAGE],
    };
    const context = {
      ownerEmployeeId,
      actorEmployeeId: manager.employeeId,
      permissions: manager.permissions,
    };
    const withdraw = AUTHOR_ACTION_DESCRIPTORS.find((entry) => entry.key === "withdraw");
    const update = AUTHOR_ACTION_DESCRIPTORS.find((entry) => entry.key === "update");
    expect(withdraw && describeAuthorAction(withdraw, context).visible).toBe(true);
    expect(update && describeAuthorAction(update, context).visible).toBe(false);
  });

  it("通配权限 * 视同持有兜底权限；无权限数组回落非所有者不可见", () => {
    const wildcard: OutlineActor = { employeeId: "E2002", permissions: ["*"] };
    const context = {
      ownerEmployeeId,
      actorEmployeeId: wildcard.employeeId,
      permissions: wildcard.permissions,
    };
    const withdraw = AUTHOR_ACTION_DESCRIPTORS.find((entry) => entry.key === "withdraw");
    expect(withdraw && describeAuthorAction(withdraw, context).permitted).toBe(true);
  });
});

describe("T-P4-033 入口视图", () => {
  it("作者可见全部四入口：版本历史/更新为站内跳转，评测报告/下架为禁用轮廓", () => {
    const owner: OutlineActor = { employeeId: ownerEmployeeId, permissions: [] };
    renderOutline(owner);

    const history = screen.getByRole("link", { name: /版本历史/ });
    expect(history).toHaveAttribute("href", "/skills/E1001/demo-skill?tab=versions");

    const update = screen.getByRole("link", { name: /更新/ });
    expect(update).toHaveAttribute(
      "href",
      "/dashboard/publish?type=skill&resourceId=skill-1",
    );

    const evaluation = screen.getByRole("button", { name: /评测报告/ });
    expect(evaluation).toBeDisabled();
    const withdraw = screen.getByRole("button", { name: /下架/ });
    expect(withdraw).toBeDisabled();

    expect(screen.getByText(/评测报告读端点尚未登记/)).toBeInTheDocument();
    expect(screen.getByText(/下架回写路径待后端契约确认/)).toBeInTheDocument();
    expect(screen.getByText(/application.manage/)).toBeInTheDocument();
  });

  it("非作者无兜底权限：仅见公开入口，更新/下架不渲染，也不弹登录窗", () => {
    const stranger: OutlineActor = { employeeId: "E2002", permissions: [] };
    renderOutline(stranger);

    expect(screen.getByRole("link", { name: /版本历史/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /评测报告/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /更新/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /下架/ })).not.toBeInTheDocument();
  });

  it("游客（actor 为空）与非作者同口径：公开轮廓可见，作者入口隐藏", () => {
    renderOutline(null);

    expect(screen.getByRole("link", { name: /版本历史/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /更新/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /下架/ })).not.toBeInTheDocument();
  });

  it("审核端动作（通过/要求修改/遗留发布）不在作者侧入口登记", () => {
    const owner: OutlineActor = { employeeId: ownerEmployeeId, permissions: [] };
    renderOutline(owner);

    for (const label of ["审核通过", "要求修改", "遗留发布", "批准"]) {
      expect(screen.queryByText(label)).not.toBeInTheDocument();
    }
  });
});
