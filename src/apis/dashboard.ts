import { ApiError, apiFetch, mapCommentAuthor, mapPortalResource, queryString, useFixtures, FIXTURE_ACTOR } from "@/apis/common";
import { fixtureDashboard, fixtureDashboardComments, fixtureStars } from "@/apis/fixtures";
import type {
  ApiIssue,
  ApplicationDraftResponseDto,
  CreatedDraft,
  DashboardCommentItem,
  DashboardCommentPage,
  DashboardOverview,
  DashboardOverviewDto,
  PageResult,
  PortalApplicationUpload,
  PortalCommentItemDto,
  PortalResourceItemDto,
  PortalUploadKind,
  PublishDraft,
  ResourceSummary,
  ResourceType,
} from "@/types";

/**
 * fixture 模式的 PortalResource 工厂。
 *
 * 发布流程的 7 个动作（建草稿 / 更新 / 提交 / 审核通过 / 要求修改 / 遗留发布 / 下架）
 * 都各自需要返回一个形状相同的 `ResourceSummary`，此前是 6 处手写同一份对象字面量
 * （每次 240–370 字符）。这里统一收口：调用方只覆盖差异字段（name / slug / status）。
 */
function fixtureResource(overrides: Partial<ResourceSummary> & Pick<ResourceSummary, "id" | "type">): ResourceSummary {
  return {
    name: "已发布资源",
    slug: "published",
    href: "#",
    description: "",
    iconUrl: null,
    owner: FIXTURE_ACTOR,
    tags: [],
    stars: 0,
    updatedAt: new Date().toISOString(),
    status: "published",
    isStarred: false,
    ...overrides,
  };
}

export async function getDashboard(): Promise<DashboardOverview> {
  if (useFixtures) return fixtureDashboard();
  const result = await apiFetch<DashboardOverviewDto>("/internal/portal/dashboard");
  return {
    counts: { app: result.counts.apps, skill: result.counts.skills, plugin: result.counts.plugins, mcp: result.counts.mcps },
    favoriteCount: result.counts.favorites,
    recent: result.recentResources.map((item) => ({
      id: item.resourceId,
      name: item.name,
      type: item.resourceType,
      status: item.status,
      href: `/dashboard/publish?type=${item.resourceType}&resourceId=${encodeURIComponent(item.resourceId)}`,
      updatedAt: item.updatedAt,
    })),
  };
}

export async function getDashboardStars(page = 1, pageSize = 20): Promise<PageResult<ResourceSummary>> {
  if (useFixtures) return fixtureStars(page, pageSize);
  const result = await apiFetch<PageResult<PortalResourceItemDto>>(`/internal/portal/dashboard/stars${queryString({ page, pageSize })}`);
  return { ...result, items: result.items.map(mapPortalResource) };
}

export interface DashboardCommentQuery { view: "replies" | "mine"; resourceType?: ResourceType; sort: "latest" | "oldest"; page: number; pageSize: number; }

function mapDashboardComment(item: PortalCommentItemDto): DashboardCommentItem {
  return {
    commentId: item.commentId,
    resourceType: item.resourceType,
    resourceId: item.resourceId,
    resourceName: item.resourceName,
    resourceHref: item.resourceHref,
    body: item.body,
    kind: item.kind,
    author: mapCommentAuthor(item.author),
    parentComment: item.parentComment ? { commentId: item.parentComment.commentId, body: item.parentComment.body, author: mapCommentAuthor(item.parentComment.author) } : null,
    createdAt: item.createdAt,
  };
}

/**
 * 发布域的 URL 构造。
 *
 * 这些路径在 10 余处接口里重复拼装，既拖长行宽也容易在改路由时漏改某一处，
 * 因此收口到一组具名函数。
 */
