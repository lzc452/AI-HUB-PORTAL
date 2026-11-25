import { useState } from "react";
import { Building2, Flame, Sparkles, Tags } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/common";
import { SECTION_CONTAINER, cn } from "@/utils";

/**
 * 企业专区四段与行业标签草案轮廓（T-P6-041）。
 *
 * 目标专区含精选企业 / 最新入驻 / 热门技能 / 行业标签四段与企业列表搜索、
 * 下载量排序、分页控件；本机仅有部门中心只读列表，无企业域表与上述端点。
 * 本组件只渲染受控空态与控件轮廓，不发起读请求、不接写链路，也不编造
 * 企业 / 技能条目、计数与认证状态。组件未挂任何路由。
 */

/**
 * 行业标签草案字段形状；字段名与取值来自目标专区标签快照，
 * 本机尚无对应端点，标签仅按中文名渲染轮廓，不参与筛选请求。
 */
interface IndustryTagDraft {
  tagKey: string;
  displayNameZh: string;
  displayNameEn: string;
  sortOrder: number;
}

const INDUSTRY_TAG_DRAFTS: IndustryTagDraft[] = [
  { tagKey: "internet_tech", displayNameZh: "互联网/科技", displayNameEn: "Internet & Tech", sortOrder: 1 },
  { tagKey: "finance", displayNameZh: "金融", displayNameEn: "Finance", sortOrder: 2 },
  { tagKey: "healthcare", displayNameZh: "医疗健康", displayNameEn: "Healthcare", sortOrder: 3 },
  { tagKey: "retail_ecommerce", displayNameZh: "零售/电商", displayNameEn: "Retail & E-commerce", sortOrder: 4 },
  { tagKey: "education", displayNameZh: "教育", displayNameEn: "Education", sortOrder: 5 },
  { tagKey: "enterprise_service", displayNameZh: "企业服务", displayNameEn: "Enterprise Service", sortOrder: 6 },
  { tagKey: "industry", displayNameZh: "工业制造", displayNameEn: "Industry", sortOrder: 7 },
  { tagKey: "government", displayNameZh: "政府/公共", displayNameEn: "Government", sortOrder: 8 },
  { tagKey: "media_telecom", displayNameZh: "媒体/通信", displayNameEn: "Media & Telecom", sortOrder: 9 },
  { tagKey: "professional_service", displayNameZh: "专业服务", displayNameEn: "Professional Service", sortOrder: 10 },
  { tagKey: "open_source", displayNameZh: "开源社区", displayNameEn: "Open Source", sortOrder: 11 },
  { tagKey: "other", displayNameZh: "其他", displayNameEn: "Other", sortOrder: 12 },
];

const SECTION_DRAFTS = [
  { icon: Sparkles, title: "精选企业", hint: "精选企业榜单待后端契约确认，当前不渲染条目。" },
  { icon: Building2, title: "最新入驻", hint: "最新入驻榜单正文未留存，待后端契约确认。" },
  { icon: Flame, title: "热门技能", hint: "热门技能榜单待后端契约确认，当前不渲染条目。" },
] as const;

const ZONE_PENDING_NOTE =
  "企业专区端点与企业表待后端契约确认；当前为四段与列表控件草案，不发起请求，也不编造企业 / 技能条目、计数与认证状态。";

const HEADING_CLASS = "text-lg font-semibold tracking-[-0.02em] text-foreground";

export function EnterpriseZoneOutline() {
  const [keyword, setKeyword] = useState("");

  return (
    <div className={cn(SECTION_CONTAINER, "space-y-10 py-12")}>
      <header className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Enterprise zone
        </span>
        <h1 className="text-3xl font-semibold tracking-[-0.04em]">企业专区（草案）</h1>
        <p className="text-sm text-muted-foreground">
          对照目标专区四段与企业列表控件；本机部门中心页面保持既有只读列表，未被本草案替换。
        </p>
      </header>

      {SECTION_DRAFTS.map(({ icon: Icon, title, hint }) => (
        <section key={title} className="space-y-4" aria-label={`${title}草案`}>
          <div className="flex items-center gap-2">
            <Icon size={16} className="text-muted-foreground" aria-hidden="true" />
            <h2 className={HEADING_CLASS}>{title}</h2>
          </div>
          <EmptyState title="暂无数据" description={hint} />
        </section>
      ))}

      <section className="space-y-4" aria-label="行业标签草案">
        <div className="flex items-center gap-2">
          <Tags size={16} className="text-muted-foreground" aria-hidden="true" />
          <h2 className={HEADING_CLASS}>行业标签</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {INDUSTRY_TAG_DRAFTS.map((tag) => (
            <span
              key={tag.displayNameZh}
              className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
            >
              {tag.displayNameZh}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          标签字段形状对照目标快照登记；本机端点未接入，标签仅渲染中文名轮廓，不参与筛选请求。
        </p>
      </section>

      <section className="space-y-4" aria-label="企业列表草案">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="请输入企业名称"
            aria-label="搜索企业名称（草案）"
            className="max-w-md"
          />
          <Button variant="outline" size="sm" disabled aria-label="按下载量排序（草案）">
            按下载量排序
          </Button>
        </div>
        <EmptyState
          title="企业列表待后端契约确认"
          description="分页与下载量排序暂为控件轮廓，不发起列表请求，也不回显条目计数。"
        />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled>
            上一页
          </Button>
          <Button variant="outline" size="sm" disabled>
            第 1 页
          </Button>
          <Button variant="outline" size="sm" disabled>
            下一页
          </Button>
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        入驻引导见
        <Link to="/tutorials#team-register-manage" className="ml-1 text-foreground underline-offset-4 hover:underline">
          如何入驻？
        </Link>
        ；入驻表单未进入流程，不在本草案内装配。
      </p>
      <p className="text-xs text-muted-foreground">{ZONE_PENDING_NOTE}</p>
    </div>
  );
}
