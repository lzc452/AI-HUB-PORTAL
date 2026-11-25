import { UserRound } from "lucide-react";

/**
 * 个人资料轮廓（T-P5-037）。
 *
 * 目标工作台资料卡含昵称、@handle、简介、头像与账号绑定状态；本机 SessionActor
 * 仅提供 employeeId / displayName / 角色 / 部门，没有简介、头像、绑定关系、邮箱、
 * 手机或实名状态字段。本组件只按已有字段只读展示：
 * - 不渲染编辑表单、不保存资料；
 * - 不触发绑定 / 解绑、实名认证或资料写请求；
 * - 不展示无证据的邮箱、手机、实名状态字段。
 */
export interface WorkspaceProfileOutlineProps {
  displayName?: string;
  employeeId: string;
}

const PROFILE_PENDING_NOTE =
  "个人资料暂不可编辑；简介、头像、账号绑定与实名状态待后端契约确认。";

export function WorkspaceProfileOutline({
  displayName,
  employeeId,
}: WorkspaceProfileOutlineProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
        <UserRound size={18} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{displayName ?? "同事"}</p>
        <p className="truncate text-xs text-muted-foreground">@{employeeId}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {PROFILE_PENDING_NOTE}
        </p>
      </div>
    </div>
  );
}
