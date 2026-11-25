import { ArrowRight, Layers3, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { copy, interpolate, skillPackageTones } from "@/apis/static-data";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  EmptyState,
  ErrorState,
  ExpandableSearch,
  LoadingState,
  Pagination,
} from "@/components/common";
import { useListUrlState, useSkillPackagesQuery } from "@/hooks";
import type { PackageQuery } from "@/types";
import { PAGE_CONTAINER, cn, formatDate } from "@/utils";

const EYEBROW_CLASS = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";

const TITLE_CLASS = "mt-1 text-3xl font-semibold tracking-[-0.04em]";

const CARD_META_CLASS = "mt-auto flex gap-3 text-xs text-muted-foreground";

// 包表无收藏/下载/评分/分类列；排序只透传后端白名单 latest/updated_at/name。
const PACKAGE_SORT_OPTIONS = [
  { key: "latest", label: "最新更新" },
  { key: "name", label: "名称" },
] as const;

function packageSortBy(query: string | undefined): PackageQuery["sortBy"] {
  return query === "latest" || query === "updated_at" || query === "name" ? query : undefined;
}

export default function SkillPackagesPage() {
  const { query, update } = useListUrlState();
  const result = useSkillPackagesQuery({
    q: query.q,
    sortBy: packageSortBy(query.sortBy),
    page: query.page,
    pageSize: query.pageSize,
  });

  if (result.isPending) {
    return (
      <main className={cn(PAGE_CONTAINER, "min-h-[calc(100vh-61px)] py-12")}>
        <LoadingState label={copy.skillPackages.loading} />
      </main>
    );
  }
  if (result.isError || !result.data) {
    return (
      <main className={cn(PAGE_CONTAINER, "min-h-[calc(100vh-61px)] py-12")}>
        <ErrorState retry={() => result.refetch()} />
      </main>
    );
  }

  const packages = result.data.items;
  const hasFilter = Boolean(query.q);

  return (
    <main className="mx-auto min-h-[calc(100vh-61px)] w-[min(1180px,calc(100%-48px))] py-12 pb-[72px] max-md:w-[calc(100%-28px)] max-md:py-8">
      <header className="mb-10 flex items-center gap-5 rounded-[22px] bg-violet-50 p-9 max-md:flex-col max-md:items-start max-md:p-6">
        <span className="grid size-16 place-items-center rounded-2xl bg-white text-violet-600">
          <PackageOpen size={26} />
        </span>
        <div>
          <span className={EYEBROW_CLASS}>{copy.skillPackages.eyebrow}</span>
          <h1 className={TITLE_CLASS}>{copy.skillPackages.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{copy.skillPackages.description}</p>
        </div>
      </header>
      <section className="mb-6 flex flex-wrap items-center gap-3" aria-label="技能包筛选">
        <Select
          value={query.sortBy ?? "latest"}
          onValueChange={(value) => update({ sortBy: value })}
        >
          <SelectTrigger className="min-w-[140px]" aria-label={copy.listView.sortBy}>
            <SelectValue placeholder={copy.listView.sortBy} />
          </SelectTrigger>
          <SelectContent>
            {PACKAGE_SORT_OPTIONS.map((item) => (
              <SelectItem key={item.key} value={item.key}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative flex min-w-0 flex-1 justify-end">
          <ExpandableSearch
            value={query.q ?? ""}
            onChange={(value) => update({ q: value || undefined })}
            onClear={() => update({ q: undefined })}
            placeholder="搜索技能包"
          />
        </div>
      </section>
      {packages.length === 0 ? (
        <EmptyState
          title={copy.listView.emptyTitle}
          description={copy.listView.emptyDescription}
          action={
            hasFilter ? (
              <button
                type="button"
                className="text-sm text-indigo-600 underline-offset-4 hover:underline"
                onClick={() => update({ q: undefined, page: 1 })}
              >
                {copy.listView.clearFilter}
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-md:grid-cols-1">
            {packages.map((item, index) => (
              <Link key={item.id} to={`/skillpackage/${item.slug}`}>
                <Card className={`h-full min-h-80 gap-4 rounded-2xl p-6 shadow-none transition hover:-translate-y-1 ${skillPackageTones[index % skillPackageTones.length]}`}>
                  <span className="grid size-12 place-items-center rounded-xl bg-white/70">
                    <Layers3 size={22} />
                  </span>
                  <h2 className="mt-3 text-[22px] font-semibold">{item.name}</h2>
                  <p className="text-sm leading-relaxed text-foreground/65">{item.description}</p>
                  <div className={CARD_META_CLASS}>
                    <span>{interpolate(copy.skillPackages.skillCount, { count: item.skillCount })}</span>
                    {item.updatedAt && (
                      <span>
                        {interpolate(copy.skillPackages.updatedAt, { date: formatDate(item.updatedAt) })}
                      </span>
                    )}
                  </div>
                  <strong className="inline-flex items-center gap-1.5 text-sm">
                    {copy.skillPackages.view}
                    <ArrowRight size={15} />
                  </strong>
                </Card>
              </Link>
            ))}
          </div>
          {result.data.total > result.data.pageSize && (
            <Pagination
              page={result.data.page}
              pageSize={result.data.pageSize}
              total={result.data.total}
              onChange={(page) => update({ page })}
            />
          )}
        </>
      )}
    </main>
  );
}
