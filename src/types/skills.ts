import type { PageResult, PortalResourceItemDto, ResourceDetail, ResourceSummary } from "@/types/common";

/** 专家包列表排序白名单（后端 6d1124f）：latest/updated_at 按更新时间降序，name 名称升序。 */
export type PackageSortBy = "latest" | "updated_at" | "name";

export interface PackageQuery {
  q?: string;
  sortBy?: PackageSortBy;
  page?: number;
  pageSize?: number;
}

export interface SkillSummary extends ResourceSummary {
  type: "skill";
  trigger: string;
  environments: string[];
}

export interface SkillDetail extends ResourceDetail, Omit<SkillSummary, keyof ResourceSummary> {
  type: "skill";
  installCommand: string;
}

export interface SkillPackageSummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  owner?: { employeeId: string; displayName: string };
  skillCount: number;
  skills?: SkillPackageItem[];
  updatedAt?: string;
}

export interface SkillPackageItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  href: string;
  owner?: { employeeId: string; displayName: string };
}

export interface SkillPackageDetail extends SkillPackageSummary {
  skills: SkillPackageItem[];
}

export interface SkillPackageDto {
  packageId: string;
  packageSlug: string;
  name: string;
  summary: string;
  ownerEmployeeId: string;
  ownerName: string;
  skillCount: number;
}

export interface SkillPackageDetailDto extends Omit<SkillPackageDto, "skillCount"> {
  skills: Array<{ skillId: string; skillSlug: string; name: string; summary: string; ownerEmployeeId: string; ownerName: string }>;
}

/** 专家包列表分页信封：{items, total, page, pageSize}（后端 6d1124f）。 */
export interface SkillPackageListDto {
  items: SkillPackageDto[];
  total: number;
  page: number;
  pageSize: number;
}

export type SkillPackageListPage = PageResult<SkillPackageSummary>;

/** 批量只读响应信封：count 恒等于 items.length；未命中/不可见键进 missing 原样返回。 */
export interface SkillBatchResultDto {
  count: number;
  items: PortalResourceItemDto[];
  missing: string[];
}

export interface SkillBatchResult {
  count: number;
  items: SkillSummary[];
  missing: string[];
}

export type SkillPage = PageResult<SkillSummary>;
