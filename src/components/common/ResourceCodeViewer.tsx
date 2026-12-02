import {
  Check,
  ChevronRight,
  Clipboard,
  FileCode2,
  FileJson2,
  FileText,
  Folder,
  FolderOpen,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Tree, type NodeRendererProps } from "react-arborist";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import markdown from "react-syntax-highlighter/dist/esm/languages/prism/markdown";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { copy, interpolate } from "@/apis/static-data";
import type { ResourceFileNode } from "@/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";

/**
 * Prism 语言注册必须**惰性执行**，不能放在模块顶层。
 *
 * 顶层 `SyntaxHighlighter.registerLanguage(...)` 属于模块级副作用，会让 Rollup 判定
 * 本模块不可 tree-shake，于是 react-arborist / react-dnd / react-window /
 * react-syntax-highlighter / refractor 整套代码查看器依赖被拽进首屏主包。
 * 实测：改为惰性后主包从824 kB 降到 608 kB，本模块及其依赖完整落回详情页 lazy chunk。
 *
 * 用 `useMemo(fn, [])` 而非 `useEffect`/`useState`：
 * - `useEffect` 在首次渲染 `SyntaxHighlighter` **之后**才跑，会闪一帧未高亮的纯文本；
 * - `useState(fn)` 会把返回值当作状态初始值，语义错误；
 * - `useMemo(fn, [])` 在挂载时同步执行一次且先于首帧渲染，StrictMode 双渲染下由
 *   `languagesRegistered` 标志保证幂等。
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

function findFirstFile(nodes: ResourceFileNode[]): ResourceFileNode | null {
  for (const node of nodes) {
    if (node.type === "file") return node;
    const child = node.children ? findFirstFile(node.children) : null;
    if (child) return child;
  }
  return null;
}

function languageIcon(node: ResourceFileNode) {
  if (node.type === "directory") return Folder;
  if (node.language === "json") return FileJson2;
  if (node.language === "markdown") return FileText;
  return FileCode2;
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

/** 文件树面板：窄屏固定高度并禁止内部滚动，避免与主页面滚动打架。 */
function FileTreePanel({
  files,
  selected,
  onSelect,
}: {
  files: ResourceFileNode[];
  selected: ResourceFileNode | null;
  onSelect: (node: ResourceFileNode) => void;
}) {
  return (
    <aside
      aria-label={copy.codeViewer.resourceFiles}
      data-testid="resource-file-tree"
      className={TREE_PANEL_CLASS}
    >
      <header className="flex h-12 items-center justify-between gap-3 border-b border-zinc-700 px-3 text-xs">
        <strong>{copy.codeViewer.files}</strong>
        <span className="text-[10px] text-zinc-400">
          {interpolate(copy.codeViewer.rootNodes, { count: files.length })}
        </span>
      </header>
      <div className="max-md:!h-[230px] max-md:max-h-[230px] max-md:overflow-hidden">
        <Tree<ResourceFileNode>
          data={files}
          width="100%"
          height={430}
          rowHeight={34}
          indent={18}
          openByDefault
          disableDrag
          disableDrop
          disableEdit
          disableMultiSelection
          onActivate={(node) => {
            if (node.data.type === "file") onSelect(node.data);
          }}
        >
          {(props) => (
            <FileTreeNode {...props} selectedPath={selected?.path ?? null} />
          )}
        </Tree>
      </div>
    </aside>
  );
}

/** 代码面板工具栏：文件路径 + 大小/语言 + 复制按钮。 */
function CodePanelHeader({
  file,
  copied,
  onCopy,
}: {
  file: ResourceFileNode;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <header className="flex h-12 items-center justify-between gap-3 border-b border-zinc-700 px-3 text-xs">
      <div className="flex min-w-0 items-center gap-2">
        <FileCode2 size={15} />
        <strong className="truncate">{file.path}</strong>
        <span className="text-[10px] text-zinc-400">
          {file.size ? `${file.size} B` : file.language}
        </span>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onCopy}
        className={COPY_BUTTON_CLASS}
      >
        {copied ? <Check size={14} /> : <Clipboard size={14} />}
        {copied ? copy.codeViewer.copied : copy.codeViewer.copy}
      </Button>
    </header>
  );
}

/** 未选中文件时的占位，高度与代码区一致以避免选中后布局跳动。 */
function CodePanelPlaceholder() {
  return (
    <div className="grid min-h-[430px] place-items-center text-xs text-zinc-400">
      {copy.codeViewer.selectFile}
    </div>
  );
}

export function ResourceCodeViewer({ files }: { files: ResourceFileNode[] }) {
  const initialFile = useMemo(() => findFirstFile(files), [files]);
  const [selected, setSelected] = useState<ResourceFileNode | null>(initialFile);
  const [copied, setCopied] = useState(false);
  // 复制提示的复位定时器：连续点击复用同一句柄，卸载时清理，避免对已卸载组件 setState。
  const copiedTimer = useRef(0);
  useMemo(registerLanguages, []);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const copyContent = async () => {
    if (!selected?.content) return;
    try {
      await navigator.clipboard.writeText(selected.content);
    } catch {
      // 非安全上下文（内网 http）下 clipboard API 不可用，退回 execCommand。
      const textarea = document.createElement("textarea");
      textarea.value = selected.content;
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

  return (
    <div data-testid="resource-code-viewer" className={VIEWER_CLASS}>
      <FileTreePanel
        files={files}
        selected={selected}
        onSelect={setSelected}
      />
      <section className="min-w-0" data-testid="resource-code-panel">
        {!selected ? (
          <CodePanelPlaceholder />
        ) : (
          <>
            <CodePanelHeader
              file={selected}
              copied={copied}
              onCopy={copyContent}
            />
            <div className="max-h-[430px] max-w-full overflow-auto max-md:max-h-[390px]">
              <SyntaxHighlighter
                language={selected.language ?? "text"}
                style={oneDark}
                showLineNumbers
                wrapLongLines={false}
                customStyle={HIGHLIGHTER_STYLE}
                codeTagProps={{ style: { fontFamily: CODE_FONT_STACK } }}
              >
                {selected.content ?? ""}
              </SyntaxHighlighter>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function FileTreeNode({
  node,
  style,
  dragHandle,
  selectedPath,
}: NodeRendererProps<ResourceFileNode> & { selectedPath: string | null }) {
  const Icon = node.isInternal
    ? node.isOpen
      ? FolderOpen
      : Folder
    : languageIcon(node.data);

  const activate = () => {
    if (node.isInternal) node.toggle();
    else node.activate();
  };

  return (
    <div
      ref={dragHandle}
      style={style}
      role="treeitem"
      aria-expanded={node.isInternal ? node.isOpen : undefined}
      onClick={activate}
      className={cn(
        "flex w-full select-none items-center gap-1.5 px-2 pr-2 text-xs text-zinc-300 hover:bg-zinc-700",
        selectedPath === node.data.path && "bg-zinc-700 text-white",
      )}
    >
      <span className="grid size-[13px] place-items-center">
        {node.isInternal && (
          <ChevronRight
            size={13}
            className={cn(
              "transition-transform duration-150",
              node.isOpen && "rotate-90",
            )}
          />
        )}
      </span>
      <Icon size={15} />
      <span className="min-w-0 truncate" title={node.data.path}>
        {node.data.name}
      </span>
    </div>
  );
}