const publishPath = {
  /** 草稿本体（POST 创建 / PUT 更新）。 */
  resource: (type: ResourceType, resourceId: string): string => `/internal/portal/dashboard/publish/${type}/${resourceId}`,
  /** 审核动作后缀：approve / request-changes / publish / withdraw / submit。 */
  action: (type: ResourceType, resourceId: string, action: string): string => `${publishPath.resource(type, resourceId)}/${action}`,
  /** 提交审核。 */
  submit: (type: ResourceType, resourceId: string): string => publishPath.action(type, resourceId, "submit"),
  /** 应用草稿回读。 */
  appDraft: (resourceId: string): string => `/internal/portal/dashboard/publish/app/${encodeURIComponent(resourceId)}`,
  /** 上传会话集合。 */
  uploads: (resourceId: string): string => `${publishPath.appDraft(resourceId)}/uploads`,
  /** 单个上传会话（content / complete 子动作由调用方再拼）。 */
  upload: (resourceId: string, uploadId: string): string => `${publishPath.uploads(resourceId)}/${encodeURIComponent(uploadId)}`,
  /** 新版本提交。 */
  version: (type: ResourceType, resourceId: string): string => `${publishPath.resource(type, resourceId)}/versions`,
};

/** 审核动作的可选请求体：值为 undefined 时整段省略 body，否则序列化为 JSON。 */
function optionalActionBody(value: string | undefined, key: "comment" | "reason"): string | undefined {
  return value === undefined ? undefined : JSON.stringify({ [key]: value });
}

export async function getDashboardComments(query: DashboardCommentQuery): Promise<DashboardCommentPage> {
  if (useFixtures) return fixtureDashboardComments(query.view, query.resourceType, query.sort, query.page, query.pageSize);
  const params = queryString({
    view: query.view,
    resourceType: query.resourceType,
    sort: query.sort,
    page: query.page,
    pageSize: query.pageSize,
  });
  const result = await apiFetch<PageResult<PortalCommentItemDto>>(`/internal/portal/dashboard/comments${params}`);
  return { ...result, items: result.items.map(mapDashboardComment) };
}

export async function createPublishDraft(draft: PublishDraft): Promise<CreatedDraft> {
  if (draft.type === "app" && !draft.applicationDraft) {
    throw new ApiError(400, "PORTAL_APP_DRAFT_REQUIRED", "应用必须提供完整 applicationDraft");
  }
  if (useFixtures) return fixtureResource({ id: crypto.randomUUID(), type: draft.type, name: draft.name, slug: draft.slug, description: draft.description, tags: draft.tags, status: "draft" });
  const body = draft.type === "app"
    ? { resourceType: draft.type, slug: draft.slug, name: draft.name, summary: draft.description, applicationDraft: draft.applicationDraft }
    : { resourceType: draft.type, slug: draft.slug, name: draft.name, summary: draft.description, metadata: { ...draft.metadata, tags: draft.tags, assetNames: draft.assetNames } };
  return mapPortalResource(await apiFetch<PortalResourceItemDto>("/internal/portal/dashboard/publish", { method: "POST", body: JSON.stringify(body) }));
}

export async function savePublishVersion(resourceId: string, draft: PublishDraft) {
  if (useFixtures) return { resourceId, resourceType: draft.type, version: draft.version };
  const body = draft.type === "app"
    ? { version: draft.version, changelog: draft.applicationDraft.changelog }
    : { version: draft.version, changelog: draft.metadata.changelog ?? "首次发布", metadata: draft.metadata };
  return apiFetch<{ resourceId: string; resourceType: ResourceType; version: string }>(publishPath.version(draft.type, resourceId), { method: "POST", body: JSON.stringify(body) });
}

/** 提交审核成功后服务端返回最新 PortalResourceItem（app 首次提交状态为 in_review）。 */
export async function submitPublishDraft(resourceType: ResourceType, resourceId: string): Promise<ResourceSummary> {
  if (useFixtures) return fixtureResource({ id: resourceId, type: resourceType, name: "已提交资源", slug: "submitted", status: "in_review" });
  return mapPortalResource(await apiFetch<PortalResourceItemDto>(`/internal/portal/dashboard/publish/${resourceType}/${resourceId}/submit`, { method: "POST" }));
}

/** 更新发布草稿；app 必须携带完整 applicationDraft，服务端返回最新 PortalResourceItem。 */
export async function updatePublishDraft(resourceId: string, draft: PublishDraft): Promise<ResourceSummary> {
  if (useFixtures) return fixtureResource({ id: resourceId, type: draft.type, name: draft.name, slug: draft.slug, description: draft.description, tags: draft.tags, status: "draft" });
  const body = draft.type === "app"
    ? { slug: draft.slug, name: draft.name, summary: draft.description, applicationDraft: draft.applicationDraft }
    : { slug: draft.slug, name: draft.name, summary: draft.description, metadata: { ...draft.metadata, tags: draft.tags, assetNames: draft.assetNames } };
  return mapPortalResource(await apiFetch<PortalResourceItemDto>(publishPath.resource(draft.type, resourceId), { method: "PUT", body: JSON.stringify(body) }));
}

