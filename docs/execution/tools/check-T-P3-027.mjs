// T-P3-027 专家包列表/详情/批量成员对齐护栏校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-027.mjs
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

// 剥离行注释，避免禁区词出现在说明注释里被误判。
function stripComments(src) {
  return src
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
}

const recordPath = "docs/execution/T-P3-027-skill-packages-frontend.md";
const testPath = "tests/portal-skill-packages.test.tsx";
const apisSkills = stripComments(read("src/apis/skills.ts"));
const pkgListPage = stripComments(read("src/pages/skills/SkillPackagesPage.tsx"));
const pkgDetailPage = stripComments(read("src/pages/skills/SkillPackageDetailPage.tsx"));
const typesSkills = read("src/types/skills.ts");
const hooksSkills = stripComments(read("src/hooks/skills.ts"));

const recordMd = read(recordPath);
const testFile = read(testPath);

// 1. 记录锚点
ok(recordMd.includes("T-P3-027"), "记录缺少任务编号 T-P3-027");
ok(recordMd.includes("reczz28dTVrBDhAJ"), "记录缺少 record_id");
ok(recordMd.includes("6d1124f"), "记录未登记后端证据提交 6d1124f");
ok(/未验证|未在本机执行/.test(recordMd), "记录未登记未验证边界");

// 2. 列表契约：分页信封、查询白名单、匿名公开读
ok(apisSkills.includes("/internal/portal/skill-packages"), "包列表读端点路径缺失");
ok(apisSkills.includes("SkillPackageListPage"), "列表未使用分页信封类型");
ok(/SkillPackageListDto[\s\S]*items[\s\S]*total[\s\S]*page[\s\S]*pageSize/.test(typesSkills), "列表信封字段不完整");
ok(apisSkills.includes('"latest", "updated_at", "name"'), "排序白名单缺失");
ok(apisSkills.includes("allowAnonymousRetry: true"), "包列表/详情未开启匿名重试");
ok(pkgListPage.includes("useListUrlState"), "列表页未接 URL 查询状态");
ok(pkgListPage.includes("ExpandableSearch"), "列表页缺少搜索控件");
ok(pkgListPage.includes("Pagination"), "列表页缺少分页控件");

// 3. 详情成员：published 成员由后端约束；href 按成员作者 + slug 自映射
ok(apisSkills.includes("/internal/portal/skill-packages/"), "包详情读端点路径缺失");
ok(apisSkills.includes("/skills/${encodeURIComponent(skill.ownerEmployeeId)}"), "成员 href 未按作者段自映射");
ok(pkgDetailPage.includes("skill.href"), "详情未使用成员自映射 href");

// 4. 批量只读契约：{count, items, missing}；请求键 ids 为本机草案
ok(apisSkills.includes("/internal/portal/skills/batch"), "批量端点路径缺失");
ok(apisSkills.includes('body: JSON.stringify({ ids })'), "批量请求体 ids 草案缺失");
ok(/SkillBatchResultDto[\s\S]*count[\s\S]*items[\s\S]*missing/.test(typesSkills), "批量信封字段不完整");
ok(hooksSkills.includes("useBatchSkillsQuery"), "批量 hook 未登记");
ok(/missing/.test(apisSkills), "批量未归集 missing 键");

// 5. 禁区字段：包表无列，列表/详情/映射层不得渲染或投影
const FORBIDDEN = [
  "stars", "downloads", "installs", "rating", "score", "role",
  "security", "source", "industry", "badge", "category", "verified",
  "topics", "manifest", "avatar", "publisher",
];
const packageRegion = apisSkills.slice(
  apisSkills.indexOf("function mapSkillPackage"),
  apisSkills.indexOf("export async function getSkillPackage"),
);
for (const source of [["列表页", pkgListPage], ["详情页", pkgDetailPage], ["包映射", packageRegion]]) {
  const [label, body] = source;
  for (const token of FORBIDDEN) {
    const pattern = new RegExp(`\\b${token}\\b`, "i");
    ok(!pattern.test(body), `${label} 出现无证据字段: ${token}`);
  }
}
ok(!pkgListPage.includes("ResourceCard"), "包列表复用了含 stars/downloads 的 ResourceCard");

// 6. 包列表不发分类 / 排序越界参数
ok(!/category=/.test(apisSkills), "包列表拼接了分类参数");
ok(!/score|stars|downloads|installs/.test(apisSkills.match(/PACKAGE_SORT_BY[\s\S]*?\]/)?.[0] ?? ""), "排序白名单混入评分/下载");

// 7. 回归覆盖场景
for (const label of ["空", "分页", "排序", "404", "成员", "missing", "匿名"]) {
  ok(testFile.includes(label), `护栏测试缺少场景：${label}`);
}
ok(testFile.includes("/internal/portal/skill-packages"), "测试未核对包列表端点");
ok(testFile.includes("/internal/portal/skills/batch"), "测试未核对批量端点");
ok(testFile.includes("/skills/E2001/analysis"), "测试未核对成员自映射 href");
ok(!/post\("\/internal\/portal\/skill-packages/.test(testFile), "护栏套件不得发包写请求");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-027 专家包列表/详情/批量成员对齐护栏校验通过");
