// T-P6-044 参赛作品列表与荣誉榜草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-044.mjs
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

const recordPath = "docs/execution/T-P6-044-contest-works-honor-board-frontend.md";
const testPath = "tests/portal-contest-works-outline.test.tsx";
const outlinePath = "src/components/apps/ContestWorksOutline.tsx";
const huntPagePath = "src/pages/apps/AppsHuntPage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = read(outlinePath);
const outlineCode = stripComments(outline);
const huntPage = stripComments(read(huntPagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P6-044"), "记录缺少任务编号 T-P6-044");
ok(recordMd.includes("reczz28dTVzD6XgT"), "记录缺少 record_id");
ok(/受控空态|字段白名单|样本|待后端契约|草案|不同构|trasce/.test(recordMd), "记录未登记边界口径");

// 2. 草案：两段标题、排序页签、赛道/档位轮廓、字段白名单、实测拼写与样本证据
for (const title of ["参赛作品", "荣誉榜"]) {
  ok(outline.includes(title), `草案缺少段落标题：${title}`);
}
for (const label of ["综合", "下载", "收藏", "最新"]) {
  ok(outline.includes(label), `草案缺少排序页签：${label}`);
}
ok(outline.includes("赛道一") && outline.includes("赛道二"), "草案缺少两赛道轮廓");
for (const label of ["金奖", "银奖", "铜奖", "人气奖"]) {
  ok(outline.includes(label), `草案缺少档位槽位：${label}`);
}
for (const field of [
  "slug", "summary", "summaryZh", "category", "downloads", "stars",
  "trasceScore", "joinedAt", "ownerName", "ownerNickname", "priority",
  "awardName", "awardTier", "awardedAt", "contestId", "seasonNumber",
  "displayName", "skillSlug", "ownerHandle", "namespace",
]) {
  ok(outline.includes(field), `草案字段白名单缺少：${field}`);
}
ok(outline.includes("trasceScore"), "草案未保留实测字段拼写 trasceScore");
ok(outline.includes('"trasce"'), "草案未保留排序字面量 trasce");
ok(!/traceScore/.test(outline), "草案把 trasceScore 误规范化为 traceScore");
ok(outline.includes("1432") && outline.includes("sparkle"), "草案缺少样本证据（total=1432 / sparkle）");
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outlineCode), "草案引入了请求或写调用");
ok(!/\/contest\/skills|final-awards/.test(outlineCode), "草案接线了未验证的大赛端点串");
ok(!/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/.test(outlineCode),
  "草案装配了翻页/排序/投票写动作");

// 3. 既有应用猎手：不接大赛域字段或草案组件
ok(!/trasceScore|final-awards|awardCounts|ContestWorksOutline/.test(huntPage),
  "猎手页混入了大赛域字段或草案组件");

// 4. 草案禁令：不新增作品/榜单页面，路由不挂大赛入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/ContestWorksPage.tsx")),
  "ContestWorksPage.tsx 被新增");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/ContestWinnersPage.tsx")),
  "ContestWinnersPage.tsx 被新增");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/ContestAwardsPage.tsx")),
  "ContestAwardsPage.tsx 被新增");
ok(!/contest|\/contest/i.test(router), "应用路由登记了大赛入口");
ok(!router.includes("ContestWorksOutline"), "路由引用了草案组件");

// 5. 回归覆盖场景
ok(/参赛作品|荣誉榜/.test(testFile), "护栏套件未覆盖两段轮廓");
ok(/综合|下载|收藏|最新/.test(testFile), "护栏套件未覆盖排序页签");
ok(/trasceScore|trasce/.test(testFile), "护栏套件未覆盖实测拼写边界");
ok(/1432|gold|silver|bronze|sparkle/.test(testFile), "护栏套件未覆盖样本证据标识");
ok(/GET \/internal\/portal\/apps-hunt/.test(testFile), "护栏套件未核对猎手只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/ContestWorksOutline|ContestWorksPage|ContestWinnersPage|ContestAwardsPage/.test(testFile),
  "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P6-044 参赛作品列表与荣誉榜草案护栏校验通过");