/** 读取应用完整草稿，用于刷新后的续编和提交失败恢复。 */
export async function getPublishAppDraft(resourceId: string): Promise<{ resource: ResourceSummary; applicationDraft: ApplicationDraftResponseDto["applicationDraft"]; draftUpdatedAt: string }> {
  if (useFixtures) throw new ApiError(503, "PORTAL_APP_DRAFT_UNAVAILABLE", "fixture 模式不提供真实应用草稿回读");
  const result = await apiFetch<ApplicationDraftResponseDto>(publishPath.appDraft(resourceId));
  return { resource: mapPortalResource(result.resource), applicationDraft: result.applicationDraft, draftUpdatedAt: result.draftUpdatedAt };
}

export interface CreateApplicationUploadInput {
  kind: PortalUploadKind;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

/** 创建 Portal 应用资产上传会话。 */
export async function createApplicationUpload(resourceId: string, input: CreateApplicationUploadInput): Promise<PortalApplicationUpload> {
  if (useFixtures) throw new ApiError(503, "PORTAL_ASSET_SERVICE_UNAVAILABLE", "fixture 模式不提供真实资产上传");
  return apiFetch<PortalApplicationUpload>(publishPath.uploads(resourceId), { method: "POST", body: JSON.stringify(input) });
}

/** 上传原始文件内容；统一使用 binary MIME，避免浏览器 MIME 绕过服务端 raw parser。 */
export async function uploadApplicationContent(resourceId: string, uploadId: string, content: Blob): Promise<PortalApplicationUpload> {
  if (useFixtures) throw new ApiError(503, "PORTAL_ASSET_SERVICE_UNAVAILABLE", "fixture 模式不提供真实资产上传");
  return apiFetch<PortalApplicationUpload>(`${publishPath.upload(resourceId, uploadId)}/content`, {
    method: "PUT",
    headers: { "content-type": "application/octet-stream" },
    body: content,
  });
}

/**
 * 完成上传并接收服务端扫描状态与 assetId。
 * 三步上传流程（create → content → complete）见 PublishPage 的 `uploadFiles`。
 */
export async function completeApplicationUpload(resourceId: string, uploadId: string, signature?: string): Promise<PortalApplicationUpload> {
  if (useFixtures) throw new ApiError(503, "PORTAL_ASSET_SERVICE_UNAVAILABLE", "fixture 模式不提供真实资产上传");
  return apiFetch<PortalApplicationUpload>(`${publishPath.upload(resourceId, uploadId)}/complete`, {
    method: "POST",
    body: JSON.stringify(signature ? { signature } : {}),
  });
}

// ────────────────────────────────────────────────────────────────────────────
// 审核动作契约层（无 UI 消费方）
//
// 下面 5 个函数在 src/ 内**零调用方**，且这**不是死代码**：它们逐条对应服务端
// 已实现的审核/下架契约（见 src/apis/API-INTEGRATION-REPORT.md「契约已实现
// （无 UI 消费）」一节）。Portal 前端当前只消费了「提交审核」，审核员视角的
// 页面尚未开工。
//
// **保留它们的理由**：
// 1. 契约先行 —— 服务端已上线的能力若在前端没有对应封装，接口一旦变更就无编译期
//    信号；保留函数等于保留一份可类型检查的契约快照。
// 2. 未来接入审核后台时可直接复用，无需重新对齐 URL / 请求体 / 状态映射。
// 3. 每个函数都实现了 useFixtures 分支，fixture 模式下无需 mock 即可单测。
//
// **删除条件**：若审核后台确定长期不做，应连同服务端契约一并下线，而非只删前端封装。
// ────────────────────────────────────────────────────────────────────────────

/** 审核通过（app 自动上架为 published；请求体可省略，服务端使用默认意见）。 */
export async function approvePublish(resourceType: ResourceType, resourceId: string, comment?: string): Promise<ResourceSummary> {
  if (useFixtures) return fixtureResource({ id: resourceId, type: resourceType });
  const body = optionalActionBody(comment, "comment");
  const item = await apiFetch<PortalResourceItemDto>(publishPath.action(resourceType, resourceId, "approve"), { method: "POST", body });
  return mapPortalResource(item);
}

/** 要求修改（回到提交前状态，通常为 draft）。 */
export async function requestChangesPublish(resourceType: ResourceType, resourceId: string, comment?: string): Promise<ResourceSummary> {
  if (useFixtures) return fixtureResource({ id: resourceId, type: resourceType, name: "修改中资源", slug: "draft", status: "draft" });
  const body = optionalActionBody(comment, "comment");
  const item = await apiFetch<PortalResourceItemDto>(publishPath.action(resourceType, resourceId, "request-changes"), { method: "POST", body });
  return mapPortalResource(item);
}

/** 遗留发布（仅兼容历史 approved 应用；已 published 幂等成功）。 */
export async function publishLegacy(resourceType: ResourceType, resourceId: string): Promise<ResourceSummary> {
  if (useFixtures) return fixtureResource({ id: resourceId, type: resourceType });
  return mapPortalResource(await apiFetch<PortalResourceItemDto>(publishPath.action(resourceType, resourceId, "publish"), { method: "POST" }));
}

/** 下架（请求体可省略，服务端使用固定说明）。 */
export async function withdrawPublish(resourceType: ResourceType, resourceId: string, reason?: string): Promise<ResourceSummary> {
  if (useFixtures) return fixtureResource({ id: resourceId, type: resourceType, name: "已下架资源", slug: "withdrawn", status: "withdrawn" });
  const body = optionalActionBody(reason, "reason");
  const item = await apiFetch<PortalResourceItemDto>(publishPath.action(resourceType, resourceId, "withdraw"), { method: "POST", body });
  return mapPortalResource(item);
}

/**
 * 查询单个上传会话状态（契约层，无 UI 消费方）。
 *
 * 上传流程当前用「创建 → 传内容 → 完成」三步同步串行（见 PublishPage 的 uploadFiles），
 * 过程中不轮询本函数。若将来需要断点续传或上传进度回显，此函数是服务端已有的落点。
 */
export async function getApplicationUpload(resourceId: string, uploadId: string): Promise<PortalApplicationUpload> {
  if (useFixtures) throw new ApiError(503, "PORTAL_ASSET_SERVICE_UNAVAILABLE", "fixture 模式不提供真实资产上传");
  return apiFetch<PortalApplicationUpload>(publishPath.upload(resourceId, uploadId));
}

export interface PublishErrorGuidance {
  message: string;
  issues: ApiIssue[];
  /** edit=回编辑页补全；refresh=刷新后重新选择操作；null=仅提示。 */
  action: "edit" | "refresh" | null;
}

/** 错误码未识别时的兜底提示；保持在 apis 层，不反向依赖 UI 文案模块。 */
const PUBLISH_FAILED_MESSAGE = "提交失败，请检查信息后重试";

/** 需要回编辑页补全字段的错误码。 */
const EDIT_REQUIRED_CODES = new Set(["DRAFT_VALIDATION_FAILED", "PORTAL_APP_DRAFT_REQUIRED"]);

/**
 * 状态/并发冲突类错误码：页面状态已过期，刷新后才能重新选择操作。
 * 逐条列出会随服务端契约增长，Set 比 `||` 链更易读也更易增删。
 */
const REFRESH_REQUIRED_CODES = new Set([
  "PORTAL_RESOURCE_STATE_CONFLICT",
  "PORTAL_VERSION_ALREADY_EXISTS",
  "PORTAL_REVIEW_CLAIMED_BY_OTHER",
  "PORTAL_REVIEW_QUEUE_NOT_FOUND",
  "REVIEW_QUEUE_CLAIM_REQUIRED",
]);

/** 发布/审核失败提示指引；错误码以接口事实来源（handoff §3.2）为准。 */
export function publishErrorGuidance(error: unknown): PublishErrorGuidance {
  const apiError = error instanceof ApiError ? error : null;
  const code = apiError?.code ?? "";
  const action = EDIT_REQUIRED_CODES.has(code)
    ? "edit"
    : REFRESH_REQUIRED_CODES.has(code)
      ? "refresh"
      : null;
  return { message: apiError?.message ?? PUBLISH_FAILED_MESSAGE, issues: apiError?.issues ?? [], action };
}
