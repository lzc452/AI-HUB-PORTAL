/**
 * React Query 的 queryKey 唯一来源（本提交仅含 T-P1-008 新增的 catalogKeys；
 * 其余 key 定义随用户既有未跟踪重构另行入库，不在本提交混入）。
 */

/** 目录分类选项（公开读；列表筛选上送归 P3-018，本查询只取选项）。 */
export const catalogKeys = {
  categories: ["portal", "catalog", "categories"] as const,
};
