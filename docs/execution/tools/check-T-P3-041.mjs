// T-P6-041 企业专区四段与行业标签草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-041.mjs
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

const recordPath = "docs/execution/T-P6-041-enterprise-zone-four-sections-tags-frontend.md";
const testPath = "tests/portal-enterprise-zone-outline.test.tsx";
const outlinePath = "src/components/apps/EnterpriseZoneOutline.tsx";
const zonePagePath = "src/pages/apps/DepartmentZonePage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = stripComments(read(outlinePath));
const zonePage = stripComments(read(zonePagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P6-041"), "记录缺少任务编号 T-P6-041");
ok(recordMd.includes("reczz28dTVwQ2xZg"), "记录缺少 record_id");
ok(/当前页|本地过滤|未验证|不补|待后端契约|草案/.test(recordMd), "记录未登记边界口径");

// 2. 专区草案：四段标题、12 标签字段形状、排序/分页禁用；无请求与未验证端点串
for (const title of ["精选企业", "最新入驻", "热门技能", "行业标签"]) {
  ok(outline.includes(title), `专区草案缺少段落标题：${title}`);
}
ok(/tagKey|displayNameZh|displayNameEn|sortOrder/.test(outline), "标签草案未登记四字段形状");
ok((outline.match(/sortOrder: \d+/g) ?? []).length === 12, "行业标签草案应为 12 条");
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outline), "专区草案引入了请求或写调用");
ok(!/\/enterprises|\/featured|\/latest|\/hot-skills|\/industry-tags/.test(outline),
  "专区草案接线了未验证的企业端点串");
ok(!/enterpriseId|skillCount|downloadCount|totalDownloads|verified|isFollowed/.test(outline),
  "专区草案编造了企业条目计数或认证状态字段");
ok(/tutorials#team-register-manage/.test(outline), "草案缺少入驻引导锚点");

// 3. 既有部门中心：本地关键词过滤；不接企业端点与写链路
ok(/filter\(/.test(zonePage), "部门中心未做本地关键词过滤");
ok(!/useMutation|\/enterprises|enterprise|featured|hot-skills|industry-tags/i.test(zonePage),
  "部门中心接线了企业端点或写 mutation");

// 4. 草案禁令：不新增企业页面，路由不挂企业入口，草案不被部门中心引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/EnterpriseZonePage.tsx")),
  "EnterpriseZonePage.tsx 被新增");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/EnterprisePage.tsx")),
  "EnterprisePage.tsx 被新增");
ok(!/enterprise|\/enterprise/i.test(router), "应用路由登记了企业专区入口");
ok(!router.includes("EnterpriseZoneOutline"), "路由引用了专区草案组件");
ok(!zonePage.includes("EnterpriseZoneOutline"), "部门中心页面挂接了专区草案组件");

// 5. 回归覆盖场景
ok(/精选企业|最新入驻|热门技能|行业标签/.test(testFile), "护栏套件未覆盖四段轮廓");
ok(/互联网\/科技|金融|其他/.test(testFile), "护栏套件未覆盖行业标签草案");
ok(/搜索部门|filter|本地|当前页/.test(testFile), "护栏套件未覆盖部门本地过滤");
ok(/按下载量排序|上一页|下一页|第 1 页/.test(testFile), "护栏套件未覆盖排序/分页控件边界");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/企业列表待后端契约|不发起列表请求/.test(testFile), "护栏套件未登记列表空态边界");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P6-041 企业专区四段与行业标签草案护栏校验通过");
