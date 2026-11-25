// T-P3-019 详情读链路前端对齐校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-019.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const recordMd = read('docs/execution/T-P3-019-detail-read-baseline.md');
const apisCommon = read('src/apis/common.ts');
const apisSkills = read('src/apis/skills.ts');
const apisApps = read('src/apis/apps.ts');
const apisSource = read('src/apis/source.ts');
const typesCommon = read('src/types/common.ts');
const detailView = read('src/components/common/ResourceDetailView.tsx');
const skillPage = read('src/pages/skills/SkillDetailPage.tsx');
const appPage = read('src/pages/apps/AppDetailPage.tsx');
const pluginPage = read('src/pages/source/PluginDetailPage.tsx');
const mcpPage = read('src/pages/source/McpDetailPage.tsx');
const testFile = read('tests/portal-detail.test.tsx');

// 1. 记录锚点与缺口登记
ok(recordMd.includes('T-P3-019'), '记录缺少任务编号 T-P3-019');
ok(recordMd.includes('reczz28dTVlnDXRc'), '记录缺少 record_id');
ok(recordMd.includes('ebca2718a70cd496cd674b57b59b4ef879060f85'), '记录缺少后端契约提交 hash');
ok(/recommendations/.test(recordMd), '记录未登记 recommendations 缺口');
ok(/token-usage|tokenUsage|tokens/.test(recordMd), '记录未登记 token-usage 缺口');
ok(/starred/.test(recordMd), '记录未登记 starred 缺口');
ok(/未验证|不虚构|无证据/.test(recordMd), '记录未标注未验证 / 无证据口径');
ok(!/运行时已验证|真实联调已通过/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. 详情投影契约：概述回退链、标签回退、安全白名单、文件与发布时间
ok(/metadata\.overview/.test(apisCommon) && /metadata\.readme/.test(apisCommon), '概述缺少 overview/readme 回退');
ok(/metadata\.summaryHtml/.test(apisCommon), '概述缺少 summaryHtml 回退');
ok(/customTagNames/.test(apisCommon), '标签缺少 customTagNames 回退');
ok(/securityStatus === "passed"/.test(apisCommon), '安全标识白名单缺少 passed');
ok(/securityStatus === "pending"/.test(apisCommon), '安全标识白名单缺少 pending');
ok(/securityStatus === "failed"/.test(apisCommon), '安全标识白名单缺少 failed');
ok(/publishedAt/.test(apisCommon), '详情未投影 publishedAt');
ok(/Array\.isArray\(metadata\.files\)/.test(apisCommon), '文件清单未按 metadata.files 透传');

// 3. 四条本机详情读链路，公开读 + 匿名重试；无子端点请求
const detailApis = [apisSkills, apisApps, apisSource];
for (const api of detailApis) {
  ok(/allowAnonymousRetry: true/.test(api), '详情读链路未启用匿名重试');
  ok(!/\/recommendations/.test(api), '详情 API 残留 recommendations 请求');
  ok(!/token-usage|tokenUsage/.test(api), '详情 API 残留 token-usage 请求');
  ok(!/\/starred/.test(api), '详情 API 残留 starred 请求');
}
ok(/\/internal\/portal\/skills\//.test(apisSkills), 'skill 详情端点路径未对齐');
ok(/\/internal\/portal\/apps\//.test(apisApps), 'app 详情端点路径未对齐');
ok(/\/internal\/portal\/plugins\//.test(apisSource), 'plugin 详情端点路径未对齐');
ok(/\/internal\/portal\/mcps\//.test(apisSource), 'mcp 详情端点路径未对齐');

// 4. 页面守卫：pending 加载态；错误 / 空数据进入错误态，不渲染详情正文
for (const [name, page] of [
  ['SkillDetailPage', skillPage],
  ['AppDetailPage', appPage],
  ['PluginDetailPage', pluginPage],
  ['McpDetailPage', mcpPage],
]) {
  ok(page.includes('isPending'), `${name} 缺少 pending 加载态`);
  ok(/isError \|\| !query\.data/.test(page), `${name} 缺少错误 / 空数据守卫`);
}

// 5. 侧栏与头部：无证据字段不造模型字段；视图不渲染独立评分 / tokens / 下载占位
const detailBlock = typesCommon.slice(
  typesCommon.indexOf('export interface ResourceDetail'),
  typesCommon.indexOf('export interface ResourceFileNode'),
);
ok(!/rating/.test(detailBlock), 'ResourceDetail 登记了无证据的 rating 字段');
ok(!/tokens|estimated|requestId|queryType/.test(detailBlock), 'ResourceDetail 登记了无证据的 tokens 预估字段');
ok(!/评分|rating/.test(detailView), '详情视图渲染了无证据的独立评分');
ok(!/estimated|usage\.totalTokens|referenceNote/.test(detailView), '详情视图渲染了无证据的 tokens 预估');
ok(/detail\.downloads !== undefined/.test(detailView), '下载量未按证据门控（缺省不渲染）');

// 6. 回归测试覆盖：正常 / 404 / 空态未知兜底 / 无二次子端点请求
for (const label of ['概述', '标签', '安全标识', '收藏计数', '未知', '404']) {
  ok(testFile.includes(label), `详情回归测试缺少场景：${label}`);
}
ok(/recommendations|token-usage|starred/.test(testFile), '测试未断言不触达推荐 / 用量 / starred 子端点');
ok(testFile.includes('PORTAL_RESOURCE_NOT_FOUND'), '测试未覆盖 404 ProblemDetails 错误码');

if (failures.length) {
  console.error('FAIL:');
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}
console.log('[PASS] T-P3-019 详情读链路前端对齐校验通过');
