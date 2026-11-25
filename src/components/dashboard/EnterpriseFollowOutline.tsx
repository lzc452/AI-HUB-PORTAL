import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * 企业关注状态草案字段（T-P5-035）。
 *
 * 目标企业卡片 / 主页载荷观察到 `followed` 与 `followersCount`；本机暂无关注端点、
 * 关系表与关注列表，字段仅作受控展示轮廓，不据此构造请求或写链路。
 */
export interface EnterpriseFollowStatus {
  followed: boolean;
  followersCount?: number;
}

interface EnterpriseFollowOutlineProps extends EnterpriseFollowStatus {
  orgId: string;
  name?: string;
}

const FOLLOW_PENDING_NOTE = "关注往返端点待后端契约确认，当前仅展示状态，不执行关注或取消。";

/**
 * 企业关注按钮轮廓（T-P5-035）。
 *
 * 只按传入的 `followed / followersCount` 渲染 +关注 / 已关注 双态与计数；按钮保持禁用，
 * 不挂点击处理、不接写调用、不弹登录窗、不在本地翻转冒充关注成功。用户类型关注、
 * POST toggle 与 DELETE 变体、关注列表完整字段未验证，不在本组件登记。
 */
export function EnterpriseFollowOutline({
  name,
  followed,
  followersCount,
}: EnterpriseFollowOutlineProps) {
  const label = followed ? "已关注" : "+关注";

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        variant="outline"
        size="sm"
        disabled
        aria-pressed={followed}
        aria-label={name ? `${name}：${label}` : label}
      >
        {followed ? <Check size={15} /> : <Plus size={15} />}
        {label}
        {typeof followersCount === "number" && (
          <span className="text-muted-foreground">{followersCount}</span>
        )}
      </Button>
      <small className="max-w-xs text-xs text-muted-foreground">{FOLLOW_PENDING_NOTE}</small>
    </span>
  );
}
