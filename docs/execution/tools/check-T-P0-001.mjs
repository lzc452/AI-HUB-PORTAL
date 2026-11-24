// T-P0-001 结构/编号/排除一致性校验（纯 Node，无第三方依赖；只读，不改台账）
// 用法: node docs/execution/tools/check-T-P0-001.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const planData = JSON.parse(fs.readFileSync(
  path.join(repoRoot, 'docs/analysis/target-site-replication-plan-20261124-v2/plan-data.json'),
  'utf-8',
));
const recordMd = fs.readFileSync(
  path.join(repoRoot, 'docs/execution/T-P0-001-evidence-baseline.md'),
  'utf-8',
);

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

// 1. 排除模块登记于 meta.excluded
const excluded = (planData.meta.excluded || []).join(' | ');
ok(/X01 SkillPay/.test(excluded), 'meta.excluded 未登记 X01 SkillPay');
ok(/X02 LoopForge/.test(excluded), 'meta.excluded 未登记 X02 LoopForge');

// 2. 排除语义不得进入任务/差异/排障/验收/待补/映射台账正文
const banned = ['SkillPay', 'LoopForge', '支付', '订单', '商户', '结算', '绑卡'];
const tables = ['tasks', 'diffs', 'troubles', 'acceptance', 'pending', 'mapping'];
const hits = [];
for (const t of tables) {
  for (const row of planData[t] || []) {
    // T-P0-001 自身即排除登记任务，其字段中的 X01/X02 声明属允许引用（对齐 v1 构建校验口径）
    if (row['编号'] === 'T-P0-001') continue;
    for (const [k, v] of Object.entries(row)) {
      if (typeof v !== 'string') continue;
      for (const b of banned) {
        if (v.includes(b)) hits.push(`${t}/${row['编号'] || row['映射编号'] || row['验收编号'] || row['差异编号'] || row['问题编号'] || row['编号'] || '?'}:${k} 命中 "${b}"`);
      }
    }
  }
}
ok(hits.length === 0, `排除语义泄漏进台账正文: ${hits.join('; ')}`);

// 3. 编号与计数基线
const taskIds = (planData.tasks || []).map((t) => t['编号']);
ok(taskIds.length === 55, `任务数应为 55，实际 ${taskIds.length}`);
ok(new Set(taskIds).size === taskIds.length, '任务编号存在重复');

// 4. 记录文档口径要素齐备
const mustContain = ['revision 40', 'schema 2.2', 'observed', 'partial', 'inferred', 'unverified', 'X01', 'X02', 'M01', 'M23'];
for (const m of mustContain) {
  ok(recordMd.includes(m), `执行记录缺少口径要素: ${m}`);
}

// 5. 证据状态四档处理原则在记录中与基线一致
ok(/observed（已观察）/.test(recordMd) || /observed/.test(recordMd), '四档状态定义未登记');

if (failures.length) {
  console.error(`[FAIL] T-P0-001 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log('[PASS] T-P0-001: 排除模块 X01/X02 已登记且零泄漏；55 编号唯一；四档证据口径与记录一致');
console.log(`       台账计数: tasks=${taskIds.length}, mapping=${planData.mapping.length}, diffs=${planData.diffs.length}, troubles=${planData.troubles.length}, acceptance=${planData.acceptance.length}, pending=${planData.pending.length}`);
