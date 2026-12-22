// Finds a browser for puppeteer-core: HYPERFRAMES_BROWSER_PATH / CHROME_PATH, then chrome-headless-shell, then a local Chrome or Edge.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const shellRoots = [process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "chrome-headless-shell"), path.join(os.homedir(), ".cache", "puppeteer")];
function findShell() {
  for (const root of shellRoots) {
    const dir = root && path.join(root, "chrome-headless-shell");
    if (!dir || !fs.existsSync(dir)) continue;
    const versions = fs.readdirSync(dir).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    for (const v of versions) for (const sub of fs.readdirSync(path.join(dir, v))) for (const exe of ["chrome-headless-shell.exe", "chrome-headless-shell"]) {
      const p = path.join(dir, v, sub, exe);
      if (fs.existsSync(p)) return p;
    }
  }
}

export function findChrome(explicit) {
  const candidates = [
    explicit, process.env.CHROME_PATH, process.env.HYPERFRAMES_BROWSER_PATH, findShell(),
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  ];
  const p = candidates.find((x) => x && fs.existsSync(x));
  if (!p) throw new Error("no browser found: install chrome-headless-shell, pass --chrome <path> or set CHROME_PATH");
  return p;
}
