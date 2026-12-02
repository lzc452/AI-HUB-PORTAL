import { zodResolver } from "@hookform/resolvers/zod";
import { completeApplicationUpload, createApplicationUpload, createPublishDraft, publishErrorGuidance, uploadApplicationContent, type PublishErrorGuidance } from "@/apis";
import { copy, fallbacks, interpolate, mcpConnectionTypes, publishResourceOptions, publishStepLabels } from "@/apis/static-data";
import { AppWindow, ArrowLeft, ArrowRight, Check, FileUp, ScanSearch, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useBeforeUnload, useBlocker, useSearchParams, type Blocker } from "react-router-dom";
import { Controller, useForm, type UseFormReturn } from "react-hook-form";
import { PublishFlowError, useCurrentActor, useDepartmentsQuery, usePublishAppDraftQuery, usePublishMutation } from "@/hooks";
import { validateScreenshotUpload } from "@/apis/publish-constraints";
import { publishDraftSchema, type PublishDraftForm, type PublishDraftFormInput } from "@/schemas";
import { useDashboardStore } from "@/store";
import type { AppPublishDraft, ApplicationDraft, NativePublishDraft, PortalApplicationUpload, PublishDraft, PublishStatus, ResourceType } from "@/types";
import { resourceLabel } from "@/utils";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ResourceBadge } from "@/components/common/ResourceBadge";
import { PublishStatusTimeline } from "@/components/dashboard/PublishStatusTimeline";

const parseList = (value?: string) => (value ?? "").split(/[，,\n]/).map((item) => item.trim()).filter(Boolean);

/**
 * 服务端扫描状态汇总：失败优先，其次全部通过，其余为待校验。
 * 非 App 资源没有上传通道，一律「待服务端校验」。
 */
function summarizeScan(activeType: ResourceType, uploads: PortalApplicationUpload[]): string {
  if (activeType !== "app" || uploads.length === 0) return "待服务端校验";
  if (uploads.some((upload) => upload.scanStatus === "failed")) return "存在服务端扫描失败资产";
  if (uploads.every((upload) => upload.scanStatus === "passed")) return "服务端已返回扫描通过";
  return "待服务端校验";
}

function baseFormValues(draft: PublishDraft): PublishDraftForm {
  const app = draft.type === "app" ? draft.applicationDraft : null;
  return {
    type: draft.type,
    name: draft.name,
    slug: draft.slug,
    description: draft.description,
    tagsText: draft.tags.join("，"),
    version: draft.version,
    changelog: draft.type === "app" ? draft.applicationDraft.changelog : draft.metadata.changelog ?? fallbacks.defaultChangelog,
    repositoryUrl: draft.type === "app" ? "" : draft.metadata.repositoryUrl ?? "",
    connectionType: draft.type === "app" ? fallbacks.defaultConnectionType : (draft.metadata.connectionType as PublishDraftForm["connectionType"]) ?? fallbacks.defaultConnectionType,
    applicationType: "web_app",
    departmentId: app?.departmentId ?? "",
    categoryName: app?.customCategoryName ?? "",
    manualText: app?.manualHtml ?? "",
    examplesText: app?.examplesHtml ?? "",
    faqQuestion: app?.faq[0]?.question ?? "",
    faqAnswer: app?.faq[0]?.answer ?? "",
    screenshotAssetIdsText: app?.screenshotAssetIds.join("\n") ?? "",
    entryUrl: app?.deliveries.find((item) => item.channel === "web")?.entryUrl ?? "",
    inputRestrictionDisclaimer: app?.risk.inputRestrictionDisclaimer ?? "",
    modelProvider: app?.risk.modelProviders[0] ?? "local",
    handlesSensitiveData: app?.risk.handlesSensitiveData ?? false,
    sendsDataExternally: app?.risk.sendsDataExternally ?? false,
    retainsConversations: app?.risk.retainsConversations ?? false,
    affectsHighRiskDecisions: app?.risk.affectsHighRiskDecisions ?? false,
    retentionPeriod: app?.risk.retentionPeriod ?? "",
  };
}

