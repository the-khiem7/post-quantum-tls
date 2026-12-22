#!/usr/bin/env node
// Derive step: the holds come from the beats, never from typed times. Builds the deck, loads it in headless Chrome,
// reads window.__holds (measured by beats() from where each beat's last tween ends) and writes
// slide/src/NN/holds.json ({ holds, duration }) for the selected slides only. Builds again until nothing changes.
//
// Usage: node engine/deck/derive-holds.mjs [--only 03-10] [--out slide/.work/preview] [--chrome <path>]
//   Without --only it derives every slide and writes slide/index.html. A partial run passes --only and --out, so
//   it writes only its own slide/src/NN/holds.json files and a private preview.
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { build, parseRange, ROOT } from "./build.mjs";
import { findChrome } from "./chrome.mjs";

const a = process.argv.slice(2);
const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const only = parseRange(val("--only"));
const out = val("--out") ? path.resolve(val("--out")) : path.join(ROOT, "slide");
const NN = (n) => String(n).padStart(2, "0");

const browser = await puppeteer.launch({ executablePath: findChrome(val("--chrome")), headless: "new", args: ["--allow-file-access-from-files"] });
let exit = 0;
try {
  for (let pass = 1; pass <= 3; pass++) {
    const r = build({ only, out, derive: true });
    for (const p of r.problems) console.log("PROBLEM " + p);
    if (r.problems.length) { exit = 1; break; }
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto("file:///" + path.join(out, "index.html").replace(/\\/g, "/"), { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__holds && Object.keys(window.__holds).length > 0, { timeout: 30000 }).catch(() => {});
    await new Promise((res) => setTimeout(res, 300));
    const { holds, errors } = await page.evaluate(() => ({ holds: window.__holds, errors: window.__errors }));
    await page.close();
    if (errors.length) { for (const e of errors) console.log("ERROR " + e); exit = 1; }
    let changed = 0;
    for (const s of r.report) {
      const m = holds[s.id];
      if (!m) { console.log(`ERROR ${s.id}: no holds measured`); exit = 1; continue; }
      const file = path.join(ROOT, "slide", "src", NN(s.n), "holds.json");
      const next = JSON.stringify({ holds: m.holds, duration: m.duration }) + "\n";
      const prev = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
      if (prev !== next) { fs.writeFileSync(file, next); changed++; }
    }
    console.log(`derive pass ${pass}: ${r.report.length} slide(s), ${changed} holds.json written`);
    if (!changed) break;
  }
} finally {
  await browser.close();
}
process.exitCode = exit;
