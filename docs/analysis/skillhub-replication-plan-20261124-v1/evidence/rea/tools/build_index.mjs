// Build machine-readable scenario-index.json for this REA expansion round.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const meta = JSON.parse(readFileSync(join(root, "tools/scenario_meta.json"), "utf8"));

// latest start epoch per scenario from run_codes.tsv
const codes = {};
const codesRaw = existsSync(join(root, "evidence/results/run_codes.tsv"))
  ? readFileSync(join(root, "evidence/results/run_codes.tsv"), "utf8")
  : "";
for (const line of codesRaw.trim().split("\n")) {
  const [id, code, start] = line.split("\t");
  if (id) codes[id] = { exit_code: Number(code), started_at: new Date(Number(start) * 1000).toISOString() };
}

const summaryArr = JSON.parse(readFileSync(join(root, "evidence/extracted-summary.json"), "utf8"));
const summary = {};
for (const e of summaryArr) summary[e.scenario_id] = e;

const REDACT_Q = new Set(["state", "ts", "timestamp", "nonce"]);
const stripOrigin = (u) => {
  try {
    const x = new URL(u);
    for (const k of [...x.searchParams.keys()]) {
      if (REDACT_Q.has(k)) x.searchParams.set(k, "<redacted>");
    }
    return x.pathname + x.search;
  } catch { return u; }
};
const queryNames = (u) => { try { return [...new URL(u).searchParams.keys()]; } catch { return []; } };

const findSummary = (id) => summary[id] ?? Object.values(summary).find((e) => e.scenario_id.startsWith(id));

function findResultFile(id) {
  const dirs = ["evidence/results", "evidence/results/failures"];
  for (const d of dirs) {
    const full = join(root, d);
    if (!existsSync(full)) continue;
    for (const f of readdirSync(full)) {
      if (f.endsWith(".json") && f.startsWith(id) && f.includes(id)) {
        return { file: join(full, f), rel: `${d}/${f}`, archived: d.endsWith("failures") };
      }
    }
  }
  return null;
}

const scenarioFiles = readdirSync(join(root, "evidence/scenarios")).filter((f) => f.endsWith(".json"));
const index = [];

for (const sf of scenarioFiles) {
  const id = sf.replace(".json", "");
  const scenario = JSON.parse(readFileSync(join(root, "evidence/scenarios", sf), "utf8"));
  const m = meta[id] || {};
  const e = findSummary(id);
  const rf = findResultFile(id);
  const loaded = rf ? { r: JSON.parse(readFileSync(rf.file, "utf8")), ...rf } : null;

  const entry = {
    scenario_id: id,
    module: m.module ?? "未分类",
    page_url: scenario.start_url?.url ?? null,
    public_entry_evidence: m.public_entry_evidence ?? "未登记入口",
    tool_version: "rea-agents@6.10.1",
    run_mode: "capture-browser-scenario; headless Chromium; ephemeral tourist browser profile; public read-only; no write/payment/publish/login credentials",
    input_actions: (scenario.actions || []).map((a) => ({
      step_id: a.step_id,
      action: a.action,
      locator: a.locator ?? null,
      destination: a.destination ?? null,
      wait_until: a.wait_until ?? null,
      duration_ms: a.duration_ms ?? null,
    })),
    started_at: codes[id]?.started_at ?? null,
    status: m.status ?? "unknown",
    raw_evidence_paths: {
      scenario_input: `evidence/scenarios/${sf}`,
      result: rf?.rel ?? null,
    },
    observed_requests: [],
    observed_response_fields: [],
    conclusion: m.conclusion ?? "",
    anomalies: m.anomalies ?? "",
    limitations: m.limitations ?? "",
    pending: m.pending ?? "",
    login_boundary: m.login_boundary ?? "无",
  };

  for (const d of ["evidence/results", "evidence/results/failures"]) {
    const full = join(root, d);
    if (!existsSync(full)) continue;
    const f = readdirSync(full).find((x) => x.endsWith("_stderr.txt") && x.startsWith(id));
    if (f) { entry.raw_evidence_paths.stderr = `${d}/${f}`; break; }
  }

  if (e) {
    entry.evidence_id = e.evidence_id ?? null;
    entry.browser = e.browser ?? null;
    entry.final_url = e.final_url ?? null;
    entry.duration_ms = e.duration_ms ?? null;
    entry.completeness = e.completeness ?? null;
    entry.raw_evidence_paths.screenshot = e.screenshot?.path ?? null;
    entry.raw_evidence_paths.dom = e.dom?.path ?? null;
    entry.raw_evidence_paths.bodies = (e.bodies || []).map((b) => b.path);
    entry.observed_requests = (e.requests || []).map((a) => ({
      method: a.method,
      path: stripOrigin(a.url),
      query_parameter_names: queryNames(a.url),
      http_status: a.status,
      resource_type: a.resource_type,
    }));
    entry.observed_response_fields = (e.bodies || []).map((b) => ({
      url: stripOrigin(b.url),
      body_path: b.path,
      summary: b.summary,
    }));
    entry.step_summary = (e.steps || []).map((s) => ({ step_id: s.step_id, action: s.action, status: s.status, error: s.error }));
    const failedSteps = (e.steps || []).filter((s) => s.status === "failed" || s.status === "cancelled");
    if (failedSteps.length && entry.status === "success") entry.status = "failed";
  }

  index.push(entry);
}

// archived attempt records (retained failures not counted as scenario inputs)
const archived = summaryArr
  .filter((e) => e.archived)
  .map((e) => ({
    scenario_id: e.scenario_id,
    envelope_error: e.envelope_error ?? null,
    steps: (e.steps || []).map((s) => ({ step_id: s.step_id, action: s.action, status: s.status, error: s.error })),
    bodies: (e.bodies || []).map((b) => b.path),
    archived_result: `evidence/results/failures/${e.scenario_id}.json`,
  }));

const counts = index.reduce((acc, e) => { acc[e.status] = (acc[e.status] || 0) + 1; return acc; }, {});
const out = {
  tool: "rea-agents",
  tool_version: "6.10.1",
  target: "https://www.skillhub.cn/",
  run_date: "2026-11-23",
  boundary: "Tourist public read-only; no login, no write, no payment, no publish, no auth bypass; login-boundary branches stopped and recorded.",
  totals: {
    scenarios: index.length,
    by_status: counts,
    archived_attempts: archived.length,
  },
  scenarios: index,
  archived_attempts: archived,
};
writeFileSync(join(root, "scenario-index.json"), JSON.stringify(out, null, 2));
console.log("indexed", index.length, "scenarios;", JSON.stringify(counts), "archived:", archived.length);
