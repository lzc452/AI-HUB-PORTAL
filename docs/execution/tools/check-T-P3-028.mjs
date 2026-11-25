// T-P3-028 活动精选专区批量读取对齐护栏校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-028.mjs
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

// 剥离行注释与块注释，避免禁区词出现在证据说明里被误判。
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
}

const recordPath = "docs/execution/T-P3-028-featured-area-frontend.md";
const testPath = "tests/portal-featured-area.test.tsx";
const componentPath = "src/components/areas/FeaturedAreaSection.tsx";

const recordMd = read(recordPath);
const testFile = read(testPath);
const component = stripComments(read(componentPath));

// 1. 记录锚点
ok(recordMd.includes("T-P3-028"), "记录缺少任务编号 T-P3-028");
ok(recordMd.includes("reczz28dTVrBEdwC"), "记录缺少 record_id");
ok(recordMd.includes("643e91e"), "记录未登记后端证据提交 643e91e");
ok(/未验证|未在本机执行/.test(recordMd), "记录未登记未验证边界");

// 2. 受控区块：只复用批量只读 hook，成员 id 由 props 传入，链接走自映射 href
ok(component.includes("useBatchSkillsQuery"), "专区区块未复用批量只读 hook");
ok(component.includes("item.href"), "专区卡片未使用成员自映射 href");
ok(component.includes("ids"), "专区区块未接收显式 ids 集合");
ok(!/ids\s*=\s*\[\s*["']/.test(component), "专区区块内置了固定成员 id 榜单");

// 3. 禁区：专区来源端点、目标嵌套字段、下线规则、收藏/下载/评分控件
const FORBIDDEN = [
  "/internal/portal/areas",
  "campaign",
  "promotion",
  "zone",
  "latestVersion",
  "securityReports",
  "handle",
  "offlineAt",
  "endAt",
  "campaignStatus",
  "areaStatus",
  "expiresAt",
  "stars",
  "downloads",
  "favoriteCount",
];
for (const token of FORBIDDEN) {
  ok(!component.toLowerCase().includes(token.toLowerCase()), `专区区块出现禁区字段/路径: ${token}`);
}

// 4. 路由与 API 层不登记专区入口
const routerSource = fs.readdirSync(path.join(repoRoot, "src/router"))
  .map((name) => read(`src/router/${name}`))
  .join("\n");
ok(!routerSource.includes("/areas"), "路由登记了 /areas 专区入口");
const apisDir = path.join(repoRoot, "src/apis");
const apiSource = fs.readdirSync(apisDir)
  .filter((name) => name.endsWith(".ts"))
  .map((name) => read(`src/apis/${name}`))
  .join("\n");
ok(!/\/internal\/portal\/(areas|campaigns|promotions|zones)/.test(apiSource), "API 层登记了专区来源端点");

// 5. 回归覆盖场景
for (const label of ["missing", "href", "匿名", "空态", "专区来源", "写请求"]) {
  ok(testFile.includes(label), `护栏测试缺少场景：${label}`);
}
ok(testFile.includes("/internal/portal/skills/batch"), "测试未核对批量只读端点");
ok(testFile.includes("/skills/E2001/analysis"), "测试未核对成员自映射 href");
ok(!/get\("\/internal\/portal\/areas/.test(testFile), "护栏套件不得请求专区来源端点");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-028 精选专区批量读取对齐护栏校验通过");
