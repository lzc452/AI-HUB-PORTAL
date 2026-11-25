import { ArrowLeft, ArrowRight, Brain, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * SOUL 性格测试题目结构草案轮廓（T-P7-049）。
 *
 * 目标 souls/pick 提交与列表端点本机无、契约未留存；题库题面/选项/答案、
 * 答案→persona 映射、pick 信封、持久化/续答/重置删除均未观察。本组件只登记
 * 进度、上一题初始状态、单选选项数与结果页控件轮廓，不发起答题请求，不实现
 * 提交/持久化/重置删除/安装链路，不补全 15 题内容。组件未挂任何路由。
 */

/** 答题题目草案字段（题面/选项文案未留存，字段为待契约轮廓，全部可空）。 */
export interface SoulTestQuestionDraft {
  index: number | null;
  total: number | null;
  prompt: string | null;
  optionCodes: string[];
}

/** 测试结果草案字段（W06 为单次样本结果，不代表当前用户实时结果）。 */
export interface SoulTestResultDraft {
  personaCode: string | null;
  personaName: string | null;
  interpretation: string | null;
  recommendation: string | null;
  entryLabel: string | null;
}

const TOTAL_QUESTIONS = 15;
const REGULAR_OPTION_CODES = ["A", "B", "C"] as const;
const LAST_OPTION_CODES = ["A", "B", "C", "D"] as const;

/** W06 单次样本结果（仅作结果页轮廓对照；16 种 persona 与答案映射规则未留存）。 */
const SAMPLE_RESULT: SoulTestResultDraft = {
  personaCode: "YYDS",
  personaName: "神人",
  interpretation: null,
  recommendation: null,
  entryLabel: "查看 Soul 信息",
};

/** 目标入口路由对照（仅登记路径，未获证据不挂生产路由、不跳转）。 */
const ENTRY_ROUTE = { label: "测试我的 SOUL", route: "/hermes/soul-test" } as const;

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function SoulTestOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Soul test
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">AI 搭子 Soul 人格测试（草案）</h1>
        <p className="text-sm text-muted-foreground">先来了解一下你的灵魂画像。</p>
        <p className="text-xs text-muted-foreground">
          测试页属登录后视角；匿名访问被登录闸门拦截，401 响应正文未留存，错误码不反推。草案不发起答题请求。
        </p>
      </header>

      <section className="space-y-4" aria-label="登录闸门草案">
        <div className="flex items-center gap-2">
          <LogIn size={19} />
          <h2 className={HEADING_CLASS}>登录闸门</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-[8px] border border-border p-4">
          <p className="text-sm text-foreground">请先登录后再进行 Soul 性格测试</p>
          <Button size="sm" disabled>
            登录
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          登录动作沿用全局登录弹窗口径；本草案只登记提示与按钮轮廓，不触发登录请求。
        </p>
      </section>

      <section className="space-y-4" aria-label="答题流程草案">
        <div className="flex flex-wrap items-center gap-3">
          <Brain size={19} />
          <h2 className={HEADING_CLASS}>答题流程</h2>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            1 / {TOTAL_QUESTIONS}
          </span>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            共 {TOTAL_QUESTIONS} 题 · 单选题
          </span>
        </div>
        <EmptyState
          title="题面与选项文案待题库契约"
          description="15 道题题面、选项文案与答案值未留存；草案不补全题目内容，答案→persona 映射规则待后端契约。"
        />
        <div className="grid gap-2 sm:grid-cols-3">
          {REGULAR_OPTION_CODES.map((code) => (
            <div
              key={code}
              className="flex items-center gap-3 rounded-[8px] border border-border p-3 text-sm text-muted-foreground"
            >
              <span className="flex size-5 items-center justify-center rounded-full border border-border text-xs">
                {code}
              </span>
              选项 {code}（文案未留存）
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          每题 3 个选项（A/B/C）；末题选项为 A–D（{LAST_OPTION_CODES.join(" / ")}）。选项槽位为结构占位，不代表真实选项文案。
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="sm" variant="outline" disabled>
            <ArrowLeft size={13} aria-hidden="true" />
            上一题
          </Button>
          <Button size="sm" disabled>
            下一题
            <ArrowRight size={13} aria-hidden="true" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          「上一题」初始 disabled；答题推进与 pick 提交、结果持久化、续答、重置/删除控件本轮均未实现，也不发起写请求。
        </p>
      </section>

      <section className="space-y-4" aria-label="测试结果轮廓草案">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className={HEADING_CLASS}>测试结果</h2>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            W06 单次样本结果 · 非当前用户实时结果
          </span>
        </div>
        <article className="space-y-4 rounded-[8px] border border-border p-4">
          <p className="text-lg font-semibold text-foreground">
            {SAMPLE_RESULT.personaCode}・{SAMPLE_RESULT.personaName}
          </p>
          <div className="space-y-2">
            <span className="block text-xs font-medium tracking-[0.12em] text-muted-foreground">
              SOUL 设定解读
            </span>
            <p className="text-sm text-muted-foreground">解读正文未留存，待结果契约登记。</p>
          </div>
          <div className="space-y-2">
            <span className="block text-xs font-medium tracking-[0.12em] text-muted-foreground">
              推荐原因
            </span>
            <p className="text-sm text-muted-foreground">推荐原因正文未留存，待结果契约登记。</p>
          </div>
          <Button size="sm" variant="outline" disabled>
            {SAMPLE_RESULT.entryLabel}
          </Button>
        </article>
        <p className="text-xs text-muted-foreground">
          结果页两段文案与详情字段待证据；「查看 Soul 信息」为入口轮廓，跳转人格卡详情的字段归人格库卡片轮廓。刷新后回到 1/15 仅为页面观察，不据此判定服务端持久化成功或失败。
        </p>
      </section>

      <section className="space-y-4" aria-label="入口路由对照">
        <h2 className={HEADING_CLASS}>入口路由对照</h2>
        <div className="flex flex-wrap gap-3">
          <Button key={ENTRY_ROUTE.route} size="sm" variant="outline" disabled>
            {ENTRY_ROUTE.label}
            <ArrowRight size={13} aria-hidden="true" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          目标路径 {ENTRY_ROUTE.route} 仅作对照；未获证据前不挂生产路由、不跳转。活动路径有效期待证据。
        </p>
      </section>
    </div>
  );
}
