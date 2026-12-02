import { useParams } from "react-router-dom";
import { ErrorState, LoadingState, ResourceDetailView } from "@/components/common";
import { copy } from "@/apis/static-data";
import { useSkillQuery } from "@/hooks";
import { PAGE_CONTAINER, cn } from "@/utils";

const DETAIL_MAIN_CLASS = cn(PAGE_CONTAINER, "min-h-[calc(100vh-61px)] py-12");

export default function SkillDetailPage() {
  const { userId = "", skillSlug = "" } = useParams();
  const query = useSkillQuery(userId, skillSlug);
  if (query.isPending)
    return (
      <main className={DETAIL_MAIN_CLASS}>
        <LoadingState label={copy.detailPages.loading("skill")} />
      </main>
    );
  if (query.isError || !query.data)
    return (
      <main className={DETAIL_MAIN_CLASS}>
        <ErrorState retry={() => query.refetch()} message={copy.detailPages.notFound("skill")} />
      </main>
    );
  return <ResourceDetailView detail={query.data} />;
}
