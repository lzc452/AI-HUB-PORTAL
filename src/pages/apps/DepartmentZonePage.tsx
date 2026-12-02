import { Building2, Search, UsersRound } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState } from "@/components/common";
import { copy, interpolate } from "@/apis/static-data";
import { useDepartmentsQuery } from "@/hooks";
import type { DepartmentSummary } from "@/types";
import { PAGE_CONTAINER, cn } from "@/utils";

const ZONE_MAIN_CLASS = cn(
  PAGE_CONTAINER,
  "min-h-[calc(100vh-61px)] py-12 pb-[72px] max-md:py-8",
);

const PAGE_MAIN_CLASS = cn(PAGE_CONTAINER, "min-h-[calc(100vh-61px)] py-12");

const EYEBROW_CLASS = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";

const DEPARTMENT_GRID_CLASS =
  "grid grid-cols-3 gap-4 max-[1020px]:grid-cols-2 max-md:grid-cols-1";

const DEPARTMENT_CARD_CLASS =
  "h-full gap-3 rounded-xl p-5 shadow-none transition hover:-translate-y-0.5 hover:shadow-lg";

const DEPARTMENT_META_CLASS = "mt-auto flex flex-wrap gap-3 text-xs text-muted-foreground";

function ZoneHeader({
  keyword,
  onKeywordChange,
}: {
  keyword: string;
  onKeywordChange: (value: string) => void;
}) {
  return (
    <header className="mb-10 max-w-3xl rounded-[22px] bg-indigo-50 p-9 max-md:p-6">
      <span className={EYEBROW_CLASS}>{copy.departments.zoneEyebrow}</span>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
        {copy.departments.zoneTitle}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {copy.departments.zoneDescription}
      </p>
      <label className="relative mt-6 block max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="bg-white pl-9"
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
          placeholder={copy.departments.searchPlaceholder}
        />
      </label>
    </header>
  );
}

function DepartmentCard({ department }: { department: DepartmentSummary }) {
  return (
    <Link to={`/department/${department.departmentId}`}>
      <Card className={DEPARTMENT_CARD_CLASS}>
        <div className="grid size-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
          <Building2 size={23} />
        </div>
        <h2 className="m-0 text-lg font-semibold">{department.name}</h2>
        <p className="m-0 text-sm leading-relaxed text-muted-foreground">
          {department.description}
        </p>
        <div className={DEPARTMENT_META_CLASS}>
          <span className="inline-flex items-center gap-1">
            <UsersRound size={13} />
            {interpolate(copy.departments.memberCount, { count: department.memberCount })}
          </span>
          <span>
            {interpolate(copy.departments.resourceCount, { count: department.resourceCount })}
          </span>
        </div>
      </Card>
    </Link>
  );
}

export default function DepartmentZonePage() {
  const [params, setParams] = useSearchParams();
  const query = useDepartmentsQuery();
  const keyword = params.get("q") ?? "";
  if (query.isPending)
    return (
      <main className={PAGE_MAIN_CLASS}>
        <LoadingState label={copy.departments.zoneLoading} />
      </main>
    );
  if (query.isError || !query.data)
    return (
      <main className={PAGE_MAIN_CLASS}>
        <ErrorState retry={() => query.refetch()} />
      </main>
    );
  const departments = query.data.filter((item) =>
    `${item.name}${item.description}`.toLowerCase().includes(keyword.toLowerCase()),
  );
  const handleKeywordChange = (value: string) => {
    setParams(value ? { q: value } : {}, { replace: true });
  };
  return (
    <main className={ZONE_MAIN_CLASS}>
      <ZoneHeader keyword={keyword} onKeywordChange={handleKeywordChange} />
      {departments.length ? (
        <div className={DEPARTMENT_GRID_CLASS}>
          {departments.map((department) => (
            <DepartmentCard key={department.departmentId} department={department} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={copy.departments.zoneEmptyTitle}
          description={copy.departments.zoneEmptyDescription}
        />
      )}
    </main>
  );
}