function buildApplicationDraft(values: PublishDraftForm, current: ApplicationDraft, employeeId?: string): ApplicationDraft {
  const screenshotAssetIds = parseList(values.screenshotAssetIdsText);
  const existingWeb = current.deliveries.find((item) => item.channel === "web");
  return {
    ...current,
    name: values.name,
    departmentId: values.departmentId,
    applicationType: "web_app",
    icon: {
      mode: "auto",
      backgroundColor: current.icon.backgroundColor ?? fallbacks.defaultAppIconBackground,
      text: values.name.trim().slice(0, 1) || current.icon.text || fallbacks.initials,
      assetId: null,
    },
    maintainerEmployeeIds: employeeId ? Array.from(new Set([...current.maintainerEmployeeIds, employeeId])) : current.maintainerEmployeeIds,
    customCategoryName: values.categoryName.trim() || undefined,
    customTagNames: parseList(values.tagsText),
    screenshotAssetIds,
    summaryHtml: values.description,
    manualHtml: values.manualText.trim() || null,
    examplesHtml: values.examplesText.trim() || null,
    faq: [{ question: values.faqQuestion.trim(), answer: values.faqAnswer.trim() }],
    risk: {
      ...current.risk,
      handlesSensitiveData: values.handlesSensitiveData,
      sendsDataExternally: values.sendsDataExternally,
      retainsConversations: values.retainsConversations,
      retentionPeriod: values.retentionPeriod.trim() || null,
      modelProviders: [values.modelProvider],
      inputRestrictionDisclaimer: values.inputRestrictionDisclaimer.trim(),
      affectsHighRiskDecisions: values.affectsHighRiskDecisions,
    },
    deliveries: [{ ...(existingWeb ?? { channel: "web" as const, minClientVersion: null, enabled: true, assetIds: [] }), channel: "web", entryUrl: values.entryUrl.trim() || null }],
    version: values.version,
    changelog: values.changelog,
  };
}

function buildPublishDraft(values: PublishDraftForm, current: PublishDraft, employeeId?: string): PublishDraft {
  // App 与 native 资源共享的顶层字段，先算好再各自展开，避免两条分支重复维护。
  const shared = {
    name: values.name,
    slug: values.slug,
    description: values.description,
    tags: parseList(values.tagsText),
    version: values.version,
  };
  if (values.type === "app") {
    const draft = current as AppPublishDraft;
    return { ...draft, type: "app", ...shared, applicationDraft: buildApplicationDraft(values, draft.applicationDraft, employeeId) };
  }
  const draft = current as NativePublishDraft;
  return {
    ...draft,
    type: values.type,
    ...shared,
    metadata: { ...draft.metadata, changelog: values.changelog, repositoryUrl: values.repositoryUrl, connectionType: values.connectionType },
  };
}

