// T-P1-008 分类目录契约草案与替换边界校验（纯 Node，只读；不改源码 / 配置）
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
ok(/草案/.test(recordMd) && /未上线|不上新端点/.test(recordMd), '记录未声明草案未上线');
ok(/待确认|unverified/.test(recordMd), '记录未标注待确认 / unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. 本机静态枚举与消费方
const staticData = read('src/apis/static-data.ts');
ok(/resourceCategories/.test(staticData), 'static-data.ts 缺少 resourceCategories');
for (const type of ['app', 'skill', 'plugin', 'mcp']) {
  ok(new RegExp(`${type}:\\s*\\[`).test(staticData), `静态枚举缺少资源类型: ${type}`);
}
const consumers = [
  'src/pages/apps/AppsPage.tsx',
  'src/pages/skills/SkillsPage.tsx',
  'src/pages/source/PluginsPage.tsx',
  'src/pages/source/McpsPage.tsx',
];
for (const c of consumers) {
  const text = read(c);
  ok(text.includes('resourceCategories'), `消费方未引用 resourceCategories: ${c}`);
}
const listView = read('src/components/common/ResourceListView.tsx');
ok(/categories\?:\s*string\[\]/.test(listView), 'ResourceListView 缺少 categories prop');

// 3. 本机 apis 不得存在目录读取端点
const apisDir = path.join(repoRoot, 'src/apis');
for (const file of walk(apisDir, '.ts')) {
  const text = fs.readFileSync(file, 'utf-8');
  ok(!/\/categories/.test(text), `apis 出现分类目录端点字面量: ${path.relative(repoRoot, file)}`);
}

// 4. 目标分类 key 不得泄漏进生产源码（fixtures.ts 为 dev-only 演示内容，排除）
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
console.log('[PASS] T-P1-008: 分类目录仅登记证据轮廓与草案；本机枚举/消费边界清晰；目标 13 key 未泄漏进生产源码；未上新端点');
