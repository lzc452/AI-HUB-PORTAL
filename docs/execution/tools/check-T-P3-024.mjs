// T-P3-024 native 插件列表/详情字段白名单护栏校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-024.mjs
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

const recordPath = "docs/execution/T-P3-024-plugins-frontend.md";
const testPath = "tests/portal-plugins.test.tsx";
const recordMd = read(recordPath);
const testFile = read(testPath);
const typesSource = read("src/types/source.ts");
const apisSource = read("src/apis/source.ts");
const detailView = read("src/components/common/ResourceDetailView.tsx");
const fixtures = read("src/apis/fixtures.ts");

// 1. 记录锚点与后端证据提交
ok(recordMd.includes("T-P3-024"), "记录缺少任务编号 T-P3-024");
ok(recordMd.includes("reczz28dTVoVezJv"), "记录缺少 record_id");
ok(recordMd.includes("36dbf6937a8b947f24d4d526acc79d0c3c38cd14"), "记录缺少后端证据提交 hash");
ok(/白名单|投影/.test(recordMd), "记录未登记字段投影白名单口径");
ok(/收藏计数|收藏数/.test(recordMd), "记录未登记收藏计数口径");
ok(!/评分接口已对接|下载计数已接入|verified 筛选已实现/.test(recordMd), "记录不得声称未验证计数/scope 已实现");

// 2. 类型层：PluginSummary / PluginDetail 不声明无证据专属字段
function interfaceBlock(src, name) {
  const start = src.indexOf(`interface ${name}`);
  if (start < 0) return "";
  const brace = src.indexOf("{", start);
  return src.slice(start, src.indexOf("}", brace));
}
const pluginSummary = interfaceBlock(typesSource, "PluginSummary");
const pluginDetail = interfaceBlock(typesSource, "PluginDetail");
for (const field of ["repositoryUrl", "syncStatus", "readme", "installCommand"]) {
  ok(!pluginSummary.includes(field), `PluginSummary 残留字段: ${field}`);
  ok(!pluginDetail.includes(field), `PluginDetail 残留字段: ${field}`);
}

// 去掉行注释后再做字段扫描，避免说明文字被误判为模型字段
const stripComments = (src) => src.replace(/\/\/.*$/gm, "");

// 3. API 层：插件映射不拾取 metadata 自由键；MCP 自有字段保留在另一分支
const pluginSummaryFn = stripComments(apisSource.slice(
  apisSource.indexOf("function mapPluginSummary"),
  apisSource.indexOf("function mapMcpSummary"),
));
const pluginDetailFn = stripComments(apisSource.slice(
  apisSource.indexOf("export async function getPlugin"),
  apisSource.indexOf("export async function listMcps"),
));
for (const field of ["repositoryUrl", "syncStatus", "installCommand"]) {
  ok(!pluginSummaryFn.includes(field), `mapPluginSummary 残留字段: ${field}`);
  ok(!pluginDetailFn.includes(field), `getPlugin 残留字段: ${field}`);
}
ok(!/metadata\.readme/.test(pluginDetailFn), "getPlugin 未从 metadata.readme 构造概述");
ok(!/metadata\.installCommand/.test(pluginDetailFn), "getPlugin 未从 metadata.installCommand 构造安装命令");
ok(/overview: item\.summary/.test(pluginDetailFn), "插件概述未回落到摘要");
ok(/version: null/.test(pluginDetailFn), "插件版本未回落 null");
ok(/compatibility: \[\]/.test(pluginDetailFn), "插件兼容环境未回落空数组");
ok(/securityStatus: "unknown"/.test(pluginDetailFn), "插件安全状态未回落 unknown");

// 4. 视图层：安装段不再取插件 installCommand；无插件 readme / categories 请求路径
ok(!/asPluginDetail/.test(detailView), "详情视图仍引用插件专属收窄字段");
const srcBundle = [apisSource, detailView, fixtures].join("\n");
ok(!srcBundle.includes("/plugins/categories"), "前端登记了插件独立分类端点");
ok(!/\/readme/.test(srcBundle), "前端登记了插件 readme 子端点");

// 5. fixture 离线演示数据：plugin 分支不携带被剥离字段
const pluginFixtureSeed = stripComments(fixtures.slice(
  fixtures.indexOf("fixturePlugins"),
  fixtures.indexOf("mcpSeeds"),
));
ok(!pluginFixtureSeed.includes("repositoryUrl"), "fixture 插件列表残留 repositoryUrl");
ok(!pluginFixtureSeed.includes("syncStatus"), "fixture 插件列表残留 syncStatus");
const pluginFixtureBranch = fixtures.match(/if \(type === "plugin"\) return ([^;]+);/)?.[1] ?? "";
ok(!/readme:/.test(pluginFixtureBranch), "fixture 插件详情残留 readme");
ok(!/installCommand/.test(pluginFixtureBranch), "fixture 插件详情残留 installCommand");

// 6. 回归覆盖场景
for (const label of ["白名单", "空列表", "404", "匿名", "分类", "verified", "readme", "topics"]) {
  ok(testFile.includes(label), `插件护栏测试缺少场景：${label}`);
}
ok(testFile.includes("/internal/portal/plugins"), "测试未核对插件列表/详情端点");
ok(!/post\("\/internal\/portal\/plugins/.test(testFile), "护栏套件不得发插件写请求");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-024 插件字段白名单护栏校验通过");
