import { useParams } from "react-router-dom";
import { ErrorState, LoadingState, ResourceDetailView } from "@/components/common";
import { copy } from "@/apis/static-data";
import { useMcpQuery } from "@/hooks";
import { PAGE_CONTAINER, cn } from "@/utils";

const DETAIL_MAIN_CLASS = cn(PAGE_CONTAINER, "min-h-[calc(100vh-61px)] py-12");

export default function McpDetailPage() {
  const { mcpSlug = "" } = useParams();
  const query = useMcpQuery(mcpSlug);
  if (query.isPending)
    return (
      <main className={DETAIL_MAIN_CLASS}>
        <LoadingState label={copy.detailPages.loading("mcp")} />
      </main>
    );
  if (query.isError || !query.data)
    return (
      <main className={DETAIL_MAIN_CLASS}>
        <ErrorState retry={() => query.refetch()} message={copy.detailPages.notFound("mcp")} />
      </main>
    );
  return <ResourceDetailView detail={query.data} />;
}
