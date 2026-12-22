#!/usr/bin/env node
// Click walk: presents the deck the way the presenter does and checks every click. It serves the deck with
// `hyperframes present` (or uses --url), presses Next through every hold of every slide, then Prev back to the
// first slide, and after each press waits until the active slide's real timeline rests on the expected hold.
// Fails when a press lands on the wrong slide, never comes to rest, or takes longer than the budget to rest.
// With --audience it opens the audience tab (P) and checks that tab, the one the audience sees, instead.
//
// Usage: node engine/skill/click-walk.mjs [--deck slide] [--url http://localhost:3104/] [--budget 3] [--audience]
//   --chrome <path> or CHROME_PATH picks the browser; otherwise HYPERFRAMES_BROWSER_PATH, then the newest chrome-headless-shell
//   under %LOCALAPPDATA%/chrome-headless-shell or ~/.cache/puppeteer, then a local Chrome or Edge.
// Needs the deck built by derive-holds.mjs (window.__live exists only in the presented deck).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const deck = val("--deck") ?? "slide";
const BUDGET = Number(val("--budget") ?? 3);
const BACK_BUDGET = 0.5;
const audience = args.includes("--audience");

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

// Serve the deck unless a URL is given; the server prints the port it actually took.
let server = null;
let url = val("--url");
if (!url) {
  // The CLI runs through node itself, without a shell, so the deck path is passed as one argument.
  const cli = path.resolve("node_modules", "hyperframes", "bin", "hyperframes.mjs");
  server = spawn(process.execPath, [cli, "present", deck, "--port", String(3300 + Math.floor(Math.random() * 400))]);
  url = await new Promise((resolve, reject) => {
    let out = "";
    const t = setTimeout(() => reject(new Error("present did not print a URL in 30 s:\n" + out)), 30000);
    server.stdout.on("data", (d) => { out += d; const m = out.match(/Present\s+(http:\/\/\S+)/); if (m) { clearTimeout(t); resolve(m[1].replace(/\/?$/, "/")); } });
  });
}
const stop = () => {
  if (!server) return;
  try { process.platform === "win32" ? execFileSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" }) : server.kill(); } catch {}
};

console.log("click-walk: deck served at " + url);
const browser = await puppeteer.launch({ executablePath, headless: "new", args: ["--window-size=1920,1080"] });
const failures = [];
const settles = [];
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const frameOf = async (p) => {
    for (let i = 0; i < 100; i++) {
      const f = p.frames().find((x) => x.url().includes("/composition/index.html"));
      if (f && (await f.evaluate(() => !!window.__live && window.__playerReady === true).catch(() => false))) return f;
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error("the presented deck has no window.__live: rebuild it with derive-holds.mjs");
  };
  const frame = await frameOf(page);
  console.log("click-walk: presented deck loaded");
  const plan = await frame.evaluate(() => {
    const island = JSON.parse(document.querySelector('script[type="application/hyperframes-slideshow+json"]').textContent);
    return island.slides.map((s) => ({ id: s.sceneId, holds: (s.fragments ?? []).map((f) => +(f - +document.getElementById(s.sceneId).dataset.start).toFixed(3)) }));
  });
  let aud = null;
  if (audience) {
    const target = browser.waitForTarget((t) => t.type() === "page" && t.url() !== url && t.url().startsWith(url.replace(/\/$/, "")), { timeout: 10000 });
    await page.keyboard.press("p");
    aud = await frameOf(await (await target).page());
  }

  // Waits until a frame's active slide is `id` and its timeline rests at `hold`; returns seconds, or why not.
  // `from`: the hold a step inside a slide starts at; the motion must not restart below it.
  const settle = (f, id, hold, limit, from) => f.evaluate(async (id, hold, limit, from) => {
    const t0 = performance.now();
    while (performance.now() - t0 < limit * 1000 + 1500) {
      const cur = window.__live.current();
      const tl = window.__live.tl[cur];
      if (from !== null && cur === id && tl && tl.time() < from - 0.05) return { stuck: true, cur, time: tl.time(), replay: true };
      // The runtime floors each seek to its 30 fps frame grid, so a slide rests up to one frame before its hold.
      if (cur === id && tl && tl.time() <= hold + 0.005 && tl.time() > hold - 1 / 30 - 0.005 && !window.gsap.isTweening(tl)) return (performance.now() - t0) / 1000;
      await new Promise((r) => setTimeout(r, 25));
    }
    const cur = window.__live.current();
    return { stuck: true, cur, time: window.__live.tl[cur]?.time() };
  }, id, hold, limit, from === undefined ? null : from);

  const step = async (key, id, hold, limit, label, from) => {
    await page.keyboard.press(key);
    // With the audience tab open the presenter tab turns into a console whose player is a still preview; the
    // audience tab is then the display to check.
    for (const [name, f] of aud ? [["audience", aud]] : [["presenter", frame]]) {
      const r = await settle(f, id, hold, limit, from);
      if (typeof r !== "number") failures.push(r.replay
        ? `${label} ${name}: ${id} replays from ${r.time.toFixed(3)}s instead of continuing from ${from}s`
        : `${label} ${name}: expected ${id} at ${hold}s, found ${r.cur} at ${r.time?.toFixed?.(3)}s`);
      else if (r > limit) failures.push(`${label} ${name}: ${id} rests at ${hold}s after ${r.toFixed(2)}s (budget ${limit}s)`);
      else settles.push({ label, s: r });
    }
  };

  // On load the runtime seeks every slide once, so the walk starts from the first press.
  let presses = 0;
  for (let i = 0; i < plan.length; i++) {
    for (let k = i ? 0 : 1; k < plan[i].holds.length; k++) {
      await step("ArrowRight", plan[i].id, plan[i].holds[k], BUDGET, `next ${++presses} (${plan[i].id} hold ${k + 1})`, k ? plan[i].holds[k - 1] : null);
    }
  }
  // Prev enters the previous slide at its first hold, at once.
  for (let i = plan.length - 2; i >= 0; i--) {
    await step("ArrowLeft", plan[i].id, plan[i].holds[0], BACK_BUDGET, `prev to ${plan[i].id}`);
  }
  // Forwards again after going back: a step inside a slide continues from its hold, it does not replay the slide.
  const multi = plan.findIndex((p, i) => i > 0 && p.holds.length > 1);
  if (multi > 0) {
    for (let i = 0; i < multi; i++) await page.keyboard.press("ArrowRight");
    await settle(aud ?? frame, plan[multi].id, plan[multi].holds[0], BUDGET, null);
    await step("ArrowLeft", plan[multi - 1].id, plan[multi - 1].holds[0], BACK_BUDGET, `prev to ${plan[multi - 1].id} (again)`);
    await step("ArrowRight", plan[multi].id, plan[multi].holds[0], BUDGET, `next to ${plan[multi].id} after prev`);
    await step("ArrowRight", plan[multi].id, plan[multi].holds[1], BUDGET, `next inside ${plan[multi].id} after prev`, plan[multi].holds[0]);
  }
} finally {
  await browser.close();
  stop();
}

const fwd = settles.filter((x) => x.label.startsWith("next"));
const worst = fwd.reduce((a, b) => (b.s > a.s ? b : a), { s: 0, label: "-" });
for (const f of failures) console.log("FAIL " + f);
console.log(`click-walk: ${fwd.length} next presses rested, slowest ${worst.s.toFixed(2)}s (${worst.label}), ${settles.length - fwd.length} prev presses rested${audience ? ", audience tab followed" : ""}; ${failures.length} failure(s)`);
process.exitCode = failures.length ? 1 : 0;
