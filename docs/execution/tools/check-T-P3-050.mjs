// T-P7-050 技能包选择页（Hermes 组合搭配）草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-050.mjs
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

const recordPath = "docs/execution/T-P7-050-skill-package-selection-frontend.md";
const testPath = "tests/portal-skill-package-selection-outline.test.tsx";
const outlinePath = "src/components/apps/SkillPackageSelectionOutline.tsx";
const packagesPagePath = "src/pages/skills/SkillPackagesPage.tsx";
const routerAppsPath = "src/router/apps.tsx";
const routerSkillsPath = "src/router/skills.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = read(outlinePath);
const outlineCode = stripComments(outline);
const packagesPage = stripComments(read(packagesPagePath));
const routerApps = stripComments(read(routerAppsPath));
const routerSkills = stripComments(read(routerSkillsPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P7-050"), "记录缺少任务编号 T-P7-050");
ok(recordMd.includes("reczz28dTVzD5xqR"), "记录缺少 record_id");
ok(/401|unauthorized|正文未留存|草案|未验证/.test(recordMd), "记录未登记边界口径");

// 2. 草案：行业筛选/搜索/卡片字段/成员链接/溢出/保存安装边界/字段白名单
ok(outline.includes("技能包选择"), "草案缺少页面标题");
for (const filter of ["全部", "金融", "科技", "设计", "营销", "法律", "学术", "教育", "人力", "电商", "玄学"]) {
  ok(outline.includes(filter), `草案缺少 Hermes 专用行业筛选项：${filter}`);
}
ok(outline.includes("搜索技能包名称、描述"), "草案缺少搜索框占位");
ok(outline.includes("勾选专家包"), "草案缺少复选框控件");
ok(outline.includes("简介未留存"), "草案缺少简介槽位");
ok(outline.includes("成员技能链接"), "草案缺少成员技能链接槽位");
ok(outline.includes("+ N"), "草案缺少成员溢出 + N 槽位");
ok(outline.includes("/hermes/skill/<slug>"), "草案缺少 Hermes 专家包详情路径对照");
ok(outline.includes("/skills/<ns>/<slug>"), "草案缺少成员技能详情路径对照");
ok(outline.includes("确定并前往安装"), "草案缺少安装禁用按钮槽位");
for (const field of [
  "packageSlug",
  "name",
  "summary",
  "ownerName",
  "skillCount",
  "skillSlug",
  "namespace",
]) {
  ok(outline.includes(field), `卡片白名单字段缺少：${field}`);
}
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outlineCode), "草案引入了请求或写调用");
ok(!/\/api\/v1\/skillsets|\/api\/v1\/activity|20260415|combinations|draw-state/.test(outlineCode),
  "草案接线了未验证的活动端点串/日期段/组合上下文");
ok(!/react-router-dom|useNavigate|useLocation|<Link/.test(outlineCode), "草案装配了站内路由跳转");
ok(!/onClick|onSubmit|method:\s*"(POST|PUT|PATCH|DELETE)"/.test(outlineCode),
  "草案装配了保存/安装写动作");
ok(!/localStorage|sessionStorage/.test(outlineCode), "草案接入了本地持久化");
ok(!/href\s*=/.test(outlineCode), "草案写入了真实链接地址");
ok(!/\/hermes\/skill\/[a-z0-9-]+/.test(outlineCode), "草案伪造了 Hermes 包详情 slug");
ok(!/packageSlug:\s*"[a-z0-9-]+"/.test(outlineCode), "草案伪造了专家包 slug");
ok(!/skillSlug:\s*"[a-z0-9-]+"/.test(outlineCode), "草案伪造了成员技能 slug");

// 3. 既有专家包目录：不接 Hermes 选择域字段或草案组件
ok(!/SkillPackageSelectionOutline|hermes|matchedSoul|skillsets/.test(packagesPage),
  "专家包目录页混入了 Hermes 选择域字段或草案组件");

// 4. 草案禁令：不新增选择页面，路由不挂 hermes 入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/SkillPackageSelectionPage.tsx")),
  "SkillPackageSelectionPage.tsx 被新增");
ok(!/hermes|matchedSoul/i.test(routerApps), "应用路由登记了 hermes 入口");
ok(!/hermes|matchedSoul/i.test(routerSkills), "技能路由登记了 hermes 入口");
ok(!routerApps.includes("SkillPackageSelectionOutline"), "应用路由引用了草案组件");
ok(!routerSkills.includes("SkillPackageSelectionOutline"), "技能路由引用了草案组件");
ok(!packagesPage.includes("SkillPackageSelectionOutline"), "专家包目录页引用了草案组件");

// 5. 回归覆盖场景
ok(/技能包选择|金融|玄学|搜索技能包|简介未留存|成员技能链接|\+ N|确定并前往安装/.test(testFile),
  "护栏套件未覆盖筛选/搜索/卡片/保存安装轮廓");
ok(/packageSlug|skillSlug|ownerName|skillCount/.test(testFile), "护栏套件未覆盖字段白名单");
ok(/\/internal\/portal\/skill-packages/.test(testFile), "护栏套件未核对专家包只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/SkillPackageSelectionOutline|SkillPackageSelectionPage/.test(testFile), "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P7-050 技能包选择页草案护栏校验通过");
