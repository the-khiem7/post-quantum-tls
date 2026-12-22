#!/usr/bin/env node
// Deck generator. Writes slide/index.html (the raw composition `present` reads) from:
//   content/outline.md        titles, sections, claims, notes: read, never pasted
//   slide/src/deck.json       deck-wide settings (speeds of the live playthrough, canvas)
//   slide/src/look.css        look B Ledger stylesheet (shared); slide/src/layout.css the 14 layouts, bar, band, key point
//   engine/deck/frame.mjs     chrome + layout skeleton of a slide (geometry: slide/src/layouts.mjs, text: the round 3 table of the outline)
//   slide/src/NN/             one folder per slide (see slide/src/README.md)
//   engine/deck/runtime.js    beats, live playthrough, slide(): shared runtime
// The holds are never typed: slide/src/NN/holds.json is written by derive-holds.mjs from the beats.
//
// Usage: node engine/deck/build.mjs [--only 03-10,12] [--out slide/.work/preview] [--derive]
//   --only    build only these slides (a range of slides); the island, starts and lengths cover just them
//   --out     folder for index.html; any folder other than slide/ is a preview and gets its own copy of assets/
//   --derive  tolerate a slide without holds.json (derive-holds.mjs uses it for the first measuring pass)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readContent } from "./content.mjs";
import { slideFrame, esc as escH } from "./frame.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "..", "..");
const SRC = path.join(ROOT, "slide", "src");
const NN = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Escapes a title or claim; a word joiner (U+2060) after each inner hyphen forbids a line break there, so a title never breaks inside "ML-DSA". */
const wrap = (s) => esc(s).replace(/([A-Za-z0-9])-(?=[A-Za-z0-9])/g, "$1-\u2060");
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "") : null);

/** "03-10,12" -> [3..10, 12] */
export function parseRange(spec, max = 999) {
  if (!spec) return null;
  const out = new Set();
  for (const part of String(spec).split(",")) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!m) throw new Error(`bad slide range "${part}"`);
    for (let n = +m[1]; n <= (m[2] ? +m[2] : +m[1]); n++) if (n <= max) out.add(n);
  }
  return [...out].sort((a, b) => a - b);
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b);
    else if (!fs.existsSync(b) || fs.statSync(a).mtimeMs > fs.statSync(b).mtimeMs || fs.statSync(a).size !== fs.statSync(b).size) fs.copyFileSync(a, b);
  }
}

