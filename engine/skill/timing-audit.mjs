#!/usr/bin/env node
// Click-timing audit of the assembled deck. The slideshow never plays a slide: entering it seeks to its first
// fragment (or to the slide's mid-point when it has none), each Next seeks to the next fragment, and the Next
// after the last fragment leaves the slide. Each of those seek targets is a hold: the frame the audience looks at
// while the presenter talks. This script reads every slide's timeline and its holds and reports, per slide:
//   midair  - a tween still running at a hold: the motion freezes half-way until the next click
//   cut     - a tween that starts after the last hold: nobody ever sees it, the next click changes slide
//   empty   - the first hold shows no content beyond the background and the header, or fewer than 10 elements and
//             under a quarter of what the last hold shows: the slide looks blank on arrival and needs a click
//   stale   - the deck was built with other holds than the beats measure now: run derive-holds.mjs
//   fade    - content that appeared during a click's window is gone again at its hold: the audience never got a
//             hold on it (content already held at the previous stop may leave; that is a scene change, and a
//             mark under 48 x 48 px such as a packet may vanish at its destination)
//   bundle  - one click's window holds several beats separated by idle gaps: they play back to back
//   long    - one click's window moves for longer than the budget: the presenter waits on the motion
// Usage: node engine/skill/timing-audit.mjs [--deck slide] [--only 03,04] [--json out.json] [--gap 0.5] [--budget 2.4]
//   --chrome <path> or CHROME_PATH picks the browser; otherwise HYPERFRAMES_BROWSER_PATH, then the newest chrome-headless-shell
//   under %LOCALAPPDATA%/chrome-headless-shell or ~/.cache/puppeteer, then a local Chrome or Edge.
// Exit code 1 when any midair, cut, empty, stale or fade finding exists.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const deckDir = val("--deck") ?? "slide";
const url = pathToFileURL(path.resolve(deckDir, "index.html")).href;
const only = val("--only")?.split(",").map((s) => "s" + s.trim().padStart(2, "0"));
const jsonOut = val("--json");
const GAP = Number(val("--gap") ?? 0.5);
const BUDGET = Number(val("--budget") ?? 2.4);
let speeds = { entrySpeed: 1, stepSpeed: 1.5 }; // the same defaults as assemble.mjs
// Speeds live in the source deck.json; a preview deck under slide/.work has no src folder of its own.
for (const d of [path.resolve(deckDir, "src"), path.resolve("slide", "src")]) {
  try { speeds = { ...speeds, ...JSON.parse(fs.readFileSync(path.join(d, "deck.json"), "utf8")).live }; break; } catch {}
}

