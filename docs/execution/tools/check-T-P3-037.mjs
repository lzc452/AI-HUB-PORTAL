// T-P5-037 工作台侧栏入口与我的 Skills 轮廓护栏校验（纯 Node，只读；不改源码/配置）
// 用法: node docs/execution/tools/check-T-P3-037.mjs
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

const recordPath = "docs/execution/T-P5-037-workspace-sidebar-my-skills-frontend.md";
const testPath = "tests/portal-workspace-outline.test.tsx";
const profilePath = "src/components/dashboard/WorkspaceProfileOutline.tsx";
const skillsPath = "src/components/dashboard/MySkillsOutline.tsx";
const pagePath = "src/pages/dashboard/DashboardPage.tsx";
const routerPath = "src/router/dashboard.tsx";
const navPath = "src/apis/static-data.ts";
const actorPath = "src/types/common.ts";
const settingPath = "src/pages/dashboard/SettingPage.tsx";

const recordMd = read(recordPath);
const testFile = stripComments(read(testPath));
const profile = stripComments(read(profilePath));
const skills = stripComments(read(skillsPath));
const page = stripComments(read(pagePath));
const router = stripComments(read(routerPath));
const nav = stripComments(read(navPath));
const actorSrc = stripComments(read(actorPath));
const setting = stripComments(read(settingPath));

// 1. 记录锚点与边界口径
ok(recordMd.includes("T-P5-037"), "记录缺少任务编号 T-P5-037");
ok(recordMd.includes("reczz28dTVtqJhun"), "记录缺少 record_id");
ok(/未验证|不补|缺口|不执行真实|待后端契约确认/.test(recordMd), "记录未登记边界口径");

// 2. 资料轮廓：只读昵称/@工号；无输入框、无保存/绑定按钮、无请求与本地状态
ok(/displayName/.test(profile), "资料轮廓未登记 displayName 字段");
ok(/employeeId/.test(profile), "资料轮廓未登记 employeeId 字段");
ok(!/<input|<textarea/.test(profile), "资料轮廓出现了可编辑输入控件");
ok(!/<button/.test(profile), "资料轮廓出现了保存/绑定/解绑等动作按钮");
ok(!/apiFetch|useMutation|useState|fetch\(|useQuery|toast/.test(profile),
  "资料轮廓引入了请求、写调用或本地状态翻转");

// 3. 我的 Skills 轮廓：空态/列表行形状；不接读端点、不接写链路
ok(/items:/.test(skills), "Skills 轮廓未登记条目 props");
ok(skills.includes("还没有发布任何 Skill"), "Skills 轮廓缺少空态文案");
ok(!/apiFetch|useMutation|useState|fetch\(|useQuery|toast/.test(skills),
  "Skills 轮廓引入了请求、写调用或本地状态翻转");
ok(!/\/dashboard\/skills|categories/.test(skills),
  "Skills 轮廓接线了未验证的目标列表端点");

// 4. 页面挂载两个轮廓；Skills 列表传空数组，不派生本机混合最近更新
ok(page.includes("WorkspaceProfileOutline"), "工作台未挂载资料轮廓");
ok(page.includes("MySkillsOutline"), "工作台未挂载我的 Skills 轮廓");
ok(/items=\{\[\]\}/.test(page), "Skills 轮廓未以空数组占位（待端点契约）");
ok(!/\/dashboard\/skills|\/categories/.test(page), "工作台页面接线了未验证端点");

// 5. 禁令：关注 / 实名 / 密钥页面、路由、导航均不得恢复
ok(!/following|verify|\/keys/i.test(router), "Dashboard 路由登记了关注/实名/密钥入口");
ok(!/dashboard\/following|dashboard\/verify|dashboard\/keys/i.test(nav),
  "侧栏导航登记了关注/实名/密钥入口");
ok(!/我的关注|实名认证|API\s*密钥|API\s*Key/i.test(nav),
  "侧栏导航出现了被禁止的关注/实名/密钥标签");
for (const name of ["FollowingPage", "VerifyPage", "ApiKeyPage", "KeysPage"]) {
  ok(!fs.existsSync(path.join(repoRoot, "src/pages/dashboard", `${name}.tsx`)),
    `禁止页面 ${name}.tsx 被新增`);
}

// 6. SessionActor 字段不超证据：手机/邮箱/实名/绑定等字段不得进入接口块
const actorBlock = actorSrc.match(/interface SessionActor \{[\s\S]*?\n\}/)?.[0] ?? "";
ok(actorBlock.includes("interface SessionActor"), "SessionActor 接口块未找到");
ok(!/phone|email|realName|verified|binding|avatarUrl|bio/i.test(actorBlock),
  "SessionActor 进入了无证据字段");

// 7. 设置页无资料编辑表单
ok(!/<input|<textarea/.test(setting), "设置页出现了资料编辑输入控件");
ok(!/保存|绑定|解绑|实名认证/.test(setting), "设置页出现了无证据的资料动作");

// 8. 回归覆盖场景
ok(/林知行|@E1001/.test(testFile), "护栏套件未核对问候/昵称与 @工号");
ok(/已收藏 4 项资源/.test(testFile), "护栏套件未核对收藏数");
ok(/审批助手 Skill|最近更新/.test(testFile), "护栏套件未核对最近更新行");
ok(/空数组|items=\{\[/.test(testFile), "护栏套件未覆盖 Skills 空态");
ok(/数据提取 Skill/.test(testFile), "护栏套件未覆盖 Skills 列表分支");
ok(/SESSION_REQUIRED|401/.test(testFile), "护栏套件未覆盖匿名登录门槛");
ok(/POST|PUT|PATCH|DELETE/.test(testFile), "护栏套件未核对无写请求边界");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P5-037 工作台侧栏入口与我的 Skills 轮廓护栏校验通过");
