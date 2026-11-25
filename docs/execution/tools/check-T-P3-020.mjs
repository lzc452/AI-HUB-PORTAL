// T-P3-020 技能文件树清单与单文件预览前端对齐校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-020.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf-8");
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const recordMd = read("docs/execution/T-P3-020-skill-files-frontend.md");
const apisSkills = read("src/apis/skills.ts");
const typesCommon = read("src/types/common.ts");
const hooksSkills = read("src/hooks/skills.ts");
const viewer = read("src/components/common/SkillCodeViewer.tsx");
const detailView = read("src/components/common/ResourceDetailView.tsx");
const fixtures = read("src/apis/fixtures.ts");
const testFile = read("tests/portal-skill-files.test.tsx");

// 1. 记录锚点与后端契约提交
ok(recordMd.includes("T-P3-020"), "记录缺少任务编号 T-P3-020");
ok(recordMd.includes("reczz28dTVoVbvl5"), "记录缺少 record_id");
ok(recordMd.includes("702a6eab719aec123755e91725087b5cc8c39dcb"), "记录缺少后端契约提交 hash");
ok(/扁平|不做目录分组|无目录层级/.test(recordMd), "记录未标注扁平文件名口径");
ok(/302|签名|下载/.test(recordMd), "记录未登记 302 签名下载禁区");
ok(!/运行时已验证|真实联调已通过/.test(recordMd), "记录不得声称运行时 / 真实联调已验证");

// 2. 清单 / 预览 DTO 与页面模型字段对齐
for (const field of ["fileId", "path", "sizeBytes", "sha256", "mimeType", "scanStatus", "version"]) {
  ok(typesCommon.includes(field), `文件清单类型缺少字段 ${field}`);
}
for (const field of ["language", "binary", "truncated", "content"]) {
  ok(typesCommon.includes(field), `预览类型缺少字段 ${field}`);
}
ok(/scanStatus: "pending" \| "passed" \| "failed"/.test(typesCommon), "扫描状态未收敛白名单");

// 3. 两条本机公开读链路，匿名重试；不触达无契约子端点
ok(/\/internal\/portal\/skills\/[^`]+\/files/.test(apisSkills), "清单端点路径未对齐");
ok(/\/internal\/portal\/skills\/[^`]+\/file/.test(apisSkills), "预览端点路径未对齐");
ok(/queryString\(\{ path, version \}\)/.test(apisSkills), "预览未按 path/version 拼查询串");
ok(/allowAnonymousRetry: true/.test(apisSkills), "文件读链路未启用匿名重试");
ok(!/\/recommendations/.test(apisSkills), "文件 API 残留 recommendations 请求");
ok(!/token-usage|tokenUsage/.test(apisSkills), "文件 API 残留 token-usage 请求");
ok(!/\/starred/.test(apisSkills), "文件 API 残留 starred 请求");

// 4. Hook：清单常驻；预览选中后才启用
ok(/useSkillFilesQuery/.test(hooksSkills), "缺少文件清单 hook");
ok(/useSkillFilePreviewQuery/.test(hooksSkills), "缺少单文件预览 hook");
ok(/enabled: Boolean\(path\)/.test(hooksSkills), "预览 hook 未按选中路径门控");

// 5. 视图：扁平清单；二进制 / 无内容不进高亮；截断有标记；不造目录树 / 下载跳转
ok(!/react-arborist|<Tree/.test(viewer), "文件清单仍用目录树组件（表无目录层级列）");
ok(/items\.map/.test(viewer), "文件清单未按扁平数组渲染");
ok(/preview\.binary \|\| preview\.content == null/.test(viewer), "二进制 / 无内容未挡在高亮之外");
ok(/truncated/.test(viewer), "预览头未渲染截断标记");
ok(!/302|signature|signedUrl|downloadUrl/.test(viewer), "视图残留签名 URL / 下载跳转");
ok(/detail\.type === "skill"/.test(detailView), "详情视图未按类型切换技能文件树组件");

// 6. 离线 fixture 保留：清单与预览转换不丢字段
ok(/fixtureSkillFiles/.test(fixtures), "离线 fixture 未保留技能文件清单");
ok(/fixtureSkillFilePreview/.test(fixtures), "离线 fixture 未保留单文件预览");

// 7. 回归覆盖：正常 / 空树 / 404 / 400 / 二进制 / 截断 / 扫描未通过 / 匿名 401
for (const label of ["正常", "空树", "404", "400", "二进制", "截断", "扫描未通过", "匿名 401"]) {
  ok(testFile.includes(label), `文件树回归测试缺少场景：${label}`);
}
ok(/PORTAL_RESOURCE_NOT_FOUND/.test(testFile), "测试未覆盖 404 ProblemDetails");
ok(/PORTAL_FILE_PATH_INVALID|400/.test(testFile), "测试未覆盖非法路径 400");
ok(/recommendations|token-usage|starred/.test(testFile), "测试未断言不触达推荐 / 用量 / starred 子端点");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-020 技能文件树前端对齐校验通过");
