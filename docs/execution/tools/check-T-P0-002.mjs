// T-P0-002 本机只读基线与快照证据校验（纯 Node，只读；不改台账/源码）
// 用法: node docs/execution/tools/check-T-P0-002.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const platRoot = path.resolve(repoRoot, '../AI-HUB-PLATFORM');
const workDir = path.join(repoRoot, 'docs/analysis/skillhub-replication-plan-20261124-v1/work');
const qr = JSON.parse(fs.readFileSync(
  path.join(repoRoot, 'docs/analysis/skillhub-replication-plan-20261124-v1/quality-review.json'),
  'utf-8',
));
const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P0-002-local-baseline.md'),
  'utf-8',
);

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

const snapshots = [
  { key: 'frontend', zip: 'portal-current-code.zip', repo: repoRoot, baselineHead: '7447bd9e233b82641323a1535781389f5e9de77e', manifest: 'portal-current-code-manifest.json' },
  { key: 'platform', zip: 'platform-current-code.zip', repo: platRoot, baselineHead: '46d9eef7715a80d3bdfbc36c2f709cc05c592e4c', manifest: 'platform-current-code-manifest.json' },
];

for (const s of snapshots) {
  const snap = qr.reviewMeta.snapshots[s.key];
  const zipPath = path.join(workDir, s.zip);
  ok(fs.existsSync(zipPath), `${s.zip} 本地快照不存在`);
  if (fs.existsSync(zipPath)) {
    const actual = sha256(zipPath);
    ok(actual === snap.expectedSha256.toLowerCase(), `${s.zip} 本地重算哈希与 expectedSha256 不一致: ${actual}`);
  }
  ok(typeof snap.url === 'string' && snap.url.startsWith('https://'), `${s.key} 快照 URL 缺失或非法`);
  const manifest = JSON.parse(fs.readFileSync(path.join(workDir, s.manifest), 'utf-8'));
  const fileCount = manifest.roots.filter((r) => r.status === 'included').reduce((n, r) => n + r.files, 0);
  ok(fileCount === snap.files, `${s.zip} manifest 文件数 ${fileCount} 与台账 ${snap.files} 不一致`);
  // 当前 HEAD 实采
  const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: s.repo, encoding: 'utf-8' }).trim();
  const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: s.repo, encoding: 'utf-8' }).trim();
  ok(head.length === 40, `${s.key} HEAD 非完整 40 位: ${head}`);
  // 记录须同时登记历史基线 HEAD 与执行时点当前 HEAD
  ok(recordMd.includes(s.baselineHead), `${s.key} 记录缺少历史基线 HEAD ${s.baselineHead.slice(0, 8)}…`);
  ok(recordMd.includes(head), `${s.key} 记录缺少执行时点当前 HEAD ${head.slice(0, 8)}…`);
  ok(recordMd.includes(branch), `${s.key} 记录缺少当前分支 ${branch}`);
}

// runtime 未验证边界与排除项登记
ok(/runtimeVerified\s*=\s*false/.test(recordMd) || /runtime 未验证/.test(recordMd), '记录未声明 runtimeVerified=false / runtime 未验证');
for (const excl of ['node_modules', 'dist', '.env', 'docs', '未跟踪']) {
  ok(recordMd.includes(excl), `记录缺少打包/读取排除口径: ${excl}`);
}

// 不得出现运行时通过主张
const bannedClaims = ['构建通过', '测试通过', '联调通过', '构建成功', '测试成功', '运行时验证通过', 'E2E 通过'];
for (const b of bannedClaims) {
  ok(!recordMd.includes(b), `记录出现运行时通过主张: ${b}`);
}

// 历史快照 hash 与当前 HEAD 分列
ok(/历史快照基线/.test(recordMd) && /执行时点当前 HEAD/.test(recordMd), '记录未分列历史快照基线与当前 HEAD');

if (failures.length) {
  console.error(`[FAIL] T-P0-002 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P0-002: 两份快照 URL/SHA256/文件数核对一致；历史基线 HEAD 与当前 HEAD 分列；runtime 未验证边界与排除项登记完整');
