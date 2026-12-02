import { useQuery } from "@tanstack/react-query";
import { batchSkills, getSkill, getSkillFilePreview, getSkillPackage, listSkillFiles, listSkillPackages, listSkills } from "@/apis";
import { skillKeys } from "@/hooks/keys";
import type { ListQuery, PackageQuery } from "@/types";

// key 定义集中在零依赖的 @/hooks/keys，这里 re-export 以保持既有导入路径可用。
export { skillKeys } from "@/hooks/keys";

// 公开读端点：401 匿名重试已由 apiFetch 完成，retry:false 避免 React Query 重试叠加（匿名限流敏感）。
export const useSkillsQuery = (query: ListQuery) => useQuery({ queryKey: skillKeys.list(query), queryFn: () => listSkills(query), retry: false });
export const useSkillQuery = (userId: string, slug: string) => useQuery({ queryKey: skillKeys.detail(userId, slug), queryFn: () => getSkill(userId, slug), retry: false });
export const useSkillPackagesQuery = (query: PackageQuery) => useQuery({ queryKey: skillKeys.packages(query), queryFn: () => listSkillPackages(query), retry: false });
export const useSkillPackageQuery = (slug: string) => useQuery({ queryKey: skillKeys.package(slug), queryFn: () => getSkillPackage(slug), enabled: Boolean(slug), retry: false });

/** 批量只读成员解析：ids 为空不发请求；missing 键由服务端归集，前端不补条目。 */
export const useBatchSkillsQuery = (ids: string[]) => useQuery({
  queryKey: skillKeys.batch(ids),
  queryFn: () => batchSkills(ids),
  enabled: ids.length > 0,
  retry: false,
});

// 文件清单与单文件预览：公开只读，选中文件后才拉取预览。
export const useSkillFilesQuery = (owner: string, slug: string) => useQuery({ queryKey: skillKeys.files(owner, slug), queryFn: () => listSkillFiles(owner, slug), retry: false });
export const useSkillFilePreviewQuery = (
  owner: string,
  slug: string,
  path: string | null,
) =>
  useQuery({
    queryKey: skillKeys.file(owner, slug, path ?? ""),
    queryFn: () => getSkillFilePreview(owner, slug, path ?? ""),
    enabled: Boolean(path),
    retry: false,
  });
