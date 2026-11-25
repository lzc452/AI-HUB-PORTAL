import { Send, Share2, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * 我的参赛空态与赛果阶段状态草案轮廓（T-P6-045）。
 *
 * 目标大赛域有 my-entries 登录后视角；本机仅有 apps-hunt 周榜投票模型，
 * 与大赛我的参赛不同构。本组件只登记空态文案、权限上下文、规则与阶段
 * 控件轮廓，不发起读请求、不接投稿/投票写链路，不伪造我的参赛条目。
 * 组件未挂任何路由，不替换 AppsHuntPage。
 */

/** 我的参赛条目草案字段（my-entries 正文未留存；字段为待契约轮廓，全部可空）。 */
export interface ContestMyEntryDraft {
  slug: string | null;
  name: string | null;
  track: string | null;
  status: string | null;
  submittedAt: number | null;
}

/** 参赛规则草案轮廓（对照 S07 大赛观察；规则口径待后端契约）。 */
export interface ContestRulesDraft {
  maxEntriesPerAccount: number | null;
  duplicateSubmissionAllowed: boolean;
  tracks: string[];
  prohibitedContent: string[];
}

/**
 * 目标快照证据（仅作口径对照，不接入本机实时数据，也不在页面渲染条目）：
 * my-entries 浏览器观察为 401，正文未留存；空态文案「暂无参赛作品」；
 * 每期每账号最多上传 5 个 Skill，不可重复提交相同作品；
 * 两赛道：创意脑洞赛道 / 实用刚需赛道；
 * 7 类禁止内容：价值观 / 公序良俗 / 恶意代码 / 隐私 / 不实信息 / 抄袭 / 造假；
 * 赛果阶段页面未见投票/点赞控件，投稿通道关闭；
 * 社区入口「去虾友会社区发帖拉票」未进入，外链地址待契约。
 */

const RULE_SLOTS = ["每期每账号最多上传 5 个 Skill", "不可重复提交相同作品"] as const;

const TRACK_SLOTS = ["创意脑洞赛道", "实用刚需赛道"] as const;

const PROHIBITED_CONTENT = [
  "价值观",
  "公序良俗",
  "恶意代码",
  "隐私",
  "不实信息",
  "抄袭",
  "造假",
] as const;

const FLOW_SLOTS = ["创作", "提交", "完成（等待审核）"] as const;

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function ContestMyEntriesOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Contest my entries
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">我的参赛（草案）</h1>
        <p className="text-sm text-muted-foreground">
          对照目标我的参赛空态、权限上下文、参赛规则与赛果阶段控件；本机应用猎手周榜为不同构模型，保持既有页面未被本草案替换。
        </p>
      </header>

      <section className="space-y-4" aria-label="我的参赛 Skills 草案">
        <div className="flex items-center gap-2">
          <UserRound size={19} />
          <h2 className={HEADING_CLASS}>我的参赛 Skills</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          我的参赛作品为登录后视角；未登录访问我的参赛接口返回 401，正文未留存。草案不发起我的参赛请求，也不伪造条目。
        </p>
        <EmptyState
          title="暂无参赛作品"
          description="空态文案对照目标 my-entries 观察登记；条目字段为待契约轮廓，当前不接入我的参赛列表。"
        />
      </section>

      <section className="space-y-4" aria-label="参赛规则草案">
        <div className="flex items-center gap-2">
          <ShieldCheck size={19} />
          <h2 className={HEADING_CLASS}>参赛规则</h2>
        </div>
        <ul className="space-y-2 text-sm text-foreground">
          {RULE_SLOTS.map((rule) => (
            <li key={rule} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
              {rule}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {TRACK_SLOTS.map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              {label}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-muted-foreground">7 类禁止内容：</span>
          {PROHIBITED_CONTENT.map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              {label}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>参赛流程：</span>
          {FLOW_SLOTS.map((step, index) => (
            <span key={step} className="inline-flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">→</span>}
              {step}
            </span>
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-label="赛果阶段状态草案">
        <div className="flex flex-wrap items-center gap-3">
          <Send size={19} />
          <h2 className={HEADING_CLASS}>阶段状态</h2>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            赛果阶段（样本状态，非本机实时状态）
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" disabled>
            发布参赛 Skill
          </Button>
          <Button size="sm" variant="outline" disabled>
            <Share2 size={13} aria-hidden="true" />
            去虾友会社区发帖拉票
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          赛果阶段投稿通道已关闭，本草案不呈现投票/点赞控件；社区外链地址待契约，仅登记入口，不跳转、不发起请求。
        </p>
      </section>
    </div>
  );
}
