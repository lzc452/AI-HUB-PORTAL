// T-P3-018 列表查询参数与接口契约对齐校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-018.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const recordMd = read('docs/execution/T-P3-018-list-query-alignment.md');
const typesCommon = read('src/types/common.ts');
const schemaCommon = read('src/schemas/common.ts');
const hooksCommon = read('src/hooks/common.ts');
const listView = read('src/components/common/ResourceListView.tsx');
const appsPage = read('src/pages/apps/AppsPage.tsx');
const skillsPage = read('src/pages/skills/SkillsPage.tsx');
const pluginsPage = read('src/pages/source/PluginsPage.tsx');
const mcpsPage = read('src/pages/source/McpsPage.tsx');
const staticData = read('src/apis/static-data.ts');
const fixtures = read('src/apis/fixtures.ts');
const apisCommon = read('src/apis/common.ts');
const appsApi = read('src/apis/apps.ts');
const skillsApi = read('src/apis/skills.ts');
const sourceApi = read('src/apis/source.ts');

// 1. 记录锚点与限制口径
ok(recordMd.includes('T-P3-018'), '记录缺少任务编号 T-P3-018');
ok(recordMd.includes('reczz28dTVlnAcuq'), '记录缺少 record_id');
ok(recordMd.includes('b5ec83785de0a28a6166e0f4eb50f7321e35f45c'), '记录缺少后端契约提交 hash');
ok(/来源|source/.test(recordMd) && /API Key/.test(recordMd), '记录未登记来源 / API Key 缺口');
ok(/native|skill \/ plugin \/ mcp/.test(recordMd), '记录未登记 native 无分类列');
ok(/未验证|未联调|不虚构/.test(recordMd), '记录未标注未验证项');
ok(!/运行时已验证|真实联调已通过/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. 类型与 schema 白名单
for (const value of ['score', 'updated_at', 'stars', 'downloads', 'installs', 'latest', 'name']) {
  ok(typesCommon.includes(`"${value}"`), `ListSortBy 缺少白名单值 ${value}`);
  ok(schemaCommon.includes(`"${value}"`), `schema 枚举缺少白名单值 ${value}`);
}
ok(/trending|newest/.test(recordMd), '记录未标注 trending/newest 为非法排序');
ok(!/z\.enum\(\[.*updatedAt/.test(schemaCommon), 'schema 仍残留旧 updatedAt 排序键');
ok(schemaCommon.includes('parseListQueryParams'), 'schema 未导出 parseListQueryParams');
ok(/params\.get\("q"\) \|\| params\.get\("query"\)/.test(schemaCommon), '未兼容旧 query 别名');

// 3. 请求构造：q 而非旧 query 别名；category 透传；排序不做旧掩码
for (const api of [appsApi, skillsApi, sourceApi]) {
  ok(!/query: query\.q/.test(api), '列表请求仍发送旧 query 参数');
}
ok(/q: query\.q/.test(appsApi) || /fetchResourceList/.test(appsApi), 'apps 列表未发送 q');
ok(/category: query\.category/.test(appsApi) || /fetchResourceList/.test(appsApi), 'apps 列表未透传 category');
ok(!/updatedAt"\) \? "latest"/.test(appsApi + skillsApi + sourceApi), '仍存在旧 updatedAt→latest 掩码');
ok(!/downloads"\) \? "score"/.test(appsApi + skillsApi + sourceApi), '仍存在旧 downloads→score 掩码');

// 4. 分类控件按证据门控
ok(listView.includes('categorySupported'), 'ResourceListView 缺少 categorySupported 开关');
ok(/categorySupported && categories\.length > 0/.test(listView), '分类选择器未按 categorySupported 门控');
ok(appsPage.includes('categorySupported'), 'AppsPage 未开启分类支持');
for (const [name, page] of [['SkillsPage', skillsPage], ['PluginsPage', pluginsPage], ['McpsPage', mcpsPage]]) {
  ok(!page.includes('useCategoriesQuery'), `${name} 仍拉取 native 分类目录`);
  ok(!/categories=\{/.test(page), `${name} 仍传递分类控件`);
}

// 5. 无来源 / API Key 控件，无占位外链
ok(!/所有来源/.test(listView), '列表视图注册了无证据的来源筛选控件');
ok(!/不限 API Key|apiKey/.test(listView), '列表视图注册了无证据的 API Key 控件');

// 6. 排序选项与 fixture 对齐
ok(staticData.includes('updated_at'), '资源排序选项缺少 updated_at');
ok(!/\{\s*key: "updatedAt"/.test(staticData), '静态排序选项残留 updatedAt 键');
ok(fixtures.includes('updated_at'), 'fixture 排序分支未对齐 updated_at');
ok(/pageSize \?\? 24/.test(fixtures), 'fixture 默认页大小未对齐 24');

// 7. URL 归一化不抛错：hooks 走 parseListQueryParams
ok(hooksCommon.includes('parseListQueryParams'), 'useListUrlState 未走 parseListQueryParams');

if (failures.length) {
  console.error('FAIL:');
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}
console.log('[PASS] T-P3-018 列表查询参数与接口契约对齐校验通过');
