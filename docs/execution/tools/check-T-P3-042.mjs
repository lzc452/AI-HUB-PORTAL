// T-P6-042 企业主页资料/发布者档案/成员技能草案护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-042.mjs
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

const recordPath = "docs/execution/T-P6-042-enterprise-profile-publisher-members-frontend.md";
const testPath = "tests/portal-enterprise-detail-outline.test.tsx";
const outlinePath = "src/components/apps/EnterpriseDetailOutline.tsx";
const detailPagePath = "src/pages/apps/DepartmentDetailPage.tsx";
const routerPath = "src/router/apps.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const outline = stripComments(read(outlinePath));
const detailPage = stripComments(read(detailPagePath));
const router = stripComments(read(routerPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P6-042"), "记录缺少任务编号 T-P6-042");
ok(recordMd.includes("reczz28dTVwQ4KHD"), "记录缺少 record_id");
ok(/受控空态|字段白名单|不接|待后端契约|草案|第三方联系方式/.test(recordMd), "记录未登记边界口径");

// 2. 草案：三段标题、四个统计槽位、字段白名单；无请求/写链路/未验证端点/联系方式/样本假数
for (const title of ["企业资料", "发布者档案", "成员技能"]) {
  ok(outline.includes(title), `草案缺少段落标题：${title}`);
}
for (const label of ["技能数", "粉丝数", "下载量", "收藏数"]) {
  ok(outline.includes(label), `草案缺少统计槽位：${label}`);
}
for (const field of [
  "orgId", "enterpriseShortName", "enterpriseFullName", "industryTags",
  "isFeatured", "followed", "followersCount", "publishedSkillCount",
  "totalDownloads", "totalStars", "isDefault", "descriptionZh", "canonicalName", "namespace",
]) {
  ok(outline.includes(field), `草案字段白名单缺少：${field}`);
}
ok(!/apiFetch|useQuery|useMutation|fetch\(/.test(outline), "草案引入了请求或写调用");
ok(!/\/enterprises|\/publisher-profiles|\/skills\?sort/.test(outline),
  "草案接线了未验证的企业端点串");
ok(!/微信|电话|邮箱|QQ|wechat|phone|email|vx|Ｖ/.test(outline),
  "草案出现了第三方联系方式关键词");
ok(!/: \d{2,}/.test(outline), "草案硬编码了样本计数");

// 3. 既有部门详情：不接企业端点与写链路，不挂草案组件
ok(!/useMutation|\/enterprises|publisher-profiles/.test(detailPage),
  "部门详情接线了企业端点或写 mutation");
ok(!detailPage.includes("EnterpriseDetailOutline"), "部门详情挂接了草案组件");

// 4. 草案禁令：不新增企业主页页面，路由不挂企业入口，草案不被路由引用
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/EnterpriseDetailPage.tsx")),
  "EnterpriseDetailPage.tsx 被新增");
ok(!fs.existsSync(path.join(repoRoot, "src/pages/apps/EnterpriseOrgPage.tsx")),
  "EnterpriseOrgPage.tsx 被新增");
ok(!/enterprise|\/enterprise/i.test(router), "应用路由登记了企业主页入口");
ok(!router.includes("EnterpriseDetailOutline"), "路由引用了草案组件");

// 5. 回归覆盖场景
ok(/企业资料待后端契约确认|发布者档案待后端契约确认|成员技能列表待后端契约确认/.test(testFile),
  "护栏套件未覆盖三段空态");
ok(/技能数|粉丝数|下载量|收藏数/.test(testFile), "护栏套件未覆盖统计槽位");
ok(/负责人|林澄|费用助手/.test(testFile), "护栏套件未覆盖部门应用/负责人/成员投影");
ok(/GET \/internal\/portal\/departments/.test(testFile), "护栏套件未核对部门详情只读请求");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");
ok(/EnterpriseDetailOutline|EnterpriseDetailPage|EnterpriseOrgPage/.test(testFile),
  "护栏套件未覆盖挂载禁令");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P6-042 企业主页资料/档案/成员技能草案护栏校验通过");
