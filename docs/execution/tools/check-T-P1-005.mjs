// T-P1-005 门户消费侧契约复核校验（纯 Node，只读；不改源码 / 契约 / 配置）
// 用法: node docs/execution/tools/check-T-P1-005.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const platRoot = path.resolve(repoRoot, '../AI-HUB-PLATFORM');
const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P1-005-contract-consumer-audit.md'),
  'utf-8',
);

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
}
function readPlat(rel) {
  return fs.readFileSync(path.join(platRoot, rel), 'utf-8');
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

// 1. 记录锚点完整
ok(recordMd.includes('T-P1-005'), '记录缺少任务编号 T-P1-005');
ok(recordMd.includes('reczz28dTVgHKhv5'), '记录缺少 record_id');
ok(/ProblemDetails/.test(recordMd) && /ApiErrorResponse/.test(recordMd), '记录未分列两套错误信封');
ok(/PageResult/.test(recordMd) && /PaginatedResult/.test(recordMd), '记录未分列两套分页形状');
ok(/LOGIN_RATE_LIMITED/.test(recordMd), '记录未登记 LOGIN_RATE_LIMITED 缺口');
ok(/白名单/.test(recordMd), '记录未登记 metadata 出口白名单');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. FE 错误信封容忍现状
const common = read('src/apis/common.ts');
ok(/toApiError/.test(common), 'common.ts 缺少 toApiError');
for (const field of ['problem.code', 'problem.detail', 'problem.message', 'problem.traceId', 'normalizeApiIssues(problem.issues)']) {
  ok(common.includes(field), `common.ts 未读取错误信封字段: ${field}`);
}
const typesCommon = read('src/types/common.ts');
ok(/export interface PageResult<T>/.test(typesCommon), 'types/common.ts 缺少 PageResult<T>');
for (const field of ['items', 'page', 'pageSize', 'total']) {
  ok(typesCommon.includes(field), `PageResult 缺少字段: ${field}`);
}
ok(/export interface ApiProblem/.test(typesCommon), 'types/common.ts 缺少 ApiProblem');

// 3. FE 不得引入第二套分页类型
const srcFiles = walk(path.join(repoRoot, 'src'), '.ts').concat(walk(path.join(repoRoot, 'src'), '.tsx'));
for (const file of srcFiles) {
  const text = fs.readFileSync(file, 'utf-8');
  ok(!/PaginatedResult/.test(text), `FE 源码出现 PaginatedResult: ${path.relative(repoRoot, file)}`);
}

// 4. contracts 唯一入口：本仓无 contracts 包依赖、无跨仓 import
const pkg = JSON.parse(read('package.json'));
const depKeys = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
ok(!depKeys.some((d) => /contract|aihub|ai-hub/.test(d)), `package.json 出现 contracts 相关依赖: ${depKeys.join(', ')}`);
for (const file of srcFiles) {
  const text = fs.readFileSync(file, 'utf-8');
  ok(!/packages\/contracts|@aihub\/contracts|@ai-hub\/contracts/.test(text), `FE 源码跨仓引用 contracts: ${path.relative(repoRoot, file)}`);
}
for (const barrel of ['src/apis/index.ts', 'src/types/index.ts', 'src/schemas/index.ts']) {
  ok(fs.existsSync(path.join(repoRoot, barrel)), `聚合入口不存在: ${barrel}`);
}

// 5. PLATFORM contracts 只读锚点 + 缺口实测
const contractFiles = [
  'packages/contracts/src/problem-details.ts',
  'packages/contracts/src/errors.ts',
  'packages/contracts/src/pagination.ts',
  'packages/contracts/src/interaction.ts',
  'packages/contracts/src/login.ts',
  'packages/contracts/src/identity.ts',
];
for (const f of contractFiles) ok(fs.existsSync(path.join(platRoot, f)), `PLATFORM contracts 锚点不存在: ${f}`);
const loginCodes = readPlat('packages/contracts/src/login.ts');
ok(!/LOGIN_RATE_LIMITED/.test(loginCodes), 'contracts login.ts 不应含 LOGIN_RATE_LIMITED（缺口实测失效）');
const loginDialog = read('src/components/auth/LoginDialog.tsx');
ok(loginDialog.includes('LOGIN_RATE_LIMITED'), 'LoginDialog 未特判 LOGIN_RATE_LIMITED');

// 6. metadata 白名单键
const whitelist = [
  'iconUrl', 'ownerAvatarUrl', 'departmentName', 'tags', 'customTagNames',
  'overview', 'readme', 'summaryHtml', 'version', 'compatibility',
  'screenshots', 'securityStatus', 'publishedAt', 'files',
];
for (const key of whitelist) ok(common.includes(`metadata.${key}`), `metadata 白名单缺少键: ${key}`);

if (failures.length) {
  console.error(`[FAIL] T-P1-005 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P1-005: 两套信封 / 两套分页形状分列登记；FE 投影边界与白名单有源码证据；无 contracts 平行入口；LOGIN_RATE_LIMITED 缺口已登记');
