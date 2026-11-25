import { Download, Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/**
 * 收藏页工具条轮廓（T-P5-038）。
 *
 * 目标收藏页含搜索框、「最近收藏」排序、「所有场景分类」筛选、全选当前页与批量下载。
 * 本机 `/internal/portal/dashboard/stars` 契约只登记 page / pageSize；排序、分类、
 * 批量选择与批量下载端点未捕获，对应按钮保持禁用轮廓，不构造服务端二次查询。
 * 关键词与类型一样，只过滤当前页已加载条目。
 */
interface StarsToolbarOutlineProps {
  keyword: string;
  onKeywordChange: (value: string) => void;
}

const TOOLBAR_PENDING_NOTE =
  "排序、场景分类、批量选择与批量下载待后端契约确认；当前类型与关键词仅过滤本页已加载条目，不触发服务端二次查询。";

export function StarsToolbarOutline({ keyword, onKeywordChange }: StarsToolbarOutlineProps) {
  return (
    <section className="flex flex-wrap items-center gap-3" aria-label="收藏列表筛选">
      <div className="relative min-w-[220px] flex-1">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
          placeholder="搜索名称或描述"
          aria-label="搜索收藏名称或描述"
          className="pl-9"
        />
      </div>
      <Button variant="outline" size="sm" disabled aria-label="排序：最近收藏">
        最近收藏
      </Button>
      <Button variant="outline" size="sm" disabled aria-label="场景分类：所有场景分类">
        <SlidersHorizontal size={14} />
        所有场景分类
      </Button>
      <Button variant="outline" size="sm" role="checkbox" aria-checked={false} disabled>
        全选当前页
      </Button>
      <Button variant="outline" size="sm" disabled aria-label="批量下载">
        <Download size={14} />
        下载
      </Button>
      <p className="w-full text-xs text-muted-foreground">{TOOLBAR_PENDING_NOTE}</p>
    </section>
  );
}
