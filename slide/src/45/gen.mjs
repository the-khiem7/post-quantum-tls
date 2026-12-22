// Slide 45 (L7): Apple enables hybrid key exchange system-wide; a larger ClientHello fails on some legacy servers.
// Flat diagram in the 1180 x 800 card, three numbered discs; notes 1 to 3 light in the text column with their disc.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { boxOf, callout } from "../layouts.mjs";
import { K, PAL, appear, fade, setBeat, pill, txt, hybDefs, write } from "../42/helpers.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s45", { w: W, h: H } = boxOf(45);
const BY = 200, BH = 480;
const box = (id, x, color, sw) => `<rect id="${id}" x="${x}" y="${BY}" width="470" height="${BH}" rx="18" fill="${PAL.bg}" stroke="${color}" stroke-width="${sw}"/>`;
const img = (icon, x, y, s) => `<image href="assets/icons/${icon}.svg" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
const chipH = pill({ id: `${p}-hyb`, x: 30, y: BY + 250, text: "X25519MLKEM768", mono: true, color: PAL.ink, fill: `url(#${p}-hyb)`, textFill: PAL.onFill, sw: 2 });
const A = `<g id="${p}-a">${box(`${p}-abox`, 10, PAL.ink, 4)}${img("laptop", 50, BY + 30, 120)}${txt({ x: 200, y: BY + 100, text: "iOS 26" })}${txt({ x: 50, y: BY + 215, text: "macOS Tahoe 26" })}${chipH.svg}${txt({ x: 50, y: BY + 410, text: "on, system-wide" })}</g>`;
const B = `<g id="${p}-b">${box(`${p}-bbox`, 700, PAL.classical, 4)}${img("server", 730, BY + 30, 120)}${txt({ x: 730, y: BY + 215, text: "some legacy" })}${txt({ x: 730, y: BY + 265, text: "servers" })}</g>`;
const bfail = `<rect id="${p}-bfail" x="700" y="${BY}" width="470" height="${BH}" rx="18" fill="none" stroke="${PAL.classical}" stroke-width="10"/>`;
const AY = BY + BH / 2;
const arrow = `<g id="${p}-arrow"><path d="M500 ${AY} H664" stroke="${PAL.ink}" stroke-width="6" fill="none"/><path d="M684 ${AY} l-26 -20 v40 z" fill="${PAL.ink}"/></g>`;
const ch = pill({ id: `${p}-ch`, x: 590, y: 56, text: "larger ClientHello", anchor: "middle", color: PAL.ink });
const stem = `<path d="M590 ${56 + 62} V${AY - 8}" stroke="${PAL.ink}" stroke-width="4" stroke-dasharray="8 6" fill="none"/>`;
const X = `<g id="${p}-x"><circle cx="590" cy="${AY}" r="40" fill="${PAL.classical}" stroke="${PAL.ink}" stroke-width="4"/><path d="M572 ${AY - 18} L608 ${AY + 18} M608 ${AY - 18} L572 ${AY + 18}" stroke="${PAL.onFill}" stroke-width="9" stroke-linecap="round"/></g>`;
const fail = txt({ id: `${p}-fail`, x: 730, y: BY + 410, text: "fails to connect", fill: PAL.classical });
const discs = `${callout(p, 1, 480, BY + 4)}${callout(p, 2, 590 - ch.w / 2 - 36, 87)}${callout(p, 3, 1140, BY + 4)}`;
const markup = K.svg(p, W, H, hybDefs(p) + A + B + bfail + `<g id="${p}-link">${arrow}${stem}</g>` + ch.svg + X + fail, "position:absolute;left:0;top:0;overflow:hidden") + discs;
const T = [];
T.push(appear(`#${p}-a`, 0.2, 0.7, 14), appear(`#${p}-b`, 0.4, 0.7, 14), fade(`#${p}-arrow`, 1.1, 0.6, 0, 1, true));
T.push(`tl.fromTo("#${p}-c1, #${p}-lab1", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0.9);`);
T.push(appear(`#${p}-ch, #${p}-c2, #${p}-lab2`, 1.6, 0.8, 8));
T.push(setBeat(2));
T.push(`tl.fromTo("#${p}-x", { opacity: 0, scale: 0.4, svgOrigin: "590 ${AY}" }, { opacity: 1, scale: 1, svgOrigin: "590 ${AY}", duration: 0.6, ease: "back.out(2)" }, "b2+=0");`);
T.push(appear(`#${p}-fail, #${p}-c3, #${p}-lab3`, 0.5, 0.6, 8), fade(`#${p}-bfail`, 0.6, 1.0, 0, 1, true));
write(dir, { markup: `    ${markup}`, timeline: T.join("\n"), name: "45" });


