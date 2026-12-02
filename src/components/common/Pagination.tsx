import { copy, interpolate } from "@/apis/static-data";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";

/** 左右翻页按钮：结构相同，仅方向图标与可用条件不同。 */
function PageStep({
  label,
  icon,
  disabled,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <PaginationItem>
      <Button
        variant="outline"
        size="icon"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
      >
        {icon}
      </Button>
    </PaginationItem>
  );
}

export function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <PaginationRoot
      aria-label={copy.pagination.aria}
      className="mt-8 text-sm text-muted-foreground"
    >
      <PaginationContent>
        <PageStep
          label={copy.pagination.previous}
          icon={<ChevronLeft size={16} />}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        />
        <li className="px-3 text-sm text-muted-foreground">
          {interpolate(copy.pagination.pageLabel, { page, pages })}
        </li>
        <PageStep
          label={copy.pagination.next}
          icon={<ChevronRight size={16} />}
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        />
      </PaginationContent>
    </PaginationRoot>
  );
}
