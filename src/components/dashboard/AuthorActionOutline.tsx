import { Archive, FileText, History, PencilLine } from "lucide-react";
import type { ComponentType } from "react";
import { Link } from "react-router-dom";
import { copy } from "@/apis/static-data";
import {
  AUTHOR_ACTION_DESCRIPTORS,
  describeAuthorAction,
  type AuthorActionDescriptor,
  type AuthorActionKey,
} from "@/apis/author-actions";
import { Button } from "@/components/ui/button";
import type { ResourceDetail, ResourceType } from "@/types";

export interface OutlineActor {
  employeeId: string | null;
  permissions?: readonly string[];
}

export type OutlineDetail = Pick<ResourceDetail, "id" | "type" | "href" | "owner">;

interface AuthorActionOutlineProps {
  detail: OutlineDetail;
  actor: OutlineActor | null;
}

const ACTION_ICONS: Record<AuthorActionKey, ComponentType<{ size?: number | string }>> = {
  "version-history": History,
  report: FileText,
  update: PencilLine,
  withdraw: Archive,
};

const ACTION_LABELS: Record<AuthorActionKey, string> = {
  "version-history": copy.dashboard.actionVersionHistory,
  report: copy.dashboard.actionReport,
  update: copy.dashboard.actionUpdate,
  withdraw: copy.dashboard.actionWithdraw,
};

const ACTION_NOTES: Partial<Record<AuthorActionKey, string>> = {
  report: copy.dashboard.reportPending,
  update: copy.dashboard.updateNote,
  withdraw: copy.dashboard.withdrawPending,
};

function editHref(type: ResourceType, id: string): string {
  return `/dashboard/publish?type=${type}&resourceId=${encodeURIComponent(id)}`;
}

function entryHref(descriptor: AuthorActionDescriptor, detail: OutlineDetail): string {
  if (descriptor.key === "version-history") return `${detail.href}?tab=versions`;
  return editHref(detail.type, detail.id);
}

/**
 * 作者侧卡片动作入口轮廓（T-P4-033）。
 *
 * 只登记版本历史 / 评测报告 / 更新 / 下架四个入口：公开只读入口对访客可见，
 * 所有者入口按归属与兜底权限渲染；未验证回写路径的入口保持禁用轮廓，不接写
 * 调用、不弹登录窗、不伪造成功回执。审核端动作（通过 / 要求修改 / 遗留发布）
 * 不在本组件登记。
 */
export function AuthorActionOutline({ detail, actor }: AuthorActionOutlineProps) {
  const context = {
    ownerEmployeeId: detail.owner.employeeId,
    actorEmployeeId: actor?.employeeId ?? null,
    permissions: actor?.permissions,
  };
  const entries = AUTHOR_ACTION_DESCRIPTORS.filter(
    (descriptor) => describeAuthorAction(descriptor, context).visible,
  );
  if (entries.length === 0) return null;

  return (
    <section
      aria-label={copy.dashboard.authorActionsTitle}
      className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-4"
    >
      <span className="text-xs font-semibold text-muted-foreground">
        {copy.dashboard.authorActionsTitle}
      </span>
      {entries.map((descriptor) => (
        <ActionEntry key={descriptor.key} descriptor={descriptor} detail={detail} />
      ))}
    </section>
  );
}

function ActionEntry({
  descriptor,
  detail,
}: {
  descriptor: AuthorActionDescriptor;
  detail: OutlineDetail;
}) {
  const label = ACTION_LABELS[descriptor.key];
  const note = ACTION_NOTES[descriptor.key];
  const Icon = ACTION_ICONS[descriptor.key];

  const body = (
    <>
      <Icon size={15} />
      {label}
    </>
  );

  return (
    <span className="inline-flex flex-col items-start gap-1">
      {descriptor.kind === "link" ? (
        <Button asChild variant="outline" size="sm">
          <Link to={entryHref(descriptor, detail)}>{body}</Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled>
          {body}
        </Button>
      )}
      {note && <small className="max-w-xs text-xs text-muted-foreground">{note}</small>}
      {descriptor.key === "withdraw" && (
        <small className="max-w-xs text-xs text-muted-foreground">
          {copy.dashboard.withdrawPermission}
        </small>
      )}
    </span>
  );
}
