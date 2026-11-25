/**
 * 作者侧动作入口轮廓登记（T-P4-033）。
 *
 * 对照本机后端 `portal.service.ts` 的归属与权限校验：
 * - 草稿更新 / 草稿回读 / 版本保存 / 提交审核：`requireOwned`（ownerEmployeeId
 *   与当前员工一致），无权限码兜底；
 * - 下架：native 资源 `requireOwned`；应用 owner 或 `application.manage` 兜底；
 * - approve / request-changes / publishLegacy 属审核端动作（`application.review`
 *   等），不登记为作者侧入口，本模块也不引用对应封装。
 *
 * 这里只登记入口键、可见性口径与观察到的权限码；不发请求、不接写调用、
 * 不伪造成功回执。标签与说明文案在 `static-data` 的 copy 模块。
 */

/** 本机后端契约观察到的应用权限码（packages/contracts identity.ts）。 */
export const AUTHOR_ACTION_PERMISSION_CODES = Object.freeze({
  CREATE: "application.create",
  UPDATE: "application.update",
  REVIEW: "application.review",
  PUBLISH: "application.publish",
  MANAGE: "application.manage",
} as const);

export type AuthorActionKey =
  | "version-history"
  | "report"
  | "update"
  | "withdraw";

export type AuthorActionScope = "public" | "owner";
export type AuthorActionKind = "link" | "pending-outline";

export interface AuthorActionDescriptor {
  key: AuthorActionKey;
  /** public=公开只读入口；owner=仅所有者（或兜底权限持有者）可见。 */
  scope: AuthorActionScope;
  /** link=既有站内跳转；pending-outline=未验证回写路径的禁用轮廓。 */
  kind: AuthorActionKind;
  /** BE 兜底权限码；owner 优先，无兜底为 null。 */
  fallbackPermission: string | null;
}

export const AUTHOR_ACTION_DESCRIPTORS: readonly AuthorActionDescriptor[] = [
  { key: "version-history", scope: "public", kind: "link", fallbackPermission: null },
  { key: "report", scope: "public", kind: "pending-outline", fallbackPermission: null },
  { key: "update", scope: "owner", kind: "link", fallbackPermission: null },
  {
    key: "withdraw",
    scope: "owner",
    kind: "pending-outline",
    fallbackPermission: AUTHOR_ACTION_PERMISSION_CODES.MANAGE,
  },
];

export interface AuthorActionContext {
  ownerEmployeeId: string;
  actorEmployeeId: string | null;
  permissions?: readonly string[];
}

export interface AuthorActionVisibility {
  visible: boolean;
  /** owner 或持有兜底权限；pending-outline 即便 permitted 也不接写调用。 */
  permitted: boolean;
}

function hasFallbackPermission(
  permissions: readonly string[] | undefined,
  code: string | null,
): boolean {
  if (code === null) return false;
  return permissions?.includes("*") === true || permissions?.includes(code) === true;
}

export function describeAuthorAction(
  descriptor: AuthorActionDescriptor,
  context: AuthorActionContext,
): AuthorActionVisibility {
  const isOwner =
    context.actorEmployeeId !== null &&
    context.actorEmployeeId === context.ownerEmployeeId;
  if (descriptor.scope === "public") {
    return { visible: true, permitted: true };
  }
  const permitted =
    isOwner || hasFallbackPermission(context.permissions, descriptor.fallbackPermission);
  return { visible: permitted, permitted };
}
