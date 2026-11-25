import { Building2, BadgeCheck, Layers, UsersRound } from "lucide-react";
import { EmptyState } from "@/components/common";
import { EnterpriseFollowOutline } from "@/components/dashboard/EnterpriseFollowOutline";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * 企业主页资料 / 发布者档案 / 成员技能草案轮廓（T-P6-042）。
 *
 * 目标企业主页含资料字段、发布者档案与成员技能列表；本机仅有部门详情
 * `departments/:departmentId`，无企业域表与主页 / 档案 / 成员技能端点。
 * 本组件只登记字段白名单与受控空态，不发起读请求、不接写链路，不渲染
 * 样本条目、统计数值或第三方联系方式。组件未挂任何路由，不替换部门详情页。
 */

/** 企业资料字段白名单（对照目标主页快照；端点未接入，全部可空）。 */
export interface EnterpriseProfileDraft {
  orgId: string | null;
  name: string | null;
  enterpriseShortName: string | null;
  enterpriseFullName: string | null;
  description: string | null;
  logoUrl: string | null;
  industryTags: string[];
  isFeatured: boolean | null;
  followed: boolean;
  followersCount: number | null;
  publishedSkillCount: number | null;
  totalDownloads: number | null;
  totalStars: number | null;
}

/** 发布者档案条目草案字段（对照目标 publisher-profiles 快照）。 */
export interface PublisherProfileDraft {
  displayName: string | null;
  isDefault: boolean | null;
  logoUrl: string | null;
  publishedSkillCount: number | null;
}

/** 成员技能条目草案字段（对照目标企业技能列表快照）。 */
export interface EnterpriseSkillDraft {
  displayName: string | null;
  slug: string | null;
  description: string | null;
  descriptionZh: string | null;
  iconUrl: string | null;
  downloads: number | null;
  stars: number | null;
  createdAt: number | null;
  namespace: { canonicalName: string | null; displayName: string | null; handle: string | null; publicSlug: string | null } | null;
}

const STAT_SLOTS = [
  { icon: Layers, label: "技能数" },
  { icon: UsersRound, label: "粉丝数" },
  { icon: Building2, label: "下载量" },
  { icon: BadgeCheck, label: "收藏数" },
] as const;

const ZONE_PENDING_NOTE =
  "企业主页端点与企业表待后端契约确认；当前为资料、档案、成员技能三段草案，不发起请求，也不编造条目、统计数值或联系方式。";

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function EnterpriseDetailOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Enterprise profile
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">企业主页（草案）</h1>
        <p className="text-sm text-muted-foreground">
          对照目标主页资料、发布者档案与成员技能三段；本机部门详情页保持既有只读投影，未被本草案替换。
        </p>
      </header>

      <section className="space-y-4" aria-label="企业资料草案">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className={HEADING_CLASS}>企业资料</h2>
          <EnterpriseFollowOutline orgId="" followed={false} />
        </div>
        <div className="flex flex-wrap gap-2">
          {STAT_SLOTS.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              <Icon size={13} aria-hidden="true" />
              {label}：—
            </span>
          ))}
        </div>
        <EmptyState
          title="企业资料待后端契约确认"
          description="资料字段白名单已对照目标快照登记；本机无企业域数据面，不渲染条目与统计数值。"
        />
      </section>

      <section className="space-y-4" aria-label="发布者档案草案">
        <h2 className={HEADING_CLASS}>发布者档案</h2>
        <EmptyState
          title="发布者档案待后端契约确认"
          description="档案条目字段已登记轮廓；当前不发起档案请求，也不回显默认档案标识。"
        />
      </section>

      <section className="space-y-4" aria-label="成员技能草案">
        <h2 className={HEADING_CLASS}>成员技能</h2>
        <EmptyState
          title="成员技能列表待后端契约确认"
          description="按下载量排序、每页 12 条的分页口径待端点契约；当前不发起技能列表请求。"
        />
      </section>

      <p className="text-xs text-muted-foreground">
        简介中的第三方联系方式不纳入投影；入驻与联系渠道以外接文档锚点为准，不在草案内装配表单。
      </p>
      <p className="text-xs text-muted-foreground">{ZONE_PENDING_NOTE}</p>
    </div>
  );
}