export function build({ only = null, out = path.join(ROOT, "slide"), derive = false } = {}) {
  const deck = JSON.parse(read(path.join(SRC, "deck.json")));
  const content = readContent(path.join(ROOT, deck.content));
  const problems = [...content.problems];
  const total = content.slides.length;
  const wanted = only ?? content.slides.map((s) => s.n);

  const css = [read(path.join(SRC, "look.css")), read(path.join(SRC, "layout.css"))];
  const scripts = [];
  const lives = [];
  const sections = [];
  const island = { slides: [] };
  const report = [];
  let start = 0;

  for (const n of wanted) {
    const s = content.slides.find((x) => x.n === n);
    const dir = path.join(SRC, NN(n));
    if (!s) { problems.push(`slide ${n}: not in the content file`); continue; }
    if (!fs.existsSync(dir)) { problems.push(`slide ${NN(n)}: folder slide/src/${NN(n)}/ is missing (run node engine/deck/scaffold.mjs)`); continue; }
    if (fs.existsSync(path.join(dir, "gen.mjs"))) {
      // A slide's own generator writes markup.html, timeline.js, live.js beside itself.
      try { execFileSync(process.execPath, [path.join(dir, "gen.mjs")], { cwd: dir, stdio: "pipe" }); }
      catch (e) { problems.push(`slide ${NN(n)}: gen.mjs failed: ${String(e.stderr || e.message).split("\n").slice(0, 4).join(" | ")}`); continue; }
    }
    const meta = JSON.parse(read(path.join(dir, "meta.json")) ?? "{}");
    const id = "s" + NN(n);
    const holdsFile = read(path.join(dir, "holds.json"));
    let holds = holdsFile ? JSON.parse(holdsFile) : null;
    if (!holds) {
      if (!derive) problems.push(`slide ${NN(n)}: no holds.json (run node engine/deck/derive-holds.mjs --only ${NN(n)})`);
      holds = { holds: [1], duration: 1.5 };
    }
    const markup = read(path.join(dir, "markup.html")) ?? "";
    const side = read(path.join(dir, "side.html"));
    const timeline = read(path.join(dir, "timeline.js")) ?? "";
    const live = read(path.join(dir, "live.js"));
    const style = read(path.join(dir, "style.css"));
    if (!timeline.trim()) problems.push(`slide ${NN(n)}: timeline.js is empty`);
    if (style) css.push(`/* ---- ${id} ---- */\n${style}`);

    const f = slideFrame({ s, meta, total, id, parts: { markup, side } });
    const titleLines = meta.titleLines ?? (s.title.length > 46 ? 2 : 1);
    const claimLines = f.keyLines;
    const dur = holds.duration;
    sections.push(`<div id="${id}" class="${f.classes.join(" ")}" data-composition-id="${id}" data-start="${start}" data-duration="${dur}" data-label="${NN(n)} ${esc(s.short)}" data-width="${deck.width}" data-height="${deck.height}">
${f.html}
</div>`);
    scripts.push(`/* ---- ${id}: slide/src/${NN(n)}/timeline.js ---- */\nslide(${JSON.stringify(id)}, function (tl, beat, id) {\n${timeline}\n}, ${holdsFile ? JSON.stringify(holds.holds) : "null"});`);
    if (live && live.trim()) lives.push(`/* ---- ${id}: slide/src/${NN(n)}/live.js ---- */\nif (live) setTimeout(function () {\n${live}\n}, 0);`);

    const frags = holds.holds.map((h) => Math.round((start + h) * 1000) / 1000);
    const notes = s.notes || "";
    island.slides.push({ sceneId: id, fragments: frags, notes });
    report.push({ n, id, start, duration: dur, holds: holds.holds, titleLines, claimLines });
    start = Math.round((start + dur) * 1000) / 1000;
  }

  const islandJson = JSON.stringify(island, null, 2).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const runtime = read(path.join(HERE, "runtime.js"))
    .replace("__ENTRY_SPEED__", String(deck.live?.entrySpeed ?? 1)).replace("__STEP_SPEED__", String(deck.live?.stepSpeed ?? 1.5));
  const totalDur = start || 1;
  const html = `<!doctype html>
<!-- GENERATED by engine/deck/build.mjs. Edit slide/src/ and content/outline.md, never this file. -->
<html lang="${deck.lang ?? "en"}">
<head>
<meta charset="utf-8">
<title>${esc(deck.title)}</title>
<meta name="viewport" content="width=${deck.width}, height=${deck.height}">
<style>
${css.join("\n")}
</style>
</head>
<body>
<script type="application/hyperframes-slideshow+json">
${islandJson}
</script>
<div id="root" data-composition-id="root" data-root="true" data-start="0" data-duration="${totalDur}" data-width="${deck.width}" data-height="${deck.height}"></div>
${sections.join("\n")}
<script src="assets/vendor/gsap.min.js"></script>
<script>
${runtime}
${scripts.join("\n")}
var rootTl = gsap.timeline({ paused: true });
rootTl.to({}, { duration: ${totalDur} });
window.__timelines["root"] = rootTl;
${lives.join("\n")}
</script>
<script src="assets/vendor/hyperframe.runtime.min.js"></script>
</body>
</html>
`;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "index.html"), html);
  if (path.resolve(out) !== path.join(ROOT, "slide")) copyDir(path.join(ROOT, "slide", "assets"), path.join(out, "assets"));
  return { problems, report, out, total, totalDuration: totalDur };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const only = parseRange(val("--only"));
  const out = val("--out") ? path.resolve(val("--out")) : undefined;
  const r = build({ only, out, derive: a.includes("--derive") });
  for (const p of r.problems) console.log("PROBLEM " + p);
  const holds = r.report.reduce((x, s) => x + s.holds.length, 0);
  console.log(`build: ${r.report.length} slide(s), ${holds} holds, ${r.totalDuration}s -> ${path.relative(ROOT, r.out)}/index.html${r.problems.length ? `, ${r.problems.length} problem(s)` : ""}`);
  process.exitCode = r.problems.length ? 1 : 0;
}
