import { copy, interpolate, resourcePaths, resourceTabs } from "@/apis/static-data";
import { CheckCircle2, Download, ExternalLink, File, Heart, ImagePlus, MessageCircle, Reply, ShieldCheck, Smile, Star } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import type { PortalCommentSort, ResourceComment, ResourceDetail, ResourceVersion } from "@/types";
import { useCreateComment, useFavoriteMutation, useRequireLogin, useCurrentActor, useResourceComments, useResourceVersions } from "@/hooks";
import { asAppDetail, asMcpDetail, asSkillDetail, formatCompactNumber, formatDate, initials, resourceLabel } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { DetailTabs } from "@/components/common/DetailTabs";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/StatePanel";
import { MarkdownContent } from "@/components/common/MarkdownContent";
import { ResourceBadge, StatusBadge } from "@/components/common/ResourceBadge";
import { Badge } from "@/components/ui/badge";
import { ResourceCodeViewer } from "@/components/common/ResourceCodeViewer";
import { SkillCodeViewer } from "@/components/common/SkillCodeViewer";
import { AuthorActionOutline } from "@/components/dashboard/AuthorActionOutline";

const securityState = {
  passed: { label: copy.detail.scanPassed, tone: "text-emerald-600", card: "border-emerald-200 bg-emerald-50/60 text-emerald-900", icon: "text-emerald-600" },
  pending: { label: copy.detail.scanPending, tone: "text-amber-700", card: "border-amber-200 bg-amber-50/60 text-amber-900", icon: "text-amber-600" },
  failed: { label: copy.detail.scanFailed, tone: "text-red-700", card: "border-red-200 bg-red-50/60 text-red-900", icon: "text-red-600" },
  unknown: { label: copy.detail.scanUnknown, tone: "text-muted-foreground", card: "border-border bg-muted/40 text-foreground", icon: "text-muted-foreground" },
} as const;

/** 详情页的 tab 定义：有文件树时在「版本与文件」后插入只读代码页签。 */
function buildTabs(hasFiles: boolean) {
  if (!hasFiles) return [...resourceTabs];
  return [...resourceTabs.slice(0, 2), { key: "code", label: copy.detail.codeTab }, ...resourceTabs.slice(2)];
}

