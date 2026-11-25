import { Award, CalendarClock, Layers, School, Trophy, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * 大赛落地页赛季信息 / 统计 / 奖项 / 校园热度草案轮廓（T-P6-043）。
 *
 * 目标大赛域有 info / seasons / school-heat / 技能 joined 端点；本机仅有
 * apps-hunt 周榜投票模型，与大赛赛季不同构。本组件只登记字段白名单、受控
 * 空态与样本证据说明，不发起读请求、不接报名 / 投稿 / 投票写链路，不把
 * 目标快照样本计数写成本机实时数据。组件未挂任何路由，不替换 AppsHuntPage。
 */

/** 大赛 info 字段白名单（对照目标 contest/info 快照；端点未接入，全部可空）。 */
export interface ContestInfoDraft {
  contestId: string | null;
  name: string | null;
  seasonNumber: number | null;
  status: "active" | "closed" | "result" | null;
  startDate: number | null;
  endDate: number | null;
  submissionEndDate: number | null;
  resultDate: number | null;
  nextSeasonStart: number | null;
  sponsors: string[];
  stats: { entryCount: number | null; totalAuthors: number | null } | null;
  awards: {
    top10: { count: number | null; description: string | null };
    top30: { count: number | null; description: string | null };
  } | null;
}

/** 历史赛季条目草案字段（对照目标 contest/seasons 快照；端点未接入）。 */
export interface ContestSeasonDraft {
  contestId: string | null;
  seasonNumber: number | null;
  status: ContestInfoDraft["status"];
}

/** 校园热度条目草案字段（对照目标 school/heat 快照；端点未接入）。 */
export interface SchoolHeatDraft {
  rank: number | null;
  schoolName: string | null;
  count: number | null;
}

/** 参赛技能条目草案字段（对照目标大赛技能列表与 joined 快照；端点未接入）。 */
export interface ContestSkillDraft {
  slug: string | null;
  name: string | null;
  ownerName: string | null;
  trasceScore: number | null;
  stars: number | null;
  downloads: number | null;
  joinedAt: number | null;
}

/**
 * 目标快照样本证据（仅作字段与口径对照，不接入本机实时数据，也不在页面渲染）：
 * status=result；entryCount=1432；totalAuthors=1052（n8 contest/info）。
 */

const STAT_SLOTS = [
  { icon: Layers, label: "参赛作品" },
  { icon: UsersRound, label: "参赛作者" },
] as const;

const TIMELINE_SLOTS = ["开始日期", "结束日期", "投稿截止", "结果公布", "下一季开始"] as const;

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function ContestLaunchOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Contest launch
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">大赛落地页（草案）</h1>
        <p className="text-sm text-muted-foreground">
          对照目标赛季信息、参赛统计、奖项、校园热度与历史赛季五段；本机应用猎手周榜为不同构模型，保持既有页面未被本草案替换。
        </p>
      </header>

      <section className="space-y-4" aria-label="赛季信息草案">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className={HEADING_CLASS}>赛季信息</h2>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            赛果阶段（样本状态，非本机实时状态）
          </span>
          <Button size="sm" disabled>
            发布参赛 Skill
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {TIMELINE_SLOTS.map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              <CalendarClock size={13} aria-hidden="true" />
              {label}：—
            </span>
          ))}
        </div>
        <EmptyState
          title="赛季信息待后端契约确认"
          description="赛季编号、赛程日期与赞助方字段白名单已对照目标快照登记；当前不发起赛季请求，也不回显样本日期。"
        />
      </section>

      <section className="space-y-4" aria-label="参赛统计草案">
        <h2 className={HEADING_CLASS}>参赛统计</h2>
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
        <p className="text-xs text-muted-foreground">
          样本计数仅来自目标快照字段对照，不代表本机实时参赛规模；当前不接入统计聚合。
        </p>
      </section>

      <section className="space-y-4" aria-label="奖项草案">
        <div className="flex items-center gap-2">
          <Award size={19} />
          <h2 className={HEADING_CLASS}>奖项设置</h2>
        </div>
        <EmptyState
          title="奖项档位待后端契约确认"
          description="Top 10 / Top 30 档位的名额与评分说明字段已登记轮廓；当前不发起奖项请求，也不回显获奖名单。"
        />
      </section>

      <section className="space-y-4" aria-label="校园热度草案">
        <div className="flex items-center gap-2">
          <School size={19} />
          <h2 className={HEADING_CLASS}>校园热度</h2>
        </div>
        <EmptyState
          title="校园热度榜待后端契约确认"
          description="学校排名、校名与参赛热度条目字段已登记轮廓；当前不发起校园热度请求。"
        />
      </section>

      <section className="space-y-4" aria-label="历史赛季草案">
        <div className="flex items-center gap-2">
          <Trophy size={19} />
          <h2 className={HEADING_CLASS}>历史赛季</h2>
        </div>
        <EmptyState
          title="历史赛季列表待后端契约确认"
          description="赛季条目字段已登记轮廓；当前不发起赛季列表请求。"
        />
      </section>
    </div>
  );
}
