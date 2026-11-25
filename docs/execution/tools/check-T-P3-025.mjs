// T-P3-025 native MCP 列表/详情字段白名单护栏校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-025.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), "utf8");
}

const recordPath = "docs/execution/T-P3-025-mcp-frontend.md";
const testPath = "tests/portal-mcps.test.tsx";
const recordMd = read(recordPath);
const testFile = read(testPath);
const typesSource = read("src/types/source.ts");
const apisSource = read("src/apis/source.ts");
const fixtures = read("src/apis/fixtures.ts");

// 1. 记录锚点与后端证据提交
ok(recordMd.includes("T-P3-025"), "记录缺少任务编号 T-P3-025");
ok(recordMd.includes("reczz28dTVoVbtAB"), "记录缺少 record_id");
ok(recordMd.includes("d58830604a7aaadd3919d2b56ab3ea39d0a9bffe"), "记录缺少后端证据提交 hash");
ok(/白名单|投影/.test(recordMd), "记录未登记字段投影白名单口径");
ok(/收藏计数|收藏数/.test(recordMd), "记录未登记收藏计数口径");
ok(!/评分接口已对接|下载计数已接入|发布方字段已渲染/.test(recordMd), "记录不得声称未验证字段已实现");

// 2. 类型层：MCP 模型不声明无证据专属字段
function interfaceBlock(src, name) {
  const start = src.indexOf(`interface ${name}`);
  if (start < 0) return "";
  const brace = src.indexOf("{", start);
  return src.slice(start, src.indexOf("}", brace));
}
const mcpSummary = interfaceBlock(typesSource, "McpSummary");
const mcpDetail = interfaceBlock(typesSource, "McpDetail");
for (const field of ["publisher", "publisherType", "repoUrl", "stats"]) {
  ok(!mcpSummary.includes(field), `McpSummary 残留字段: ${field}`);
  ok(!mcpDetail.includes(field), `McpDetail 残留字段: ${field}`);
}

// 去掉行注释后再做字段扫描，避免说明文字被误判为模型字段
const stripComments = (src) => src.replace(/\/\/.*$/gm, "");

// 3. API 层：MCP 映射不拾取 publisher/repoUrl/stats；自由键守卫与回落保留
const mcpSummaryFn = stripComments(apisSource.slice(
  apisSource.indexOf("function mapMcpSummary"),
  apisSource.indexOf("export async function listPlugins"),
));
const mcpDetailFn = stripComments(apisSource.slice(
  apisSource.indexOf("export async function getMcp"),
  apisSource.length,
));
for (const field of ["publisher", "publisherType", "repoUrl", "stats"]) {
  ok(!mcpSummaryFn.includes(field), `mapMcpSummary 残留字段: ${field}`);
  ok(!mcpDetailFn.includes(field), `getMcp 残留字段: ${field}`);
}
ok(/iconUrl: null/.test(mcpSummaryFn), "MCP 头像未置 null");
ok(/stdio/.test(mcpSummaryFn) && /healthy/.test(mcpSummaryFn), "connectionType/healthStatus 枚举守卫缺失");
ok(/overview: item\.summary/.test(mcpDetailFn), "MCP 概述未回落到摘要");
ok(/version: null/.test(mcpDetailFn), "MCP 版本未回落 null");
ok(/compatibility: \[\]/.test(mcpDetailFn), "MCP 兼容环境未回落空数组");
ok(/screenshots: \[\]/.test(mcpDetailFn), "MCP 截图未回落空数组");
ok(/securityStatus: "unknown"/.test(mcpDetailFn), "MCP 安全状态未回落 unknown");
ok(/publishedAt: null/.test(mcpDetailFn), "MCP 发布时间未回落 null");
ok(/files: undefined/.test(mcpDetailFn), "MCP 文件清单未置 undefined");
ok(/configTemplate/.test(mcpDetailFn), "getMcp 未保留 configTemplate 自由键回落");
ok(/authentication/.test(mcpDetailFn), "getMcp 未保留 authentication 自由键回落");
ok(/filter\(/.test(mcpDetailFn), "tools[] 未经过元素形状守卫");

// 4. 路由与参数：详情不带 owner 段；无独立分类端点、无 readme 子端点、无 order 方向参数
const srcBundle = [apisSource, fixtures].join("\n");
ok(!srcBundle.includes("/mcp/categories"), "前端登记了 MCP 独立分类端点");
ok(!/\/readme/.test(srcBundle), "前端登记了 MCP readme 子端点");
ok(!/order:/.test(mcpSummaryFn) && !/order:/.test(mcpDetailFn), "MCP 链路登记了 order 方向参数");
const detailUrl = apisSource.match(/`\/internal\/portal\/mcps\/\$\{[^}]+\}`/)?.[0] ?? "";
ok(detailUrl.length > 0, "未找到 MCP 详情请求路径");
ok(!/\$\{[^}]+\}\/\$\{[^}]+\}/.test(detailUrl), "MCP 详情路径带 owner 段");

// 5. fixture 离线演示数据：mcp 种子不携带下载计数；详情分支对齐回落口径
const mcpFixtureSeed = stripComments(fixtures.slice(
  fixtures.indexOf("fixtureMcps"),
  fixtures.indexOf("const allResources"),
));
ok(!mcpFixtureSeed.includes("downloads"), "fixture MCP 列表残留 downloads");
const mcpFixtureBranch = fixtures.slice(
  fixtures.indexOf('if (type === "plugin")'),
  fixtures.length,
);
ok(/overview: summary\.description/.test(mcpFixtureBranch), "fixture MCP 概述未回落摘要");
ok(/version: null/.test(mcpFixtureBranch), "fixture MCP 版本未回落 null");
ok(/securityStatus: "unknown"/.test(mcpFixtureBranch), "fixture MCP 安全状态未回落 unknown");

// 6. 回归覆盖场景
for (const label of ["白名单", "守卫", "空列表", "404", "匿名", "分类", "order", "readme", "owner"]) {
  ok(testFile.includes(label), `MCP 护栏测试缺少场景：${label}`);
}
ok(testFile.includes("/internal/portal/mcps"), "测试未核对 MCP 列表/详情端点");
ok(!/post\("\/internal\/portal\/mcps/.test(testFile), "护栏套件不得发 MCP 写请求");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-025 MCP 字段白名单护栏校验通过");
