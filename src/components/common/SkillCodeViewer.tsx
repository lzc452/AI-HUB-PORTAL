import {
  Check,
  Clipboard,
  FileCode2,
  FileJson2,
  FileText,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import markdown from "react-syntax-highlighter/dist/esm/languages/prism/markdown";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { copy } from "@/apis/static-data";
import { useSkillFilePreviewQuery, useSkillFilesQuery } from "@/hooks/skills";
import type { SkillFileItem, SkillFilePreview } from "@/types";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/StatePanel";
import { cn } from "@/utils";

/**
 * Prism 语言注册必须惰性执行，不能放在模块顶层（同 ResourceCodeViewer）：
 * 顶层注册会让 Rollup 判定模块不可 tree-shake，把整套语法高亮依赖钉进首屏主包。
 */
let languagesRegistered = false;
function registerLanguages() {
  if (languagesRegistered) return;
  languagesRegistered = true;
  SyntaxHighlighter.registerLanguage("bash", bash);
  SyntaxHighlighter.registerLanguage("javascript", javascript);
  SyntaxHighlighter.registerLanguage("json", json);
  SyntaxHighlighter.registerLanguage("markdown", markdown);
  SyntaxHighlighter.registerLanguage("tsx", tsx);
  SyntaxHighlighter.registerLanguage("typescript", typescript);
}

const VIEWER_CLASS = [
  "grid grid-cols-[250px_minmax(0,1fr)] overflow-hidden",
  "rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-200",
  "max-md:grid-cols-1",
].join(" ");

const TREE_PANEL_CLASS = [
  "min-w-0 border-r border-zinc-700 bg-zinc-800",
  "max-md:border-r-0 max-md:border-b",
].join(" ");

const COPY_BUTTON_CLASS = [
  "h-8 shrink-0 border-zinc-600 bg-zinc-800 px-2.5",
  "text-[11px] text-zinc-200 hover:bg-zinc-700 hover:text-white",
].join(" ");

const CODE_FONT_STACK = "ui-monospace, SFMono-Regular, Consolas, monospace";

const HIGHLIGHTER_STYLE = {
  margin: 0,
  minHeight: "430px",
  borderRadius: 0,
  background: "#17181c",
  fontSize: "12px",
  lineHeight: "1.7",
};

const SCAN_LABEL: Record<SkillFileItem["scanStatus"], string> = {
  passed: copy.detail.scanPassed,
  pending: copy.detail.scanPending,
  failed: copy.detail.scanFailed,
};

function basename(path: string): string {
  return path.split("/").pop() ?? path;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} ${copy.codeViewer.sizeSuffix}`;
}

function shortSha256(sha256: string | null): string | null {
  return sha256 ? `${sha256.slice(0, 12)}…` : null;
}

function fileIcon(item: SkillFileItem) {
  if (item.mimeType.includes("json") || item.path.endsWith(".json")) return FileJson2;
  if (item.mimeType.includes("markdown") || item.path.match(/\.(md|markdown)$/i)) return FileText;
  return FileCode2;
}

/** 文件清单侧栏：扁平文件名，表内无目录层级列，不做目录分组。 */
function FileListPanel({
  items,
  selectedPath,
  onSelect,
}: {
  items: SkillFileItem[];
  selectedPath: string | null;
  onSelect: (path: string) => void;
}) {
  return (
    <aside
      aria-label={copy.codeViewer.resourceFiles}
      data-testid="skill-file-tree"
      className={TREE_PANEL_CLASS}
    >
      <header className="flex h-12 items-center justify-between gap-3 border-b border-zinc-700 px-3 text-xs">
        <strong>{copy.codeViewer.files}</strong>
        <span className="text-[10px] text-zinc-400">
          {copy.codeViewer.rootNodes.replace("{count}", String(items.length))}
        </span>
      </header>
      <div className="max-md:!h-[230px] max-md:max-h-[230px] max-md:overflow-hidden">
        {items.map((item) => {
          const Icon = fileIcon(item);
          const active = selectedPath === item.path;
          return (
            <button
              key={item.fileId}
              type="button"
              onClick={() => onSelect(item.path)}
              className={cn(
                "flex w-full select-none items-center gap-1.5 px-2 pr-2 text-xs text-zinc-300 hover:bg-zinc-700",
                active && "bg-zinc-700 text-white",
              )}
            >
              <Icon size={15} />
              <span className="min-w-0 truncate" title={item.path}>
                {basename(item.path)}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

/** 预览头：路径 + 大小 / MIME / 版本 / 扫描状态 / SHA-256 / 截断标记。 */
function PreviewHeader({
  file,
  copied,
  onCopy,
}: {
  file: SkillFilePreview;
  copied: boolean;
  onCopy: () => void;
}) {
  const sha = shortSha256(file.sha256);
  return (
    <header className="flex h-12 flex-wrap items-center gap-2 border-b border-zinc-700 px-3 text-xs">
      <div className="flex min-w-0 items-center gap-2">
        <FileCode2 size={15} />
        <strong className="truncate">{file.path}</strong>
      </div>
      <span className="text-[10px] text-zinc-400">{formatFileSize(file.sizeBytes)}</span>
      <span className="text-[10px] text-zinc-400">{file.mimeType}</span>
      <span className="text-[10px] text-zinc-400">v{file.version}</span>
      <span className="text-[10px] text-zinc-400">{SCAN_LABEL[file.scanStatus]}</span>
      {sha && (
        <span className="text-[10px] text-zinc-400" title={file.sha256 ?? ""}>
          {copy.codeViewer.sha256Label} {sha}
        </span>
      )}
      {file.truncated && (
        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-300">
          {copy.codeViewer.truncated}
        </span>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={onCopy}
        disabled={file.content == null}
        className={COPY_BUTTON_CLASS}
      >
        {copied ? <Check size={14} /> : <Clipboard size={14} />}
        {copied ? copy.codeViewer.copied : copy.codeViewer.copy}
      </Button>
    </header>
  );
}

/** 二进制 / 扫描未通过 / 内容缺失：不进语法高亮，不回外流。 */
function PreviewUnavailable({ file }: { file: SkillFilePreview }) {
  return (
    <div className="grid min-h-[430px] place-items-center px-4 text-center text-xs text-zinc-400">
      {file.binary ? copy.codeViewer.binary : copy.codeViewer.unavailable}
    </div>
  );
}

export function SkillCodeViewer({
  ownerEmployeeId,
  slug,
}: {
  ownerEmployeeId: string;
  slug: string;
}) {
  const filesQuery = useSkillFilesQuery(ownerEmployeeId, slug);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const items = useMemo(() => filesQuery.data ?? [], [filesQuery.data]);

  // 清单就绪后默认选中第一个文件；清单刷新后若原选中已不在列表则回落首个。
  useEffect(() => {
    if (items.length === 0) {
      setSelectedPath(null);
      return;
    }
    if (!items.some((item) => item.path === selectedPath)) {
      setSelectedPath(items[0].path);
    }
  }, [items, selectedPath]);

  const previewQuery = useSkillFilePreviewQuery(ownerEmployeeId, slug, selectedPath);
  const preview = previewQuery.data ?? null;
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef(0);
  useMemo(registerLanguages, []);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const copyContent = async () => {
    if (!preview?.content) return;
    try {
      await navigator.clipboard.writeText(preview.content);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = preview.content;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  if (filesQuery.isPending) return <LoadingState />;
  if (filesQuery.isError) return <ErrorState retry={() => void filesQuery.refetch()} />;
  if (items.length === 0) {
    return <EmptyState title={copy.codeViewer.filesEmpty} description="" />;
  }

  return (
    <div data-testid="resource-code-viewer" className={VIEWER_CLASS}>
      <FileListPanel items={items} selectedPath={selectedPath} onSelect={setSelectedPath} />
      <section className="min-w-0" data-testid="skill-file-preview">
        {previewQuery.isPending ? (
          <LoadingState />
        ) : previewQuery.isError || !preview ? (
          <ErrorState retry={() => void previewQuery.refetch()} />
        ) : preview.binary || preview.content == null ? (
          <PreviewUnavailable file={preview} />
        ) : (
          <>
            <PreviewHeader file={preview} copied={copied} onCopy={copyContent} />
            <div className="max-h-[430px] max-w-full overflow-auto max-md:max-h-[390px]">
              <SyntaxHighlighter
                language={preview.language ?? "text"}
                style={oneDark}
                showLineNumbers
                wrapLongLines={false}
                customStyle={HIGHLIGHTER_STYLE}
                codeTagProps={{ style: { fontFamily: CODE_FONT_STACK } }}
              >
                {preview.content}
              </SyntaxHighlighter>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
