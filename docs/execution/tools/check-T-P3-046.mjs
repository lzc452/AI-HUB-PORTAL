// T-P7-046 SOUL 广场卡片网格轮廓草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-046.mjs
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

const recordPath = "docs/execution/T-P7-046-soul-plaza-card-grid-frontend.md";
const testPath = "tests/portal-soul-plaza-outline.test.tsx";
const outlinePath = "src/components/apps/SoulPlazaOutline.tsx";
const huntPagePath = "src/pages/apps/AppsHuntPage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = read(outlinePath);
const outlineCode = stripComments(outline);
const huntPage = stripComments(read(huntPagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P7-046"), "记录缺少任务编号 T-P7-046");
ok(recordMd.includes("reczz28dTVzD7WRH"), "记录缺少 record_id");
ok(/401|正文未留存|草案|未验证|游客|16 张/.test(recordMd), "记录未登记边界口径");

// 2. 草案：16 张卡片代号/名称/短评、入口对照、字段白名单
const personas = [
  ["YYDS", "神人"], ["HHHH", "幽默者"], ["MIAO", "喵之人"], ["OH-NO", "哦不人"],
  ["WHY", "疑问者"], ["GRASS", "草人"], ["MONK", "僧侣"], ["MUM", "妈妈"],
  ["SOLO", "独行者"], ["GOOD", "好人"], ["MALO", "吗喽"], ["FAKE", "假面人"],
  ["LOVE-R", "情种"], ["ZZZZ", "装睡者"], ["WORK-er", "工作者"], ["GOGO", "行人"],
];
for (const [code, name] of personas) {
  ok(outline.includes(code), `草案缺少卡片代号：${code}`);
  ok(outline.includes(name), `草案缺少卡片名称：${name}`);
}
ok(outline.includes("/hermes/soul-test"), "草案缺少入口对照：/hermes/soul-test");
ok(outline.includes("/hermes/soul"), "草案缺少入口对照：/hermes/soul");
ok(outline.includes("查看详情"), "草案缺少卡片详情入口轮廓");
for (const field of ["code", "name", "comment", "entryLabel"]) {
  ok(outline.includes(field), `草案字段白名单缺少：${field}`);
}
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outlineCode), "草案引入了请求或写调用");
ok(!/\/api\/v1\/activity|20260415/.test(outlineCode), "草案接线了未验证的活动端点串/日期段");
ok(!/react-router-dom|useNavigate|useLocation|<Link/.test(outlineCode), "草案装配了站内路由跳转");
ok(!/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/.test(outlineCode),
  "草案装配了安装/对话/盲盒写动作");
ok(!/drawState|blindBox|盲盒/.test(outlineCode), "草案混入了盲盒/抽签状态");

// 3. 既有应用猎手：不接 SOUL 域字段或草案组件
ok(!/SoulPlazaOutline|persona|hermes|YYDS/.test(huntPage),
  "猎手页混入了 SOUL 域字段或草案组件");

// 4. 草案禁令：不新增广场页面，路由不挂 soul/hermes 入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/SoulPlazaPage.tsx")),
  "SoulPlazaPage.tsx 被新增");
ok(!/hermes|soul/i.test(router), "应用路由登记了 soul/hermes 入口");
ok(!router.includes("SoulPlazaOutline"), "路由引用了草案组件");

// 5. 回归覆盖场景
ok(/YYDS|GOGO/.test(testFile), "护栏套件未覆盖卡片代号轮廓");
ok(/测试我的 SOUL|搭配专家包安装/.test(testFile), "护栏套件未覆盖入口对照");
ok(/GET \/internal\/portal\/apps-hunt/.test(testFile), "护栏套件未核对猎手只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/SoulPlazaOutline|SoulPlazaPage/.test(testFile), "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P7-046 SOUL 广场卡片网格轮廓草案护栏校验通过");
