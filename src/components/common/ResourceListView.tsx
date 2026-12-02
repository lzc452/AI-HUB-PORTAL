import { copy, resourceSortOptions } from "@/apis/static-data";
import { Grid2X2, List, SlidersHorizontal } from "lucide-react";
import type { CategorySummary, ListSortBy, PageResult, ResourceSummary } from "@/types";
import {
  EmptyState,
  ErrorState,
  ExpandableSearch,
  LoadingState,
  Pagination,
  ResourceCard,
} from "@/components/common";
import { useListUrlState } from "@/hooks";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ResourceListViewProps<T extends ResourceSummary> {
  title: string;
  description: string;
  data?: PageResult<T>;
  pending: boolean;
  error: boolean;
  retry: () => void;
  display: "grid" | "list";
  onDisplayChange: (display: "grid" | "list") => void;
  categories?: CategorySummary[];
  /** 分类目录是否在后端列表链路上有列证据；仅 app 支持，native 资源不渲染分类筛选。 */
  categorySupported?: boolean;
}

export function ResourceListView<T extends ResourceSummary>({
  title,
  description,
  data,
  pending,
  error,
  retry,
  display,
  onDisplayChange,
  categories = [],
  categorySupported = false,
}: ResourceListViewProps<T>) {
  const { query, update } = useListUrlState();
  const hasFilter = Boolean(query.q || query.category);
  return (
    <main className="mx-auto min-h-[calc(100vh-61px)] w-[min(1180px,calc(100%-48px))] py-12 pb-[72px] max-md:w-[calc(100%-28px)] max-md:py-8 max-md:pb-14">
      <header className="mb-7 flex items-end justify-between gap-5 max-md:items-start max-md:flex-col">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            AI Hub Directory
          </span>
          <div className="flex items-baseline gap-4">
            <h1 className="mt-2 text-[clamp(32px,4vw,42px)] font-semibold leading-tight tracking-[-0.04em]">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        <strong className="text-2xl font-semibold">
          {data?.total ?? 0}
          <small className="ml-1 text-xs font-normal text-muted-foreground">
            {copy.listView.itemCount}
          </small>
        </strong>
      </header>
      <section
        className="mb-6 flex flex-wrap items-center gap-3"
        aria-label={`${title}筛选`}
      >
        <ToggleGroup
          type="single"
          value={query.sortBy}
          onValueChange={(value) =>
            value &&
            update({ sortBy: value as ListSortBy })
          }
          variant="outline"
          size="sm"
          aria-label={copy.listView.sortBy}
          className="max-md:order-1 max-md:w-full"
        >
          {resourceSortOptions.map((item) => (
            <ToggleGroupItem key={item.key} value={item.key}>
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div
          className="relative flex min-w-0 flex-1 justify-end max-md:order-2"
          aria-label={copy.listView.search}
        >
          <ExpandableSearch
            value={query.q ?? ""}
            onChange={(value) => update({ q: value || undefined })}
            onClear={() => update({ q: undefined })}
            placeholder={`搜索${title}`}
          />
        </div>
        {categorySupported && categories.length > 0 && (
          <label className="flex min-w-[150px] items-center gap-2 max-md:order-3">
            <SlidersHorizontal size={14} className="text-muted-foreground" />
            <span className="sr-only">{copy.listView.category}</span>
            <Select
              value={query.category ?? "all"}
              onValueChange={(value) =>
                update({ category: value === "all" ? undefined : value })
              }
            >
              <SelectTrigger className="min-w-[140px]" aria-label={copy.listView.category}>
                <SelectValue placeholder={copy.listView.allCategories} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{copy.listView.allCategories}</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.categoryId} value={category.categoryId}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        )}
        <ToggleGroup
          type="single"
          value={display}
          onValueChange={(value) =>
            value && onDisplayChange(value as "grid" | "list")
          }
          variant="outline"
          size="sm"
          aria-label={copy.listView.display}
          className="max-md:order-4"
        >
          <ToggleGroupItem value="list" aria-label={copy.listView.listDisplay}>
            <List size={16} />
          </ToggleGroupItem>
          <ToggleGroupItem value="grid" aria-label={copy.listView.gridDisplay}>
            <Grid2X2 size={16} />
          </ToggleGroupItem>
        </ToggleGroup>
      </section>
      <section data-testid="resource-state-region" aria-live="polite">
        {pending ? (
          <LoadingState label={`正在加载${title}`} />
        ) : error ? (
          <ErrorState retry={retry} />
        ) : !data?.items.length ? (
          <EmptyState
            title={copy.listView.emptyTitle}
            description={copy.listView.emptyDescription}
            action={
              hasFilter ? (
                <Button
                  variant="outline"
                  onClick={() =>
                    update({ q: undefined, category: undefined, page: 1 })
                  }
                >
                  {copy.listView.clearFilter}
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div
            data-view={display}
            className={
              display === "grid"
                ? "grid grid-cols-3 gap-4 max-[1020px]:grid-cols-2 max-md:grid-cols-1"
                : "rounded-[12px] border border-border/80 bg-card px-5"
            }
          >
            {data.items.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                compact={display === "list"}
              />
            ))}
          </div>
        )}
      </section>
      {data && data.total > data.pageSize && (
        <Pagination
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          onChange={(page) => update({ page })}
        />
      )}
    </main>
  );
}
