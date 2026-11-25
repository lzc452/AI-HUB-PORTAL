import { apiFetch, mapPortalResource, mapPortalResourceDetail, portalMetadata, queryString, useFixtures } from "@/apis/common";
import { fixtureDetail, fixtureMcpPage, fixturePluginPage } from "@/apis/fixtures";
import type { ListQuery, McpDetail, McpPage, McpSummary, PageResult, PluginDetail, PluginPage, PluginSummary, PortalResourceItemDto } from "@/types";

function mapPluginSummary(item: PortalResourceItemDto): PluginSummary {
  // 插件无头像资产关联；行内 metadata 自由键不构造 repositoryUrl / syncStatus 等模型字段。
  return { ...mapPortalResource(item), type: "plugin", iconUrl: null };
}

function mapMcpSummary(item: PortalResourceItemDto): McpSummary {
  const metadata = portalMetadata(item.metadata);
  const connectionType = metadata.connectionType === "stdio" || metadata.connectionType === "sse" || metadata.connectionType === "streamable_http" ? metadata.connectionType : undefined;
  const healthStatus = metadata.healthStatus === "healthy" || metadata.healthStatus === "degraded" || metadata.healthStatus === "offline" ? metadata.healthStatus : undefined;
  // MCP 无头像资产关联；连接类型/健康状态仅为行内 metadata 自由键，枚举非法值回落 undefined。
  return { ...mapPortalResource(item), type: "mcp", iconUrl: null, ...(connectionType ? { connectionType } : {}), ...(healthStatus ? { healthStatus } : {}) };
}

export async function listPlugins(query: ListQuery): Promise<PluginPage> {
  if (useFixtures) return fixturePluginPage(query);
  const result = await apiFetch<PageResult<PortalResourceItemDto>>(`/internal/portal/plugins${queryString({ q: query.q, category: query.category, sortBy: query.sortBy, page: query.page, pageSize: query.pageSize })}`, {}, { allowAnonymousRetry: true });
  return { ...result, items: result.items.map(mapPluginSummary) };
}

export async function getPlugin(userId: string, slug: string): Promise<PluginDetail> {
  if (useFixtures) return fixtureDetail("plugin", slug) as PluginDetail;
  const item = await apiFetch<PortalResourceItemDto>(`/internal/portal/plugins/${encodeURIComponent(userId)}/${encodeURIComponent(slug)}`, {}, { allowAnonymousRetry: true });
  // native 插件不装配 app 专属的 readme / installCommand / 兼容 / 截图 / 安全状态 / 版本；
  // 行内 metadata 自由键不升格为模型字段，缺失口径回落空值与未知态。
  return {
    ...mapPortalResourceDetail(item),
    ...mapPluginSummary(item),
    type: "plugin",
    overview: item.summary,
    version: null,
    compatibility: [],
    screenshots: [],
    securityStatus: "unknown",
    publishedAt: null,
    files: undefined,
  };
}

export async function listMcps(query: ListQuery): Promise<McpPage> {
  if (useFixtures) return fixtureMcpPage(query);
  const result = await apiFetch<PageResult<PortalResourceItemDto>>(`/internal/portal/mcps${queryString({ q: query.q, category: query.category, sortBy: query.sortBy, page: query.page, pageSize: query.pageSize })}`, {}, { allowAnonymousRetry: true });
  return { ...result, items: result.items.map(mapMcpSummary) };
}

export async function getMcp(slug: string): Promise<McpDetail> {
  if (useFixtures) return fixtureDetail("mcp", slug) as McpDetail;
  const item = await apiFetch<PortalResourceItemDto>(`/internal/portal/mcps/${encodeURIComponent(slug)}`, {}, { allowAnonymousRetry: true });
  const metadata = portalMetadata(item.metadata);
  const tools = Array.isArray(metadata.tools) ? metadata.tools.filter((value): value is { name: string; description: string } => value !== null && typeof value === "object" && typeof (value as Record<string, unknown>).name === "string" && typeof (value as Record<string, unknown>).description === "string") : [];
  return {
    ...mapPortalResourceDetail(item),
    ...mapMcpSummary(item),
    type: "mcp",
    overview: item.summary,
    version: null,
    compatibility: [],
    screenshots: [],
    securityStatus: "unknown",
    publishedAt: null,
    files: undefined,
    tools,
    configTemplate: typeof metadata.configTemplate === "string" ? metadata.configTemplate : "",
    authentication: typeof metadata.authentication === "string" ? metadata.authentication : "未声明",
  };
}
