export * from "@/components/common/DetailTabs";
export * from "@/components/common/ExpandableSearch";
export * from "@/components/common/Pagination";
export * from "@/components/common/PortalFooter";
export * from "@/components/common/PortalHeader";
export * from "@/components/common/ResourceCard";
export * from "@/components/common/ResourceBadge";
export * from "@/components/common/StatePanel";
export * from "@/components/common/ResourceListView";
export * from "@/components/common/ResourceDetailView";
export * from "@/components/common/MarkdownContent";
// ResourceCodeViewer 是整套代码查看器技术栈（react-arborist / react-dnd / react-window /
// react-syntax-highlighter / refractor，约 216 kB）的唯一入口，只在详情页「版本与文件」
// 页签用到。不要在此barrel 导出，避免它进入首屏依赖图。
// 消费方（ResourceDetailView）请直接从 "@/components/common/ResourceCodeViewer" 导入。
