export type ResourceType = "app" | "skill" | "plugin" | "mcp";
export type PublishStatus = "draft" | "in_review" | "approved" | "published" | "withdrawn" | "archived";

/** 目录筛选选项（Portal 适配层投影后的页面模型；选择值为稳定 categoryId）。 */
export interface CategorySummary {
  categoryId: string;
  name: string;
  isHot: boolean;
}

export interface ApiIssue {
  code: string;
  message: string;
  path?: string[];
}

export interface PortalResourceItemDto {
  resourceId: string;
  resourceType: ResourceType;
  ownerEmployeeId: string;
  ownerName: string;
  slug: string;
  name: string;
  summary: string;
  status: PublishStatus;
  currentVersionId?: string | null;
  metadata: unknown;
  favoriteCount: number;
  isFavorited: boolean;
  createdAt: string;
  updatedAt: string;
}

/** 服务端 PortalCommentItem（资源详情评论与 Dashboard 评论共用结构）。 */
export interface PortalCommentAuthorDto {
  employeeId: string;
  displayName: string;
}

export interface PortalCommentParentDto {
  commentId: string;
  body: string;
  author: PortalCommentAuthorDto;
}

export interface PortalCommentItemDto {
  commentId: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceName: string;
  resourceHref: string;
  body: string;
  kind: "comment" | "reply";
  author: PortalCommentAuthorDto;
  parentComment: PortalCommentParentDto | null;
  createdAt: string;
}

export interface EmployeeSummary {
  employeeId: string;
  displayName: string;
  avatarUrl: string | null;
  departmentName: string | null;
}

export interface ResourceSummary {
  id: string;
  type: ResourceType;
  name: string;
  slug: string;
  href: string;
  description: string;
  iconUrl: string | null;
  owner: EmployeeSummary;
  tags: string[];
  stars: number;
  score?: number;
  downloads?: number;
  updatedAt: string;
  status: PublishStatus;
  isStarred: boolean;
  currentVersionId?: string | null;
}

export interface ResourceDetail extends ResourceSummary {
  overview: string;
  version: string | null;
  compatibility: string[];
  screenshots: string[];
  securityStatus: "passed" | "pending" | "failed" | "unknown";
  publishedAt: string | null;
  files?: ResourceFileNode[];
}

export interface ResourceFileNode {
  id: string;
  name: string;
  path: string;
  type: "directory" | "file";
  language?: string;
  content?: string;
  size?: number;
  children?: ResourceFileNode[];
}

/** 技能文件清单后端 DTO（portal_skill_files 投影；表无目录层级列，`path` 即文件名）。 */
export interface PortalSkillFileItemDto {
  fileId: string;
  path: string;
  sizeBytes: number;
  sha256: string | null;
  mimeType: string;
  scanStatus: "pending" | "passed" | "failed";
  version: string;
}

/** 技能单文件预览 DTO：条目字段追加文本解码 / 二进制 / 截断标记。 */
export interface PortalSkillFilePreviewDto extends PortalSkillFileItemDto {
  language: string | undefined;
  binary: boolean;
  truncated: boolean;
  content: string | null;
}

/** 前端文件清单页面模型，字段名与后端投影一一对应。 */
export interface SkillFileItem {
  fileId: string;
  path: string;
  sizeBytes: number;
  sha256: string | null;
  mimeType: string;
  scanStatus: "pending" | "passed" | "failed";
  version: string;
}

/** 前端单文件预览页面模型；二进制 / 扫描未通过 / 超限时 `content` 为 null。 */
export interface SkillFilePreview extends SkillFileItem {
  language: string | undefined;
  binary: boolean;
  truncated: boolean;
  content: string | null;
}

/** 服务端 native 资源版本历史条目（skill/plugin/mcp 版本表投影）。 */
export interface PortalResourceVersionItemDto {
  versionId: string;
  version: string;
  changelog: string;
  createdAt: string;
  isCurrent: boolean;
  scanStatus: "pending" | "passed" | "failed";
}

/** 前端版本历史时间线条目，字段名与后端投影一一对应。 */
export interface ResourceVersion {
  versionId: string;
  version: string;
  changelog: string;
  createdAt: string;
  isCurrent: boolean;
  scanStatus: "pending" | "passed" | "failed";
}

export interface ResourceComment {
  commentId: string;
  body: string;
  author: EmployeeSummary;
  parentCommentId: string | null;
  createdAt: string;
  replies: ResourceComment[];
}

/**
 * 公开评论列表排序：仅 `new`（最新优先）有 created_at 列证据。
 * `hot` 无点赞/评分/热度分列，不接；缺省回落后端默认最早优先。
 */
export type PortalCommentSort = "new";

export interface HomePayload {
  apps: ResourceSummary[];
  skills: ResourceSummary[];
  plugins: ResourceSummary[];
  mcps: ResourceSummary[];
  departments: Array<{ departmentId: string; name: string; description: string; memberCount?: number; resourceCount: number; logoUrl: string | null }>;
  skillPackages: Array<{ id: string; slug: string; name: string; description: string; skillCount: number; updatedAt?: string }>;
  updates: { title: string; summary: string; updatedAt: string } | null;
}

export interface PageResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

/**
 * 列表排序取值，与本机门户后端白名单一致（b5ec8378）：
 * score / updated_at / stars / downloads / installs，外加旧契约别名 latest（= updated_at）与 name。
 * trending / newest 不在白名单，后端返回 400；前端 URL 归一化时回落 score，不透传非法值。
 */
export type ListSortBy =
  | "score"
  | "updated_at"
  | "stars"
  | "downloads"
  | "installs"
  | "latest"
  | "name";

export interface ListQuery {
  q?: string;
  sortBy?: ListSortBy;
  category?: string;
  page?: number;
  pageSize?: number;
}

export interface SessionActor {
  employeeId: string;
  displayName?: string;
  roleCodes: readonly string[];
  permissions?: readonly string[];
  departmentIds: readonly string[];
  primaryDepartmentId: string;
  sessionId: string;
}

export interface ApiProblem {
  code?: string;
  message?: string;
  detail?: string;
  traceId?: string;
  issues?: Array<{
    code: string;
    message: string;
    /** 后端 canonical 形式为点路径；数组仅为旧服务兼容。 */
    path?: string | string[];
  }>;
}