export default function PublishPage() {
  const [params] = useSearchParams();
  const requestedType = params.get("type");
  const requestedResourceType = requestedType && ["app", "skill", "plugin", "mcp"].includes(requestedType) ? requestedType as ResourceType : null;
  const requestedResourceId = params.get("resourceId");
  const activeType = useDashboardStore((state) => state.activeType);
  const drafts = useDashboardStore((state) => state.drafts);
  const step = useDashboardStore((state) => state.publishStep);
  const dirty = useDashboardStore((state) => state.dirty);
  const setActiveType = useDashboardStore((state) => state.setActiveType);
  const updateDraft = useDashboardStore((state) => state.updateDraft);
  const replaceDraft = useDashboardStore((state) => state.replaceDraft);
  const setStep = useDashboardStore((state) => state.setPublishStep);
  const setDirty = useDashboardStore((state) => state.setDirty);
  const resetDraft = useDashboardStore((state) => state.resetDraft);
  const actor = useCurrentActor();
  const departments = useDepartmentsQuery();
  const publish = usePublishMutation();
  const draftQuery = usePublishAppDraftQuery(activeType === "app" ? requestedResourceId : null);
  const [resourceId, setResourceId] = useState<string | null>(requestedResourceId);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submittedStatus, setSubmittedStatus] = useState<PublishStatus | null>(null);
  const [publishError, setPublishError] = useState<PublishErrorGuidance | null>(null);
  const [uploads, setUploads] = useState<PortalApplicationUpload[]>([]);
  const [uploading, setUploading] = useState(false);
  const draft = drafts[activeType];
  const form = useForm<PublishDraftFormInput, unknown, PublishDraftForm>({ resolver: zodResolver(publishDraftSchema), defaultValues: baseFormValues(draft) });

  useEffect(() => {
    if (requestedResourceType && requestedResourceType !== activeType) setActiveType(requestedResourceType);
  }, [activeType, requestedResourceType, setActiveType]);

  // 切换资源类型：重置表单与所有流转态，避免上一类型的草稿残留。
  useEffect(() => {
    form.reset(baseFormValues(useDashboardStore.getState().drafts[activeType]));
    setResourceId(activeType === "app" ? requestedResourceId : null);
    setSubmittedId(null);
    setSubmittedStatus(null);
    setPublishError(null);
    setUploads([]);
  }, [activeType, form, requestedResourceId]);

  // 续编：从服务端草稿恢复表单（刷新页面或提交失败后重进）。
  useEffect(() => {
    if (activeType !== "app" || !draftQuery.data) return;
    const data = draftQuery.data;
    const resumed: AppPublishDraft = {
      type: "app",
      name: data.resource.name,
      slug: data.resource.slug,
      description: data.resource.description,
      tags: data.resource.tags,
      version: data.applicationDraft.version,
      assetNames: [],
      applicationDraft: data.applicationDraft,
    };
    replaceDraft("app", resumed);
    form.reset(baseFormValues(resumed));
    setResourceId(requestedResourceId);
  }, [activeType, draftQuery.data, form, replaceDraft, requestedResourceId]);

  // 部门预填：用户未手动选过时用主部门兜底。
  useEffect(() => {
    if (activeType === "app" && !form.getValues("departmentId") && actor.data?.primaryDepartmentId) {
      form.setValue("departmentId", actor.data.primaryDepartmentId);
    }
  }, [activeType, actor.data?.primaryDepartmentId, form]);

  useEffect(() => { setDirty(form.formState.isDirty); }, [form.formState.isDirty, setDirty]);
  useBeforeUnload((event) => { if (dirty && !submittedId) event.preventDefault(); });
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !submittedId && currentLocation.pathname !== nextLocation.pathname);

  /**
   * 服务端 issue 路径 -> 表单字段名映射。
   * 服务端返回的是领域路径（如 `risk.modelProviders`、`faq.0.question`），
   * 表单用的是扁平字段名，两边需显式对齐；命不中就只展示 message 不定位字段。
   */
  const ISSUE_FIELD_MAP: Partial<Record<string, keyof PublishDraftForm>> = {
    departmentId: "departmentId",
    deliveries: "entryUrl",
    "deliveries.0.entryUrl": "entryUrl",
    faq: "faqQuestion",
    "faq.0.question": "faqQuestion",
    "faq.0.answer": "faqAnswer",
    screenshotAssetIds: "screenshotAssetIdsText",
    "risk.inputRestrictionDisclaimer": "inputRestrictionDisclaimer",
    "risk.modelProviders": "modelProvider",
  };

  const showError = (error: unknown) => {
    const cause = error instanceof PublishFlowError ? error.cause : error;
    if (error instanceof PublishFlowError) setResourceId(error.resourceId);
    const guidance = publishErrorGuidance(cause);
    setPublishError(guidance);
    guidance.issues.forEach((issue) => {
      const key = issue.path?.join(".");
      const normalizedKey = key?.replace(/^applicationDraft\./, "");
      const field = (key ? ISSUE_FIELD_MAP[key] : undefined) ?? (normalizedKey ? ISSUE_FIELD_MAP[normalizedKey] : undefined);
      if (field) form.setError(field, { type: "server", message: issue.message });
    });
    if (guidance.action === "edit") setStep(1);
    toast.error(guidance.message);
  };

  const chooseType = (type: ResourceType) => { setActiveType(type); setResourceId(null); setSubmittedId(null); setSubmittedStatus(null); setPublishError(null); setUploads([]); };
  const nextFromMetadata = form.handleSubmit(async (values) => {
    const current = useDashboardStore.getState().drafts[activeType];
    const value = buildPublishDraft(values, current, actor.data?.employeeId);
    updateDraft(activeType, value);
    if (activeType === "app") {
      try { const id = resourceId ?? (await createPublishDraft(value)).id; setResourceId(id); setStep(2); } catch (error) { showError(error); }
    } else setStep(2);
  });
  const uploadFiles = async (files: File[]) => {
    if (!resourceId || files.length === 0) return;
    // 客户端预校验先行：非法类型/超量文件在创建上传会话之前拦截，
    // 字段级错误回填到截图字段，不发起任何上传请求，也不伪造扫描结果。
    const rejected = files
      .map((file) => ({ file, reason: validateScreenshotUpload({ fileName: file.name, mimeType: file.type, sizeBytes: file.size }) }))
      .filter((entry): entry is { file: File; reason: string } => entry.reason !== null);
    if (rejected.length > 0) {
      const reasons = [...new Set(rejected.map((entry) => entry.reason))];
      form.setError("screenshotAssetIdsText", { type: "client", message: reasons.join("；") });
      toast.error(copy.publish.uploadRejected);
      return;
    }
    setUploading(true);
    setPublishError(null);
    try {
      for (const file of files) {
        const initialized = await createApplicationUpload(resourceId, { kind: "screenshot", fileName: file.name, mimeType: file.type, sizeBytes: file.size });
        setUploads((current) => [...current, initialized]);
        await uploadApplicationContent(resourceId, initialized.uploadId, file);
        const completed = await completeApplicationUpload(resourceId, initialized.uploadId);
        setUploads((current) => current.map((item) => item.uploadId === completed.uploadId ? completed : item));
        if (completed.assetId) {
          const ids = parseList(form.getValues("screenshotAssetIdsText"));
          if (!ids.includes(completed.assetId)) form.setValue("screenshotAssetIdsText", [...ids, completed.assetId].join("\n"), { shouldDirty: true });
        }
      }
    } catch (error) { showError(error); }
    finally { setUploading(false); }
  };
  const nextFromAssets = () => {
    if (uploading) return;
    // App 必须至少有一张真实截图才能进入安全扫描。
  if (activeType === "app" && parseList(form.getValues("screenshotAssetIdsText")).length === 0) {
      const guidance: PublishErrorGuidance = { message: "请至少上传一张真实截图", issues: [], action: "edit" };
      setPublishError(guidance);
      toast.error(guidance.message);
      return;
    }
    setStep(3);
  };
  const submit = form.handleSubmit((values) => {
    const current = useDashboardStore.getState().drafts[activeType];
    const value = buildPublishDraft(values, current, actor.data?.employeeId);
    updateDraft(activeType, value);
    publish.mutate(resourceId ? { draft: value, resourceId } : value, {
      onSuccess: (result) => {
        setResourceId(result.resourceId);
        setSubmittedId(result.resourceId);
        setSubmittedStatus(result.resource.status);
        setPublishError(null);
        setDirty(false);
        setStep(5);
        toast.success(copy.publish.submittedToast);
      },
      onError: showError,
    });
  });

  const scanSummary = summarizeScan(activeType, uploads);
  return (
    <div className="space-y-7">
      <header className="mb-7">
        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">Publish workspace</span>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.04em]">{copy.publish.headerTitle}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{copy.publish.headerDescription}</p>
      </header>
      <StepIndicator step={step} />
      {step === 0 ? (
        <TypePicker onPick={chooseType} />
      ) : (
        <form className="overflow-hidden rounded-2xl border border-border bg-card" onSubmit={submit}>
          {step === 1 && (
            <MetadataStep form={form} activeType={activeType} departments={departments.data ?? []} />
          )}
          {step === 2 && (
            <AssetsStep
              activeType={activeType}
              uploads={uploads}
              uploading={uploading}
              resourceId={resourceId}
              publishError={publishError}
              onUpload={uploadFiles}
            />
          )}
          {step === 3 && <ScanStep uploads={uploads} scanSummary={scanSummary} />}
          {step === 4 && (
            <PreviewStep
              form={form}
              activeType={activeType}
              scanSummary={scanSummary}
              assetCount={parseList(form.getValues("screenshotAssetIdsText")).length}
            />
          )}
          {step === 5 && (
            <SubmittedStep
              submittedId={submittedId}
              status={submittedStatus}
              name={form.getValues("name")}
              onReset={() => {
                resetDraft(activeType);
                setResourceId(null);
                setSubmittedId(null);
                setSubmittedStatus(null);
                setUploads([]);
              }}
            />
          )}
          {publishError && (
            <PublishErrorBanner
              publishError={publishError}
              onBackToEdit={() => setStep(1)}
              onRefresh={() => window.location.reload()}
            />
          )}
          {step > 0 && step < 5 && (
            <StepActions
              step={step}
              uploading={uploading}
              submitting={publish.isPending}
              onPrev={() => setStep(Math.max(0, step - 1))}
              onNextFromMetadata={nextFromMetadata}
              onNextFromAssets={nextFromAssets}
              onNext={() => setStep(step + 1)}
            />
          )}
        </form>
      )}
      <LeaveGuard blocker={blocker} />
    </div>
  );
}

