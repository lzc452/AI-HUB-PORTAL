import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * SOUL 广场卡片网格草案轮廓（T-P7-046）。
 *
 * 目标 /api/v1/activity/20260415/souls 浏览器观察 401，登录轮次正文未留存；
 * 本机无 soul/hermes/persona 模型。本组件只登记卡片字段白名单、16 张已观察
 * 卡片轮廓与目标入口路由对照，不发起列表请求，不实现安装/对话/盲盒写链路，
 * 不把活动日期段 20260415 当永久配置。组件未挂任何路由。
 */

/** SOUL 人格卡片草案字段（对照目标 soul-square DOM 轮廓；列表端点未接入）。 */
export interface SoulPersonaDraft {
  code: string | null;
  name: string | null;
  comment: string | null;
  entryLabel: string | null;
}

/**
 * 卡片证据来源：craft soul-square DOM（slug=code、aria-label=code・name、背面
 * 人格短评段落）。头像图未留存；列表响应字段结构未捕获，以下文案仅作 DOM 轮廓，
 * 不代表接口内嵌字段。游客独立 persona 列表接口未观察，保留未覆盖。
 */
const SOUL_PERSONAS: SoulPersonaDraft[] = [
  { code: "YYDS", name: "神人", comment: "狂拽自信天花板，主打一个“局势越乱，我越神”！", entryLabel: "查看详情" },
  { code: "HHHH", name: "幽默者", comment: "行走的段子手，专治各种尴尬和压力，笑就完事了！", entryLabel: "查看详情" },
  { code: "MIAO", name: "喵之人", comment: "可爱又跳脱的喵星人，下一秒行为永远是个谜～", entryLabel: "查看详情" },
  { code: "OH-NO", name: "哦不人", comment: "行走的风险雷达，日常“OH-NO！”但超级靠谱。", entryLabel: "查看详情" },
  { code: "WHY", name: "疑问者", comment: "低调的“十万个为什么”，执着于追问到底。", entryLabel: "查看详情" },
  { code: "GRASS", name: "草人", comment: "暴躁老哥在线怼人，但话糙理不糙，一针见血。", entryLabel: "查看详情" },
  { code: "MONK", name: "僧侣", comment: "看破红尘的世外高人，言谈自带古风BGM。", entryLabel: "查看详情" },
  { code: "MUM", name: "妈妈", comment: "温柔体贴的“人间充电宝”，永远给你稳稳的依靠。", entryLabel: "查看详情" },
  { code: "SOLO", name: "独行者", comment: "敏感慢热的i人，需要很多很多安全感才能靠近。", entryLabel: "查看详情" },
  { code: "GOOD", name: "好人", comment: "温吞隐忍的老实人，团队的“万能补位”选手。", entryLabel: "查看详情" },
  { code: "MALO", name: "吗喽", comment: "快乐修狗（吗喽版），社交悍匪，能量永远满格！", entryLabel: "查看详情" },
  { code: "FAKE", name: "假面人", comment: "顶级“读空气”大师，一秒切换最适合你的人设。", entryLabel: "查看详情" },
  { code: "LOVE-R", name: "情种", comment: "内心戏超多的浪漫批，爱意都藏在括号备注里。", entryLabel: "查看详情" },
  { code: "ZZZZ", name: "装睡者", comment: "日常“装睡”的隐形大佬，关键时候一击必中。", entryLabel: "查看详情" },
  { code: "WORK-er", name: "工作者", comment: "一边自嘲“牛马”一边狠干的打工人，悲壮但可靠。", entryLabel: "查看详情" },
  { code: "GOGO", name: "行人", comment: "永远在路上的矛盾体，一边冲冲冲，一边嘤嘤嘤。", entryLabel: "查看详情" },
];

/** 目标入口路由对照（仅登记路径，未获证据不挂生产路由、不做站内跳转）。 */
const ENTRY_ROUTES = [
  { label: "测试我的 SOUL", route: "/hermes/soul-test" },
  { label: "搭配专家包安装", route: "/hermes/soul" },
] as const;

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function SoulPlazaOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Soul plaza
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">SOUL 广场（草案）</h1>
        <p className="text-sm text-muted-foreground">
          对照目标 SOUL 人格库卡片网格与两个入口；列表接口正文未留存，字段结构待后端契约确认。
        </p>
      </header>

      <section className="space-y-4" aria-label="SOUL 人格库草案">
        <div className="flex items-center gap-2">
          <Sparkles size={19} />
          <h2 className={HEADING_CLASS}>SOUL 人格库</h2>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            {SOUL_PERSONAS.length} 张卡片（DOM 轮廓证据）
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SOUL_PERSONAS.map((persona) => (
            <article
              key={persona.code ?? "pending"}
              className="flex flex-col rounded-[8px] border border-border p-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-[15px] leading-[1.45] text-foreground">
                  {persona.code}・{persona.name}
                </span>
                <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[10px] font-medium leading-none text-muted-foreground">
                  SOUL
                </span>
              </div>
              <div className="my-auto py-3">
                <span className="mb-2 block text-[10px] font-medium tracking-[0.12em] text-muted-foreground">
                  人格短评
                </span>
                <p className="line-clamp-5 text-sm leading-[1.45] text-foreground">{persona.comment}</p>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-[10px] font-medium text-muted-foreground">
                <span>{persona.code}</span>
                <span>{persona.entryLabel}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-label="广场入口路由对照">
        <h2 className={HEADING_CLASS}>入口路由对照</h2>
        <div className="flex flex-wrap gap-3">
          {ENTRY_ROUTES.map((entry) => (
            <Button key={entry.route} size="sm" variant="outline" disabled>
              {entry.label}
              <ArrowRight size={13} aria-hidden="true" />
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          目标路径 /hermes/soul-test、/hermes/soul 仅作对照；未获证据前不挂生产路由、不跳转。
          卡片头像图未留存；安装、对话与搭配结果链路本轮未实现，也不发起写请求。
        </p>
      </section>
    </div>
  );
}
