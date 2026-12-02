// Hygiene pass: mask one-time login state / timestamp parameters retained in evidence.
// Does not touch header values (REA stores header_names only, not values).
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dirs = ["evidence/results", "evidence/results/failures", "evidence/network/dom", "evidence/network/bodies"];
const exts = [".json", ".html"];

const redact = (text) =>
  text
    .replace(/([?&](?:amp;)?state=)[^&"#]*/g, "$1<redacted>")
    .replace(/("state":\s*")st_[^"]*(")/g, "$1<redacted>$2")
    .replace(/([?&](?:amp;)?ts=)[^&"#]*/g, "$1<redacted>");

let files = 0;
for (const d of dirs) {
  const full = join(root, d);
  if (!existsSync(full)) continue;
  for (const f of readdirSync(full).filter((x) => exts.some((e) => x.endsWith(e)))) {
    const p = join(full, f);
    const before = readFileSync(p, "utf8");
    const after = redact(before);
    if (after !== before) { writeFileSync(p, after); files++; }
  }
}
console.log("sanitized files:", files);
