#!/usr/bin/env node
// Creates the slide folders slide/src/NN/ of the skeleton from the storyboard in content/outline.md: meta.json,
// markup.html (grey boxes with numbered beat markers), style.css, timeline.js (one beat per storyboard click).
// Never overwrites a file that exists, so it is safe to rerun after the content file gains a slide; --force
// rewrites the skeleton files of the slides given by --only (never use it on a slide whose files are already made).
//
// Usage: node engine/deck/scaffold.mjs [--only 03-10] [--force]
import fs from "node:fs";
import path from "node:path";
import { ROOT, parseRange } from "./build.mjs";
import { readContent } from "./content.mjs";

const a = process.argv.slice(2);
const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const only = parseRange(val("--only"));
const force = a.includes("--force");
const NN = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const KIND = { iso: "Isometric scene", table: "Table", diagram: "Diagram", chart: "Chart", text: "Text plate / board" };

const deck = JSON.parse(fs.readFileSync(path.join(ROOT, "slide", "src", "deck.json"), "utf8"));
const content = readContent(path.join(ROOT, deck.content));
if (content.problems.length) { console.log(content.problems.join("\n")); process.exit(1); }

let written = 0;
for (const s of content.slides) {
  if (only && !only.includes(s.n)) continue;
  const id = "s" + NN(s.n);
  const dir = path.join(ROOT, "slide", "src", NN(s.n));
  fs.mkdirSync(dir, { recursive: true });
  const put = (name, text) => {
    const f = path.join(dir, name);
    if (fs.existsSync(f) && !force) return;
    fs.writeFileSync(f, text);
    written++;
  };
  put("meta.json", JSON.stringify({ titleLines: s.title.length > 46 ? 2 : 1, density: "normal", footDrop: false }, null, 2) + "\n");
  const markers = s.beats.map((b) => `      <div class="sk-marker" id="${id}-m${b.k}"><span class="sk-n">${b.k}</span><span class="sk-t">${esc(b.label)}</span></div>`).join("\n");
  put("markup.html", `    <!-- Skeleton (storyboard): replace with the slide's real figure. Every id starts with ${id}-. -->
    <div class="sk-wrap">
      <div class="sk-visual"><div class="sk-kind">${KIND[s.kind]}</div><div class="sk-desc">${esc(s.visual)}</div></div>
      <div class="sk-row">
${markers}
      </div>
    </div>
`);
  put("style.css", `/* Rules of slide ${NN(s.n)} only. Every selector starts with #${id}. */\n`);
  const lines = [`// Skeleton: one grey marker per storyboard beat. Replace with the real motion.`,
    `// Scope: tl, beat, id. Write the slide in beat order; beat(k) opens click k. Every tween of a beat ends by its hold.`];
  s.beats.forEach((b, i) => {
    if (i === 0) lines.push(`tl.fromTo("#${id}-m1", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: ${+(b.motion - 0.4).toFixed(3)}, ease: "power2.out" }, 0.4);`);
    else lines.push(`beat(${b.k});`, `tl.fromTo("#${id}-m${b.k}", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: ${b.motion}, ease: "power2.out" });`);
  });
  put("timeline.js", lines.join("\n") + "\n");
}
console.log(`scaffold: ${content.slides.length} slides, ${written} file(s) written`);
