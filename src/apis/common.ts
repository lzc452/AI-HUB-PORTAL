import { fallbacks } from "@/apis/static-data";
import { fixtureComments, fixtureHome } from "@/apis/fixtures";
import { SESSION_INVALID_EVENT, UNAUTHORIZED_EVENT } from "@/apis/session";
import type {
  ApiIssue,
  ApiProblem,
  ContentPageDto,
  DepartmentDto,
  EmployeeSummary,
  HomePayload,
  ListQuery,
  PageResult,
  PortalCommentAuthorDto,
  PortalCommentItemDto,
  PortalCommentSort,
  PortalResourceItemDto,
  PortalResourceVersionItemDto,
  ResourceComment,
  ResourceDetail,
  ResourceFileNode,
  ResourceSummary,
  ResourceType,
  ResourceVersion,
  SessionActor,
  SkillPackageDto,
} from "@/types";

export const useFixtures = import.meta.env.DEV && import.meta.env.VITE_PORTAL_USE_FIXTURES === "true";

/**
 * fixture 模式下的演示操作者身份。
 *
 * 这份「当前登录人」在 fixture 分支里出现十余次（各apis 的 fixture 返回值、
 * notifications 的收件人、comments 的作者判定），此前是逐处手写字面量。
 * 抽成常量后：改一次即全局生效，且不会漏掉某一处导致数据不自洽。
 */
export const FIXTURE_ACTOR = {
  employeeId: "DEMO-EMPLOYEE",
  displayName: "林知行",
  avatarUrl: null,
  departmentName: null,
} as const satisfies EmployeeSummary;

/** fixture 模式下操作者所属部门。 */
export const FIXTURE_DEPARTMENT_ID = "dept-1";

/**
 * fixture 模式的完整会话（含角色与权限）。
 * 真实模式由 /internal/identity/actor 返回，这里只服务 dev 离线态。
 */
