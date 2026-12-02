// Generate run-summary.md from scenario-index.json (machine-readable index).
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const idx = JSON.parse(readFileSync(join(root, "scenario-index.json"), "utf8"));

const oldScenarios = [
  ["s0_smoke", "首页基线", "旧证据"],
  ["s1_home_cta", "首页 CTA / 导航最小记录", "旧证据"],
  ["s2_skills_sort_tabs", "全部技能-排序 Tab", "旧证据"],
  ["s2b_skills_search", "全部技能-搜索", "旧证据"],
  ["s2c_trending_isolated", "全部技能-近期飙升（孤立）", "旧证据"],
  ["s2d_trending_from_stars", "全部技能-飙升自收藏页", "旧证据"],
  ["s3_detail_tabs", "技能详情五 Tab", "旧证据"],
  ["s3b_detail_filetree", "详情-文件树", "旧证据"],
  ["s4_guest_star", "游客收藏拦截", "旧证据"],
  ["s5_publish_guard", "发布路由游客拦截", "旧证据"],
  ["s6_plugins", "DSH 插件列表", "旧证据"],
  ["s6_mcp", "MCP 插件列表", "旧证据"],
  ["s6_skillspackage", "专家包列表", "旧证据"],
  ["s6_tutorials", "使用指南", "旧证据"],
  ["s7_login", "登录弹窗 / 401", "旧证据"],
  ["s8_responsive375", "375 响应式导航", "旧证据"],
  ["s9_comments_latest", "评论-最新排序", "旧证据"],
  ["s9b_versions_click", "版本历史点选（步骤失败，未验证）", "旧证据"],
  ["s10_mcp_detail", "MCP 详情", "旧证据"],
  ["s11_plugin_detail", "DSH 插件详情", "旧证据"],
  ["s12_skillspackage_detail", "专家包详情 + batch", "旧证据"],
];

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const statusLabel = { success: "success", login_blocked: "login_blocked", not_found: "not_found", failed: "failed" };

let md = "";
md += "# REA 游客态公开扩展实证运行汇总 — skillhub.cn\n\n";
md += `- 工具：rea-agents（morluto/rea），版本 **6.10.1**（基线 ` + "`rea-agents@6.10.1`）\n";
md += `- 目标：https://www.skillhub.cn/\n`;
md += `- 运行日期：2026-11-23（Asia/Shanghai）\n`;
md += `- 运行方式：` + esc(idx.scenarios[0]?.run_mode) + `\n`;
md += `- 边界：` + esc(idx.boundary) + `\n`;
md += `- 场景总数（本轮新增）：**${idx.totals.scenarios}**；分状态：` +
  Object.entries(idx.totals.by_status).map(([k, v]) => `**${k} ${v}**`).join("，") + `；存档失败尝试：${idx.totals.archived_attempts}\n`;
md += `- 证据口径：本轮新采集标「新证据」；既有 21 场景引用标「旧证据」，原始包见 reference-old/。\n\n`;

md += "## 1. 环境、安装与真实命令\n\n";
md += "- Node：v22.23.4（/opt/nodejs/22/bin/node），npm 10.9.9；满足包 engines `^22.23.4 || ^24.22.1 || >=26.12.1`。\n";
md += "- 浏览器：Chromium 146.0.7680.31（/usr/local/bin/browser）；playwright-core 1.64.1（随包内置）。\n";
md += "- 安装：未做全局变更；`npm pack rea-agents@6.10.1` 解包到 `tool/package/`（tgz 42,255,486B，见 `tool/rea-agents-6.10.1.tgz`）。\n";
md += "- 运行前缀：`export REA_BROWSER_NO_SANDBOX=true`（容器无 user namespace）。\n";
md += "- 真实命令（逐场景串行，stdout/stderr 落盘）：\n\n";
md += "```bash\n";
md += "node tool/package/scripts/rea.mjs capture-browser-scenario evidence/scenarios/<id>.json --json \\\n";
md += "  > evidence/results/<id>_result.json 2> evidence/results/<id>_stderr.txt\n";
md += "```\n";
md += "- 采集配置：`response_body: true`，`request_body: false`，`header_values: false`（不保留任何请求头取值；仅记录 header_names）。\n";
md += "- 卫生处理：登录一次性 `state`/`ts` 参数在保留副本中已置 `<redacted>`；未记录 Cookie/Token/认证头/个人敏感信息。\n";
md += "- 环境探针原始输出：`evidence/raw/env_probe.txt`、`evidence/raw/rea_version.txt`、`evidence/raw/rea_doctor.txt`、`evidence/raw/rea_help.txt`、`evidence/raw/rea_capabilities.txt`。doctor 中 Hopper/Ghidra/IDA/jadx 等可选逆向引擎缺失，不影响本轮浏览器场景能力。\n\n";

