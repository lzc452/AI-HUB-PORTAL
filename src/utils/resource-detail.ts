import type { AppDetail, McpDetail, PluginDetail, ResourceDetail, SkillDetail } from "@/types";

/**
 * 资源详情的类型收窄守卫。
 *
 * ResourceDetail 不是判别联合（type 只是普通的 ResourceType 字段），
 * 而 AppDetail/SkillDetail/PluginDetail/McpDetail 各自带类型专属字段
 * （deliveryTypes / installCommand / configTemplate / authentication）。
 *
 * 这些守卫取代原先散落在详情页里的 `detail as SkillDetail` 断言：
 * 断言不产生运行时校验，字段缺失时会静默变成 undefined；
 * 守卫让「类型与内容不匹配」这一类错误在开发期就能被看见。
 */
export function asAppDetail(detail: ResourceDetail): AppDetail | null {
  return detail.type === "app" ? (detail as AppDetail) : null;
}

export function asSkillDetail(detail: ResourceDetail): SkillDetail | null {
  return detail.type === "skill" ? (detail as SkillDetail) : null;
}

export function asPluginDetail(detail: ResourceDetail): PluginDetail | null {
  return detail.type === "plugin" ? (detail as PluginDetail) : null;
}

export function asMcpDetail(detail: ResourceDetail): McpDetail | null {
  return detail.type === "mcp" ? (detail as McpDetail) : null;
}
