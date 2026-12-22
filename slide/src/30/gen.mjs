// Slide 30, scene "Ring matrix". Generator: writes markup.html and timeline.js beside itself. Edit this file, never the outputs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { K, PAL, FONT, MONO, setLook, fitRect, boxOf } from "../world.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const P = "s30";
const BOX = boxOf(30);   // 1180 x 800: the scene card of L3, text column at the right
setLook();

// Tiles: one tile = one polynomial = a row of NB blocks whose heights are the coefficients (illustration only).
const TW = 60, TD = 34, PX = 68, PY = 40, NB = 6, BW = 7.5, BD = 22, SLABH = 5;
const GROUPS = {
  A: { cols: 3, rows: 3, bar: K.mix(PAL.pq, PAL.bg, 0.55), slabTop: PAL.slab, slabEdge: PAL.ink, hmin: 12, hmax: 52, seed: 3 },
  s: { cols: 1, rows: 3, bar: PAL.pq, slabTop: PAL.slab, slabEdge: PAL.ink, hmin: 12, hmax: 52, seed: 11 },
  e: { cols: 1, rows: 3, bar: PAL.grid, slabTop: PAL.slab, slabEdge: PAL.ink, hmin: 4, hmax: 11, seed: 23 },
  t: { cols: 1, rows: 3, bar: K.mix(PAL.pq, PAL.bg, 0.25), slabTop: PAL.pqSoft, slabEdge: PAL.pq, hmin: 12, hmax: 52, seed: 37 },
};
for (const g of Object.values(GROUPS)) { g.w = (g.cols - 1) * PX + TW; g.d = (g.rows - 1) * PY + TD; }
// Centres on one screen row: x + y = 2C. Centre i sits at (C + u, C - u); screen distance of two centres = 2u * cos30.
const C = 100, GAP = 150;
const order = ["A", "s", "e", "t"];
let u = 0;
order.forEach((k, i) => {
  if (i > 0) { const a = GROUPS[order[i - 1]], b = GROUPS[k]; u += ((a.w + a.d) + (b.w + b.d)) / 4 + GAP / 1.732; }
  GROUPS[k].u = u;
});
const mid = (GROUPS.A.u + GROUPS.t.u) / 2;
for (const g of Object.values(GROUPS)) { g.cx = C + (g.u - mid); g.cy = C - (g.u - mid); g.x0 = g.cx - g.w / 2; g.y0 = g.cy - g.d / 2; }

const rnd = (seed) => { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; };

const pts = [];
for (const g of Object.values(GROUPS)) pts.push([g.x0, g.y0, 0], [g.x0 + g.w, g.y0, 0], [g.x0, g.y0 + g.d, 0], [g.x0 + g.w, g.y0 + g.d, 0], [g.x0 + g.w / 2, g.y0 + g.d / 2, 60]);
const view = fitRect(pts, BOX, { l: 40, r: 130, t: 380, b: 40 });

function tile(key, r, c, tileId) {
  const g = GROUPS[key], rand = rnd(g.seed + r * 7 + c * 13);
  const x = g.x0 + c * PX, y = g.y0 + r * PY;
  let s = K.slab({ x, y, w: TW, d: TD, h: SLABH, z: 0, edge: g.slabEdge, top: g.slabTop, sw: 1.8 });
  const bars = [];
  for (let b = 0; b < NB; b++) {
    const h = Math.round(g.hmin + rand() * (g.hmax - g.hmin));
    bars.push(`<g class="${P}-bar">` + K.slab({ x: x + 1.25 + b * (BW + 2.5), y: y + (TD - BD) / 2, w: BW, d: BD, h, z: SLABH, edge: PAL.ink, top: g.bar, side: K.shade(g.bar, 0.8), sw: 1.2, topOpacity: 1 }) + `</g>`);
  }
  return { id: tileId, x, y, svg: `<g id="${tileId}" class="${P}-tile">${s}${bars.join("")}</g>` };
}

function group(key) {
  const g = GROUPS[key], tiles = [];
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) tiles.push(tile(key, r, c, `${P}-${key}-${r}${c}`));
  tiles.sort((a, b) => a.x + a.y - (b.x + b.y));
  return tiles;
}
const A = group("A"), S = group("s"), E = group("e"), T = group("t");
const a00 = A.find((t) => t.id === `${P}-A-00`);
const rest = A.filter((t) => t !== a00);
const gwrap = (id, tiles) => `<g id="${P}-${id}">${tiles.map((t) => t.svg).join("")}</g>`;
const scene =
  `<g id="${P}-a-rest">${rest.map((t) => t.svg).join("")}</g>` +  // painter's order: tile 00 is first of A, so draw it first
  "";
// Draw order inside A follows x + y; the rest and tile 00 must interleave correctly, so draw A as one list.
const aList = A.map((t) => (t === a00 ? t.svg : `<g class="${P}-a-other">${t.svg}</g>`)).join("");

