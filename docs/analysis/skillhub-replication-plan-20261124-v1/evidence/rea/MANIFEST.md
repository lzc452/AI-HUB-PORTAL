# REA 证据包清单 — skillhub.cn 游客态公开扩展实证

- 工具：rea-agents@6.10.1（morluto/rea）；浏览器 Chromium 146.0.7680.31；Node v22.23.4；playwright-core 1.64.1。
- 运行日期：2026-11-23；边界：游客态公开只读，未登录、未写入、未支付、未发布、未绕过鉴权。
- 本轮新增场景：20（success 15 / login_blocked 2 / not_found 2 / failed 1）；存档失败尝试 6（不计入成功）。

## 目录

- `scenario-index.json`：机器可读场景索引（字段口径见 analysis-spec.md）。
- `run-summary.md`：逐场景运行汇总（版本/方式/输入/证据/请求/响应字段/结论/异常/限制/待确认/边界）。
- `evidence/scenarios/`：场景输入 JSON（公开入口、动作、采集配置）。
- `evidence/results/`：REA Evidence JSON（stdout）与 stderr 日志；`run_codes.tsv` 记录每轮 exit code 与起止 epoch。
- `evidence/results/failures/`：失败/入参错误存档（保留，不计入成功）。
- `evidence/screenshots/`：渲染后截图（PNG）。
- `evidence/network/dom/`：渲染后 DOM 快照（HTML）。
- `evidence/network/bodies/`：公开接口响应体（JSON），按 `<场景>__<接口slug>.json` 命名。
- `evidence/network/p0_shells/`：sitemap 路由 shell 层只读扫描结果与 `sweep_index.tsv`。
- `evidence/network/sitemap.xml`、`evidence/network/robots.txt`：公开入口原始抓取。
- `evidence/raw/`：版本/环境/help/doctor 等探针原始输出。
- `evidence/extracted-summary.json`：抽取后的结构化证据（索引主数据源）。
- `tools/`：复跑与生成脚本（run.sh、gen_scenarios.mjs、parse_result.mjs、extract_evidence.mjs、sanitize.mjs、build_index.mjs、gen_summary.mjs、scenario_meta.json）。

## 未纳入本包

- `tool/package/` 与 `tool/rea-agents-6.10.1.tgz`：本轮局部安装的 REA 发行物（249M），安装事实见 `evidence/raw/env_probe.txt`，不在证据包内。
- `reference-old/`：上一轮旧 REA 报告与旧证据包副本（旧证据基线，不计入本轮新增）。

## 卫生口径

- 采集 `request_body: false`、`header_values: false`（不保留请求头取值）。
- 登录一次性 `state`/`ts` 参数已在保留副本置 `<redacted>`；未记录 Cookie/Token/认证头/个人敏感信息。