/** 顶部 6 步进度条：已完成 / 当前 / 未到达三态。 */
function StepIndicator({ step }: { step: number }) {
  return (
    <ol className="grid grid-cols-6 gap-2 max-md:gap-1">
      {publishStepLabels.map((label, index) => (
        <li
          className={`relative flex flex-col items-center gap-1.5 text-center text-xs ${
            index <= step ? "text-foreground" : "text-muted-foreground"
          }`}
          key={label}
        >
          <span
            className={`relative z-10 grid size-7 place-items-center rounded-full border text-[11px] ${
              index === step
                ? "border-primary bg-primary text-primary-foreground"
                : index < step
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-border bg-muted"
            }`}
          >
            {index < step ? <Check size={14} /> : index + 1}
          </span>
          <small className="max-md:hidden">{label}</small>
          {index > 0 && (
            <i
              className={`absolute left-[-50%] right-[50%] top-3.5 h-px ${
                index <= step ? "bg-primary/40" : "bg-border"
              }`}
            />
          )}
        </li>
      ))}
    </ol>
  );
}

/** step 0：选择资源类型（App / Skill / Plugin / MCP）。 */
function TypePicker({ onPick }: { onPick: (type: ResourceType) => void }) {
  return (
    <section className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
      {publishResourceOptions.map(({ type, icon: Icon, title, description, tone }) => (
        <button
          type="button"
          className="relative min-h-44 rounded-2xl border border-border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg"
          key={type}
          onClick={() => onPick(type)}
        >
          <span className={`grid size-11 place-items-center rounded-xl ${tone}`}>
            <Icon size={24} />
          </span>
          <strong className="mt-4 block text-lg">{title}</strong>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          <ArrowRight className="absolute bottom-5 right-5 size-[17px]" />
        </button>
      ))}
    </section>
  );
}

