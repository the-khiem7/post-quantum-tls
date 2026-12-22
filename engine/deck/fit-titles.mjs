#!/usr/bin/env node
// Measures how many lines each title and each claim really wrap to (and how even the lines are) and, with --write, sets
// "titleLines" and "keyLines" (lines of the key-point line, 40 px, in the width it really has) in slide/src/NN/meta.json of the selected slides, so the header and the body are placed for the real
// line count. Reports titles of three lines or a last line under 60 percent of the longest: reword those in
// content/outline.md (a reworded title is a change to the word outline).
//
// Usage: node engine/deck/fit-titles.mjs [--only 03-10] [--write] [--chrome <path>]
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { build, parseRange, ROOT } from "./build.mjs";
import { findChrome } from "./chrome.mjs";

const a = process.argv.slice(2);
const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const only = parseRange(val("--only"));
const NN = (n) => String(n).padStart(2, "0");
const out = path.join(ROOT, "slide", ".work", "fit-titles");
const r = build({ only, out, derive: true });
const browser = await puppeteer.launch({ executablePath: findChrome(val("--chrome")), headless: "new", args: ["--allow-file-access-from-files"] });
let bad = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto("file:///" + path.join(out, "index.html").replace(/\\/g, "/"), { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.fonts.status === "loaded", { timeout: 30000 });
  const lines = await page.evaluate((ids) => ids.map((id) => {
    const el = document.getElementById(id + "-title");
    // measure with the header at rest: the entrance tween only moves it, the layout is the same
    const range = document.createRange();
    range.selectNodeContents(el);
    const rows = [];
    for (const q of range.getClientRects()) {
      const l = rows.find((x) => Math.abs(x.top - q.top) < 8);
      if (l) { l.left = Math.min(l.left, q.left); l.right = Math.max(l.right, q.right); } else rows.push({ top: q.top, left: q.left, right: q.right });
    }
    const cr = document.createRange();
    const kel = document.getElementById(id + "-key");
    if (kel) cr.selectNodeContents(kel);
    const cl = [];
    for (const q of cr.getClientRects()) if (!cl.some((y) => Math.abs(y - q.top) < 8)) cl.push(q.top);
    return { id, widths: rows.map((x) => Math.round(x.right - x.left)), claim: cl.length };
  }), r.report.map((s) => s.id));
  for (const s of r.report) {
    const w = lines.find((x) => x.id === s.id).widths;
    const ratio = w.length > 1 ? w[w.length - 1] / Math.max(...w) : 1;
    const claim = lines.find((x) => x.id === s.id).claim;
    const note = claim > 3 ? "REWORD key point: 4+ lines" : w.length > 2 ? "REWORD: 3+ lines" : ratio < 0.6 ? `REWORD: last line ${Math.round(ratio * 100)}% of the longest` : "";
    if (note) bad++;
    const file = path.join(ROOT, "slide", "src", NN(s.n), "meta.json");
    const meta = JSON.parse(fs.readFileSync(file, "utf8"));
    const want = Math.min(w.length, 2);
    const wantClaim = Math.max(claim, 1);
    const flag = (meta.titleLines !== want ? ` (meta.titleLines ${meta.titleLines} -> ${want})` : "") + ((meta.keyLines ?? 1) !== wantClaim ? ` (meta.keyLines ${meta.keyLines ?? "unset"} -> ${wantClaim})` : "");
    console.log(`${s.id} ${w.length} line(s) ${w.join("/")} px, claim ${claim} line(s)${flag}${note ? "  " + note : ""}`);
    if (a.includes("--write") && (meta.titleLines !== want || (meta.keyLines ?? 1) !== wantClaim)) { meta.titleLines = want; delete meta.claimLines; meta.keyLines = wantClaim; fs.writeFileSync(file, JSON.stringify(meta, null, 2) + "\n"); }
  }
} finally {
  await browser.close();
}
console.log(`fit-titles: ${r.report.length} slide(s), ${bad} title(s) to reword`);
