import { CalendarDays, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { ApiError } from "@/apis/common";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, MarkdownContent } from "@/components/common";
import { copy, docsNavigation } from "@/apis/static-data";
import { useContentPageQuery } from "@/hooks";
import { useDocsStore } from "@/store";
import type { ContentPage, ContentPageSlug } from "@/types";
import { DOC_PAGE_TITLES } from "@/pages/docs/doc-page-titles";
import { PAGE_CONTAINER, cn, formatDate } from "@/utils";

const PAGE_CLASS = cn(PAGE_CONTAINER, "min-h-[calc(100vh-61px)] py-12");

const PAGE_PENDING_CLASS =
  "mx-auto min-h-[calc(100vh-61px)] w-[min(1180px,calc(100%-48px))] py-12 max-md:w-[calc(100%-28px)]";

const CONTENT_PAGE_CLASS = cn(
  PAGE_CONTAINER,
  "min-h-[calc(100vh-61px)] py-12 pb-[72px] max-md:py-8",
);

const EYEBROW_CLASS = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";

const TOC_ASIDE_CLASS = [
  "sticky top-[86px] flex flex-col gap-2.5 border-l border-border pl-4 text-xs",
  "max-md:static max-md:mb-5",
].join(" ");

function ContentPageHeader({ page }: { page: ContentPage }) {
  return (
    <header className="mb-10 max-w-3xl">
      <span className={EYEBROW_CLASS}>{copy.docs.eyebrow}</span>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.045em]">{page.title}</h1>
      {page.summary && (
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">{page.summary}</p>
      )}
      <small className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <CalendarDays size={14} />
        {copy.docs.updated} {formatDate(page.updatedAt)}
      </small>
    </header>
  );
}

function TableOfContents({
  open,
  onNavigate,
}: {
  open: boolean;
  onNavigate: () => void;
}) {
  return (
    <aside
      className={`${TOC_ASIDE_CLASS} ${open ? "max-md:flex" : "max-md:hidden"}`}
    >
      <strong>{copy.docs.navigation}</strong>
      {docsNavigation.map((item) => (
        <Link
          className="text-muted-foreground hover:text-foreground"
          to={item.href}
          onClick={onNavigate}
          key={item.href}
        >
          {item.label}
        </Link>
      ))}
    </aside>
  );
}

export function ContentPageView({ slug }: { slug: ContentPageSlug }) {
  const query = useContentPageQuery(slug);
  const tocOpen = useDocsStore((state) => state.tocOpen);
  const setTocOpen = useDocsStore((state) => state.setTocOpen);
  const isNotFound = query.error instanceof ApiError && query.error.status === 404;
  if (query.isPending)
    return (
      <main className={PAGE_PENDING_CLASS}>
        <LoadingState label={copy.docs.loading} />
      </main>
    );
  if (isNotFound)
    return (
      <main className={CONTENT_PAGE_CLASS}>
        <header className="mb-10 max-w-3xl">
          <span className={EYEBROW_CLASS}>{copy.docs.eyebrow}</span>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.045em]">
            {DOC_PAGE_TITLES[slug]}
          </h1>
        </header>
        <div className="grid grid-cols-[220px_minmax(0,760px)] items-start gap-16 max-[900px]:grid-cols-[180px_minmax(0,1fr)] max-md:block">
          <TableOfContents open={tocOpen} onNavigate={() => setTocOpen(false)} />
          <EmptyState
            title={copy.docs.placeholderTitle}
            description={copy.docs.placeholderDescription}
          />
        </div>
      </main>
    );
  if (query.isError || !query.data)
    return (
      <main className={PAGE_CLASS}>
        <ErrorState retry={() => query.refetch()} />
      </main>
    );
  const bodyMarkdown = query.data.markdown ?? "";
  const isEmptyBody = bodyMarkdown.trim().length === 0;
  return (
    <main className={CONTENT_PAGE_CLASS}>
      <ContentPageHeader page={query.data} />
      <Button
        variant="outline"
        className="mb-4 hidden max-md:inline-flex"
        onClick={() => setTocOpen(!tocOpen)}
      >
        <Menu size={15} />
        {copy.docs.toc}
      </Button>
      <div className="grid grid-cols-[220px_minmax(0,760px)] items-start gap-16 max-[900px]:grid-cols-[180px_minmax(0,1fr)] max-md:block">
        <TableOfContents open={tocOpen} onNavigate={() => setTocOpen(false)} />
        {isEmptyBody ? (
          <EmptyState />
        ) : (
          <MarkdownContent className="text-muted-foreground" markdown={bodyMarkdown} />
        )}
      </div>
    </main>
  );
}
