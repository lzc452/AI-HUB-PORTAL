// T-P1-008 分类目录前端切换校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P1-008.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const evidenceBody = path.join(
  repoRoot,
  'docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies/n12_skills_list__api_v1_categories.json',
);
const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P1-008-catalog-contract-draft.md'),
  'utf-8',
);

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
}
function walk(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

// 1. 记录锚点
ok(recordMd.includes('T-P1-008'), '记录缺少任务编号 T-P1-008');
ok(recordMd.includes('reczz28dTVjCMxxe'), '记录缺少 record_id');
ok(/unverified|待确认/.test(recordMd), '记录未标注待确认 / unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');
ok(recordMd.includes('/internal/portal/categories'), '记录未登记冻结端点 /internal/portal/categories');

// 2. 适配层：唯一目录读取端点，同域 internal 适配层，不直连目标 wire
const catalogApi = read('src/apis/catalog.ts');
ok(/["']\/internal\/portal\/categories["']/.test(catalogApi), 'catalog.ts 未调用冻结端点 /internal/portal/categories');
ok(!/\/api\/v1\/categories/.test(catalogApi), 'catalog.ts 不得直连目标 /api/v1/categories');
ok(/categoryId/.test(catalogApi) && /name/.test(catalogApi) && /isHot/.test(catalogApi), 'catalog.ts 投影缺少 categoryId/name/isHot 字段');
ok(/Array\.isArray/.test(catalogApi), 'catalog.ts 未对 items 做数组兜底');

// 3. hook：queryKey 收拢到 keys.ts，retry 关闭
const catalogHook = read('src/hooks/catalog.ts');
ok(/useCategoriesQuery/.test(catalogHook), 'hooks/catalog.ts 缺少 useCategoriesQuery');
ok(/from\s*["']@\/hooks\/keys["']/.test(catalogHook), 'hooks/catalog.ts 未从 @/hooks/keys 引用 queryKey');
ok(/retry:\s*false/.test(catalogHook), '分类查询未关闭 React Query 重试');
const keys = read('src/hooks/keys.ts');
ok(/catalogKeys/.test(keys), 'keys.ts 缺少 catalogKeys');
ok(/\[["']portal["'],\s*["']catalog["'],\s*["']categories["']\]/.test(keys), 'catalogKeys 字面量与冻结命名空间不一致');

// 4. 四个列表页改用查询结果，不再引用静态枚举
const consumers = [
  'src/pages/apps/AppsPage.tsx',
  'src/pages/skills/SkillsPage.tsx',
  'src/pages/source/PluginsPage.tsx',
  'src/pages/source/McpsPage.tsx',
];
for (const c of consumers) {
  const text = read(c);
  ok(text.includes('useCategoriesQuery'), `消费方未接入 useCategoriesQuery: ${c}`);
  ok(!text.includes('resourceCategories'), `消费方仍引用静态枚举: ${c}`);
  ok(/categories=\{categories \?\? \[\]\}/.test(text), `消费方未传入 categories 容错空数组: ${c}`);
}

// 5. 组件：选项 value=categoryId、label=name；保留全部 / 空态 / 清除筛选
const listView = read('src/components/common/ResourceListView.tsx');
ok(/categories\?:\s*CategorySummary\[\]/.test(listView), 'ResourceListView categories prop 类型未切换为 CategorySummary[]');
ok(/SelectItem[^]*category\.categoryId/.test(listView), 'SelectItem value 未使用 categoryId');
ok(/\{category\.name\}/.test(listView), 'SelectItem label 未使用 name');
ok(/value\s*===\s*"all"\s*\?\s*undefined\s*:\s*value/.test(listView), '选择器清除「全部」回退 undefined 的行为被破坏');
ok(/q:\s*undefined,\s*category:\s*undefined,\s*page:\s*1/.test(listView), '清除筛选重置 URL 行为被破坏');

// 6. 列表上送仍归 P3-018：生产列表查询不得携带 category
const commonApi = read('src/apis/common.ts');
ok(!/category:\s*query\.category/.test(commonApi), '列表查询已提前上送 category（应归 T-P3-018）');

// 7. 目标 13 分类 key 不得泄漏进生产源码（fixtures.ts / generated 为 dev-only 演示产物，排除）
ok(fs.existsSync(evidenceBody), '目标分类证据体不存在');
const body = JSON.parse(fs.readFileSync(evidenceBody, 'utf-8'));
ok(Array.isArray(body.items) && typeof body.count === 'number', '证据体缺少 count/items 轮廓');
const targetKeys = (body.items || []).map((item) => item.key).filter(Boolean);
ok(targetKeys.length === 13, `证据体分类条目应为 13，实际 ${targetKeys.length}`);
const srcFiles = walk(path.join(repoRoot, 'src'), '.ts').concat(walk(path.join(repoRoot, 'src'), '.tsx'));
const prodSrc = srcFiles.filter((f) => !f.endsWith('fixtures.ts') && !f.includes('generated'));
for (const file of prodSrc) {
  const text = fs.readFileSync(file, 'utf-8');
  for (const key of targetKeys) {
    ok(!text.includes(key), `目标分类 key 泄漏进生产源码 ${key}: ${path.relative(repoRoot, file)}`);
  }
}

if (failures.length) {
  console.error(`[FAIL] T-P1-008 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P1-008: 分类选项切换到 /internal/portal/categories 适配层；key 收拢 keys.ts；四页/组件接线正确；目标 13 key 未泄漏；列表 category 上送仍留 P3-018');
