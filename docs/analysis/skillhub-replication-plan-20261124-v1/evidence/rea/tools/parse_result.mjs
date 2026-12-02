// Parse a REA browser-scenario result JSON into a compact review summary.
// Usage: node tools/parse_result.mjs <result.json> [--json]
import { readFileSync } from "node:fs";

const file = process.argv[2];
const asJson = process.argv.includes("--json");
const r = JSON.parse(readFileSync(file, "utf8"));
const nr = r.normalized_result || {};

const steps = (nr.steps || []).map((s) => ({
  step_id: s.step_id,
  action: s.action,
  status: s.status,
  elapsed_ms: s.elapsed_ms,
  error: s.error ? String(s.error).slice(0, 300) : null,
}));

const items = (nr.events?.items) || [];
const api = [];
const bodies = [];
const urlByTx = {};
for (const it of items) {
  if (it.kind === "request") {
    const u = it.url?.url || "";
    urlByTx[it.transaction_id] = u;
    if (/^https?:\/\/(www\.)?skillhub\.cn\/api\//.test(u) || u.includes("/api/")) {
      api.push({ method: it.method, url: u, resource_type: it.resource_type, transaction_id: it.transaction_id });
    }
  }
  if (it.kind === "network-content" && it.phase === "response" && it.body?.state === "captured") {
    let decoded = null;
    try {
      const buf = Buffer.from(it.body.content, it.body.encoding === "base64" ? "base64" : "utf8");
      const txt = buf.toString("utf8");
      try { decoded = JSON.parse(txt); } catch { decoded = { text_preview: txt.slice(0, 200) }; }
    } catch { decoded = null; }
    bodies.push({
      transaction_id: it.transaction_id,
      url: urlByTx[it.transaction_id] || null,
      json: decoded,
    });
  }
}

// map response status per transaction
const statusByTx = {};
for (const it of items) {
  if (it.kind === "response" && it.transaction_id) statusByTx[it.transaction_id] = it.status;
}
for (const a of api) a.status = statusByTx[a.transaction_id] ?? null;

// DOM from last step artifact
function domText() {
  for (const s of [...(nr.steps || [])].reverse()) {
    const d = s.artifacts?.dom;
    if (d?.state === "captured" && d.value?.text) return d.value.text;
  }
  return null;
}
const dom = domText();
let headings = [], links = [], title = "";
if (dom) {
  title = (dom.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  headings = [...dom.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/g)].map((m) => m[1].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 20);
  links = [...new Map([...dom.matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [`${m[1]}|${m[2].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()}`, m[1]]))].map(([k, href]) => ({ href, text: k.split("|")[1].slice(0, 50) }));
}

const errors = items.filter((i) => i.kind === "console" && /error|warn/i.test(String(i.level || i.type || "")));
const pageErrors = items.filter((i) => i.kind === "page-errors" || i.event === "pageerror");

function bodySummary(b) {
  const j = b.json;
  if (j == null) return { url: b.url, parsed: false };
  if (Array.isArray(j)) return { url: b.url, array_length: j.length, first_keys: j[0] && typeof j[0] === "object" ? Object.keys(j[0]).slice(0, 15) : null };
  if (typeof j === "object") {
    const top = Object.keys(j);
    const data = j.data ?? j;
    let inner = null;
    if (data && typeof data === "object" && !Array.isArray(data)) inner = Object.keys(data).slice(0, 15);
    return { url: b.url, top_keys: top, inner_keys: inner, total: data?.total ?? j.total ?? null };
  }
  return { url: b.url, scalar: String(j).slice(0, 80) };
}

const lastUrl = [...steps].reverse().find((s) => s.after_url?.url)?.after_url?.url ?? null;

const summary = {
  evidence_id: r.evidence_id,
  provider: r.provider?.version,
  browser: nr.browser,
  final_url: lastUrl,
  completeness: nr.completeness,
  steps,
  api_requests: api,
  network_bodies: bodies.map(bodySummary),
  dom: { title, headings, link_count: links.length, links: links.slice(0, 60) },
  console_errors: errors.length,
  page_errors: pageErrors.length,
  limitations: nr.limitations,
};

if (asJson) console.log(JSON.stringify(summary, null, 2));
else {
  console.log("evidence_id:", summary.evidence_id);
  console.log("browser:", JSON.stringify(summary.browser));
  console.log("final_url:", summary.final_url);
  console.log("completeness:", JSON.stringify(summary.completeness));
  console.log("steps:", steps.map((s) => `${s.step_id}:${s.status}`).join(", "));
  for (const s of steps) if (s.error) console.log("  ERR", s.step_id, s.error);
  console.log("\nAPI requests:");
  for (const a of api) console.log(`  ${a.method} ${a.status ?? "?"} ${a.url}`);
  console.log("\nResponse bodies:");
  for (const b of summary.network_bodies) console.log("  " + JSON.stringify(b));
  console.log("\nDOM title:", summary.dom.title);
  console.log("headings:", summary.dom.headings.join(" / "));
  console.log("links:", summary.dom.link_count);
  for (const l of summary.dom.links) console.log(`  ${l.href} :: ${l.text}`);
  console.log("\nconsole_errors:", summary.console_errors, "page_errors:", summary.page_errors);
}