md += "## 2. 公开路由扫描（shell 层，只读 curl）\n\n";
md += "入口来自 live `evidence/network/sitemap.xml`（19 条 loc）与 `evidence/network/robots.txt`；未猜测未收录路径。shell 扫描结果：`evidence/network/p0_shells/sweep_index.tsv`（HTML 壳字节数/标题）。除 `/tutorials`（SSR 46439B）外，其余均为约 7.4KB CSR 空壳，HTTP 200。\n\n";

md += "## 3. 本轮新增场景明细\n\n";
for (const s of idx.scenarios) {
  md += `### ${s.scenario_id} — ${esc(s.module)} 【${statusLabel[s.status] ?? s.status}】\n\n`;
  md += `- 页面 URL：${s.page_url ?? "（场景内跳转）"}\n`;
  md += `- 公开入口证据：${esc(s.public_entry_evidence)}\n`;
  md += `- 工具版本：${s.tool_version}；运行方式：${esc(s.run_mode)}\n`;
  if (s.started_at) md += `- 开始时间（ISO，UTC；本地 UTC+8）：${s.started_at}\n`;
  if (s.duration_ms != null) md += `- 采集耗时：${s.duration_ms} ms；浏览器：${esc(typeof s.browser === "object" ? s.browser?.version : s.browser)}\n`;
  md += `- 输入动作：\n`;
  for (const a of s.input_actions) {
    const loc = a.locator?.selector ? `locator=${a.locator.kind}:${a.locator.selector}` : "";
    const dst = a.destination?.url ? `→ ${a.destination.url}` : "";
    md += `  - ${a.step_id}：${a.action}${loc ? "；" + loc : ""}${dst ? "；" + dst : ""}${a.wait_until ? "；wait_until=" + a.wait_until : ""}${a.duration_ms ? "；duration_ms=" + a.duration_ms : ""}\n`;
  }
  md += `- 证据路径：\n`;
  const rp = s.raw_evidence_paths;
  for (const [k, v] of Object.entries(rp)) {
    if (!v) continue;
    if (Array.isArray(v)) { if (v.length) md += `  - ${k}：${v.length} 份（evidence/network/bodies/）\n`; }
    else md += `  - ${k}：${v}\n`;
  }
  if (s.observed_requests.length) {
    md += `- 观察到的公开请求（方法 / 状态 / 路径，公开查询参数名；不含敏感头）：\n`;
    for (const r of s.observed_requests) {
      md += `  - ${r.method} ${r.http_status ?? "—"} ${r.path}${r.query_parameter_names?.length ? `（参数：${r.query_parameter_names.join(", ")}）` : ""}\n`;
    }
  } else {
    md += `- 观察到的公开请求：无业务接口请求。\n`;
  }
  if (s.observed_response_fields.length) {
    md += `- 响应字段摘要：\n`;
    for (const b of s.observed_response_fields) {
      const summ = typeof b.summary === "object" ? JSON.stringify(b.summary) : String(b.summary);
      md += `  - ${b.url} → ${esc(summ.slice(0, 300))}\n`;
    }
  }
  md += `- 结论：${esc(s.conclusion)}\n`;
  md += `- 异常：${esc(s.anomalies)}\n`;
  md += `- 限制：${esc(s.limitations)}\n`;
  md += `- 待确认：${esc(s.pending)}\n`;
  md += `- 登录边界：${esc(s.login_boundary)}\n\n`;
}

