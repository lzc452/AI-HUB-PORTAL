// Generate consistent REA capture scenario inputs for this round.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scDir = join(root, "evidence/scenarios");
mkdirSync(scDir, { recursive: true });

const BROWSER = { mode: "launch", executable_path: "/usr/local/bin/browser", headless: true };
const env = (w = 1280, h = 720) => ({
  viewport: { width: w, height: h, device_scale_factor: 1 },
  locale: "zh-CN",
  timezone: "Asia/Shanghai",
  color_scheme: "light",
  reduced_motion: "reduce",
  service_workers: "block",
});
const capture = {
  at_end: ["url", "dom", "accessibility"],
  events: ["network", "console", "page-errors"],
  network: { request_body: false, response_body: true, header_values: false },
};

function waitMain(timeout = 25000) {
  // `#app` resolves to a single node; some CSR zones render two <main> elements
  // (layout shell + zone body), which trips Playwright strict mode on `#app main`.
  return { step_id: "waitApp", action: "wait_for", locator: { kind: "css", selector: "#app" }, state: "visible", timeout_ms: timeout };
}
function settle(ms = 3000) {
  return { step_id: "settle", action: "wait_for_timeout", duration_ms: ms };
}

// capture-only: id, url, viewport
const captureOnly = [
  ["n4_enterprise_zone", "https://www.skillhub.cn/enterprise-zone", 1280, 720],
  ["n6_skillpay", "https://www.skillhub.cn/skillpay", 1280, 720],
  ["n7_soul", "https://www.skillhub.cn/soul", 1280, 720],
  ["n8_contest", "https://www.skillhub.cn/contest", 1280, 720],
  ["n9_contest_skills", "https://www.skillhub.cn/contest/skills", 1280, 720],
  ["n10_contest_winners", "https://www.skillhub.cn/contest/winners", 1280, 720],
  ["n11_hermes", "https://www.skillhub.cn/hermes", 1280, 720],
  ["n12_skills_list", "https://www.skillhub.cn/skills", 1280, 720],
  ["n13_detail_segments", "https://www.skillhub.cn/skills/zcwl/multi-search-engine", 1280, 720],
  ["n15_area_featured", "https://www.skillhub.cn/areas/featured", 1280, 720],
  ["n14a_about", "https://www.skillhub.cn/about", 1280, 720],
  ["n14b_updates", "https://www.skillhub.cn/updates", 1280, 720],
  ["n14c_docs_signature", "https://www.skillhub.cn/docs/verify-signature", 1280, 720],
];

for (const [id, url, w, h] of captureOnly) {
  const scenario = {
    browser: BROWSER,
    start_url: { url },
    environment: env(w, h),
    actions: [waitMain(), settle()],
    capture,
    command_timeout_ms: 90000,
  };
  writeFileSync(join(scDir, `${id}.json`), JSON.stringify(scenario, null, 2) + "\n");
  console.log("wrote", id);
}


