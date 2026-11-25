import type { ContentPageSlug } from "@/types";

/**
 * 已登记文档 pageKey 的占位标题。
 *
 * 404 属占位语义：页面路由已登记但后端暂未装配正文，保留标题便于占位呈现；
 * 不断言页面已被后端删除，也不补下线/移除状态字段。
 */
export const DOC_PAGE_TITLES: Record<ContentPageSlug, string> = {
  tutorials: "使用指南",
  about: "关于我们",
  updates: "更新日志",
};
