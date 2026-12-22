// slide-motions site v4
// Exports ONE deck as ONE self-contained HTML file: dist/<name>.html, the presenter page with the player, the
// slideshow runtime and the composition inside it. It opens from a folder, an e-mail attachment or a USB stick with no
// server and no other file. View, Present (P) and ?mode=audience work; the audience tab follows the presenter tab only
// inside one browser on one machine, as on the site.
// Usage: npm run single   (or: node engine/skill/build-single.mjs [deck-folder] [--out dist/<name>.html])
// The deck folder is passed to build-pages.mjs (beside this file), which picks it as documented there.
// Why a second step after build-pages.mjs: the presenter page loads the player and the slideshow as two files and the
// composition as a third (the player's `src`), and the composition loads its CSS, scripts, fonts, icons and images by
// relative path. Here the composition is inlined (every asset a data URI) and handed to the player through its `srcdoc`
// attribute; the two runtime files become inline scripts.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
function findRoot(dir) {
  for (let d = dir; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, "package.json"))) return d;
    if (path.dirname(d) === d) throw new Error("no package.json above " + dir);
  }
}
const root = findRoot(here);
const site = path.join(root, "_site");
const comp = path.join(site, "composition");

const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const outFile = path.resolve(root, outAt >= 0 ? args[outAt + 1] : path.join("dist", `${path.basename(root)}.html`));
const deckArgs = args.filter((_, i) => outAt < 0 || (i !== outAt && i !== outAt + 1));

const built = spawnSync(process.execPath, [path.join(here, "build-pages.mjs"), ...deckArgs], { stdio: "inherit" });
if (built.status !== 0) throw new Error("build-pages.mjs failed");

const MIME = { ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".mp3": "audio/mpeg" };
const dataUri = (file) => {
  const mime = MIME[path.extname(file).toLowerCase()];
  if (!mime) throw new Error(`no mime type for ${file}; add its extension to MIME`);
  return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
};
// A </script inside an inline script would end it early.
const safeScript = (s) => s.replace(/<\/script/gi, "<\\/script");

// Every function replacer below, never a replacement string: the inlined JavaScript is full of `$&` and `$'`, which
// String.replace reads as patterns and would silently corrupt (the file came out 1.4 MB too small).
// CSS: comments go first (a theme comment can quote its own link tag), then each url(...) is resolved against the
// stylesheet's own folder.
const inlineCss = (cssFile) =>
  fs.readFileSync(cssFile, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\(\s*(["']?)([^)"']+)\1\s*\)/g, (m, _q, u) => {
    if (/^(data:|#|https?:)/.test(u)) return m;
    return `url("${dataUri(path.resolve(path.dirname(cssFile), u))}")`;
  });

let html = fs.readFileSync(path.join(comp, "index.html"), "utf8");
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_m, h) => `<style>${inlineCss(path.join(comp, h))}</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_m, s) => `<script>${safeScript(fs.readFileSync(path.join(comp, s), "utf8"))}</script>`);
// href and src (SVG <image>, <img>); an optional ?query only makes each <img> unique.
html = html.replace(/(href|src)="(assets\/[^"?]+)(\?[^"]*)?"/g, (_m, attr, p) => `${attr}="${dataUri(path.join(comp, p))}"`);
// url(...) inside inline style attributes and <style> blocks of the slides.
html = html.replace(/url\((["']?)(assets\/[^)"']+)\1\)/g, (_m, _q, p) => `url("${dataUri(path.join(comp, p))}")`);
const left = html.match(/(?:href|src)="assets\/|url\(["']?assets\//);
if (left) throw new Error(`relative asset left in the composition near ${JSON.stringify(html.slice(left.index, left.index + 60))}`);

let page = fs.readFileSync(path.join(site, "index.html"), "utf8");
// The present page loads the two runtime files from a script written in JavaScript; the pattern pins that page so an
// upgrade that changes it stops the build instead of shipping a page that loads nothing.
const loader = /\.then\(function\(\)\{\["hf\/player\.js","hf\/slideshow\.js"\]\.forEach\(function\(src\)\{[^}]*\}\)\}\);<\/script>/;
if (!loader.test(page)) throw new Error("script loader of the present page not recognised; read the page this HyperFrames version serves and adjust `loader`");
const runtime = ["player.js", "slideshow.js"].map((f) => `<script>${safeScript(fs.readFileSync(path.join(site, "hf", f), "utf8"))}</script>`).join("\n");
// The service-worker cleanup stays; the two runtime files then run inline, in this order.
page = page.replace(loader, () => ";</script>\n" + runtime);
const tag = '<hyperframes-player interactive src="composition/index.html">';
if (!page.includes(tag)) throw new Error("player tag not recognised; read the page this HyperFrames version serves and adjust `tag`");
const srcdoc = html.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
page = page.replace(tag, () => `<hyperframes-player interactive srcdoc="${srcdoc}">`);

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, page);
console.log(`${path.relative(root, outFile)}  ${(fs.statSync(outFile).size / 1048576).toFixed(2)} MB`);