export function ResourceDetailView({ detail }: { detail: ResourceDetail }) {
  const [params, setParams] = useSearchParams();
  const tabs = buildTabs(detail.type === "skill" || Boolean(detail.files?.length));
  const requestedTab = params.get("tab") ?? "overview";
  // URL 里的 tab 值不可信：只在页签集合内生效，否则回落到概览。
  const active = tabs.some((tab) => tab.key === requestedTab) ? requestedTab : "overview";
  const favorite = useFavoriteMutation(detail.type, detail.id);
  const requireLogin = useRequireLogin();
  const actor = useCurrentActor();

  const changeTab = (tab: string) =>
    setParams(
      (current) => {
        if (tab === "overview") current.delete("tab");
        else current.set("tab", tab);
        return current;
      },
      { replace: true },
    );

  const toggleFavorite = () =>
    requireLogin(() =>
      favorite.mutate(!detail.isStarred, {
        onSuccess: (_, activeValue) =>
          toast.success(activeValue ? copy.detail.favoriteAdded : copy.detail.favoriteRemoved),
        onError: () => toast.error(copy.detail.favoriteFailed),
      }),
    );

  const resourcePath = resourcePaths[detail.type];

  return (
    <main className="mx-auto min-h-[calc(100vh-61px)] w-[min(1180px,calc(100%-48px))] py-12 pb-[72px] max-md:w-[calc(100%-28px)] max-md:py-8 max-md:pb-14">
      <Breadcrumb className="mb-5">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={resourcePath}>{resourceLabel(detail.type)}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{detail.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <section className="flex items-start gap-5 py-3 max-md:flex-wrap">
        <Avatar className="size-20 shrink-0 rounded-2xl border border-border bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-700 max-md:size-16">
          <AvatarImage src={detail.iconUrl ?? undefined} alt="" />
          <AvatarFallback className="rounded-2xl bg-transparent text-xl font-extrabold text-indigo-700">
            {initials(detail.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 max-md:flex-col max-md:items-start">
            <h1 className="m-0 text-[clamp(28px,4vw,44px)] font-semibold tracking-[-0.04em]">{detail.name}</h1>
            <ResourceBadge type={detail.type} />
          </div>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{detail.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span>{interpolate(copy.detail.publishedBy, { name: detail.owner.displayName })}</span>
            <span className="inline-flex items-center gap-1">
              <Star size={14} />
              {formatCompactNumber(detail.stars)}
            </span>
            {detail.downloads !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Download size={14} />
                {formatCompactNumber(detail.downloads)}
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {detail.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <Button
          variant={detail.isStarred ? "default" : "outline"}
          className="shrink-0 max-md:w-full"
          disabled={favorite.isPending}
          onClick={toggleFavorite}
        >
          <Heart size={16} fill={detail.isStarred ? "currentColor" : "none"} />
          {detail.isStarred ? copy.detail.favorited : copy.detail.favorite}
        </Button>
      </section>
      <AuthorActionOutline detail={detail} actor={actor.data ?? null} />
      <Tabs value={active} onValueChange={changeTab} className="mt-5 w-full">
        <DetailTabs tabs={tabs} />
        <div className="mt-7 grid grid-cols-[minmax(0,1fr)_300px] items-start gap-8 max-[900px]:flex max-[900px]:flex-col">
          <section className="min-w-0">
            <DetailPanel tab={active} detail={detail} />
          </section>
          <DetailSidebar detail={detail} onOpenInstall={() => requireLogin(() => changeTab("install"))} />
        </div>
      </Tabs>
    </main>
  );
}

/** 按当前页签渲染主体内容；与外层布局解耦，避免主组件里堆叠一串条件表达式。 */
function DetailPanel({ tab, detail }: { tab: string; detail: ResourceDetail }) {
  switch (tab) {
    case "overview":
      return <Overview detail={detail} />;
    case "versions":
      return <Versions detail={detail} />;
    case "code":
      return detail.type === "skill" ? (
        <SkillCodeViewer ownerEmployeeId={detail.owner.employeeId} slug={detail.slug} />
      ) : detail.files ? (
        <ResourceCodeViewer files={detail.files} />
      ) : null;
    case "install":
      return <Install detail={detail} />;
    case "comments":
      return <Comments detail={detail} />;
    case "security":
      return <Security detail={detail} />;
    default:
      return <Overview detail={detail} />;
  }
}

/** 右侧粘性操作卡：版本、安全状态与最近更新。 */
function DetailSidebar({ detail, onOpenInstall }: { detail: ResourceDetail; onOpenInstall: () => void }) {
  const security = securityState[detail.securityStatus];
  return (
    <Card className="sticky top-[86px] gap-4 p-5 shadow-none max-[900px]:static max-[900px]:order-[-1] max-[900px]:w-full">
      <strong>{copy.detail.startUsing}</strong>
      <p className="m-0 text-sm text-muted-foreground">
        {copy.detail.currentStableVersion}{" "}
        <b className="text-foreground">
          {detail.version ? `v${detail.version}` : copy.detail.versionUnknown}
        </b>
      </p>
      <Button className="w-full" onClick={onOpenInstall}>
        <ExternalLink size={15} />
        {detail.type === "app" ? copy.detail.openApp : copy.detail.viewInstall}
      </Button>
      <dl className="m-0 grid gap-4 border-t border-border pt-4 text-xs">
        <div>
          <dt className="text-muted-foreground">{copy.detail.compatibility}</dt>
          <dd className="mt-1 font-semibold">
            {detail.compatibility.length ? detail.compatibility.join(" · ") : copy.detail.compatibilityUnknown}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{copy.detail.securityStatus}</dt>
          <dd className={`mt-1 inline-flex items-center gap-1 font-semibold ${security.tone}`}>
            <CheckCircle2 size={14} />
            {security.label}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{copy.detail.recentlyUpdated}</dt>
          <dd className="mt-1 font-semibold">{formatDate(detail.updatedAt)}</dd>
        </div>
      </dl>
    </Card>
  );
}

function Overview({ detail }: { detail: ResourceDetail }) {
  return (
    <article className="space-y-8 text-[15px] leading-relaxed text-muted-foreground">
      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {copy.detail.overviewEyebrow}
      </span>
      <MarkdownContent markdown={detail.overview} />
      <div>
        <h3 className="mb-4 text-2xl font-semibold tracking-tight text-foreground">
          {copy.detail.capabilityTags}
        </h3>
        <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
          {detail.tags.map((tag) => (
            <div className="flex flex-col gap-2 rounded-xl border border-border p-4" key={tag}>
              <strong className="text-sm text-foreground">{tag}</strong>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

/** 版本历史时间线：仅 skill/plugin/mcp 拉取；app 走草稿/审核域，不调用本端点。 */
function VersionTimeline({ items }: { items: ResourceVersion[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const scan = securityState[item.scanStatus];
        return (
          <article key={item.versionId} className="rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-foreground">v{item.version}</strong>
              {item.isCurrent && (
                <Badge variant="outline" className="rounded-full text-[11px] font-semibold">
                  {copy.detail.currentVersion}
                </Badge>
              )}
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${scan.tone}`}>
                {scan.label}
              </span>
              <time className="ml-auto text-xs text-muted-foreground">{formatDate(item.createdAt)}</time>
            </div>
            <p className="m-0 mt-2 text-sm">
              {item.changelog || copy.detail.versionChangelogEmpty}
            </p>
          </article>
        );
      })}
    </div>
  );
}

function Versions({ detail }: { detail: ResourceDetail }) {
  const rootFiles = detail.files ?? [];
  const versions = useResourceVersions(detail.type, detail.id);
  const isNative = detail.type !== "app";
  return (
    <div className="space-y-4 text-muted-foreground">
      <h2 className="m-0 text-2xl font-semibold tracking-tight text-foreground">
        {copy.detail.versionsTitle}
      </h2>
      <Card className="flex-row items-center justify-between gap-4 p-4 shadow-none">
        <div className="flex flex-col gap-1">
          <strong className="text-foreground">
            {detail.version ? `v${detail.version}` : copy.detail.versionUnknown}
          </strong>
          <span className="text-xs">
            {interpolate(copy.detail.currentStableWithDate, { date: formatDate(detail.updatedAt) })}
          </span>
        </div>
        <StatusBadge status={detail.status} />
      </Card>
      {isNative &&
        (versions.isPending ? (
          <LoadingState />
        ) : versions.isError ? (
          <ErrorState retry={() => void versions.refetch()} />
        ) : !versions.data?.length ? (
          <EmptyState
            title={copy.detail.versionsEmpty}
            description={copy.detail.versionsEmptyDescription}
          />
        ) : (
          <VersionTimeline items={versions.data} />
        ))}
      {rootFiles.map((file) => (
        <div className="flex items-center gap-3 border-b border-border py-3 text-sm" key={file.path}>
          <File size={17} />
          <span className="text-foreground">{file.name}</span>
          <small className="ml-auto">
            {file.type === "directory" ? `${file.children?.length ?? 0} 项` : `${file.size ?? 0} B`}
          </small>
        </div>
      ))}
      <p className="m-0 text-xs">{copy.detail.versionAssetsNote}</p>
    </div>
  );
}

function Install({ detail }: { detail: ResourceDetail }) {
  // 各类型的“安装/配置”载荷字段不同，按类型收窄一次取值，避免重复断言。
  const installSnippet =
    asSkillDetail(detail)?.installCommand ??
    asMcpDetail(detail)?.configTemplate ??
    `在 AI Hub 中打开 ${detail.name}`;

  const app = asAppDetail(detail);
  const mcp = asMcpDetail(detail);

  return (
    <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
      <h2 className="m-0 text-2xl font-semibold tracking-tight text-foreground">
        {app ? copy.detail.installDeliveryTitle : copy.detail.installTitle}
      </h2>
      <p className="m-0">{copy.detail.installPolicy}</p>
      <pre className="overflow-x-auto rounded-xl border border-zinc-700 bg-zinc-900 p-4 font-mono text-xs leading-relaxed text-zinc-100">
        <code>{installSnippet}</code>
      </pre>
      {app && (
        <div className="flex flex-wrap gap-2">
          {app.deliveryTypes.map((type) => (
            <span key={type} className="rounded-full bg-muted px-2.5 py-1 text-xs">
              {type}
            </span>
          ))}
        </div>
      )}
      {mcp && (
        <p className="m-0 text-xs">
          {copy.detail.authMethod}
          {mcp.authentication}
        </p>
      )}
    </div>
  );
}

/** 评论正文上限：目标契约 500 字；发表写链路仍属 W04 未验证，仅做输入轮廓。 */
const COMMENT_MAX_LENGTH = 500;

interface CommentComposerProps {
  body: string;
  replyTo: string | null;
  submitting: boolean;
  onBodyChange: (value: string) => void;
  onCancelReply: () => void;
  onSubmit: (event: FormEvent) => void;
  onRequireLogin: () => void;
}

/** 评论输入区：回复目标提示 + 输入框 + 表情/图片轮廓控件 + 字数/提交。 */
function CommentComposer({
  body,
  replyTo,
  submitting,
  onBodyChange,
  onCancelReply,
  onSubmit,
  onRequireLogin,
}: CommentComposerProps) {
  return (
    <form className="space-y-3" onSubmit={onSubmit}>
      {replyTo && (
        <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
          {copy.detail.replyingTo}
          <Button type="button" variant="ghost" size="sm" onClick={onCancelReply}>
            {copy.detail.cancelReply}
          </Button>
        </div>
      )}
      <Textarea
        value={body}
        onChange={(event) => onBodyChange(event.target.value)}
        onFocus={onRequireLogin}
        maxLength={COMMENT_MAX_LENGTH}
        placeholder={copy.detail.commentPlaceholder}
        className="min-h-28 resize-y"
      />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            disabled
            aria-label={copy.detail.commentEmoji}
          >
            <Smile size={15} />
            {copy.detail.commentEmoji}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            disabled
            aria-label={copy.detail.commentImage}
          >
            <ImagePlus size={15} />
            {copy.detail.commentImage}
          </Button>
          <small className="ml-2 text-xs text-muted-foreground">
            {body.length} / {COMMENT_MAX_LENGTH}
          </small>
        </div>
        <Button disabled={submitting || !body.trim()}>
          <MessageCircle size={15} />
          {copy.detail.submitComment}
        </Button>
      </div>
    </form>
  );
}

/** 评论作者行：窄屏改为上下堆叠，避免时间与昵称互相挤压。 */
function CommentHeader({ name, createdAt }: { name: string; createdAt: string }) {
  return (
    <header className="flex items-center justify-between gap-3 max-md:flex-col max-md:items-start">
      <strong className="text-sm">{name}</strong>
      <time className="text-xs text-muted-foreground">{formatDate(createdAt)}</time>
    </header>
  );
}

/** 楼中楼回复，暂不支持嵌套回复，超过两层就不再往下展开。 */
function ReplyList({ replies }: { replies: ResourceComment[] }) {
  if (replies.length === 0) return null;
  return (
    <>
      {replies.map((reply) => (
        <div key={reply.commentId} className="mt-3 rounded-md bg-muted p-3 text-xs">
          <strong>{reply.author.displayName}</strong>
          <span className="ml-2 text-muted-foreground">{reply.body}</span>
        </div>
      ))}
    </>
  );
}

function CommentItem({
  comment,
  onReply,
}: {
  comment: ResourceComment;
  onReply: (commentId: string) => void;
}) {
  return (
    <article
      id={`comment-${comment.commentId}`}
      className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-border p-4 last:border-b-0"
    >
      <Avatar className="size-9">
        <AvatarFallback>{initials(comment.author.displayName)}</AvatarFallback>
      </Avatar>
      <div>
        <CommentHeader
          name={comment.author.displayName}
          createdAt={comment.createdAt}
        />
        <p className="my-2 text-sm leading-relaxed text-muted-foreground">
          {comment.body}
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => onReply(comment.commentId)}
        >
          <Reply size={13} />
          {copy.detail.reply}
        </Button>
        <ReplyList replies={comment.replies} />
      </div>
    </article>
  );
}

function CommentList({
  comments,
  onReply,
}: {
  comments: ResourceComment[];
  onReply: (commentId: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      {comments.map((comment) => (
        <CommentItem
          key={comment.commentId}
          comment={comment}
          onReply={onReply}
        />
      ))}
    </div>
  );
}


function Comments({ detail }: { detail: ResourceDetail }) {
  const [commentSort, setCommentSort] = useState<PortalCommentSort | undefined>(undefined);
  const query = useResourceComments(detail.type, detail.id, commentSort);
  const create = useCreateComment(detail.type, detail.id);
  const requireLogin = useRequireLogin();
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = body.trim();
    if (!value) return;
    requireLogin(() =>
      create.mutate(
        { body: value, parentCommentId: replyTo },
        {
          onSuccess: () => {
            setBody("");
            setReplyTo(null);
          },
        },
      ),
    );
  };

  // 从锚点链接（如通知跳转到 #comment-xxx）进入时，列表渲染完再滚动定位。
  useEffect(() => {
    const hash = window.location.hash;
    if (!query.data || !hash.startsWith("#comment-")) return;
    document
      .getElementById(hash.slice(1))
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [query.data]);

  const startReply = (commentId: string) =>
    requireLogin(() => setReplyTo(commentId));

  return (
    <div className="space-y-6">
      <h2 className="m-0 text-2xl font-semibold tracking-tight">
        {copy.detail.commentsTitle}
      </h2>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant={commentSort === undefined ? "outline" : "ghost"}
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => setCommentSort(undefined)}
        >
          {copy.detail.commentSortOldest}
        </Button>
        <Button
          type="button"
          variant={commentSort === "new" ? "outline" : "ghost"}
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => setCommentSort("new")}
        >
          {copy.detail.commentSortNew}
        </Button>
      </div>
      <CommentComposer
        body={body}
        replyTo={replyTo}
        submitting={create.isPending}
        onBodyChange={setBody}
        onCancelReply={() => setReplyTo(null)}
        onSubmit={submit}
        onRequireLogin={() => requireLogin()}
      />
      {query.isPending ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState retry={() => void query.refetch()} />
      ) : !query.data?.length ? (
        <EmptyState
          title={copy.detail.noComments}
          description={copy.detail.noCommentsDescription}
        />
      ) : (
        <CommentList comments={query.data} onReply={startReply} />
      )}
    </div>
  );
}

function Security({ detail }: { detail: ResourceDetail }) {
  const state = securityState[detail.securityStatus];
  const report = asAppDetail(detail)?.latestSecurityReport;
  return (
    <Card className={`flex-row gap-4 p-6 shadow-none max-md:flex-col ${state.card}`}>
      <ShieldCheck size={34} className={`shrink-0 ${state.icon}`} />
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.08em]">{copy.detail.securityEyebrow}</span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">{copy.detail.securityHeadline}</h2>
        <p className="mt-2 text-sm leading-relaxed opacity-80">{report ?? state.label}</p>
      </div>
    </Card>
  );
}