export const FIXTURE_SESSION_ACTOR: SessionActor = {
  ...FIXTURE_ACTOR,
  roleCodes: ["employee"],
  permissions: ["portal.read", "portal.publish"],
  departmentIds: [FIXTURE_DEPARTMENT_ID],
  primaryDepartmentId: FIXTURE_DEPARTMENT_ID,
  sessionId: "fixture-session",
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly traceId?: string,
    readonly issues: ApiIssue[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function readCookie(name: string): string | undefined {
  return document.cookie
    .split(";")
    .map((value) => value.trim().split("="))
    .find(([key]) => key === name)
    ?.slice(1)
    .join("=");
}

function normalizeIssuePath(path: string | string[] | undefined): string[] | undefined {
  const segments = typeof path === "string"
    ? path.split(".")
    : Array.isArray(path)
      ? path
      : [];
  const normalized = segments.filter(
    (segment): segment is string => typeof segment === "string" && segment.length > 0,
  );
  return normalized.length > 0 ? normalized : undefined;
}

function normalizeApiIssues(issues: ApiProblem["issues"]): ApiIssue[] {
  if (!Array.isArray(issues)) return [];
  return issues.flatMap((issue) => {
    if (
      issue === null ||
      typeof issue !== "object" ||
      typeof issue.code !== "string" ||
      typeof issue.message !== "string"
    ) {
      return [];
    }
    const path = normalizeIssuePath(issue.path);
    return [{
      code: issue.code,
      message: issue.message,
      ...(path === undefined ? {} : { path }),
    }];
  });
}

export interface ApiFetchOptions {
  /**
   * 401 时不派发 portal:unauthorized（如 actor 探测：401=未登录是合法状态）。
   * 仅写端点/dashboard 读端点保留默认弹窗引导行为。
   */
  announceUnauthorized?: boolean;
  /**
   * 公开读端点（可选认证，契约 P1-5）：收到 401（携带无效会话）时，
   * 先派发 portal:session-invalid（main.tsx 清除本地登录态缓存），
   * 再以匿名身份重试一次（同一 URL/方法/body，cookie 由浏览器按 same-origin 携带）；
   * 重试成功即返回；仍失败（含再次 401）直接抛错走页面错误提示——
   * 不弹登录弹窗、不跳转、不再次重试（匿名限流 60s/120 次，只允许一次重试）。
   */
  allowAnonymousRetry?: boolean;
}

function readProblem(response: Response): Promise<ApiProblem> {
  return response.json().catch(() => ({})) as Promise<ApiProblem>;
}

function toApiError(response: Response, problem: ApiProblem): ApiError {
  return new ApiError(response.status, problem.code ?? "PORTAL_REQUEST_FAILED", problem.detail ?? problem.message ?? fallbacks.requestFailed, problem.traceId, normalizeApiIssues(problem.issues));
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, options: ApiFetchOptions = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const csrf = readCookie("csrf_token");
    if (csrf) headers.set("x-csrf-token", csrf);
    headers.set("x-request-nonce", crypto.randomUUID());
    headers.set("x-request-timestamp", new Date().toISOString());
  }
  const send = () => fetch(path, { ...init, credentials: "same-origin", headers });

  let response = await send();
  if (response.status === 401 && options.allowAnonymousRetry) {
    // 公开读端点携带无效会话：清除本地登录态缓存后以匿名身份重试一次。
    window.dispatchEvent(new CustomEvent(SESSION_INVALID_EVENT));
    response = await send();
    if (!response.ok) {
      // 仍失败（含再次 401）：走页面错误提示，不派发事件、不弹窗、不再次重试。
      throw toApiError(response, await readProblem(response));
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }
  if (!response.ok) {
    const problem = await readProblem(response);
    // 匿名浏览是合法状态（如 /internal/identity/actor），这类 401 不触发“会话失效”弹窗。
    if (response.status === 401 && options.announceUnauthorized !== false) window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    throw toApiError(response, problem);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

/** 注销当前会话；服务端清除 HttpOnly Cookie 并返回 204。 */
export async function logout(): Promise<void> {
  if (useFixtures) return;
  await apiFetch<void>("/internal/identity/logout", { method: "POST" });
}

export async function getCurrentActor(): Promise<SessionActor> {
  if (useFixtures) return FIXTURE_SESSION_ACTOR;
  // 未登录浏览是合法状态：actor 返回 401 只表示当前为匿名访客，不应触发“会话失效”弹窗。
  return apiFetch<SessionActor>("/internal/identity/actor", {}, { announceUnauthorized: false });
}

function metadataRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function portalMetadata(value: unknown): Record<string, unknown> {
  return metadataRecord(value);
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function resourceHref(type: ResourceType, ownerEmployeeId: string, slug: string): string {
  if (type === "mcp") return `/mcp/${slug}`;
  const segment = type === "app" ? "apps" : type === "skill" ? "skills" : "plugins";
  return `/${segment}/${ownerEmployeeId}/${slug}`;
}

export function mapPortalResource(item: PortalResourceItemDto): ResourceSummary {
  const metadata = metadataRecord(item.metadata);
  return {
    id: item.resourceId,
    type: item.resourceType,
    name: item.name,
    slug: item.slug,
    href: resourceHref(item.resourceType, item.ownerEmployeeId, item.slug),
    description: item.summary,
    iconUrl: stringValue(metadata.iconUrl) ?? null,
    owner: {
      employeeId: item.ownerEmployeeId,
      displayName: item.ownerName,
      avatarUrl: stringValue(metadata.ownerAvatarUrl) ?? null,
      departmentName: stringValue(metadata.departmentName) ?? null,
    },
    tags: stringArray(metadata.tags).length > 0 ? stringArray(metadata.tags) : stringArray(metadata.customTagNames),
    stars: item.favoriteCount,
    updatedAt: item.updatedAt,
    status: item.status,
    isStarred: item.isFavorited,
    ...(item.resourceType === "app" ? { currentVersionId: item.currentVersionId ?? null } : {}),
  };
}

export function mapPortalResourceDetail(item: PortalResourceItemDto): ResourceDetail {
  const metadata = metadataRecord(item.metadata);
  const securityStatus = metadata.securityStatus === "passed" || metadata.securityStatus === "pending" || metadata.securityStatus === "failed" ? metadata.securityStatus : "unknown";
  return {
    ...mapPortalResource(item),
    overview: stringValue(metadata.overview) ?? stringValue(metadata.readme) ?? stringValue(metadata.summaryHtml) ?? item.summary,
    version: stringValue(metadata.version) ?? null,
    compatibility: stringArray(metadata.compatibility),
    screenshots: stringArray(metadata.screenshots),
    securityStatus,
    publishedAt: stringValue(metadata.publishedAt) ?? null,
    ...(Array.isArray(metadata.files) ? { files: metadata.files as ResourceFileNode[] } : {}),
  };
}

export function queryString(values: Record<string, string | number | boolean | undefined>): string {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const value = params.toString();
  return value ? `?${value}` : "";
}

/**
 * 列表排序参数映射。
 *
 * 取值已与后端白名单对齐（score/updated_at/stars/downloads/installs/latest/name），
 * 前端只透传白名单值；后端在读模型内归一：stars/downloads/installs 无独立计数列，
 * 落到收藏分排序；updated_at/latest 按更新时间降序；name 按名称升序。
 * 白名单外的 trending/newest 由 schema 层回落 score，不透传给列表接口。
 */
const portalSortByParam: Record<NonNullable<ListQuery["sortBy"]>, NonNullable<ListQuery["sortBy"]>> = {
  score: "score",
  updated_at: "updated_at",
  stars: "stars",
  downloads: "downloads",
  installs: "installs",
  latest: "latest",
  name: "name",
};

/**
 * 统一拉取资源列表：拼接查询串、允许匿名重试、把 DTO 映射为页面模型。
 * 四类资源（App/Skill/Plugin/MCP）的列表页都是 PageResult<T>，因此只用一个元素类型参数。
 */
export async function fetchResourceList<TItem>(
  path: string,
  query: ListQuery,
  mapItem: (item: PortalResourceItemDto) => TItem,
): Promise<PageResult<TItem>> {
  const result = await apiFetch<PageResult<PortalResourceItemDto>>(
    `${path}${queryString({
      q: query.q,
      category: query.category,
      sortBy: query.sortBy ? portalSortByParam[query.sortBy] : undefined,
      page: query.page,
      pageSize: query.pageSize,
    })}`,
    {},
    { allowAnonymousRetry: true },
  );
  return { ...result, items: result.items.map(mapItem) };
}

/**
 * `/internal/portal/home` 的服务端响应形状。
 *
 * 与 `HomePayload` 的差别：列表项仍是 DTO（需 `mapPortalResource` 转换），
 * 且 departments / skillPackages / updates 的字段名与前端模型不同
 * （如 `applicationCount` → `resourceCount`、`packageSlug` → `slug`）。
 * 抽成别名避免把这段 400+ 字符的内联泛型堆在调用处。
 */
type HomeResponseDto = Omit<
  HomePayload,
  "apps" | "skills" | "plugins" | "mcps" | "departments" | "skillPackages" | "updates"
> & {
  apps: PortalResourceItemDto[];
  skills: PortalResourceItemDto[];
  plugins: PortalResourceItemDto[];
  mcps: PortalResourceItemDto[];
  departments: DepartmentDto[];
  skillPackages: SkillPackageDto[];
  updates: ContentPageDto | null;
};

export async function getHome(): Promise<HomePayload> {
  if (useFixtures) return fixtureHome();
  const result = await apiFetch<HomeResponseDto>(
    "/internal/portal/home",
    {},
    { allowAnonymousRetry: true },
  );
  return {
    ...result,
    apps: result.apps.map(mapPortalResource),
    skills: result.skills.map(mapPortalResource),
    plugins: result.plugins.map(mapPortalResource),
    mcps: result.mcps.map(mapPortalResource),
    departments: result.departments.map((item) => ({
      departmentId: item.departmentId,
      name: item.name,
      description: item.description,
      memberCount: item.memberCount,
      resourceCount: item.applicationCount,
      logoUrl: null,
    })),
    skillPackages: result.skillPackages.map((item) => ({
      id: item.packageId,
      slug: item.packageSlug,
      name: item.name,
      description: item.summary,
      skillCount: item.skillCount,
    })),
    updates: result.updates
      ? { title: result.updates.title, summary: result.updates.summary, updatedAt: result.updates.updatedAt }
      : null,
  };
}

export async function favoriteResource(resourceType: ResourceType, resourceId: string, active: boolean) {
  if (useFixtures) return { resourceType, resourceId, active };
  return apiFetch<{ resourceType: ResourceType; resourceId: string; active: boolean }>(`/internal/portal/${resourceType}/${resourceId}/favorite`, { method: "POST", body: JSON.stringify({ active }) });
}

export function mapCommentAuthor(author: PortalCommentAuthorDto): EmployeeSummary {
  return { employeeId: author.employeeId, displayName: author.displayName, avatarUrl: null, departmentName: null };
}

export function mapPortalComment(item: PortalCommentItemDto): ResourceComment {
  return {
    commentId: item.commentId,
    body: item.body,
    author: mapCommentAuthor(item.author),
    parentCommentId: item.parentComment?.commentId ?? null,
    createdAt: item.createdAt,
    replies: [],
  };
}

/** 服务端返回扁平评论列表；按 parentComment.commentId 组装为页面模型的回复树。 */
export function mapResourceCommentTree(items: PortalCommentItemDto[]): ResourceComment[] {
  const byId = new Map(items.map((item) => [item.commentId, item]));
  const repliesOf = new Map<string, ResourceComment[]>();
  items.forEach((item) => {
    const parentId = item.parentComment?.commentId ?? null;
    if (parentId !== null && byId.has(parentId)) {
      const list = repliesOf.get(parentId) ?? [];
      list.push(mapPortalComment(item));
      repliesOf.set(parentId, list);
    }
  });
  return items
    .filter((item) => item.kind === "comment" || item.parentComment === null)
    .map((item) => ({ ...mapPortalComment(item), replies: repliesOf.get(item.commentId) ?? [] }));
}

/**
 * 评论排序归一化：只有 `new` 作为白名单值进入查询串；
 * `hot` 与任何非法值、缺省一律回落，不向无契约的热门排序发请求。
 */
export function normalizeCommentSort(value?: string): PortalCommentSort | undefined {
  return value === "new" ? "new" : undefined;
}

export async function listResourceComments(
  resourceType: ResourceType,
  resourceId: string,
  sort?: PortalCommentSort,
): Promise<ResourceComment[]> {
  if (useFixtures) return fixtureComments();
  const query = queryString({ sort });
  return mapResourceCommentTree(await apiFetch<PortalCommentItemDto[]>(
    `/internal/portal/${resourceType}/${resourceId}/comments${query}`,
    {},
    { allowAnonymousRetry: true },
  ));
}

export async function createResourceComment(resourceType: ResourceType, resourceId: string, body: string, parentCommentId: string | null): Promise<ResourceComment> {
  if (useFixtures) return { commentId: crypto.randomUUID(), body, parentCommentId, createdAt: new Date().toISOString(), author: FIXTURE_ACTOR, replies: [] };
  return mapPortalComment(await apiFetch<PortalCommentItemDto>(`/internal/portal/${resourceType}/${resourceId}/comments`, { method: "POST", body: JSON.stringify({ body, parentCommentId }) }));
}

function mapResourceVersion(dto: PortalResourceVersionItemDto): ResourceVersion {
  return {
    versionId: dto.versionId,
    version: dto.version,
    changelog: dto.changelog ?? "",
    createdAt: dto.createdAt,
    isCurrent: dto.isCurrent,
    scanStatus: dto.scanStatus,
  };
}

/** native 资源版本历史：skill/plugin/mcp 公开只读；app 不接入本端点。 */
export async function listResourceVersions(
  resourceType: ResourceType,
  resourceId: string,
): Promise<ResourceVersion[]> {
  if (useFixtures) return [];
  const items = await apiFetch<PortalResourceVersionItemDto[]>(
    `/internal/portal/${resourceType}/${resourceId}/versions`,
    {},
    { allowAnonymousRetry: true },
  );
  return items.map(mapResourceVersion);
}
