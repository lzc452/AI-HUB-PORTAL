import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, LoadingState } from "@/components/common";
import { Card } from "@/components/ui/card";
import { useBatchSkillsQuery } from "@/hooks";
import { SECTION_CONTAINER, cn } from "@/utils";

interface FeaturedAreaSectionProps {
  title: string;
  description?: string;
  /** 专区成员技能 id 集合；本机无专区成员来源表，由调用方显式传入。 */
  ids: string[];
}

/**
 * 活动精选专区受控区块草案。
 *
 * 成员集合经 027 落地的批量只读契约解析（POST /internal/portal/skills/batch）；
 * `missing` 键不渲染、不补条目，也不在组件内固定榜单。618/gaokao/miniprogram
 * 仅 CSR 壳证据，正文/横幅/期次/下线规则未验证，不在此装配。
 */
export default function FeaturedAreaSection({ title, description, ids }: FeaturedAreaSectionProps) {
  const query = useBatchSkillsQuery(ids);

  if (ids.length === 0) {
    return <EmptyState />;
  }
  if (query.isPending) {
    return <LoadingState />;
  }
  if (query.isError || !query.data) {
    return <ErrorState retry={() => query.refetch()} />;
  }

  const items = query.data.items;
  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <section className={cn(SECTION_CONTAINER, "py-20 md:py-28")}>
      <div className="mb-9">
        <h2 className="m-0 text-[clamp(1.9rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-[-0.045em] text-zinc-950">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm text-zinc-500">{description}</p>}
      </div>
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link key={item.id} to={item.href}>
            <Card className="group flex min-h-[180px] flex-col gap-3 rounded-3xl border-zinc-900/10 bg-white p-6 transition hover:-translate-y-1">
              <span className="grid size-11 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Sparkles size={20} />
              </span>
              <strong className="truncate text-[16px] text-zinc-950">{item.name}</strong>
              <p className="line-clamp-2 text-sm leading-relaxed text-zinc-500">{item.description}</p>
              <span className="mt-auto text-xs text-zinc-400">{item.owner.displayName}</span>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