// chrome-headless-shell comes first: it renders like Chrome and gives the same audit findings at about a third less memory.
const shellRoots = [process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "chrome-headless-shell"), path.join(os.homedir(), ".cache", "puppeteer")];
const findShell = () => {
  for (const root of shellRoots) {
    const dir = root && path.join(root, "chrome-headless-shell");
    if (!dir || !fs.existsSync(dir)) continue;
    const versions = fs.readdirSync(dir).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    for (const v of versions) for (const sub of fs.readdirSync(path.join(dir, v))) for (const exe of ["chrome-headless-shell.exe", "chrome-headless-shell"]) {
      const p = path.join(dir, v, sub, exe);
      if (fs.existsSync(p)) return p;
    }
  }
};
const chromeCandidates = [
  val("--chrome"), process.env.CHROME_PATH, process.env.HYPERFRAMES_BROWSER_PATH, findShell(),
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
];
const executablePath = chromeCandidates.find((p) => p && fs.existsSync(p));
if (!executablePath) throw new Error("no browser found: install chrome-headless-shell, pass --chrome <path> or set CHROME_PATH");
const browser = await puppeteer.launch({ executablePath, headless: "new", args: ["--allow-file-access-from-files"] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => window.__playerReady === true, { timeout: 30000 });

const slides = await page.evaluate(() => {
  const island = JSON.parse(document.querySelector('script[type="application/hyperframes-slideshow+json"]').textContent);
  const starts = island.slides.map((s) => +document.getElementById(s.sceneId).dataset.start);
  const total = window.__player.getDuration();
  return island.slides.map((s, i) => {
    const start = starts[i], end = i + 1 < starts.length ? starts[i + 1] : total, dur = end - start;
    // The runtime's own rule: fragments when present, otherwise the mid-point of the slide.
    const holds = s.fragments?.length ? s.fragments.map((f) => f - start) : [dur / 2];
    const tl = window.__timelines[s.sceneId];
    const tweens = [];
    const walk = (t, off) => t.getChildren(false, true, true).forEach((c) => {
      const st = off + c.startTime();
      if (c.getChildren) { walk(c, st); return; }
      const d = c.totalDuration();
      if (st <= 0.001 && d >= dur * 0.9) return; // background settle and length spacer
      if (d > dur * 2) return; // an ambient loop is not a beat
      const tg = c.targets().map((x) => (x && x.id ? "#" + x.id : typeof x === "string" ? x : x && x.tagName ? x.tagName.toLowerCase() + (x.getAttribute("class") ? "." + String(x.getAttribute("class")).split(" ")[0] : "") : "?"));
      tweens.push({ s: +st.toFixed(3), e: +(st + d).toFixed(3), what: [...new Set(tg)].slice(0, 2).join(",") + (tg.length > 2 ? ` +${tg.length - 2}` : "") });
    });
    walk(tl, 0);
    const measured = window.__holds?.[s.sceneId]?.holds ?? null;
    return { id: s.sceneId, start, dur: +dur.toFixed(3), holds: holds.map((h) => +h.toFixed(3)), measured, tweens };
  });
});

// Count the content a viewer sees at deck time t: painted leaf elements of the slide, without the background and
// the header (kicker, title, footer), whose opacity chain is above 0.15.
const visibleAt = (id, t) => page.evaluate(async (id, t) => {
  window.__player.seek(t);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const slide = document.getElementById(id);
  const skip = (el) => el.closest(`#${id}-bg, .fcaj-bg, .fcaj-head, .fcaj-foot, .fcaj-stripe, .fcaj-logo, .fcaj-page, .fcaj-copy, .fcaj-overlay`);
  const op = (el) => { let o = 1; for (let e = el; e && e !== slide.parentElement; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden") return 0; o *= +cs.opacity; } return o; };
  const keys = [];
  slide.querySelectorAll("*").forEach((el, i) => {
    if (el.children.length && !(el instanceof SVGTextElement)) return;
    if (skip(el)) return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.right < 0 || r.left > 1920 || r.bottom < 0 || r.top > 1080) return;
    // A mark under 48 x 48 px (a packet, a ping) is motion, not content: tagged so the fade check skips it.
    if (op(el) > 0.15) keys.push((el.id || el.tagName + ":" + i) + (r.width * r.height < 2304 ? "~mark" : ""));
  });
  return keys;
}, id, t);

const results = [];
for (const s of slides) {
  if (only && !only.includes(s.id)) continue;
  const f = [];
  const H = s.holds;
  const last = H[H.length - 1];
  if (s.measured && JSON.stringify(s.measured) !== JSON.stringify(H)) f.push({ kind: "stale", at: 0, msg: `deck holds ${H.join(", ")} but the beats measure ${s.measured.join(", ")}` });
  for (const w of s.tweens) for (const h of H) if (w.s < h - 0.05 && w.e > h + 0.05) f.push({ kind: "midair", at: h, msg: `${w.what} runs ${w.s}-${w.e}s across the hold at ${h}s` });
  for (const w of s.tweens) if (w.s >= last + 0.05) f.push({ kind: "cut", at: w.s, msg: `${w.what} starts at ${w.s}s, after the last hold ${last}s` });

  // Windows: entry [0, H0], then (H[i-1], H[i]].
  for (let i = 0; i < H.length; i++) {
    const a = i ? H[i - 1] : 0, b = H[i];
    const iv = s.tweens.filter((w) => w.e > a + 0.01 && w.s < b - 0.01).map((w) => [Math.max(w.s, a), Math.min(w.e, b)]).sort((x, y) => x[0] - y[0]);
    const clusters = [];
    for (const [x, y] of iv) { const c = clusters[clusters.length - 1]; if (c && x - c[1] < GAP) c[1] = Math.max(c[1], y); else clusters.push([x, y]); }
    const label = i ? `click ${i}` : "entry";
    if (clusters.length > 1) f.push({ kind: "bundle", at: b, msg: `${label} (${a}-${b}s) plays ${clusters.length} beats: ${clusters.map((c) => c.map((v) => +v.toFixed(2)).join("-")).join(", ")}` });
    if (clusters.length) {
      const moving = (clusters[clusters.length - 1][1] - clusters[0][0]) / (i ? speeds.stepSpeed : speeds.entrySpeed);
      if (moving > BUDGET) f.push({ kind: "long", at: b, msg: `${label} moves for ${moving.toFixed(2)}s live (budget ${BUDGET}s)` });
    }
  }

  // DOM: what is on screen at each hold, and what appeared during the window before it.
  let prevHold = new Set(), r0 = 0;
  for (let i = 0; i < H.length; i++) {
    const a = i ? H[i - 1] : 0, b = H[i];
    const peak = new Set();
    for (let t = a + 0.25; t < b - 0.05; t += 0.25) for (const k of await visibleAt(s.id, s.start + t)) if (!prevHold.has(k)) peak.add(k);
    const atHold = new Set(await visibleAt(s.id, s.start + b));
    if (i === 0) r0 = atHold.size;
    if (i === 0 && atHold.size === 0) f.push({ kind: "empty", at: b, msg: `the entry hold at ${b}s shows only the background and the header` });
    if (i === H.length - 1 && H.length > 1 && r0 > 0 && r0 < 10 && r0 < atHold.size / 4) f.push({ kind: "empty", at: H[0], msg: `the entry hold at ${H[0]}s shows ${r0} elements, the last hold ${atHold.size}: arrival looks blank` });
    const lost = [...peak].filter((k) => !atHold.has(k) && !k.endsWith("~mark"));
    if (lost.length && lost.length >= Math.max(2, peak.size * 0.3)) f.push({ kind: "fade", at: b, msg: `${lost.length} of ${peak.size} elements that appeared after the previous hold are gone at the hold ${b}s (e.g. ${lost.slice(0, 3).join(", ")})` });
    prevHold = atHold;
  }
  results.push({ id: s.id, dur: s.dur, holds: H, entryVisible: r0, findings: f });
}
await browser.close();

let hard = 0;
for (const r of results) {
  const n = r.findings.length;
  console.log(`${r.id}  ${r.dur}s  holds ${r.holds.join(", ")}  entry shows ${r.entryVisible}  ${n ? n + " finding(s)" : "ok"}`);
  for (const x of r.findings) { console.log(`  ${x.kind.padEnd(6)} ${x.msg}`); if (["midair", "cut", "empty", "stale", "fade"].includes(x.kind)) hard++; }
}
const by = {};
for (const r of results) for (const x of r.findings) by[x.kind] = (by[x.kind] ?? 0) + 1;
console.log(`\ntiming-audit: ${results.length} slides, ${JSON.stringify(by)}`);
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(results, null, 2));
process.exitCode = hard ? 1 : 0;
