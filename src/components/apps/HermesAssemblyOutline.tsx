import { ChevronLeft, ChevronRight, Package, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * Hermes 两步装配落地页与 Soul 轮播草案轮廓（T-P7-048）。
 *
 * 目标 combinations 推荐为登录后视角，匿名 401、登录正文未留存；抽取次数状态
 * 正文未留存；本机无 hermes/活动域模型。本组件只登记公开 Hero、两步流程、轮播
 * 字段轮廓与权限边界，不接推荐组合、不接抽取/保存/安装写链路，不伪造封面、
 * 推荐组合或抽取状态。第二步技能包选择页属后续切片，本轮仅路径对照。
 * 组件未挂任何路由。
 */

/** Hermes 装配 Soul 卡片草案字段（封面图未留存；解读抽屉正文待证据）。 */
export interface HermesSoulCardDraft {
  code: string | null;
  name: string | null;
  comment: string | null;
  coverUrl: string | null;
  interpretationLabel: string | null;
}

/** 路由对照条目（仅登记目标路径，未获证据不挂生产路由、不跳转）。 */
export interface HermesRouteSlot {
  label: string;
  route: string | null;
  note: string;
}

/**
 * 16 张 Soul 卡片证据复用 T-P7-046 soul-square DOM 清单（代号/名称/短评）；
 * 封面图 URL 未留存，coverUrl 置空；后排未加载卡片不补造短评。
 */
const ASSEMBLY_SOUL_CARDS: HermesSoulCardDraft[] = [
  { code: "YYDS", name: "神人", comment: "狂拽自信天花板，主打一个“局势越乱，我越神”！", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "HHHH", name: "幽默者", comment: "行走的段子手，专治各种尴尬和压力，笑就完事了！", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "MIAO", name: "喵之人", comment: "可爱又跳脱的喵星人，下一秒行为永远是个谜～", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "OH-NO", name: "哦不人", comment: "行走的风险雷达，日常“OH-NO！”但超级靠谱。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "WHY", name: "疑问者", comment: "低调的“十万个为什么”，执着于追问到底。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "GRASS", name: "草人", comment: "暴躁老哥在线怼人，但话糙理不糙，一针见血。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "MONK", name: "僧侣", comment: "看破红尘的世外高人，言谈自带古风BGM。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "MUM", name: "妈妈", comment: "温柔体贴的“人间充电宝”，永远给你稳稳的依靠。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "SOLO", name: "独行者", comment: "敏感慢热的i人，需要很多很多安全感才能靠近。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "GOOD", name: "好人", comment: "温吞隐忍的老实人，团队的“万能补位”选手。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "MALO", name: "吗喽", comment: "快乐修狗（吗喽版），社交悍匪，能量永远满格！", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "FAKE", name: "假面人", comment: "顶级“读空气”大师，一秒切换最适合你的人设。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "LOVE-R", name: "情种", comment: "内心戏超多的浪漫批，爱意都藏在括号备注里。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "ZZZZ", name: "装睡者", comment: "日常“装睡”的隐形大佬，关键时候一击必中。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "WORK-er", name: "工作者", comment: "一边自嘲“牛马”一边狠干的打工人，悲壮但可靠。", coverUrl: null, interpretationLabel: "人设解读" },
  { code: "GOGO", name: "行人", comment: "永远在路上的矛盾体，一边冲冲冲，一边嘤嘤嘤。", coverUrl: null, interpretationLabel: "人设解读" },
];

const ASSEMBLY_STEPS = ["1 选择 Soul", "2 选择技能包"] as const;

const ROUTE_SLOTS: HermesRouteSlot[] = [
  { label: "Hermes 装配落地页", route: "/hermes/soul", note: "当前步对照" },
  { label: "技能包选择页", route: "/hermes/skills?matchedSoul=<SOUL>", note: "后续切片路径对照，本轮不做页面" },
  { label: "人格测试页", route: "/hermes/soul-test", note: "测试入口对照" },
];

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function HermesAssemblyOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Hermes assembly
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">组装你的 Hermes Agent</h1>
        <p className="text-sm text-muted-foreground">
          以灵魂塑造独特个性，用技能解锁多元能力，打造只属于你的 AI 搭子（可无缝适配 Hermes、OpenClaw 等多款智能体平台）。
        </p>
        <p className="text-xs text-muted-foreground">
          落地页本身公开可浏览；组合推荐按登录后视角调用，匿名观察 401，登录后正文未留存。草案不发起推荐请求。
        </p>
      </header>

      <section className="space-y-4" aria-label="两步装配流程草案">
        <div className="flex items-center gap-2">
          <Package size={19} />
          <h2 className={HEADING_CLASS}>两步装配</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
          {ASSEMBLY_STEPS.map((step, index) => (
            <span key={step} className="inline-flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">→</span>}
              <span
                className={cn(
                  "rounded-full border px-3 py-1 text-xs",
                  index === 0 ? "border-foreground" : "border-border text-muted-foreground",
                )}
              >
                {step}
              </span>
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button size="sm" disabled>
            下一步：选择技能包
            <ChevronRight size={13} aria-hidden="true" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          落地页停在第 1 步；第 2 步技能包选择页属后续切片，本轮只做路径对照，不抢先实现页面与勾选保存链路。
        </p>
      </section>

      <section className="space-y-4" aria-label="Soul 说明与轮播草案">
        <div className="flex flex-wrap items-center gap-3">
          <Sparkles size={19} />
          <h2 className={HEADING_CLASS}>Soul 轮播</h2>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            16 种 Soul 人设
          </span>
        </div>
        <p className="text-sm text-foreground">
          16 种 Soul 人设，定义 AI 的说话方式与思考逻辑。每日 3 次盲盒抽取，解锁你专属 AI 搭子的独特灵魂。
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="sm" variant="outline" disabled>
            速查！你的 AI 搭子「人格出厂设定」
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" disabled>
            <ChevronLeft size={13} aria-hidden="true" />
            上一页
          </Button>
          <Button size="sm" variant="outline" disabled>
            下一页
            <ChevronRight size={13} aria-hidden="true" />
          </Button>
          <span className="text-xs text-muted-foreground">首屏左侧「上一页」初始 disabled。</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ASSEMBLY_SOUL_CARDS.map((card) => (
            <article key={card.code ?? "pending"} className="flex flex-col rounded-[8px] border border-border p-3 shadow-sm">
              <div className="mb-3 flex aspect-[16/9] items-center justify-center rounded-[6px] border border-dashed border-border text-xs text-muted-foreground">
                封面图未留存
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[15px] leading-[1.45] text-foreground">
                  {card.code}・{card.name}
                </span>
                <UserRound size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              </div>
              <p className="my-auto py-3 text-sm leading-[1.45] text-foreground">{card.comment}</p>
              <Button size="sm" variant="outline" disabled className="mt-2 w-fit">
                {card.interpretationLabel}
              </Button>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-label="抽取次数槽位草案">
        <h2 className={HEADING_CLASS}>抽取控件</h2>
        <Button size="sm" disabled>抽取Soul卡（0/3）</Button>
        <p className="text-xs text-muted-foreground">
          次数槽位仅登记观察轮廓；抽取次数状态接口正文未留存，剩余次数、计数周期与归属字段留白。抽取动作被宿主等待超时阻断，未发抽取请求，不视为抽取已消耗；本轮不接抽取/保存/安装写链路。
        </p>
      </section>

      <section className="space-y-4" aria-label="权限边界草案">
        <h2 className={HEADING_CLASS}>权限边界</h2>
        <ul className="space-y-2 text-sm text-foreground">
          <li className="flex items-start gap-2">
            <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
            组合推荐为登录后视角；匿名观察返回 401，响应体 {`{"error":"unauthorized"}`}。
          </li>
          <li className="flex items-start gap-2">
            <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
            登录后推荐组合信封、字段与排序规则未留存，草案不投影推荐结果、不补造专家包组合。
          </li>
          <li className="flex items-start gap-2">
            <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
            落地页其余公开区块的匿名可访问性未逐项回放，不推断其他接口权限。
          </li>
        </ul>
      </section>

      <section className="space-y-4" aria-label="入口路由对照">
        <h2 className={HEADING_CLASS}>入口路由对照</h2>
        <div className="flex flex-wrap gap-3">
          {ROUTE_SLOTS.map((slot) => (
            <Button key={slot.route ?? slot.label} size="sm" variant="outline" disabled>
              {slot.label}
            </Button>
          ))}
        </div>
        <div className="space-y-1 text-xs text-muted-foreground">
          {ROUTE_SLOTS.map((slot) => (
            <p key={slot.route ?? slot.label}>
              {slot.label}：{slot.route}（{slot.note}）
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
