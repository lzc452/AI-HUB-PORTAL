import { Award, Clock3, Download, Star, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * 参赛作品列表与荣誉榜草案轮廓（T-P6-044）。
 *
 * 目标大赛域有作品列表与 final-awards 端点；本机仅有 apps-hunt 周榜投票模型，
 * 与大赛作品/荣誉榜不同构。本组件只登记字段白名单、排序/赛道轮廓与受控空态，
 * 不发起读请求、不接翻页/排序/投票写链路，不把目标快照样本计数写成本机数据。
 * 组件未挂任何路由，不替换 AppsHuntPage。
 */

/** 参赛作品条目草案字段（对照目标 contest/skills 快照；端点未接入）。 */
export interface ContestWorkDraft {
  slug: string | null;
  name: string | null;
  summary: string | null;
  summaryZh: string | null;
  iconUrl: string | null;
  category: string | null;
  downloads: number | null;
  stars: number | null;
  trasceScore: number | null;
  joinedAt: number | null;
  ownerName: string | null;
  ownerNickname: string | null;
  priority: number | null;
  namespace: {
    canonicalName: string | null;
    displayName: string | null;
    handle: string | null;
    publicSlug: string | null;
  } | null;
}

/** 奖项档位计数草案字段（对照目标 final-awards 快照；端点未接入）。 */
export interface AwardCountsDraft {
  gold: number | null;
  silver: number | null;
  bronze: number | null;
  sparkle: number | null;
}

/** 荣誉榜获奖条目草案字段（对照目标 final-awards 快照；端点未接入）。 */
export interface ContestAwardDraft {
  awardName: string | null;
  awardTier: "gold" | "silver" | "bronze" | "sparkle" | null;
  awardedAt: number | null;
  category: string | null;
  contestId: string | null;
  seasonNumber: number | null;
  displayName: string | null;
  skillSlug: string | null;
  downloads: number | null;
  stars: number | null;
  iconUrl: string | null;
  ownerHandle: string | null;
  ownerNickname: string | null;
  summary: string | null;
  summaryZh: string | null;
  namespace: {
    canonicalName: string | null;
    displayName: string | null;
    handle: string | null;
    publicSlug: string | null;
  } | null;
}

/**
 * 目标快照样本证据（仅作字段与口径对照，不接入本机实时数据，不在页面渲染）：
 * 作品 total=1432；awardCounts gold=5 / silver=5 / bronze=5 / sparkle=0；
 * awards 共 15 条；综合排序字面量 sort=trasce，评分字段 trasceScore。
 * 以上拼写按实测保留，不规范化为 trace；sparkle=0 为样本值。
 */

const SORT_TABS = [
  { label: "综合", sort: "trasce", icon: Trophy },
  { label: "下载", sort: "downloads", icon: Download },
  { label: "收藏", sort: "stars", icon: Star },
  { label: "最新", sort: "joinedAt", icon: Clock3 },
] as const;

const TRACK_SLOTS = ["赛道一", "赛道二"] as const;

const TIER_SLOTS = [
  { label: "金奖", tier: "gold" },
  { label: "银奖", tier: "silver" },
  { label: "铜奖", tier: "bronze" },
  { label: "人气奖", tier: "sparkle" },
] as const;

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function ContestWorksOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Contest works
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">大赛作品与荣誉榜（草案）</h1>
        <p className="text-sm text-muted-foreground">
          对照目标参赛作品列表、排序页签、两赛道与荣誉榜奖项卡片；本机应用猎手周榜为不同构模型，保持既有页面未被本草案替换。
        </p>
      </header>

      <section className="space-y-4" aria-label="参赛作品列表草案">
        <div className="flex items-center gap-2">
          <Trophy size={19} />
          <h2 className={HEADING_CLASS}>参赛作品</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {SORT_TABS.map(({ label, icon: Icon }) => (
            <Button key={label} size="sm" variant="outline" disabled>
              <Icon size={13} aria-hidden="true" />
              {label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {TRACK_SLOTS.map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              {label}（名称待契约）
            </span>
          ))}
        </div>
        <EmptyState
          title="参赛作品列表待后端契约确认"
          description="作品条目字段与 total 口径已登记轮廓；排序字面量 trasce 与评分字段 trasceScore 按实测拼写保留，当前不发起列表、翻页或排序请求。"
        />
      </section>

      <section className="space-y-4" aria-label="荣誉榜草案">
        <div className="flex items-center gap-2">
          <Award size={19} />
          <h2 className={HEADING_CLASS}>荣誉榜</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {TIER_SLOTS.map(({ label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              {label}：—
            </span>
          ))}
        </div>
        <EmptyState
          title="荣誉榜待后端契约确认"
          description="奖项档位计数与获奖条目字段已登记轮廓；样本档位与条目数仅作证据对照，当前不发起荣誉榜请求，也不回显获奖名单。"
        />
      </section>

      <p className="text-xs text-muted-foreground">
        票数与状态字段、历史赛季榜单未覆盖；两赛道划分口径待后端证据。本草案不装配投票、报名或投稿动作。
      </p>
    </div>
  );
}
