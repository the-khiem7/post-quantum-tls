#!/usr/bin/env node
// Layout audit of the assembled deck: each slide is seeked to its last hold (last fragment, or its mid-point
// without fragments) and measured in the browser. Reports, per slide:
//   title      - real line count against the slide's fcaj--t1 / fcaj--t2 class, and a last line much shorter
//                than the longest (an unbalanced wrap or a word left alone on the last line)
//   head-gap   - space between the title and the first visible content (overlap, or a loose empty band)
//   foot       - visible content reaching into the footer band, or off the 1920 x 1080 canvas
//   align-x    - two stacked elements whose centres almost line up (off by 5 to 40 px): meant to be centred
//   align-y    - two side-by-side elements whose middles almost line up (off by 5 to 24 px)
// The alignment checks are heuristics: every finding is a place to look at in the snapshot, not a verdict.
//
// Usage (the deck must be served, e.g. npm run present on port 3104):
//   node engine/skill/layout-audit.mjs [--only 03,04] [--url http://localhost:3104/composition/index.html] [--json out.json]
//   node engine/skill/layout-audit.mjs --deck slide/.work/b1      (a preview deck folder, opened from disk)
//   --chrome <path> or CHROME_PATH picks the browser; otherwise HYPERFRAMES_BROWSER_PATH, then the newest chrome-headless-shell
//   under %LOCALAPPDATA%/chrome-headless-shell or ~/.cache/puppeteer, then a local Chrome or Edge.
// Needs puppeteer-core, which the installed hyperframes package brings along.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const deckDir = val("--deck");
const url = deckDir ? pathToFileURL(path.resolve(deckDir, "index.html")).href : val("--url") ?? "http://localhost:3104/composition/index.html";
const only = val("--only")?.split(",").map((s) => "s" + s.trim().padStart(2, "0"));
const jsonOut = val("--json");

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
const browser = await puppeteer.launch({ executablePath, headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => window.__playerReady === true && document.fonts.status === "loaded", { timeout: 30000 });

const slides = await page.evaluate(() => {
  const island = JSON.parse(document.querySelector('script[type="application/hyperframes-slideshow+json"]').textContent);
  // The runtime removes data-duration once loaded, so a slide ends where the next one starts (the last one at the
  // deck length).
  const starts = island.slides.map((s) => +document.getElementById(s.sceneId).dataset.start);
  const total = window.__player.getDuration();
  return island.slides.map((s, i) => {
    const start = starts[i], end = i + 1 < starts.length ? starts[i + 1] : total;
    const at = s.fragments?.length ? s.fragments[s.fragments.length - 1] : start + (end - start) / 2;
    return { id: s.sceneId, at };
  });
});

const results = [];
for (const s of slides) {
  if (only && !only.includes(s.id)) continue;
  await page.evaluate((t) => window.__player.seek(t), s.at);
  await new Promise((r) => setTimeout(r, 250));
  const found = await page.evaluate((id) => {
    const out = [];
    const slide = document.getElementById(id);
    const opacityOf = (el) => { let o = 1; for (let e = el; e && e !== slide.parentElement; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden") return 0; o *= +cs.opacity; } return o; };
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && opacityOf(el) > 0.15; };
    const name = (el) => el.id ? "#" + el.id : el.tagName.toLowerCase() + (el.getAttribute("class") ? "." + String(el.getAttribute("class")).split(" ")[0] : "");

    const title = slide.querySelector(".fcaj-title");
    let titleBottom = null;
    if (title && title.textContent.trim()) {
      const range = document.createRange();
      range.selectNodeContents(title);
      const lines = [];
      for (const r of range.getClientRects()) {
        const l = lines.find((x) => Math.abs(x.top - r.top) < 8);
        if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); } else lines.push({ top: r.top, left: r.left, right: r.right });
      }
      const widths = lines.map((l) => l.right - l.left);
      const declared = slide.classList.contains("fcaj--t1") ? 1 : 2;
      if (lines.length !== declared) out.push(["title", `${lines.length} line(s) but the slide is laid out for ${declared}; set "titleLines": ${lines.length} or reword the title`]);
      if (lines.length > 2) out.push(["title", `${lines.length} lines: reword to one line or two`]);
      if (lines.length > 1) {
        const ratio = widths[widths.length - 1] / Math.max(...widths);
        if (ratio < 0.6) out.push(["title", `last line is ${Math.round(ratio * 100)}% of the longest: reword so the lines are even`]);
      }
      titleBottom = title.getBoundingClientRect().bottom;
    }

    const body = slide.querySelector(".fcaj-body") ?? slide;
    const els = [...body.querySelectorAll("*")].filter((e) => !e.closest(".fcaj-foot, .fcaj-head, .fcaj-bg, .fcaj-overlay, defs, clipPath, mask, pattern, marker") && visible(e));
    // What is on screen of an element: its box cut by every ancestor that clips its overflow (an svg clips by
    // default), so a zoomed scene cropped by its frame does not count as content in the footer.
    const clipped = (el) => {
      const r = el.getBoundingClientRect();
      let L = r.left, T = r.top, R = r.right, B = r.bottom;
      for (let p = el.parentElement; p && p !== slide; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (/hidden|clip/.test(cs.overflow + cs.overflowX + cs.overflowY)) {
          const q = p.getBoundingClientRect();
          L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom);
        }
      }
      return { left: L, top: T, right: R, bottom: B, width: R - L, height: B - T };
    };
    const rects = els.map((e) => ({ e, r: clipped(e) })).filter((x) => x.r.width > 1 && x.r.height > 1);
    // Content bounds come only from elements that paint something: a transparent wrapper or an SVG root as large
    // as the body would otherwise make the content look as if it started at the body top.
    const SHAPES = new Set(["path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "image", "use"]);
    const paints = (e) => {
      if (e instanceof SVGElement) return SHAPES.has(e.tagName);
      if (e.tagName === "IMG") return true;
      const cs = getComputedStyle(e);
      const ownText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      return ownText || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0 ||
        (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") || cs.backgroundImage !== "none";
    };
    const painted = rects.filter((x) => paints(x.e));
    if (painted.length) {
      const top = Math.min(...painted.map((x) => x.r.top));
      const bottom = Math.max(...painted.map((x) => x.r.bottom));
      if (titleBottom !== null) {
        const gap = Math.round(top - titleBottom);
        if (gap < 16) out.push(["head-gap", `content starts ${gap} px under the title (overlap or too tight)`]);
        if (gap > 110) out.push(["head-gap", `${gap} px empty band under the title: move the content up (lower bodyTop) or grow it`]);
      }
      const footTop = 983 + (parseFloat(getComputedStyle(slide).getPropertyValue("--fcaj-foot-drop")) || 0);
      const low = painted.filter((x) => x.r.bottom > footTop - 6 && x.r.width < 1900);
      if (low.length) out.push(["foot", `reaches y ${Math.round(bottom)} into the footer band (top ${footTop}): ${low.slice(0, 3).map((x) => name(x.e)).join(", ")}`]);
      const off = painted.filter((x) => x.r.left < -1 || x.r.right > 1921 || x.r.top < -1 || x.r.bottom > 1081);
      if (off.length) out.push(["foot", `off the canvas: ${off.slice(0, 3).map((x) => name(x.e)).join(", ")}`]);
    }

    // Alignment candidates: leaf-like blocks only (text blocks, images, icons, boxes with their own border or fill).
    const isBlock = (e) => {
      const cs = getComputedStyle(e);
      if (e.tagName === "IMG" || e.tagName === "image" || e.tagName === "text") return true;
      if (e instanceof SVGElement) return false;
      const ownText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const boxed = parseFloat(cs.borderTopWidth) > 0 || (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") || cs.backgroundImage !== "none";
      return ownText || boxed;
    };
    const blocks = rects.filter((x) => isBlock(x.e) && x.r.width < 1200 && x.r.height < 700);
    const seen = new Set();
    for (let i = 0; i < blocks.length; i++) for (let j = 0; j < blocks.length; j++) {
      if (i === j) continue;
      const a = blocks[i], b = blocks[j];
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const ca = (a.r.left + a.r.right) / 2, cb = (b.r.left + b.r.right) / 2;
      const ma = (a.r.top + a.r.bottom) / 2, mb = (b.r.top + b.r.bottom) / 2;
      const overlapX = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const overlapY = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      const vGap = b.r.top - a.r.bottom;
      if (vGap >= -2 && vGap < 140 && overlapX > 0.5 * Math.min(a.r.width, b.r.width)) {
        const d = Math.round(cb - ca);
        const key = "x" + name(a.e) + name(b.e);
        if (Math.abs(d) >= 5 && Math.abs(d) <= 40 && !seen.has(key)) { seen.add(key); out.push(["align-x", `${name(b.e)} centre is ${d > 0 ? "+" : ""}${d} px from ${name(a.e)} above it`]); }
      }
      const hGap = b.r.left - a.r.right;
      if (hGap >= -2 && hGap < 160 && overlapY > 0.5 * Math.min(a.r.height, b.r.height)) {
        const d = Math.round(mb - ma);
        const key = "y" + name(a.e) + name(b.e);
        if (Math.abs(d) >= 5 && Math.abs(d) <= 24 && !seen.has(key)) { seen.add(key); out.push(["align-y", `${name(b.e)} middle is ${d > 0 ? "+" : ""}${d} px from ${name(a.e)} left of it`]); }
      }
    }
    return out;
  }, s.id);
  results.push({ slide: s.id, at: s.at, findings: found.map(([kind, text]) => ({ kind, text })) });
  for (const [kind, text] of found) console.log(`${s.id} @${s.at}s ${kind.padEnd(8)} ${text}`);
  if (!found.length) console.log(`${s.id} @${s.at}s ok`);
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(results, null, 2));
await browser.close();
