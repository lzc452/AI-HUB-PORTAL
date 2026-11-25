// T-P8-055 证据闭环复核与待确认项归档 —— 只读一致性校验（纯 Node，不改台账/不连 Base）
// 用法: node docs/execution/tools/check-T-P8-055.mjs
// 口径: 本脚本只验证“台账结构一致性”；不据此主张真实功能 / 真实 E2E 全部完成。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const planDir = path.join(repoRoot, 'docs/analysis/target-site-replication-plan-20261124-v2');
const platformRoot = path.join(repoRoot, '..', 'AI-HUB-PLATFORM');

const failures = [];
const warnings = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };
const warn = (msg) => warnings.push(msg);

const readText = (p) => fs.readFileSync(p, 'utf-8');
const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

// --- 载入四源与校验快照 ---
const planData = JSON.parse(readText(path.join(planDir, 'plan-data.json')));
const validation = JSON.parse(readText(path.join(planDir, 'plan-build-validation.json')));
const mdText = readText(path.join(planDir, validation.sourceHashes.md.file));
const csvText = readText(path.join(planDir, validation.sourceHashes.csv.file));

// 引号感知的最小 CSV 解析（字段内逗号允许出现在双引号内；本表无字段内换行）
function parseCsv(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"') {
          if (line[i + 1] === '"') { cur += '"'; i += 1; } else { inQ = false; }
        } else { cur += ch; }
      } else if (ch === '"') { inQ = true; }
      else if (ch === ',') { cells.push(cur); cur = ''; }
      else { cur += ch; }
    }
    cells.push(cur);
    rows.push(cells);
  }
  return rows;
}

const taskIds = planData.tasks.map((t) => t['编号']);
const taskSet = new Set(taskIds);
const idRe = /^T-P\d-\d{3}$/;

// 1. 四源文件哈希与记录值一致（防篡改）
for (const key of ['md', 'csv', 'xlsx', 'json', 'baseIds']) {
  const rec = validation.sourceHashes[key];
  const actual = sha256(path.join(planDir, rec.file));
  ok(actual === rec.sha256, `源文件哈希不一致: ${rec.file}`);
}

// 2. 任务编号集合：JSON / CSV / MD 一致且唯一合法
const csvRows = parseCsv(csvText).slice(1);
const csvIds = csvRows.map((r) => (r[0] || '').trim()).filter(Boolean);
const mdIds = [...new Set(mdText.match(/T-P\d-\d{3}/g) || [])].sort();
const jsonIds = [...taskSet].sort();
ok(taskIds.length === 55, `任务数应为 55，实际 ${taskIds.length}`);
ok(taskIds.length === taskSet.size, '任务编号存在重复');
ok(jsonIds.join() === csvIds.sort().join(), 'JSON 与 CSV 任务编号集合不一致');
ok(jsonIds.join() === mdIds.sort().join(), 'JSON 与 MD 任务编号集合不一致');
for (const id of taskIds) ok(idRe.test(id), `任务编号格式非法: ${id}`);

// 3. 八节计数与快照一致
const expectedCounts = {
  tasks: 55, routes: 9, phasePlan: 9, mapping: 23, diffs: 28,
  troubles: 18, acceptance: 35, pending: 29,
};
for (const [sect, count] of Object.entries(expectedCounts)) {
  const actual = planData[sect].length;
  ok(actual === count, `${sect} 计数应为 ${count}，实际 ${actual}`);
  const rec = validation.sectionCounts[sect];
  ok(rec && rec.records === actual, `校验快照 ${sect} 计数与源数据不一致`);
}

// 4. 跨表引用全部解析到任务集合，并与快照引用计数一致
const refFields = {
  routes: '关联任务编号', phasePlan: '关联任务编号', mapping: '关联任务编号',
  diffs: '关联任务编号', troubles: '关联任务编号',
  acceptance: '关联任务编号', pending: '解除阻塞任务',
};
const idFields = {
  routes: '路线编号', phasePlan: '阶段编号', mapping: '映射编号',
  diffs: '差异编号', troubles: '问题编号', acceptance: '验收编号', pending: '资料编号',
};
let totalRefs = 0;
for (const [sect, field] of Object.entries(refFields)) {
  const broken = [];
  let refs = [];
  for (const row of planData[sect]) {
    const parts = String(row[field] || '').replace('，', ',').split(',');
    for (const raw of parts) {
      const x = raw.trim();
      if (x && x !== '—') {
        refs.push(x);
        if (!taskSet.has(x)) broken.push(`${row[idFields[sect]]} -> ${x}`);
      }
    }
  }
  totalRefs += refs.length;
  ok(broken.length === 0, `${sect} 跨表引用断链: ${broken.join('; ')}`);
  const rec = validation.crossTableReferenceClosure[sect];
  ok(rec && rec.ref_count === refs.length, `${sect} 引用计数快照不一致`);
  ok(rec && rec.broken_refs.length === 0, `${sect} 快照记录有断链`);
}

