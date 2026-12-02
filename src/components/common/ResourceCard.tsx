import { Download, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { ResourceSummary } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { cn, formatCompactNumber, initials } from "@/utils";
import { ResourceBadge } from "@/components/common/ResourceBadge";

const COMPACT_CLASS = [
  "group relative grid min-h-[97px] grid-cols-[40px_minmax(0,1fr)] items-start gap-x-3 py-6",
  "border-b border-border/80 last:border-b-0 transition-colors hover:bg-muted/50",
  "sm:grid-cols-[40px_minmax(0,1fr)_auto]",
].join(" ");

const CARD_CLASS = [
  "relative grid h-full min-h-[182px] grid-cols-[40px_minmax(0,1fr)] grid-rows-[auto_1fr_auto] gap-x-3 gap-y-0",
  "rounded-[12px] border-border bg-card px-5 py-6 shadow-none",
  "transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-border/80 hover:shadow-lg",
].join(" ");

const TAG_CLASS = "max-w-36 truncate rounded-full border border-border px-2 py-0.5 text-[10px] font-normal leading-[14px] text-[#969696]";

/** 网格与列表共用已有资源字段，按参考图调整信息层级。 */
function ResourceCardBody({ resource, compact }: { resource: ResourceSummary; compact: boolean }) {
  return (
    <>
      <Avatar className={cn("size-10 shrink-0 rounded-lg bg-muted", compact && "row-span-2 self-center")}>
        <AvatarImage className="object-contain" src={resource.iconUrl ?? undefined} alt="" />
        <AvatarFallback className="rounded-lg bg-muted text-xs font-semibold text-muted-foreground">
          {initials(resource.name)}
        </AvatarFallback>
      </Avatar>
      <div className={cn("col-start-2 min-w-0", compact && "flex flex-wrap items-center gap-x-2 gap-y-1")}>
        <strong className="block min-w-0 truncate text-base font-medium leading-[22px] text-foreground" title={resource.name}>
          {resource.name}
        </strong>
        <div className={cn("flex min-w-0 gap-1.5", !compact && "mt-1")}>
          {resource.tags.length > 0 ? resource.tags.slice(0, 2).map((tag) => (
            <span key={tag} className={TAG_CLASS} title={tag}>{tag}</span>
          )) : (
            <ResourceBadge
              type={resource.type}
              className="border-border bg-transparent px-2 py-0.5 text-[10px] font-normal leading-[14px] text-[#969696]"
            />
          )}
        </div>
      </div>
      <p className={cn(
        "min-w-0 text-[13px] leading-5 text-[#858585]",
        compact ? "col-start-2 row-start-2 mt-1.5 truncate" : "col-span-2 mt-3 line-clamp-2",
      )} title={resource.description}>
        {resource.description}
      </p>
      <div className={cn(
        "flex min-w-0 items-center gap-3 text-xs leading-4 text-[#a3a3a3]",
        compact ? "col-start-2 mt-2 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:mt-0.5 sm:gap-6" : "col-span-2 mt-4",
      )}>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`收藏 ${resource.stars}`}>
          <Star size={12} strokeWidth={1.5} aria-hidden="true" />
          {formatCompactNumber(resource.stars)}
        </span>
        {resource.downloads !== undefined && (
          <span className="inline-flex shrink-0 items-center gap-1" aria-label={`下载 ${resource.downloads}`}>
            <Download size={12} strokeWidth={1.5} aria-hidden="true" />
            {formatCompactNumber(resource.downloads)}
          </span>
        )}
        <span className="min-w-0 truncate" title={resource.owner.displayName}>{resource.owner.displayName}</span>
      </div>
    </>
  );
}

export function ResourceCard({
  resource,
  compact = false,
  className,
}: {
  resource: ResourceSummary;
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <Link className={cn(COMPACT_CLASS, className)} to={resource.href}>
        <ResourceCardBody resource={resource} compact />
      </Link>
    );
  }

  return (
    <Link className="group block h-full" to={resource.href}>
      <Card className={cn(CARD_CLASS, className)}>
        <ResourceCardBody resource={resource} compact={false} />
      </Card>
    </Link>
  );
}
