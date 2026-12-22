#!/usr/bin/env node
// Snapshots the holds of a slide range: builds a private preview, runs `hyperframes snapshot --at` on every hold
// (absolute deck times of the preview) and renames the stills sNN-hK.png in .work/snap/<name>/.
//
// Usage: node engine/deck/snap.mjs --only 03-10 [--name preview] [--holds 1,3]   (--holds: only these hold numbers)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { build, parseRange, ROOT } from "./build.mjs";
import { findChrome } from "./chrome.mjs";

const a = process.argv.slice(2);
const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const only = parseRange(val("--only"));
if (!only) { console.log("snap: pass --only <range>, e.g. --only 03-10"); process.exit(1); }
const name = val("--name") ?? "snap";
const pick = val("--holds")?.split(",").map(Number);
const out = path.join(ROOT, "slide", ".work", name);
const dest = path.join(ROOT, ".work", "snap", name);
const r = build({ only, out });
for (const p of r.problems) console.log("PROBLEM " + p);
if (r.problems.length) process.exit(1);

const times = [];
for (const s of r.report) s.holds.forEach((h, k) => { if (!pick || pick.includes(k + 1)) times.push({ t: Math.round((s.start + h) * 1000) / 1000, file: `${s.id}-h${k + 1}.png` }); });
fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
const cli = path.join(ROOT, "node_modules", "hyperframes", "bin", "hyperframes.mjs");
execFileSync(process.execPath, [cli, "snapshot", out, "--at", times.map((x) => x.t).join(","), "--no-end", "--keep", "-o", dest], {
  stdio: "inherit", env: { ...process.env, HYPERFRAMES_BROWSER_PATH: process.env.HYPERFRAMES_BROWSER_PATH ?? findChrome() },
});
let renamed = 0;
for (const { t, file } of times) {
  const from = path.join(dest, `at-${+t.toFixed(3)}s.png`);
  if (fs.existsSync(from)) { fs.renameSync(from, path.join(dest, file)); renamed++; } else console.log(`missing still for ${file} at ${t}s`);
}
console.log(`snap: ${renamed}/${times.length} stills in ${path.relative(ROOT, dest)}`);
