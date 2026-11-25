import { Link } from "react-router-dom";
import { Building2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common";

/**
 * 「我的关注」列表空态草案（T-P5-038）。
 *
 * 目标关注页副标题为「管理你关注的用户与企业」，空态引导浏览 Skills 列表或企业专区。
 * 本机无关注端点、无关系表、无关注列表读模型（依赖 T-P5-035 无数据面草案）；本组件只
 * 渲染空态、CTA 与用户 / 企业两类对象标签，不接读请求、不接关注 / 取关写链路，
 * 不编造关注条目字段。组件未挂任何路由或导航入口。
 */
const FOLLOW_PENDING_NOTE =
  "关注列表端点与用户 / 企业关系表待后端契约确认；当前为空态草案，不发起关注或取关请求，也不编造关注条目字段。";

const FOLLOW_KINDS = [
  { icon: UserRound, label: "用户" },
  { icon: Building2, label: "企业" },
] as const;

export function FollowingOutline() {
  return (
    <div className="space-y-5">
      <header className="mb-7">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Following
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.04em]">我的关注</h1>
        <p className="mt-1 text-sm text-muted-foreground">管理你关注的用户与企业</p>
      </header>
      <div className="flex flex-wrap gap-2" aria-label="关注对象类型草案">
        {FOLLOW_KINDS.map(({ icon: Icon, label }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
          >
            <Icon size={13} />
            {label}
          </span>
        ))}
      </div>
      <EmptyState
        title="还没有关注任何人"
        description="浏览 Skills 列表或企业专区，关注你感兴趣的作者与企业"
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/skills">浏览 Skills</Link>
          </Button>
        }
      />
      <p className="text-xs text-muted-foreground">{FOLLOW_PENDING_NOTE}</p>
    </div>
  );
}
