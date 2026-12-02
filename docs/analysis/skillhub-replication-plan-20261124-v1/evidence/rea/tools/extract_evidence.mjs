// Extract retained REA evidence: screenshots, DOM, API bodies and request/response summaries.
// Read-only against evidence/results; writes evidence/screenshots, evidence/network/dom,
// evidence/network/bodies, and evidence/extracted-summary.json.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const resultsDir = join(root, "evidence/results");
const failuresDir = join(resultsDir, "failures");
const shotDir = join(root, "evidence/screenshots");
const domDir = join(root, "evidence/network/dom");
const bodyDir = join(root, "evidence/network/bodies");
for (const d of [shotDir, domDir, bodyDir]) mkdirSync(d, { recursive: true });

const slug = (url) => {
  try {
    const u = new URL(url);
    const seg = u.pathname.replace(/^\/+/, "").replace(/[^a-zA-Z0-9]+/g, "_").slice(0, 60);
    const q = [...u.searchParams.keys()].join("_").slice(0, 30);
    return seg + (q ? "_" + q : "");
  } catch { return "unknown"; }
};

const isApi = (u) => /(^|\.)skillhub\.cn\/api\//.test(u);
const TRACKING = /beacon|tea|rumt|aegis|google|cloudcache|qcloud\/main|rainbow|fonts\./i;

function lastDom(steps) {
  for (const s of [...steps].reverse()) {
    const d = s.artifacts?.dom;
    if (d?.state === "captured" && d.value?.text) return { text: d.value.text, sha256: d.value.sha256, bytes: d.value.bytes };
  }
  return null;
}

function bodySummary(j) {
  if (j == null) return { parsed: false };
  if (Array.isArray(j)) return { kind: "array", length: j.length, first_keys: j[0] && typeof j[0] === "object" ? Object.keys(j[0]).slice(0, 20) : null };
  if (typeof j === "object") {
    const top = Object.keys(j);
    const data = j.data ?? j;
    let inner = null, total = null;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      inner = Object.keys(data).slice(0, 20);
      total = data.total ?? j.total ?? null;
      if (Array.isArray(data.items)) inner = [...inner, `items[${data.items.length}]`];
      if (Array.isArray(data.skills)) inner = [...inner, `skills[${data.skills.length}]`];
    }
    return { kind: "object", top_keys: top, inner_keys: inner, total };
  }
  return { kind: "scalar", value: String(j).slice(0, 80) };
}

const summary = [];
const files = readdirSync(resultsDir).filter((f) => f.endsWith("_result.json"))
  .map((f) => ({ file: f, dir: resultsDir, archived: false }));
if (existsSync(failuresDir)) {
  for (const f of readdirSync(failuresDir).filter((x) => x.endsWith(".json"))) {
    files.push({ file: f, dir: failuresDir, archived: true });
  }
}

for (const { file, dir, archived } of files) {
  const id = file.replace(/(_result)?\.json$/, "");
  const r = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const entry = { scenario_id: id, archived, envelope_error: r.error ? { code: r.error.code, message: r.error.message } : null };

  if (r.error) { summary.push(entry); continue; }

  const nr = r.normalized_result;
  entry.evidence_id = r.evidence_id;
  entry.provider_version = r.provider?.version ?? null;
  entry.browser = nr.browser ?? null;
  entry.duration_ms = nr.duration_ms ?? null;
  entry.final_url = [...(nr.steps || [])].map((s) => s.after_url?.url).filter(Boolean).pop() ?? null;
  entry.completeness = nr.completeness ?? null;
  entry.steps = (nr.steps || []).map((s) => ({ step_id: s.step_id, action: s.action, status: s.status, elapsed_ms: s.elapsed_ms, error: s.error ? String(s.error).slice(0, 400) : null }));

  // screenshot
  const shotStep = [...(nr.steps || [])].reverse().find((s) => s.artifacts?.screenshot?.state === "captured");
  if (shotStep) {
    const v = shotStep.artifacts.screenshot.value;
    writeFileSync(join(shotDir, `${id}.png`), Buffer.from(v.data_base64, "base64"));
    entry.screenshot = { path: `evidence/screenshots/${id}.png`, bytes: v.bytes, sha256: v.sha256 };
  }

  // DOM
  const dom = lastDom(nr.steps || []);
  if (dom) {
    writeFileSync(join(domDir, `${id}.html`), dom.text);
    entry.dom = { path: `evidence/network/dom/${id}.html`, bytes: dom.bytes, sha256: dom.sha256 };
    const title = (dom.text.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
    entry.title = title;
  }

  // network
  const items = nr.events?.items || [];
  const urlByTx = {};
  const statusByTx = {};
  const requests = [];
  const bodies = [];
  for (const it of items) {
    if (it.kind === "request") {
      urlByTx[it.transaction_id] = it.url?.url || "";
      if (isApi(it.url?.url || "")) requests.push({ method: it.method, url: it.url.url, resource_type: it.resource_type, transaction_id: it.transaction_id });
    } else if (it.kind === "response" && it.transaction_id) {
      statusByTx[it.transaction_id] = it.status;
    } else if (it.kind === "network-content" && it.phase === "response" && it.body?.state === "captured") {
      const u = urlByTx[it.transaction_id];
      if (u && isApi(u) && !TRACKING.test(u)) {
        let j = null;
        try { j = JSON.parse(Buffer.from(it.body.content, "base64").toString("utf8")); } catch { j = { text_preview: Buffer.from(it.body.content, "base64").toString("utf8").slice(0, 200) }; }
        // hygiene: mask one-time login state / CSRF parameters in retained public bodies
        if (j && typeof j === "object" && !Array.isArray(j)) {
          if (typeof j.state === "string") j.state = "<redacted>";
          if (typeof j.authUrl === "string") j.authUrl = j.authUrl.replace(/([?&]state=)[^&#]*/g, "$1<redacted>");
        }
        const slugged = `${id}__${slug(u)}`;
        writeFileSync(join(bodyDir, `${slugged}.json`), JSON.stringify(j, null, 2));
        bodies.push({ url: u, path: `evidence/network/bodies/${slugged}.json`, summary: bodySummary(j) });
      }
    }
  }
  for (const a of requests) a.status = statusByTx[a.transaction_id] ?? null;
  entry.requests = requests;
  entry.bodies = bodies;

  // console / page errors
  entry.console_errors = items.filter((i) => i.kind === "console" && /error/i.test(String(i.level || i.type || ""))).length;
  entry.page_errors = items.filter((i) => i.kind === "page-errors" || i.event === "pageerror").map((i) => String(i.message || i.error || "").slice(0, 200));

  summary.push(entry);
}

writeFileSync(join(root, "evidence/extracted-summary.json"), JSON.stringify(summary, null, 2));
console.log(`extracted ${summary.length} scenarios; screenshots: ${readdirSync(shotDir).length}; dom: ${readdirSync(domDir).length}; bodies: ${readdirSync(bodyDir).length}`);
