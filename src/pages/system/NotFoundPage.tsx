import { ArrowLeft, SearchX } from "lucide-react";
import { Link } from "react-router-dom";
import { copy } from "@/apis/static-data";
import { Button } from "@/components/ui/button";

const CENTERED_PAGE_CLASS = [
  "flex min-h-screen flex-col items-center justify-center",
  "gap-3 px-5 py-12 text-center",
].join(" ");

const EYEBROW_CLASS = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";

const TITLE_CLASS = "text-3xl font-semibold tracking-[-0.04em]";

export default function NotFoundPage() {
  return (
    <main className={CENTERED_PAGE_CLASS}>
      <SearchX className="size-11 text-muted-foreground" />
      <span className={EYEBROW_CLASS}>{copy.system.notFoundEyebrow}</span>
      <h1 className={TITLE_CLASS}>{copy.system.notFoundTitle}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{copy.system.notFoundDescription}</p>
      <Button asChild className="mt-2">
        <Link to="/">
          <ArrowLeft size={15} />
          {copy.system.backHome}
        </Link>
      </Button>
    </main>
  );
}