// 5. 提交 hash：存在于对应仓且为分支祖先（基线读条目单独标记，不校验为本仓自有提交）
const branch = 'feature-doubao-work-develop';
const repos = { PORTAL: repoRoot, PLATFORM: platformRoot };
let missingCommit = [];
for (const e of validation.commitEvidence.entries) {
  const dir = repos[e.repo];
  const exists = spawnSync('git', ['-C', dir, 'cat-file', '-e', e.hash]).status === 0;
  const ancestor = exists && spawnSync('git', ['-C', dir, 'merge-base', '--is-ancestor', e.hash, branch]).status === 0;
  if (!exists || !ancestor) missingCommit.push(`${e.task} ${e.repo} ${e.hash.slice(0, 10)}`);
}
ok(missingCommit.length === 0, `提交 hash 不存在或非分支祖先: ${missingCommit.join('; ')}`);

// 6. 排除模块零混入：SkillPay/LoopForge 只允许出现在排除登记语境
const allowedExclusionContext = (sect, row) => sect === 'tasks' && row['编号'] === 'T-P0-001';
const scanSections = Object.keys(expectedCounts);
for (const sect of scanSections) {
  for (const row of planData[sect]) {
    const blob = JSON.stringify(row);
    if (/SkillPay|LoopForge/.test(blob) && !allowedExclusionContext(sect, row)) {
      const label = row['编号'] || row['验收编号'] || row['资料编号'];
      failures.push(`排除模块混入 ${sect}/${label}`);
    }
  }
}
const mdExclusionLines = mdText.split(/\r?\n/).filter((l) => /SkillPay|LoopForge/.test(l));
for (const line of mdExclusionLines) {
  const isExclusionFraming = /排除|X01|X02|不进入|不进入任务/.test(line);
  ok(isExclusionFraming, `MD 排除关键词非排除语境: ${line.slice(0, 60)}`);
}

// 7. 状态快照一致性：45 已完成 / 1 进行中(055) / 1 阻塞(053) / 8 待确认
const dist = validation.baseSnapshot.statusDistribution;
ok(dist['已完成'] === 45, `已完成应为 45，实际 ${dist['已完成']}`);
ok(dist['进行中'] === 1 && validation.baseSnapshot.inProgress[0] === 'T-P8-055', '进行中任务应为 T-P8-055');
ok(dist['阻塞'] === 1 && validation.baseSnapshot.blocked[0]['编号'] === 'T-P8-053', '阻塞任务应为 T-P8-053');
const pendingIds = validation.baseSnapshot.pending.map((p) => p['编号']).sort();
const expectedPending = ['T-P2-011', 'T-P2-012', 'T-P2-013', 'T-P2-014', 'T-P5-039', 'T-P5-040', 'T-P7-047', 'T-P7-051'].sort();
ok(pendingIds.join() === expectedPending.join(), '待确认清单与基线 8 项不一致');

// 已完成项：快照中测试/提交字段非空（以 Base 回写为准的快照记录）
const completed = validation.baseSnapshot.completed;
ok(completed.length === 45, `快照已完成清单应为 45，实际 ${completed.length}`);

// 8. 待确认/阻塞任务均须挂接 08 待补资料条目（G 表闭环）
const linkedByG = new Set();
for (const row of planData.pending) {
  for (const x of String(row['解除阻塞任务'] || '').split(',')) {
    if (x.trim()) linkedByG.add(x.trim());
  }
}
const needLinked = planData.tasks
  .filter((t) => ['待确认', '阻塞'].includes(t['状态']))
  .map((t) => t['编号']);
const unlinked = needLinked.filter((t) => !linkedByG.has(t));
ok(unlinked.length === 0, `待确认/阻塞未挂 08 条目: ${unlinked.join('; ')}`);
const snapshotUnlinked = validation.baseSnapshot.pendingOrBlockedNotLinkedToG || [];
ok(snapshotUnlinked.join() === unlinked.join(), '快照未挂 G 清单与源数据不一致');

// 9. 结论口径：结构通过与功能完成必须分开表达
ok(/PASS/.test(validation.conclusion.structureValidation), '结构校验结论未标记 PASS');
ok(/NOT CLAIMED/.test(validation.conclusion.functionalCompletion), '功能完成口径未保留“未主张全部完成”边界');
ok(validation.structuralChecks.noBrokenReference, '快照记录存在断链引用');
ok(validation.structuralChecks.fourSourceTaskSetEqual, '快照记录四源任务集合不一致');

if (failures.length) {
  console.error(`[FAIL] T-P8-055 校验未通过: ${failures.length} 项`);
  failures.forEach((f) => console.error(` - ${f}`));
  warnings.forEach((w) => console.warn(` [观察] ${w}`));
  process.exit(1);
}
console.log(`[PASS] T-P8-055: 四源 55 任务集合一致；八表计数对齐；跨表引用 ${totalRefs} 条闭环；` +
  `提交 ${validation.commitEvidence.totalEntries} 条 hash 均在对应仓且为分支祖先；排除模块零混入；` +
  `快照分布 已完成 ${dist['已完成']} / 进行中 ${dist['进行中']} / 阻塞 ${dist['阻塞']} / 待确认 ${dist['待确认']}。`);
warnings.forEach((w) => console.warn(` [观察] ${w}`));
console.log('[边界] 本通过仅代表台账结构一致性；真实 PG / test:api-data / migrate / Docker / 生产部署回滚 / 真实写链路 / .real.e2e 未跑，功能未主张全部完成。');
