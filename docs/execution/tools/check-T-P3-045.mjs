// T-P6-045 我的参赛空态与赛果阶段状态草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-045.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

function read(rel) {
  return fs.readFileSync(path.join(repoRoot, rel), "utf8");
}

// 剥离行注释与块注释，避免证据说明里的禁区词被误判。
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
}

const recordPath = "docs/execution/T-P6-045-contest-my-entries-result-stage-frontend.md";
const testPath = "tests/portal-contest-my-entries-outline.test.tsx";
const outlinePath = "src/components/apps/ContestMyEntriesOutline.tsx";
const huntPagePath = "src/pages/apps/AppsHuntPage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = read(outlinePath);
const outlineCode = stripComments(outline);
const huntPage = stripComments(read(huntPagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P6-045"), "记录缺少任务编号 T-P6-045");
ok(recordMd.includes("reczz28dTVzD7EGu"), "记录缺少 record_id");
ok(/空态|权限上下文|赛果阶段|规则|待后端契约|草案|不同构|401/.test(recordMd), "记录未登记边界口径");

// 2. 草案：空态/权限上下文、规则、两赛道、禁止内容、阶段控件、入口轮廓
ok(outline.includes("我的参赛 Skills"), "草案缺少段落标题：我的参赛 Skills");
ok(outline.includes("暂无参赛作品"), "草案缺少空态文案：暂无参赛作品");
ok(outline.includes("401"), "草案未登记 401 权限上下文");
ok(outline.includes("登录后视角"), "草案未登记登录后视角");
for (const rule of ["每期每账号最多上传 5 个 Skill", "不可重复提交相同作品"]) {
  ok(outline.includes(rule), `草案缺少规则轮廓：${rule}`);
}
for (const track of ["创意脑洞赛道", "实用刚需赛道"]) {
  ok(outline.includes(track), `草案缺少赛道：${track}`);
}
for (const item of ["价值观", "公序良俗", "恶意代码", "隐私", "不实信息", "抄袭", "造假"]) {
  ok(outline.includes(item), `草案缺少禁止内容：${item}`);
}
ok(outline.includes("赛果阶段"), "草案缺少赛果阶段状态");
ok(outline.includes("虾友会社区发帖拉票"), "草案缺少社区入口轮廓");
for (const field of [
  "slug", "name", "track", "status", "submittedAt",
  "maxEntriesPerAccount", "duplicateSubmissionAllowed", "tracks", "prohibitedContent",
]) {
  ok(outline.includes(field), `草案字段白名单缺少：${field}`);
}
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outlineCode), "草案引入了请求或写调用");
ok(!/\/contest\/my-entries|myEntries/.test(outlineCode), "草案接线了未验证的 my-entries 端点串");
ok(!/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/.test(outlineCode),
  "草案装配了投稿/投票写动作");
ok(!/voteForApp|useHuntVoteMutation/.test(outlineCode), "草案混入了猎手投票写链路");

// 3. 既有应用猎手：不接大赛域字段或草案组件
ok(!/my-entries|myEntries|ContestMyEntriesOutline/.test(huntPage),
  "猎手页混入了大赛域字段或草案组件");

// 4. 草案禁令：不新增我的参赛页面，路由不挂大赛入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/ContestMyEntriesPage.tsx")),
  "ContestMyEntriesPage.tsx 被新增");
ok(!/contest|\/contest/i.test(router), "应用路由登记了大赛入口");
ok(!router.includes("ContestMyEntriesOutline"), "路由引用了草案组件");

// 5. 回归覆盖场景
ok(/暂无参赛作品|401|登录后视角/.test(testFile), "护栏套件未覆盖空态/权限上下文");
ok(/最多上传 5 个|不可重复|创意脑洞|实用刚需|价值观|造假/.test(testFile),
  "护栏套件未覆盖规则与禁止内容轮廓");
ok(/赛果阶段|发帖拉票/.test(testFile), "护栏套件未覆盖阶段状态与社区入口");
ok(/GET \/internal\/portal\/apps-hunt/.test(testFile), "护栏套件未核对猎手只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/ContestMyEntriesOutline|ContestMyEntriesPage/.test(testFile), "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P6-045 我的参赛空态与赛果阶段状态草案护栏校验通过");
