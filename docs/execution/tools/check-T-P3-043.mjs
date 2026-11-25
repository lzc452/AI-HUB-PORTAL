// T-P6-043 大赛落地页赛季信息/统计/奖项/校园热度草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-043.mjs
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

const recordPath = "docs/execution/T-P6-043-contest-launch-season-stats-frontend.md";
const testPath = "tests/portal-contest-launch-outline.test.tsx";
const outlinePath = "src/components/apps/ContestLaunchOutline.tsx";
const huntPagePath = "src/pages/apps/AppsHuntPage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = read(outlinePath);
const outlineCode = stripComments(outline);
const huntPage = stripComments(read(huntPagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P6-043"), "记录缺少任务编号 T-P6-043");
ok(recordMd.includes("reczz28dTVwQ4WjN"), "记录缺少 record_id");
ok(/受控空态|字段白名单|样本|待后端契约|草案|不同构/.test(recordMd), "记录未登记边界口径");

// 2. 草案：五段标题、统计槽位、字段白名单、样本证据；无请求/写链路/未验证端点
for (const title of ["赛季信息", "参赛统计", "奖项设置", "校园热度", "历史赛季"]) {
  ok(outline.includes(title), `草案缺少段落标题：${title}`);
}
for (const label of ["参赛作品", "参赛作者"]) {
  ok(outline.includes(label), `草案缺少统计槽位：${label}`);
}
for (const field of [
  "contestId", "seasonNumber", "status", "startDate", "endDate",
  "submissionEndDate", "resultDate", "nextSeasonStart", "sponsors",
  "entryCount", "totalAuthors", "awards", "top10", "top30",
  "schoolName", "trasceScore", "joinedAt",
]) {
  ok(outline.includes(field), `草案字段白名单缺少：${field}`);
}
ok(outline.includes("result") && outline.includes("1432") && outline.includes("1052"),
  "草案缺少目标快照样本证据（status=result / 1432 / 1052）");
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outlineCode), "草案引入了请求或写调用");
ok(!/\/contest\/info|\/contest\/seasons|school\/heat|\/joined/.test(outlineCode),
  "草案接线了未验证的大赛端点串");
ok(!/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/.test(outlineCode),
  "草案装配了报名/投稿/投票写动作");

// 3. 既有应用猎手：不接大赛域字段或草案组件
ok(!/contestId|seasonNumber|entryCount|totalAuthors|sponsors|trasceScore/.test(huntPage),
  "猎手页混入了大赛域字段");
ok(!huntPage.includes("ContestLaunchOutline"), "猎手页挂接了草案组件");

// 4. 草案禁令：不新增大赛落地页，路由不挂大赛入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/ContestLaunchPage.tsx")),
  "ContestLaunchPage.tsx 被新增");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/ContestPage.tsx")),
  "ContestPage.tsx 被新增");
ok(!/contest|\/contest/i.test(router), "应用路由登记了大赛入口");
ok(!router.includes("ContestLaunchOutline"), "路由引用了草案组件");

// 5. 回归覆盖场景
ok(/赛季信息|参赛统计|奖项设置|校园热度|历史赛季/.test(testFile), "护栏套件未覆盖五段轮廓");
ok(/1432|1052|result/.test(testFile), "护栏套件未覆盖样本证据标识");
ok(/本周应用猎手|费用助手/.test(testFile), "护栏套件未覆盖猎手页只读渲染");
ok(/GET \/internal\/portal\/apps-hunt/.test(testFile), "护栏套件未核对猎手只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/ContestLaunchOutline|ContestLaunchPage|ContestPage/.test(testFile),
  "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P6-043 大赛落地页赛季信息/统计/奖项/校园热度草案护栏校验通过");
