import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...values: ClassValue[]) => twMerge(clsx(values));

/**
 * 页面内容容器：统一全站内容宽度与视口高度基准。
 *
 * 这串 class 此前在 16 个文件里出现 36 次（首页、列表页、详情页、布局、页头页脚），
 * 任何一次宽度或断点调整都要改 36 处，极易漏。抽成常量后改一处即全局生效。
 *
 * 用`cn()` 组合而非字符串拼接，便于页面追加自己的纵向内边距。
 */
export const PAGE_CONTAINER =
  "mx-auto min-h-[calc(100vh-61px)] w-[min(1180px,calc(100%-48px))] max-md:w-[calc(100%-28px)]";

/**
 * 页面内section 的横向容器：与 PAGE_CONTAINER 同宽，但不含 min-h，
 * 因为区块自身高度由内容决定，强制撑满一屏会在短区块上留出大片空白。
 *
 * 纵向留白不在这里统一 —— 首页各 section 的 py 档位本就不同
 * （md:py-28 / py-32 / md:py-36 对应不同视觉权重），抽成常量反而会抹平层级差异。
 */
export const SECTION_CONTAINER =
  "mx-auto w-[min(1180px,calc(100%-48px))] max-md:w-[calc(100%-28px)]";

// Intl 格式器构造代价较高（每次 new 都要解析 locale 与选项），而列表页的每张卡片都会
// 调用下面两个函数。模块级复用单例，避免批量渲染时反复实例化。
const compactNumberFormat = new Intl.NumberFormat("zh-CN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const dateFormat = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium" });

export function formatCompactNumber(value: number): string {
  return compactNumberFormat.format(value);
}

export function formatDate(value: string): string {
  return dateFormat.format(new Date(value));
}

export function initials(value: string): string {
  return Array.from(value.trim()).slice(0, 2).join("").toUpperCase() || "AI";
}