md += "## 4. 可复用的旧 REA 基线（旧证据，不计入本轮新增成功数）\n\n";
md += "既有 21 场景，原始证据解包于 `reference-old/old-zip/rea/`，旧报告 `reference-old/old-rea-report.md`；飞书原件见任务说明。\n\n";
md += "| 旧场景 | 模块 | 证据标记 |\n|---|---|---|\n";
for (const [id, mod, tag] of oldScenarios) md += `| ${id} | ${esc(mod)} | ${tag} |\n`;
md += "\n";

md += "## 5. 登录边界登记表（游客态已停止，未点击登录后业务）\n\n";
md += "| 入口 URL | 被拦截功能 | 观察到的边界信号 | 手动登录后拟验证范围 |\n|---|---|---|---|\n";
const boundaryRows = idx.scenarios.filter((x) => {
  if (!x.login_boundary || x.login_boundary === "无") return false;
  if (x.status === "login_blocked") return true;
  return /被拦截|my-entries|combinations|publish\?from|发布提交/.test(x.login_boundary);
});
for (const s of boundaryRows) {
  md += `| ${s.page_url ?? s.final_url ?? "（站内）"} | ${esc(s.module)} | ${esc(s.login_boundary)} | ${esc(s.pending)} |\n`;
}
md += "\n";
md += "- 通用未登录信号：游客 `GET /api/v1/auth/me` 返回 401 `{\"error\":\"unauthorized\"}`；本轮未触发任何写请求（无投票/收藏/评论/提交/发布/支付）。\n";
md += "- 发布路由 `/dashboard/publish?from=skillpay_cta` 的游客拦截沿用旧证据 s5_publish_guard；本轮未重复进入发布提交流程。\n\n";

md += "## 6. 失败与存档尝试（保留，不计入成功）\n\n";
md += "| 存档 ID | 性质 | 步骤/错误 | 证据 |\n|---|---|---|---|\n";
for (const a of idx.archived_attempts) {
  const err = (a.steps || []).filter((x) => x.status !== "completed").map((x) => `${x.step_id}:${x.status} ${x.error ?? ""}`).join("；");
  md += `| ${a.scenario_id} | ${a.envelope_error ? "入参/执行错误" : "运行失败存档"} | ${esc(err.slice(0, 220))} | ${a.archived_result} |\n`;
}
md += "\n";
md += "存档陷阱备忘（复跑时规避）：\n";
md += "- CSS 逗号多选在 Playwright strict mode 命中多元素报错；统一改用单节点选择器 `#app`。\n";
md += "- `goto` 动作必须带 `wait_until`（commit/domcontentloaded/load）；同一场景内 `step_id` 必须唯一。\n";
md += "- n12b：分类筛选控件 `aria-label='场景分类'` 点击 10000ms 超时，属定位/可操作性问题，不作为该分类功能不存在的证据。\n\n";

md += "## 7. 未确认 / 待确认登记（不猜 URL）\n\n";
md += "- **LoopForge 站内路由**：公开导航「开源」下拉仅出现两个外链 `https://github.com/Tencent/LoopForge` 与 `https://loopforge.cn/`；站内 sitemap/导航/首页 DOM 均无 LoopForge 内部路由，内部页面入口未确认。`/hermes` 页面自报标题「AI 搭子 - SkillHub」，不是 LoopForge。\n";
md += "- **活动专区**：`/areas/618`、`/areas/gaokao`、`/areas/miniprogram` 仅取得 CSR 壳（shell 扫描 200），未在浏览器渲染验证；内容与数据来源待确认。`/areas/featured` 已浏览器渲染（n15）。\n";
md += "- **占位路由**：`/about`、`/updates` 有 SEO title 但正文渲染站内 page-not-found 占位，无业务接口。\n";
md += "- 其余逐场景待确认项见第 3 节 `pending` 字段。\n\n";

md += "## 8. 计数口径\n\n";
md += "- 成功数由 `scenario-index.json` 实际状态汇总计算；失败/拦截/未找到全部保留，未冒充成功。\n";
md += "- 本轮新证据仅限公开可观察的前端行为与公开接口；不据此推断后端内部实现。\n";

writeFileSync(join(root, "run-summary.md"), md);
console.log("run-summary.md written;", idx.totals.scenarios, "scenarios");