/** step 1：基本信息（所有资源类型）+ 按类型追加的字段 + App 专属字段。 */
function MetadataStep({
  form,
  activeType,
  departments,
}: {
  form: UseFormReturn<PublishDraftFormInput, unknown, PublishDraftForm>;
  activeType: ResourceType;
  departments: Array<{ departmentId: string; name: string }>;
}) {
  return (
    <section className="min-h-[420px] space-y-6 p-7 max-md:p-5">
      <PanelHeading
        icon={AppWindow}
        title={`${resourceLabel(activeType)}基本信息`}
        text="这些信息将显示在列表、详情和搜索结果中。"
      />
      <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
        <Field>
          <FieldLabel htmlFor="publish-name">资源名称</FieldLabel>
          <Input
            id="publish-name"
            {...form.register("name")}
            placeholder={interpolate(copy.publish.namePlaceholder, { label: resourceLabel(activeType) })}
          />
          <FieldError>{form.formState.errors.name?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="publish-slug">{copy.publish.slugLabel}</FieldLabel>
          <Input id="publish-slug" {...form.register("slug")} placeholder={copy.publish.slugPlaceholder} />
          <FieldError>{form.formState.errors.slug?.message}</FieldError>
        </Field>
        <Field className="col-span-2 max-md:col-span-1">
          <FieldLabel htmlFor="publish-description">资源说明</FieldLabel>
          <Textarea
            id="publish-description"
            {...form.register("description")}
            placeholder={copy.publish.descriptionPlaceholder}
          />
          <FieldError>{form.formState.errors.description?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="publish-tags">标签</FieldLabel>
          <Input id="publish-tags" {...form.register("tagsText")} placeholder={copy.publish.tagsPlaceholder} />
          <FieldError>{form.formState.errors.tagsText?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="publish-version">{copy.publish.versionLabel}</FieldLabel>
          <Input id="publish-version" {...form.register("version")} />
          <FieldError>{form.formState.errors.version?.message}</FieldError>
        </Field>
        <Field className="col-span-2 max-md:col-span-1">
          <FieldLabel htmlFor="publish-changelog">版本说明</FieldLabel>
          <Textarea id="publish-changelog" {...form.register("changelog")} />
          <FieldError>{form.formState.errors.changelog?.message}</FieldError>
        </Field>
        {activeType === "plugin" && (
          <Field className="col-span-2 max-md:col-span-1">
            <FieldLabel htmlFor="publish-repository">代码仓库</FieldLabel>
            <Input
              id="publish-repository"
              {...form.register("repositoryUrl")}
              placeholder={copy.publish.repositoryPlaceholder}
            />
            <FieldError>{form.formState.errors.repositoryUrl?.message}</FieldError>
          </Field>
        )}
        {activeType === "mcp" && (
          <Field>
            <FieldLabel htmlFor="publish-connection">连接类型</FieldLabel>
            <Controller
              control={form.control}
              name="connectionType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="publish-connection" aria-label="连接类型">
                    <SelectValue placeholder="选择连接类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {mcpConnectionTypes.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        )}
      </div>
      {activeType === "app" && <AppFields form={form} departments={departments} />}
    </section>
  );
}

/** step 2：App 上传真实截图；其余资源类型提示资产接口尚未就绪。 */
function AssetsStep({
  activeType,
  uploads,
  uploading,
  resourceId,
  publishError,
  onUpload,
}: {
  activeType: ResourceType;
  uploads: PortalApplicationUpload[];
  uploading: boolean;
  resourceId: string | null;
  publishError: PublishErrorGuidance | null;
  onUpload: (files: File[]) => void | Promise<void>;
}) {
  return (
    <section className="min-h-[420px] p-7 max-md:p-5">
      <PanelHeading
        icon={FileUp}
        title="资产"
        text={activeType === "app" ? copy.publish.uploadApp : "Portal 资产接口就绪后，可在此关联真实资产。"}
      />
      {activeType !== "app" ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <strong>非 App 资源使用既有 metadata/版本接口。</strong>
          <p className="mt-2 text-xs leading-relaxed text-amber-800/80">当前资源不会把本地文件名当作上传结果。</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-muted/30 p-5">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border p-8 text-center text-sm">
              <FileUp size={24} className="text-muted-foreground" />
              <strong>{resourceId ? "选择真实截图文件" : "正在准备应用草稿"}</strong>
              <span className="text-xs text-muted-foreground">{copy.publish.uploadNote}</span>
              <input
                className="sr-only"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                disabled={!resourceId || uploading}
                onChange={(event) => {
                  void onUpload(Array.from(event.target.files ?? []));
                  // 重置以便连续选择同一文件也能触发 change。
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </div>
          {uploads.length > 0 && (
            <ul className="space-y-2">
              {uploads.map((upload) => (
                <li
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-xs"
                  key={upload.uploadId}
                >
                  <span className="min-w-0 truncate">{upload.fileName}</span>
                  <span className={`shrink-0 font-semibold ${uploadStatusTone(upload.scanStatus)}`}>
                    {uploadStatusLabel(upload)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {publishError && <p className="text-xs text-red-700">{publishError.message}</p>}
        </div>
      )}
    </section>
  );
}

/** step 3：安全扫描状态（服务端驱动，前端只呈现当前汇总）。 */
function ScanStep({ uploads, scanSummary }: { uploads: PortalApplicationUpload[]; scanSummary: string }) {
  return (
    <section className="min-h-[420px] p-7 max-md:p-5">
      <PanelHeading
        icon={ScanSearch}
        title="安全扫描"
        text="提交审核前检查敏感信息、恶意文件、依赖风险与权限边界。"
      />
      <div className="flex min-h-64 flex-col items-center justify-center text-center">
        <ShieldCheck size={42} className="text-muted-foreground" />
        <strong className="mt-3">{copy.publish.scanWaiting}</strong>
        <p className="max-w-lg text-xs text-muted-foreground">{copy.publish.scanServer}</p>
        {uploads.length > 0 && <p className="mt-3 text-xs font-semibold text-muted-foreground">{scanSummary}</p>}
      </div>
    </section>
  );
}

/** step 4：员工视角的最终预览。 */
function PreviewStep({
  form,
  activeType,
  scanSummary,
  assetCount,
}: {
  form: UseFormReturn<PublishDraftFormInput, unknown, PublishDraftForm>;
  activeType: ResourceType;
  scanSummary: string;
  assetCount: number;
}) {
  return (
    <section className="min-h-[420px] p-7 max-md:p-5">
      <PanelHeading icon={ShieldCheck} title="发布预览" text="确认员工将在 Portal 中看到的信息。" />
      <Card className="mx-auto max-w-xl gap-4 p-6 shadow-none">
        <ResourceBadge type={activeType} />
        <h2 className="m-0 text-xl font-semibold">{form.getValues("name") || fallbacks.unnamedResource}</h2>
        <p className="m-0 text-sm leading-relaxed text-muted-foreground">{form.getValues("description")}</p>
        <div className="flex flex-wrap gap-2">
          {parseList(form.getValues("tagsText")).map((tag) => (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4 text-xs max-md:grid-cols-1">
          <div>
            <dt className="text-muted-foreground">{copy.publish.slugLabel}</dt>
            <dd className="mt-1 font-semibold">{form.getValues("slug")}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{copy.publish.versionLabel}</dt>
            <dd className="mt-1 font-semibold">{form.getValues("version")}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{copy.publish.assetsLabel}</dt>
            <dd className="mt-1 font-semibold">
              {activeType === "app" ? `${assetCount} 个已关联资产` : "未关联"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{copy.publish.scanLabel}</dt>
            <dd className="mt-1 font-semibold text-muted-foreground">{scanSummary}</dd>
          </div>
        </dl>
      </Card>
    </section>
  );
}

/** step 5：提交成功回执。 */
function SubmittedStep({
  submittedId,
  status,
  name,
  onReset,
}: {
  submittedId: string | null;
  status: PublishStatus | null;
  name: string;
  onReset: () => void;
}) {
  return (
    <section className="flex min-h-[420px] flex-col items-center justify-center gap-5 p-7 text-center max-md:p-5">
      <span className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
        <Send size={30} />
      </span>
      <h2 className="mt-4 text-xl font-semibold">{copy.publish.submittedTitle}</h2>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
        {interpolate(copy.publish.submittedDescription, { name })}
      </p>
      <strong className="text-xs">
        {copy.publish.reviewId}
        {submittedId}
      </strong>
      <PublishStatusTimeline status={status} />
      <Button type="button" onClick={onReset}>
        {copy.publish.publishAnother}
      </Button>
    </section>
  );
}

/** 服务端/校验错误横幅：列出字段级 issue，并按 guidance.action 给出恢复动作。 */
function PublishErrorBanner({
  publishError,
  onBackToEdit,
  onRefresh,
}: {
  publishError: PublishErrorGuidance;
  onBackToEdit: () => void;
  onRefresh: () => void;
}) {
  return (
    <div className="mx-5 mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
      <strong className="block">{copy.publish.failedTitle}</strong>
      <p className="mt-1 text-xs leading-relaxed">{publishError.message}</p>
      {publishError.issues.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs">
          {publishError.issues.map((issue) => (
            <li key={`${issue.code}-${issue.path?.join(".") ?? ""}`} className="flex gap-1.5">
              <span className="font-semibold">{issue.path ? issue.path.join(".") : issue.code}</span>
              <span>{issue.message}</span>
            </li>
          ))}
        </ul>
      )}
      {publishError.action === "edit" && (
        <Button type="button" size="sm" className="mt-3" onClick={onBackToEdit}>
          {copy.publish.backToEdit}
        </Button>
      )}
      {publishError.action === "refresh" && (
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onRefresh}>
          {copy.publish.refreshRetry}
        </Button>
      )}
    </div>
  );
}

/** 底部导航条：各 step 的主行动按钮互不相同，故按 step 分派。 */
function StepActions({
  step,
  uploading,
  submitting,
  onPrev,
  onNextFromMetadata,
  onNextFromAssets,
  onNext,
}: {
  step: number;
  uploading: boolean;
  submitting: boolean;
  onPrev: () => void;
  onNextFromMetadata: () => void;
  onNextFromAssets: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between border-t border-border px-5 py-4">
      <Button type="button" variant="outline" onClick={onPrev}>
        <ArrowLeft size={15} />
        {copy.publish.previous}
      </Button>
      {step === 1 ? (
        <Button type="button" onClick={onNextFromMetadata}>
          {copy.publish.next}
          <ArrowRight size={15} />
        </Button>
      ) : step === 2 ? (
        <Button type="button" disabled={uploading} onClick={onNextFromAssets}>
          {copy.publish.next}
          <ArrowRight size={15} />
        </Button>
      ) : step === 4 ? (
        <Button type="button" disabled={submitting} onClick={onNext}>
          {copy.publish.submitReview}
          <Send size={15} />
        </Button>
      ) : (
        <Button type="button" onClick={onNext}>
          {copy.publish.next}
          <ArrowRight size={15} />
        </Button>
      )}
    </div>
  );
}

/** 有未保存改动时拦截路由跳转（useBlocker）。 */
function LeaveGuard({ blocker }: { blocker: Blocker }) {
  return (
    <AlertDialog
      open={blocker.state === "blocked"}
      onOpenChange={(open) => {
        if (!open && blocker.state === "blocked") blocker.reset?.();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.publish.blockerTitle}</AlertDialogTitle>
          <AlertDialogDescription>{copy.publish.blockerDescription}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => blocker.reset?.()}>{copy.publish.blockerStay}</AlertDialogCancel>
          <AlertDialogAction onClick={() => blocker.proceed?.()}>{copy.publish.blockerLeave}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const uploadTones = { passed: "text-emerald-700", pending: "text-amber-700", failed: "text-red-700", unknown: "text-muted-foreground" } as const;
function uploadStatusTone(status: string): string { return uploadTones[status as keyof typeof uploadTones] ?? uploadTones.unknown; }
function uploadStatusLabel(upload: PortalApplicationUpload): string {
  if (upload.errorCode) return upload.errorCode;
  if (upload.uploadStatus !== "completed") return "上传中";
  if (upload.scanStatus === "passed") return "服务端扫描通过";
  if (upload.scanStatus === "failed") return "服务端扫描失败";
  return "待服务端校验";
}

/** App 风险开关的表单字段名与文案，抽出常量避免 JSX 内联四元组。 */
const RISK_SWITCHES = [
  ["handlesSensitiveData", copy.publish.appRiskSensitive],
  ["sendsDataExternally", copy.publish.appRiskExternal],
  ["retainsConversations", copy.publish.appRiskRetention],
  ["affectsHighRiskDecisions", copy.publish.appRiskHighRisk],
] as const;

function AppFields({ form, departments }: { form: UseFormReturn<PublishDraftFormInput, unknown, PublishDraftForm>; departments: Array<{ departmentId: string; name: string }> }) {
  return (
    <div className="space-y-5 border-t border-border pt-5">
      <p className="text-xs leading-relaxed text-muted-foreground">{copy.publish.appWebOnly}</p>
      <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
        <Field>
          <FieldLabel htmlFor="publish-department">{copy.publish.appDepartmentLabel}</FieldLabel>
          <Controller control={form.control} name="departmentId" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="publish-department"><SelectValue placeholder="选择部门" /></SelectTrigger>
              <SelectContent>{departments.map((item) => <SelectItem key={item.departmentId} value={item.departmentId}>{item.name}</SelectItem>)}</SelectContent>
            </Select>
          )} />
          <FieldError>{form.formState.errors.departmentId?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="publish-category">{copy.publish.appCategoryLabel}</FieldLabel>
          <Input id="publish-category" {...form.register("categoryName")} placeholder="例如：办公效率" />
          <FieldError>{form.formState.errors.categoryName?.message}</FieldError>
        </Field>
        <Field className="col-span-2 max-md:col-span-1">
          <FieldLabel htmlFor="publish-manual">{copy.publish.appManualLabel}</FieldLabel>
          <Textarea id="publish-manual" {...form.register("manualText")} placeholder="描述打开、配置和日常使用步骤" />
          <FieldError>{form.formState.errors.manualText?.message}</FieldError>
        </Field>
        <Field className="col-span-2 max-md:col-span-1">
          <FieldLabel htmlFor="publish-examples">{copy.publish.appExamplesLabel}</FieldLabel>
          <Textarea id="publish-examples" {...form.register("examplesText")} placeholder="提供至少一个真实使用示例" />
          <FieldError>{form.formState.errors.examplesText?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="publish-faq-question">{copy.publish.appFaqQuestionLabel}</FieldLabel>
          <Input id="publish-faq-question" {...form.register("faqQuestion")} />
          <FieldError>{form.formState.errors.faqQuestion?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="publish-faq-answer">{copy.publish.appFaqAnswerLabel}</FieldLabel>
          <Input id="publish-faq-answer" {...form.register("faqAnswer")} />
          <FieldError>{form.formState.errors.faqAnswer?.message}</FieldError>
        </Field>
        <Field className="col-span-2 max-md:col-span-1">
          <FieldLabel htmlFor="publish-entry-url">{copy.publish.appEntryUrlLabel}</FieldLabel>
          <Input id="publish-entry-url" {...form.register("entryUrl")} placeholder="https://" />
          <FieldError>{form.formState.errors.entryUrl?.message}</FieldError>
        </Field>
        <Field className="col-span-2 max-md:col-span-1">
          <FieldLabel htmlFor="publish-disclaimer">{copy.publish.appDisclaimerLabel}</FieldLabel>
          <Textarea id="publish-disclaimer" {...form.register("inputRestrictionDisclaimer")} placeholder="说明禁止输入的数据类型和使用限制" />
          <FieldError>{form.formState.errors.inputRestrictionDisclaimer?.message}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor="publish-provider">{copy.publish.appModelProviderLabel}</FieldLabel>
          <Controller control={form.control} name="modelProvider" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="publish-provider"><SelectValue /></SelectTrigger>
              <SelectContent>{["deepseek", "qwen", "wenxin", "hunyuan", "local", "other"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
            </Select>
          )} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
        {RISK_SWITCHES.map(([name, label]) => (
          <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 text-sm" key={name}>
            {label}
            <Controller control={form.control} name={name} render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label={label} />} />
          </label>
        ))}
      </div>
      {form.watch("retainsConversations") && (
        <Field>
          <FieldLabel htmlFor="publish-retention">保留周期</FieldLabel>
          <Input id="publish-retention" {...form.register("retentionPeriod")} placeholder="例如：30 天" />
        </Field>
      )}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
        <strong>{copy.publish.uploadUnavailable}</strong>
        <p className="mt-1 text-amber-800/80">{copy.publish.uploadUnavailableNote}</p>
        <FieldError>{form.formState.errors.screenshotAssetIdsText?.message}</FieldError>
      </div>
    </div>
  );
}

function PanelHeading({ icon: Icon, title, text }: { icon: typeof AppWindow; title: string; text: string }) {
  return (
    <header className="mb-6 flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl bg-muted">
        <Icon size={20} />
      </span>
      <div>
        <h2 className="m-0 text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-xs text-muted-foreground">{text}</p>
      </div>
    </header>
  );
}
