import { AlertCircle, Inbox, RotateCw } from "lucide-react";
import { copy } from "@/apis/static-data";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

/**
 * 状态面板统一骨架：loading / empty / error 三态共用同一套 Empty 结构，
 * 只替换图标、标题与操作区，避免三份结构各自漂移。
 */
function StatePanel({
  icon,
  title,
  description,
  action,
  role,
  hideTitle = false,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  role?: "alert";
  /** loading 态标题只给读屏用，视觉上不重复展示一次文案。 */
  hideTitle?: boolean;
}) {
  return (
    <Empty className="min-h-[280px] border-0" role={role}>
      <EmptyMedia variant="icon">{icon}</EmptyMedia>
      <EmptyHeader>
        <EmptyTitle className={hideTitle ? "sr-only" : undefined}>
          {title}
        </EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}

export function LoadingState({ label = copy.common.loading }: { label?: string }) {
  return (
    <StatePanel
      hideTitle
      icon={<Spinner className="size-6" />}
      title={label}
      description={label}
    />
  );
}

export function EmptyState({
  title = copy.common.emptyTitle,
  description = copy.common.emptyDescription,
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <StatePanel
      icon={<Inbox className="size-6" />}
      title={title}
      description={description}
      action={action}
    />
  );
}

export function ErrorState({
  retry,
  message = copy.common.errorDefault,
}: {
  retry?: () => void;
  message?: string;
}) {
  return (
    <StatePanel
      role="alert"
      icon={<AlertCircle className="size-6 text-destructive" />}
      title={copy.common.errorTitle}
      description={message}
      action={
        retry && (
          <Button variant="outline" onClick={retry}>
            <RotateCw size={15} />
            {copy.common.retry}
          </Button>
        )
      }
    />
  );
}