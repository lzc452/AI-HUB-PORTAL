// T-P1-007 双 wire 证据登记与适配层边界校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P1-007.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const platRoot = path.resolve(repoRoot, '../AI-HUB-PLATFORM');
const evidenceDir = path.join(
  repoRoot,
  'docs/analysis/skillhub-replication-plan-20261124-v1/evidence/rea/evidence/network/bodies',
);
const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P1-007-wire-adapter-boundary.md'),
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
ok(recordMd.includes('T-P1-007'), '记录缺少任务编号 T-P1-007');
ok(recordMd.includes('reczz28dTVjCOvvu'), '记录缺少 record_id');
ok(/\/api\/skills/.test(recordMd) && /\/api\/v1/.test(recordMd), '记录未登记双 wire 目标风格');
ok(/unverified|未验证/.test(recordMd), '记录未标注 BE 运行时 unverified');
ok(!/运行时已验证|真实联调已通过|runtimeVerified:\s*true/.test(recordMd), '记录不得声称运行时 / 真实联调已验证');

// 2. FE 路径字面量扫描（fixtures.ts 为 dev-only 演示文件树内容，不参与真实调用扫描）
const srcFiles = walk(path.join(repoRoot, 'src'), '.ts').concat(walk(path.join(repoRoot, 'src'), '.tsx'));
const realSrc = srcFiles.filter((f) => !f.endsWith('fixtures.ts'));
const pathRe = /["'`](\/internal\/[^"'`\s]*|\/api\/[^"'`\s]*)["'`]/g;
const forbidden = [
  '/api/v1', '/api/skills', '/internal/applications',
  '/internal/admin', '/internal/audit', '/internal/outbox', '/internal/review',
];
const seenPaths = new Set();
for (const file of realSrc) {
  const text = fs.readFileSync(file, 'utf-8');
  for (const m of text.matchAll(pathRe)) {
    const p = m[1];
    seenPaths.add(p);
    for (const bad of forbidden) ok(!p.startsWith(bad), `FE 出现禁直连路径 ${p} (${path.relative(repoRoot, file)})`);
    const allowed = p.startsWith('/internal/portal/') || p.startsWith('/internal/identity/');
    ok(allowed, `FE 路径不在适配层前缀内: ${p} (${path.relative(repoRoot, file)})`);
  }
}
ok(seenPaths.size > 0, '未扫描到任何 /internal 路径字面量，扫描可能失效');

// 3. 401 分支选项与事件
const common = read('src/apis/common.ts');
ok(common.includes('announceUnauthorized'), 'common.ts 缺少 announceUnauthorized 选项');
ok(common.includes('allowAnonymousRetry'), 'common.ts 缺少 allowAnonymousRetry 选项');
const session = read('src/apis/session.ts');
ok(session.includes('portal:unauthorized'), 'session.ts 缺少 unauthorized 事件名');
ok(session.includes('portal:session-invalid'), 'session.ts 缺少 session-invalid 事件名');

// 4. BE 只读对照锚点
const controller = fs.readFileSync(path.join(platRoot, 'packages/server/src/portal/portal.controller.ts'), 'utf-8');
const service = fs.readFileSync(path.join(platRoot, 'packages/server/src/portal/portal.service.ts'), 'utf-8');
ok(controller.includes('@Controller("/internal/portal")'), 'BE controller 前缀不是 /internal/portal');
ok(/ApplicationService/.test(service), 'BE service 未引用 ApplicationService 委托');
ok(/审核、目录、审计与 Outbox/.test(service), 'BE service 缺少不绕过分层注释');

// 5. 目标 wire 证据体存在
for (const body of [
  'n12_skills_list__api_skills_page_pageSize.json',
  'n12_skills_list__api_v1_auth_me.json',
  'n12_skills_list__api_v1_categories.json',
]) {
  ok(fs.existsSync(path.join(evidenceDir, body)), `证据体不存在: ${body}`);
}

// 6. 本轮针对性测试存在并覆盖 actor 匿名 401 无事件
const testFile = path.join(repoRoot, 'tests/portal-adapter-boundary.test.tsx');
ok(fs.existsSync(testFile), '缺少 007 边界测试文件 tests/portal-adapter-boundary.test.tsx');
const testText = fs.existsSync(testFile) ? fs.readFileSync(testFile, 'utf-8') : '';
ok(/getCurrentActor/.test(testText), '边界测试未调用 getCurrentActor');
ok(/not\.toHaveBeenCalled\(\)/.test(testText), '边界测试未断言事件不派发');
ok(/"portal:unauthorized"|UNAUTHORIZED_EVENT/.test(testText), '边界测试未覆盖 unauthorized 事件');
ok(/"portal:session-invalid"|SESSION_INVALID_EVENT/.test(testText), '边界测试未覆盖 session-invalid 事件');

if (failures.length) {
  console.error(`[FAIL] T-P1-007 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P1-007: 双 wire 仅作证据登记；FE 全部调用收口 /internal/portal|identity；无绕过审核/目录/审计/Outbox 直连；401 三分支边界有测试证据');
