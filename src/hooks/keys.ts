import type { DashboardCommentQuery } from "@/apis/dashboard";
import type { ContentPageSlug, ListQuery, PackageQuery, ResourceType } from "@/types";

/**
 * React Query 的 queryKey 唯一来源。
 *
 * ## 为什么必须集中在一个文件
 * React Query 的 key 一旦在某处改名，其他模块的 `invalidateQueries` /
 * `cancelQueries` / `getQueriesData` 会**静默失效**——没有报错、没有警告，
 * 只是目标查询再也不刷新，UI 冻结在旧数据上。这类问题极难定位，
 * 唯一可靠的防线是从结构上消除重复定义。
 *
 * ## 依赖方向约束
 * 本文件的运行时依赖必须为空（只允许 `import type`）。`apis/session.ts` 需要引用
 * `commonKeys.actor` 来在 401 后失效登录态，如果 key 定义在 `hooks/common.ts`
 * （该文件 import `@/apis`），就会形成 `hooks -> apis -> hooks` 循环依赖。
 * 类型导入会被完全擦除，不产生运行时循环，因此 `DashboardCommentQuery`
 * 虽然定义在 `apis/dashboard.ts`，仍可安全地以 `import type` 引入。
 *
 * 各hooks 模块从本文件 re-export 自己的 key 对象以保持既有导入路径可用；
 * 跨模块引用一律直接 `from "@/hooks/keys"`，不要经由 hooks 模块转发。
 */

/** actor（登录态探测）、首页载荷、资源评论等跨模块共享的 key。 */
export const commonKeys = {
  actor: ["portal", "common", "actor"] as const,
  home: ["portal", "common", "home"] as const,
  comments: (type: ResourceType, id: string, sort?: string) =>
    ["portal", "common", "comments", type, id, sort ?? "default"] as const,
  versions: (type: ResourceType, id: string) =>
    ["portal", "common", "versions", type, id] as const,
};

/** App 相关：列表、详情、AppHunt、部门。 */
export const appKeys = {
  all: ["portal", "app"] as const,
  list: (query: ListQuery) => ["portal", "app", "list", query] as const,
  detail: (userId: string, slug: string) => ["portal", "app", "detail", userId, slug] as const,
  hunt: ["portal", "app", "hunt"] as const,
  departments: ["portal", "app", "departments"] as const,
  department: (id: string) => ["portal", "app", "department", id] as const,
};

/** Skill 与 SkillPackage 相关。 */
export const skillKeys = {
  all: ["portal", "skill"] as const,
  list: (query: ListQuery) => ["portal", "skill", "list", query] as const,
  detail: (userId: string, slug: string) => ["portal", "skill", "detail", userId, slug] as const,
  files: (userId: string, slug: string) => ["portal", "skill", "files", userId, slug] as const,
  file: (userId: string, slug: string, path: string) => ["portal", "skill", "file", userId, slug, path] as const,
  packages: (query: PackageQuery) => ["portal", "skill", "packages", query] as const,
  package: (slug: string) => ["portal", "skill", "package", slug] as const,
  batch: (ids: string[]) => ["portal", "skill", "batch", ids] as const,
};

/** Plugin 与 MCP 共用 source 前缀，但详情各自独立命名空间。 */
export const sourceKeys = {
  plugins: (query: ListQuery) => ["portal", "source", "plugins", query] as const,
  plugin: (userId: string, slug: string) => ["portal", "plugin", "detail", userId, slug] as const,
  mcps: (query: ListQuery) => ["portal", "source", "mcps", query] as const,
  mcp: (slug: string) => ["portal", "mcp", "detail", slug] as const,
};

/** 文档内容页。 */
export const docsKeys = { page: (slug: ContentPageSlug) => ["portal", "docs", slug] as const };

/** 工作台：概览、收藏、评论、App 发布草稿。 */
export const dashboardKeys = {
  /** 命名空间前缀：登录时移除整个工作台缓存，避免与上一会话串号。 */
  all: ["portal", "dashboard"] as const,
  overview: ["portal", "dashboard", "overview"] as const,
  stars: (page: number, pageSize: number) => ["portal", "dashboard", "stars", page, pageSize] as const,
  /** 评论命名空间前缀：发表评论后失效全部评论列表（带筛选参数，故只按前缀失效）。 */
  commentsRoot: ["portal", "dashboard", "comments"] as const,
  comments: (query: DashboardCommentQuery) => ["portal", "dashboard", "comments", query] as const,
  appDraft: (resourceId: string) => ["portal", "dashboard", "app-draft", resourceId] as const,
};

/** 登录选项（公开读，匿名也可拉取）。 */
export const authKeys = { options: ["portal", "auth", "options"] as const };

/** 目录分类选项（公开读；列表筛选上送归 P3-018，本查询只取选项）。 */
export const catalogKeys = {
  categories: ["portal", "catalog", "categories"] as const,
};

/** 通知：未读数summary 常驻轮询，list 仅在铃铛展开时拉取。 */
export const notificationKeys = {
  list: ["portal", "notifications", "list"] as const,
  summary: ["portal", "notifications", "summary"] as const,
};

/**
 * 资源类型命名空间前缀 `["portal", type]`。
 *
 * App/Skill/Plugin/MCP 各自以type 作为顶层段，收藏、发布等动作需要按类型前缀
 * 批量 cancel / invalidate / getQueriesData。前缀随参数变化，无法写成静态常量，
 * 收拢到此工厂函数，避免在多个模块里各写一份 `["portal", type]`。
 */
export const resourceKeys = {
  root: (type: ResourceType) => ["portal", type] as const,
};