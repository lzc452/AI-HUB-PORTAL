import { ArrowUpRight, Blocks } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * 「我的 Skills」主区轮廓条目（T-P5-037）。
 *
 * 目标列表来自 `GET /api/v1/dashboard/skills?page=1&pageSize=10&sortBy=updated_at`；
 * 本机尚未登记该「我的 Skills」专属端点，条目只按轮廓形状传入，组件不发起分页、
 * 排序或搜索请求，也不在本地编造 Skill 数据。
 */
export interface WorkspaceSkillOutlineItem {
  id: string;
  name: string;
  updatedAt?: string;
}

interface MySkillsOutlineProps {
  items: WorkspaceSkillOutlineItem[];
  publishHref?: string;
}

const SECTION_DESCRIPTION = "管理你发布的所有团队 Skills。";
const EMPTY_TITLE = "还没有发布任何 Skill";
const EMPTY_DESCRIPTION = "发布你的第一个 Skill，与社区分享你的创意。";
const LIST_PENDING_NOTE =
  "我的 Skills 列表端点待后端契约确认；当前为只读轮廓，不发起分页、排序或搜索请求。";

/**
 * 「我的 Skills」区块轮廓：空态与列表行形状均可渲染；列表数据由调用方传入，
 * 组件自身不接读端点、不接写链路。
 */
export function MySkillsOutline({ items, publishHref = "/dashboard/publish" }: MySkillsOutlineProps) {
  return (
    <Card className="gap-0 p-0 shadow-none">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="m-0 text-base font-semibold">我的 Skills</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{SECTION_DESCRIPTION}</p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to={publishHref}>
            发布 Skill
            <ArrowUpRight size={14} />
          </Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
          <Blocks size={22} className="text-muted-foreground" />
          <h3 className="m-0 text-sm font-semibold">{EMPTY_TITLE}</h3>
          <p className="m-0 text-xs text-muted-foreground">{EMPTY_DESCRIPTION}</p>
          <p className="m-0 text-xs text-muted-foreground">{LIST_PENDING_NOTE}</p>
        </div>
      ) : (
        <ul className="m-0 list-none p-0">
          {items.map((item) => (
            <li key={item.id} className="border-b border-border px-5 py-3.5 last:border-b-0">
              <strong className="block truncate text-sm">{item.name}</strong>
              {item.updatedAt ? (
                <time className="mt-0.5 block text-xs text-muted-foreground">{item.updatedAt}</time>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
