// T-P3-022 native 资源版本历史时间线前端对齐校验（纯 Node，只读；不改源码 / 配置）
// 用法: node docs/execution/tools/check-T-P3-022.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf-8");
const failures = [];
const ok = (cond, msg) => { if (!cond) failures.push(msg); };

const recordMd = read("docs/execution/T-P3-022-versions-frontend.md");
const apisCommon = read("src/apis/common.ts");
const typesCommon = read("src/types/common.ts");
const hooksCommon = read("src/hooks/common.ts");
const keysFile = read("src/hooks/keys.ts");
const detailView = read("src/components/common/ResourceDetailView.tsx");
const staticData = read("src/apis/static-data.ts");
const testFile = read("tests/portal-versions.test.tsx");

// 1. 记录锚点与后端契约提交
ok(recordMd.includes("T-P3-022"), "记录缺少任务编号 T-P3-022");
ok(recordMd.includes("reczz28dTVoVbVs7"), "记录缺少 record_id");
ok(recordMd.includes("9800685d7691cbc1e493e226b67084533d84eb96"), "记录缺少后端契约提交 hash");
ok(/时间线|版本历史/.test(recordMd), "记录未标注版本时间线口径");
ok(/app/.test(recordMd), "记录未登记 app 不接入本端点边界");
ok(!/运行时已验证|真实联调已通过|写链路已实现/.test(recordMd), "记录不得声称运行时 / 写链路已验证");

// 2. 页面模型字段对齐；无证据字段不建类型
for (const field of ["versionId", "version", "changelog", "createdAt", "isCurrent", "scanStatus"]) {
  ok(typesCommon.includes(field), `版本类型缺少字段 ${field}`);
}
for (const field of ["securityReports", "namespace"]) {
  ok(!typesCommon.includes(field), `版本类型残留无证据字段 ${field}`);
}

// 3. 读链路：native 版本端点 / 匿名重试；不带 namespace，不拼 securityReports
ok(/\/internal\/portal\/\$\{resourceType\}\/\$\{resourceId\}\/versions/.test(apisCommon), "版本端点路径未对齐");
ok(/allowAnonymousRetry: true/.test(apisCommon), "版本读链路未启用匿名重试");
ok(!/namespace/.test(apisCommon), "版本 API 残留 namespace 参数");
ok(!/securityReports/.test(apisCommon), "版本 API 残留 securityReports 投影");
ok(!/method: "POST"/.test(apisCommon.match(/listResourceVersions[\s\S]*?\n}/)?.[0] ?? ""), "版本 API 残留写方法");

// 4. Hook：app 不启用；queryKey 独立维度
ok(/useResourceVersions/.test(hooksCommon), "缺少版本历史 hook");
ok(/enabled: Boolean\(id\) && type !== "app"/.test(hooksCommon), "版本 hook 未按 native 类型门控 app");
ok(/versions: \(type: ResourceType, id: string\)/.test(keysFile), "版本 key 定义缺失");

// 5. 视图：时间线渲染版本/当前标记/变更说明/扫描状态；空态/错误态；不提供下载或点选联动
ok(/VersionTimeline/.test(detailView), "视图缺少版本时间线组件");
ok(/isCurrent/.test(detailView), "时间线未渲染当前版本标记");
ok(/versionChangelogEmpty/.test(detailView), "空 changelog 未回落占位文案");
ok(/versionsEmpty/.test(detailView), "版本空态文案缺失");
ok(/versions\.isError/.test(detailView), "版本错误态未接入 ErrorState");
ok(/detail\.type !== "app"/.test(detailView), "视图未按 native 类型门控 app");
ok(!/onClick.*version|versionId.*onClick/.test(detailView), "历史版本残留点选联动");
ok(!/下载|downloadUrl|signedUrl/.test(detailView.match(/VersionTimeline[\s\S]*?\n}/)?.[0] ?? ""), "时间线残留旧版下载入口");

// 6. 文案锚点
ok(/currentVersion: "当前版本"/.test(staticData), "copy 缺少当前版本标记文案");
ok(/versionChangelogEmpty: "暂无变更说明"/.test(staticData), "copy 缺少空变更说明文案");
ok(/versionsEmpty: "暂无版本历史"/.test(staticData), "copy 缺少版本空态文案");

// 7. 回归覆盖：正常 / 空态 / 当前版本 / 空 changelog / ISO / 匿名 401 / 错误 / app 不调用 / 无证据字段
for (const label of ["正常", "空历史", "当前版本", "空 changelog", "ISO", "匿名", "404", "app", "无证据字段"]) {
  ok(testFile.includes(label), `版本回归测试缺少场景：${label}`);
}
ok(/PORTAL_RESOURCE_NOT_FOUND/.test(testFile), "测试未覆盖 404 ProblemDetails");
ok(/securityReports|namespace/.test(testFile), "测试未断言无证据字段被剥离");
ok(!/post\("\/internal\/portal\/skill/.test(testFile), "回归套件不得发写版本请求");

if (failures.length) {
  console.error("FAIL:");
  for (const f of failures) console.error(" - " + f);
  process.exit(1);
}
console.log("[PASS] T-P3-022 版本历史前端对齐校验通过");
