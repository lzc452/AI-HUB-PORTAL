import { Clock3, Crown, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ErrorState, LoadingState } from "@/components/common";
import { copy, interpolate } from "@/apis/static-data";
import { useAppsHuntQuery, useHuntVoteMutation, useRequireLogin } from "@/hooks";
import { appHuntMedal, formatCompactNumber, initials } from "@/utils";
import type { AppHuntEntry, AppHuntPayload } from "@/types";

const PAGE_SHELL = "mx-auto min-h-[calc(100vh-61px)] w-[min(1180px,calc(100%-48px))] py-12 max-md:w-[calc(100%-28px)]";

/**
 * 排行榜行的栅格布局。
 * 桌面 5 列（序号/头像/信息/票数/按钮），移动端 3 列且票数与按钮换行到第二行。
 */
const ROW_GRID = [
  "grid grid-cols-[28px_42px_minmax(0,1fr)_70px_auto] items-center gap-3",
  "border-b border-border px-5 py-4 last:border-b-0",
  "max-md:grid-cols-[28px_42px_minmax(0,1fr)] max-md:gap-2 max-md:px-3",
].join(" ");

export default function AppsHuntPage() {
  const query = useAppsHuntQuery();
  const vote = useHuntVoteMutation();
  const requireLogin = useRequireLogin();

  if (query.isPending) {
    return (
      <main className={PAGE_SHELL}>
        <LoadingState label={copy.hunt.loading} />
      </main>
    );
  }
  if (query.isError || !query.data) {
    return (
      <main className={PAGE_SHELL}>
        <ErrorState retry={() => query.refetch()} />
      </main>
    );
  }

  return (
    <main className={`${PAGE_SHELL} pb-[72px] max-md:py-8`}>
      <HuntHeader data={query.data} />
      <Leaderboard data={query.data} onVote={vote} requireLogin={requireLogin} />
      {query.data.history.length > 0 && <HuntHistory history={query.data.history} />}
    </main>
  );
}

/** 顶部活动横幅：周期名 + 描述 + 截止时间（或活动状态）。 */
function HuntHeader({ data }: { data: AppHuntPayload }) {
  return (
    <Card className="mb-8 flex-row items-center gap-5 rounded-[22px] bg-[#f3f1ff] p-9 shadow-none max-md:flex-col max-md:items-start max-md:p-6">
      <span className="grid size-14 place-items-center rounded-2xl bg-white text-violet-600">
        <Crown size={26} />
      </span>
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {copy.hunt.eyebrow}
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.04em]">{data.periodName}</h1>
        {data.description && <p className="mt-1 text-sm text-muted-foreground">{data.description}</p>}
        {data.closesAt ? <Deadline closesAt={data.closesAt} /> : <PeriodStatus periodStatus={data.periodStatus} />}
      </div>
    </Card>
  );
}

function Deadline({ closesAt }: { closesAt: string }) {
  return (
    <small className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Clock3 size={14} />
      {interpolate(copy.hunt.deadline, { date: new Date(closesAt).toLocaleString("zh-CN") })}
    </small>
  );
}

function PeriodStatus({ periodStatus }: { periodStatus: AppHuntPayload["periodStatus"] }) {
  return (
    <small className="mt-3 block text-xs text-muted-foreground">
      {interpolate(copy.hunt.activityStatus, {
        status: periodStatus === "active" ? copy.hunt.voting : copy.hunt.ended,
      })}
    </small>
  );
}

/** 排行榜：排名行 + 投票按钮。 */
function Leaderboard({
  data,
  onVote,
  requireLogin,
}: {
  data: AppHuntPayload;
  onVote: ReturnType<typeof useHuntVoteMutation>;
  requireLogin: ReturnType<typeof useRequireLogin>;
}) {
  return (
    <Card className="overflow-hidden p-0 shadow-none">
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 text-sm">
        <div className="flex items-center gap-2">
          <Trophy size={19} />
          <strong>{copy.hunt.leaderboard}</strong>
        </div>
        <span className="text-xs text-muted-foreground max-md:hidden">{copy.hunt.voteRecorded}</span>
      </header>
      {data.entries.map((entry) => (
        <HuntRow
          key={entry.entryId}
          entry={entry}
          canVote={data.periodStatus === "active"}
          voteDisabled={onVote.isPending}
          justVoted={onVote.isSuccess && onVote.variables?.entryId === entry.entryId}
          onVote={onVote}
          requireLogin={requireLogin}
          periodId={data.periodId}
        />
      ))}
    </Card>
  );
}

function HuntRow({
  entry,
  canVote,
  voteDisabled,
  justVoted,
  onVote,
  requireLogin,
  periodId,
}: {
  entry: AppHuntEntry;
  canVote: boolean;
  voteDisabled: boolean;
  justVoted: boolean;
  onVote: ReturnType<typeof useHuntVoteMutation>;
  requireLogin: ReturnType<typeof useRequireLogin>;
  periodId: string;
}) {
  // 服务端返回的 hasVoted + 本次投票乐观结果，两者任一为真即视为已投。
  const hasVoted = entry.hasVoted || justVoted;

  const handleVote = () =>
    requireLogin(() =>
      onVote.mutate(
        { periodId, entryId: entry.entryId },
        {
          onSuccess: () => toast.success(copy.hunt.votedToast),
          onError: () => toast.error(copy.hunt.voteFailedToast),
        },
      ),
    );

  return (
    <article className={ROW_GRID}>
      <strong className="text-lg text-muted-foreground">{entry.rank}</strong>
      <Avatar className="size-10 rounded-xl">
        <AvatarImage src={entry.app.iconUrl ?? undefined} alt="" />
        <AvatarFallback className="rounded-xl bg-indigo-50 text-xs font-bold text-indigo-700">
          {initials(entry.app.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <strong className="truncate text-sm">{entry.app.name}</strong>
          <span className="text-xs text-muted-foreground">{appHuntMedal(entry)}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {entry.app.description}
        </p>
      </div>
      <div className="text-right max-md:col-start-2 max-md:row-start-2 max-md:flex max-md:items-baseline max-md:gap-1 max-md:text-left">
        <strong>{formatCompactNumber(entry.votes)}</strong>
        <span className="ml-1 text-xs text-muted-foreground">{copy.hunt.voteCount}</span>
      </div>
      <Button
        size="sm"
        variant={hasVoted ? "secondary" : "outline"}
        className="max-md:col-start-3 max-md:row-start-2 max-md:justify-self-end"
        disabled={voteDisabled || hasVoted || !canVote}
        onClick={handleVote}
      >
        {hasVoted ? copy.hunt.voted : copy.hunt.vote}
      </Button>
    </article>
  );
}

/** 历史期次：冠军一览。 */
function HuntHistory({ history }: { history: AppHuntPayload["history"] }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{copy.hunt.historyTitle}</h2>
      <div className="mt-3 grid gap-2">
        {history.map((item) => (
          <div className="flex items-center justify-between border-b border-border py-3 text-sm" key={item.periodId}>
            <span className="text-muted-foreground">{item.periodName}</span>
            <strong>{item.winnerName}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}