// Overlay (screen space, outside the camera): text per beat, letters and operators of beat 3.
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${o.mono ? MONO : FONT}" font-size="${o.size ?? 44}" font-weight="${o.weight ?? 700}" fill="${o.fill ?? PAL.ink}" text-anchor="${o.anchor ?? "start"}">${s}</text>`;
const scr = (k, dz = 0, dy = 0) => { const g = GROUPS[k]; const [sx, sy] = K.iso(g.cx, g.cy, dz); return [sx, sy + dy]; };
const labelOf = (k, word) => { const [sx] = scr(k); const sy = K.iso(GROUPS[k].cx, GROUPS[k].cy, 0)[1] + 150; return `<g id="${P}-lab-${k}" class="${P}-lab3">${text(sx, sy, `<tspan font-family="${MONO}" fill="${PAL.pq}">${k}</tspan> ${word}`, { anchor: "middle", size: 40 })}</g>`; };
const opAt = (k1, k2, ch) => { const a = GROUPS[k1], b = GROUPS[k2]; const [sx, sy] = K.iso((a.cx + b.cx) / 2, (a.cy + b.cy) / 2, 12); return `<g id="${P}-op-${ch.id}" class="${P}-op3">${text(sx, sy + 16, ch.t, { anchor: "middle", size: 64, fill: PAL.muted })}</g>`; };

const overlay =
  `<g id="${P}-t1">${text(40, 70, "One polynomial", { size: 44, weight: 800 })}${text(40, 130, "a0 + a1&#183;x + a2&#183;x&#178; + &#8230;", { mono: true, size: 40, weight: 600, fill: PAL.pq })}${text(40, 190, "block height = coefficient", { size: 40, weight: 600 })}</g>` +
  `<g id="${P}-t2">${text(40, 70, "Matrix A", { size: 44, weight: 800 })}${text(40, 130, "every entry is a", { size: 40, weight: 600 })}${text(40, 190, "polynomial", { size: 40, weight: 600 })}</g>` +
  `<g id="${P}-t3">${text(BOX.w / 2, 82, "t = A&#183;s + e", { mono: true, size: 60, weight: 800, anchor: "middle", fill: PAL.pq })}</g>` +
  labelOf("A", "matrix") + labelOf("s", "secret") + labelOf("e", "noise") + labelOf("t", "public key") +
  opAt("A", "s", { id: "x", t: "&#215;" }) + opAt("s", "e", { id: "p", t: "+" }) + opAt("e", "t", { id: "q", t: "=" });

const inner = `<g id="${P}-cam">${aList}${gwrap("s", S)}${gwrap("e", E)}${gwrap("t", T)}</g>` + overlay;
const svg = K.svg(P, BOX.w, BOX.h, inner, "position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden");
fs.writeFileSync(path.join(here, "markup.html"), `<!-- GENERATED by gen.mjs. Edit the generator, never this file. -->\n${svg}`);

// Camera framings: beat 1 on tile 00, beat 2 on matrix A, beat 3 the whole equation (identity).
const FOCUS = [Math.round(BOX.w * 0.66), Math.round(BOX.h * 0.5)];
const tileMid = [GROUPS.A.x0 + TW / 2, GROUPS.A.y0 + TD / 2, 22];
const aMid = [GROUPS.A.cx, GROUPS.A.cy, 20];
const cam1 = K.camTo(tileMid, FOCUS, 4.6), cam2 = K.camTo(aMid, FOCUS, 1.75), cam3 = { x: 0, y: 0, scale: 1 };
const f = (o) => JSON.stringify(o);
const tl = `// GENERATED by gen.mjs. Edit the generator, never this file.
// Beat 1: tile 00 (one polynomial) at close range. The rest of the matrix, s, e, t and the beat 2 and 3 text wait.
tl.set("#${P}-cam", ${JSON.stringify({ ...cam1, svgOrigin: "0 0" })}, 0);
tl.fromTo("#${P}-A-00 > g:first-child", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out" }, 0.4);
tl.fromTo("#${P}-A-00 .${P}-bar", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.13 }, 0.9);
tl.fromTo("#${P}-t1 text", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.8, ease: "power2.out", stagger: 0.2 }, 1.2);
tl.fromTo(".${P}-a-other", { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0.4);
beat(2);
// Beat 2: the camera pulls back to the matrix A; the other eight polynomials fade in.
tl.fromTo("#${P}-cam", ${f(cam1)}, { ...${f(cam2)}, duration: 1.1, ease: "power2.inOut", immediateRender: false });
tl.fromTo("#${P}-t1", { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "power1.in", immediateRender: false }, "<");
tl.fromTo(".${P}-a-other", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.85, ease: "power2.out", stagger: 0.1, immediateRender: false }, "<0.45");
tl.fromTo("#${P}-t2 text", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out", stagger: 0.15 }, "<0.3");
beat(3);
// Beat 3: the camera pulls back to the whole equation; s and e, then t = A*s + e.
tl.fromTo("#${P}-cam", ${f(cam2)}, { ...${f(cam3)}, duration: 1.0, ease: "power2.inOut", immediateRender: false });
tl.fromTo("#${P}-t2", { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "power1.in", immediateRender: false }, "<");
tl.fromTo("#${P}-lab-A, #${P}-op-x", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, "<0.6");
tl.fromTo("#${P}-s, #${P}-e", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.15 }, "<0.1");
tl.fromTo("#${P}-lab-s, #${P}-lab-e, #${P}-op-p", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, "<0.3");
tl.fromTo("#${P}-t", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "<0.45");
tl.fromTo("#${P}-lab-t, #${P}-op-q, #${P}-t3", { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power1.out" }, "<0.4");
`;
fs.writeFileSync(path.join(here, "timeline.js"), tl);
console.log("slide 30 view", JSON.stringify(view), "cam1", JSON.stringify(cam1), "cam2", JSON.stringify(cam2));
