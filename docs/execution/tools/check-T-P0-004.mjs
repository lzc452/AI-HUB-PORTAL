// T-P0-004 本机可复用资产与工程护栏盘点校验（纯 Node，只读；PLATFORM 侧不产生文件/提交）
// 用法: node docs/execution/tools/check-T-P0-004.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const platRoot = path.resolve(repoRoot, '../AI-HUB-PLATFORM');
const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P0-004-reusable-assets.md'),
  'utf-8',
);

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const feAnchors = [
  'src/apis/common.ts',
  'src/utils/favorite.ts',
  'src/hooks/keys.ts',
  'src/components/common/ResourceListView.tsx',
  'src/components/common/ResourceDetailView.tsx',
  'src/components/common/ResourceCard.tsx',
  'src/components/common/ResourceCodeViewer.tsx',
  'src/components/common/MarkdownContent.tsx',
  'src/components/common/StatePanel.tsx',
  'src/components/common/Pagination.tsx',
  'src/components/common/ExpandableSearch.tsx',
];
for (const a of feAnchors) {
  ok(fs.existsSync(path.join(repoRoot, a)), `FE 锚点不存在: ${a}`);
}

const beAnchors = [
  'packages/server/src/authorization/permission.guard.ts',
  'packages/server/src/system/http/problem-details.filter.ts',
  'packages/server/src/system/outbox/outbox-worker.ts',
  'packages/server/src/system/security/replay.repository.ts',
  'packages/server/src/application/application-upload.service.ts',
  'packages/server/src/application/unified-upload.controller.ts',
  'packages/server/src/application/upload-policy.ts',
  'packages/server/src/llm-gateway/api-key.hasher.ts',
];
for (const a of beAnchors) {
  ok(fs.existsSync(path.join(platRoot, a)), `BE 锚点不存在: ${a}`);
}

const contracts = [
  'catalog.ts', 'application.ts', 'identity.ts', 'interaction.ts', 'notification.ts',
  'login.ts', 'analytics.ts', 'demand.ts', 'outbox.ts', 'errors.ts', 'pagination.ts',
  'problem-details.ts', 'index.ts',
];
for (const c of contracts) {
  ok(fs.existsSync(path.join(platRoot, 'packages/contracts/src', c)), `contracts 导出不存在: ${c}`);
}

// 盘点口径声明
ok(/可复用不等于目标能力已对齐|可复用 ≠ 目标能力已对齐/.test(recordMd), '记录未声明「可复用 ≠ 目标能力已对齐」');
ok(/复用限制|缺口/.test(recordMd), '记录未标注复用限制/缺口');
ok(/PLATFORM|后端仓/.test(recordMd) && /只读/.test(recordMd), '记录未声明 PLATFORM 侧只读盘点');

// PLATFORM 工作树不得新增本盘点产物（无 docs/execution，无新未跟踪执行文件）
const platStatus = execFileSync('git', ['status', '--porcelain'], { cwd: platRoot, encoding: 'utf-8' });
const added = platStatus.split(/\r?\n/).filter((l) => l && !/SECURITY_AND_PRODUCTION_AUDIT\.md|artifacts\/|docs\/page-deploy-design\.md/.test(l));
ok(added.length === 0, `PLATFORM 出现盘点以外的新增改动: ${added.join('; ')}`);

if (failures.length) {
  console.error(`[FAIL] T-P0-004 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P0-004: FE/BE/contracts 资产锚点全部存在；复用限制与只读口径登记完整；PLATFORM 仓无新增产物');
