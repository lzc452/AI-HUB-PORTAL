import { Package, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * Hermes 技能包选择页（组合搭配）草案轮廓（T-P7-050）。
 *
 * 目标 skillsets 目录正文未留存；combinations 推荐/已存组合为登录后视角、正文未
 * 留存；本机无 skillsets/combinations/hermes 活动域模型。本组件只登记 Hermes 专用
 * 行业筛选、搜索框轮廓与组合卡片字段白名单，复用本机既有 skill-packages 只读契约
 * 字段轮廓，不把专家包目录冒充 Hermes 推荐组合；不伪造包列表、成员 slug 或溢出数；
 * 组合保存、已存回显与安装链路均不实现。组件未挂任何路由。
 */

/** 组合卡片草案字段；白名单复用本机既有 skill-packages 只读契约轮廓，不新造活动域 DTO。 */
export interface SelectionPackageDraft {
  packageSlug: string | null;
  name: string | null;
  summary: string | null;
  ownerName: string | null;
  skillCount: number | null;
}

/** 成员技能草案字段；仅在存在既有真实 slug 数据时可跳既有技能详情，草案内不补造 slug。 */
export interface SelectionMemberDraft {
  skillSlug: string | null;
  namespace: string | null;
  name: string | null;
  summary: string | null;
}

/** 路由对照条目（仅登记目标路径，未获证据不挂生产路由、不跳转）。 */
export interface SelectionRouteSlot {
  label: string;
  route: string | null;
  note: string;
}

/**
 * Hermes 选择页专用行业筛选（页面文案轮廓，11 类）；不等同本机技能目录通用分类，
 * 映射关系与后端枚举值未验证，不套用本机通用分类体系。
 */
const INDUSTRY_FILTERS = [
  "全部",
  "金融",
  "科技",
  "设计",
  "营销",
  "法律",
  "学术",
  "教育",
  "人力",
  "电商",
  "玄学",
] as const;

/** 成员溢出槽位：+N 口径未取得后端证据，数量不计算、不补造。 */
const MEMBER_OVERFLOW_SLOT = "+ N";

const ROUTE_SLOTS: SelectionRouteSlot[] = [
  {
    label: "技能包选择页",
    route: "/hermes/skills?matchedSoul=<SOUL>",
    note: "当前步路径对照",
  },
  {
    label: "Hermes 专家包详情",
    route: "/hermes/skill/<slug>",
    note: "本机未实现该路由，禁用并仅作路径对照",
  },
  {
    label: "成员技能详情（既有只读链路）",
    route: "/skills/<ns>/<slug>",
    note: "仅在存在既有真实 slug 数据时可跳详情",
  },
];

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

/** 单张卡片结构模板：包列表正文未留存，槽位字段全部为空占位，不补造包名/简介/成员。 */
const PACKAGE_TEMPLATE: SelectionPackageDraft = {
  packageSlug: null,
  name: null,
  summary: null,
  ownerName: null,
  skillCount: null,
};

const MEMBER_TEMPLATE: SelectionMemberDraft = {
  skillSlug: null,
  namespace: null,
  name: null,
  summary: null,
};

export function SkillPackageSelectionOutline() {
  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Skill package selection
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">技能包选择</h1>
        <p className="text-sm text-muted-foreground">
          Hermes 组合搭配第 2 步：从专家包中勾选技能成员，组装你的 Agent 技能组合。
        </p>
        <p className="text-xs text-muted-foreground">
          目标目录正文未留存；本机复用既有专家包只读契约字段轮廓，两者不等同；推荐与已存组合正文未取得，草案不投影包列表。
        </p>
      </header>

      <section className="space-y-4" aria-label="行业筛选与搜索轮廓">
        <div className="flex items-center gap-2">
          <Package size={19} />
          <h2 className={HEADING_CLASS}>行业筛选与搜索</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {INDUSTRY_FILTERS.map((filter) => (
            <Button key={filter} size="sm" variant="outline" disabled>
              {filter}
            </Button>
          ))}
        </div>
        <div className="max-w-md">
          <Input placeholder="搜索技能包名称、描述" disabled aria-label="技能包搜索" />
        </div>
        <p className="text-xs text-muted-foreground">
          筛选与搜索为客户端轮廓；后端参数名与枚举值未留存。本机专家包表无分类列，不映射本机通用目录分类。
        </p>
      </section>

      <section className="space-y-4" aria-label="组合卡片结构轮廓">
        <h2 className={HEADING_CLASS}>组合卡片</h2>
        <p className="text-xs text-muted-foreground">
          目标目录与推荐组合正文未留存，以下为单张卡片结构模板槽位；包名、简介、成员与溢出数均待证据，不伪造列表。
        </p>
        <article className="flex flex-col gap-3 rounded-[8px] border border-border p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <input type="checkbox" disabled aria-label="勾选专家包" className="mt-1" />
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] leading-[1.45] text-foreground">
                  {PACKAGE_TEMPLATE.name ?? "专家包名待证据"}
                </span>
                <Button size="sm" variant="outline" disabled>
                  查看专家包详情
                </Button>
              </div>
              <p className="text-sm leading-[1.45] text-muted-foreground">
                {PACKAGE_TEMPLATE.summary ?? "简介未留存"}
              </p>
              <p className="text-xs text-muted-foreground">
                {PACKAGE_TEMPLATE.ownerName ?? "归属未留存"}；技能成员 {PACKAGE_TEMPLATE.skillCount ?? "N"} 个
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <Users size={15} aria-hidden="true" className="text-muted-foreground" />
            <Button size="sm" variant="outline" disabled>
              {MEMBER_TEMPLATE.name ?? "成员技能链接（既有真实 slug 数据时可跳详情）"}
            </Button>
            <span className="text-xs text-muted-foreground">{MEMBER_OVERFLOW_SLOT}</span>
          </div>
        </article>
      </section>

      <section className="space-y-4" aria-label="保存与安装边界草案">
        <h2 className={HEADING_CLASS}>保存与安装</h2>
        <Button size="sm" disabled>
          确定并前往安装
        </Button>
        <p className="text-xs text-muted-foreground">
          组合保存接口与请求体未观察；已存组合回显、勾选状态、可勾选数量上限与成员归属未取得。安装到本机 Agent 属禁止边界，不实现保存/安装链路。
        </p>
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
