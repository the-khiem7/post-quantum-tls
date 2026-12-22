#!/usr/bin/env node
// Writes slide/src/text.json (GENERATED, committed, never typed) from the round 3 mapping table in content/outline.md
// ("#### Mapping of the 52 slides" and "#### Section openers"), and with --meta fills the layout fields that are still
// missing from slide/src/NN/meta.json (layout, text, marker, opener, form, built). A field that is already there is kept,
// so a slide can be moved between groups by editing meta.json.
//
// text.json: { "<n>": { section, marker, layout, form, text, keyPoint, labels: [{ n, text }], opener: "question" | null } }
//   build.mjs reads the same table through content.mjs; text.json is the inspectable copy for gen.mjs files and reviews.
//
// Usage: node engine/deck/text.mjs [--meta] [--check]    (--check: exit 1 when text.json is out of date)
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./build.mjs";
import { readContent } from "./content.mjs";

const a = process.argv.slice(2);
const NN = (n) => String(n).padStart(2, "0");
const deck = JSON.parse(fs.readFileSync(path.join(ROOT, "slide", "src", "deck.json"), "utf8"));
const content = readContent(path.join(ROOT, deck.content));
const out = {};
for (const s of content.slides) {
  const l = s.layoutSpec;
  if (!l) { console.log(`slide ${s.n}: no row in the round 3 mapping table`); process.exitCode = 1; continue; }
  out[s.n] = { section: l.section, marker: s.opener ? "band" : l.marker, layout: l.layout, form: l.form, text: l.text, keyPoint: l.keyPoint, labels: l.labels, opener: s.opener ?? null };
}
const file = path.join(ROOT, "slide", "src", "text.json");
const next = JSON.stringify(out, null, 1) + "\n";
const prev = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
if (a.includes("--check")) { console.log(prev === next ? "text.json is current" : "text.json is OUT OF DATE: run node engine/deck/text.mjs"); process.exitCode = prev === next && !process.exitCode ? 0 : 1; }
else if (prev !== next) { fs.writeFileSync(file, next); console.log("text.json written"); }
else console.log("text.json unchanged");

if (a.includes("--meta")) {
  let n = 0;
  for (const s of content.slides) {
    const t = out[s.n];
    const f = path.join(ROOT, "slide", "src", NN(s.n), "meta.json");
    if (!t || !fs.existsSync(f)) continue;
    const meta = JSON.parse(fs.readFileSync(f, "utf8"));
    const want = { layout: t.layout, text: t.text, marker: t.marker, opener: !!t.opener, form: t.form || undefined, built: false };
    let changed = false;
    for (const [k, v] of Object.entries(want)) if (v !== undefined && !(k in meta)) { meta[k] = v; changed = true; }
    if (changed) { fs.writeFileSync(f, JSON.stringify(meta, null, 2) + "\n"); n++; }
  }
  console.log(`meta.json: ${n} file(s) filled`);
}
