// T-P0-003 追踪链编号与跨表引用闭环校验（纯 Node，只读；不改台账）
// 用法: node docs/execution/tools/check-T-P0-003.mjs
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
  path.join(repoRoot, 'docs/execution/T-P0-003-trace-ledger.md'),
  'utf-8',
);

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

// 1. 任务编号唯一且格式合法
const taskIds = planData.tasks.map((t) => t['编号']);
const idSet = new Set(taskIds);
ok(taskIds.length === 55, `任务数应为 55，实际 ${taskIds.length}`);
ok(idSet.size === taskIds.length, '任务编号存在重复');
const idRe = /^T-P\d-\d{3}$/;
for (const id of taskIds) ok(idRe.test(id), `任务编号格式非法: ${id}`);

// 2. 跨表引用全部解析到任务集合
const refRe = /T-P\d-\d{3}/g;
const refSources = [
  ['mapping', '关联任务编号'],
  ['diffs', '关联任务编号'],
  ['troubles', '关联任务编号'],
  ['acceptance', '关联任务编号'],
  ['pending', '解除阻塞任务'],
  ['tasks', '前置依赖'],
];
const dangling = [];
let refCount = 0;
for (const [table, field] of refSources) {
  for (const row of planData[table] || []) {
    const v = row[field];
    if (typeof v !== 'string') continue;
    for (const m of v.match(refRe) || []) {
      refCount += 1;
      if (!idSet.has(m)) dangling.push(`${table}/${row['映射编号'] || row['差异编号'] || row['问题编号'] || row['验收编号'] || row['资料编号'] || row['编号']}:${field} -> ${m}`);
    }
  }
}
ok(dangling.length === 0, `跨表引用断链: ${dangling.join('; ')}`);

// 3. 23 映射覆盖 M01–M23
const mappedModules = (planData.mapping || []).map((r) => r['映射编号']);
for (let i = 1; i <= 23; i++) {
  const code = `MAP-M${String(i).padStart(2, '0')}`;
  ok(mappedModules.includes(code), `映射缺少 ${code}`);
}

// 4. 记录引用台账表与证据编号约定
for (const sheet of ['00总任务表', '03详细任务', '04模块文件映射', '05差异改造', '07验收回归']) {
  ok(recordMd.includes(sheet), `记录未引用台账表: ${sheet}`);
}
for (const prefix of ['M01', 'M23', 'S##', 'W##', 'P##']) {
  ok(recordMd.includes(prefix), `记录缺少证据编号约定: ${prefix}`);
}
ok(/待确认/.test(recordMd) && /08/.test(recordMd), '记录未登记无证据条目入待确认/08 待补资料');

if (failures.length) {
  console.error(`[FAIL] T-P0-003 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  process.exit(1);
}
console.log(`[PASS] T-P0-003: 55 编号唯一且格式合法；跨表引用 ${refCount} 条全部闭环；23 映射覆盖 M01–M23；台账表与证据约定引用完整`);
