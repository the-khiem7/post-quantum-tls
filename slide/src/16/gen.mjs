// Slide 16: where each algorithm sits in the TLS 1.3 handshake (Link world with two lanes).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setBeat, PAL, SOFT, linkIn, boxOf, chip, appear, fade, pos, write } from "../14/lib.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s16";
const BX = boxOf(16);                                 // 1180 x 856: scene card of L3
const L = linkIn(p, BX, { x: 0, y: 0, w: BX.w, h: 395 });
const LX = 20, RX = 600, RW = 560;

const rows = [
  { k: "ch", lines: [{ t: "ClientHello" }, { t: "key_share", mono: true }], lane: 1 },
  { k: "sh", lines: [{ t: "ServerHello" }, { t: "key_share", mono: true }], lane: 1 },
  { k: "ce", lines: [{ t: "Certificate" }], lane: 2 },
  { k: "cv", lines: [{ t: "CertificateVerify" }], lane: 2 },
];
let y = 404;
let ladder = "";
const hi = {};
for (const r of rows) {
  const base = chip({ id: `${p}-r-${r.k}`, x: LX, y, w: 560, lines: r.lines });
  ladder += base.svg;
  if (r.lane) hi[r.k] = chip({ id: `${p}-h-${r.k}`, x: LX, y, w: 560, lines: r.lines.map((l) => ({ ...l, fill: l.mono ? PAL.classical : PAL.ink })), stroke: PAL.classical, sw: 5, fill: SOFT.classical }).svg;
  y += base.h + 12;
}
const hiSvg = Object.values(hi).join("");
const lane1 = chip({ id: `${p}-lane1`, x: RX, y: 404, w: RW, stroke: PAL.classical, sw: 4, lines: [{ t: "Key exchange" }, { t: "key_share, X25519", fill: PAL.classical }] });
const swap1 = chip({ id: `${p}-swap1`, x: RX + 80, y: 540, w: 400, stroke: PAL.pq, sw: 4, fill: SOFT.pq, lines: [{ t: "swap: ML-KEM", fill: PAL.pq }] });
const lane2 = chip({ id: `${p}-lane2`, x: RX, y: 628, w: RW, stroke: PAL.classical, sw: 4, lines: [{ t: "Signing" }, { t: "Certificate chain", weight: 400 }] });
const swap2 = chip({ id: `${p}-swap2`, x: RX + 80, y: 764, w: 400, stroke: PAL.pq, sw: 4, fill: SOFT.pq, lines: [{ t: "swap: ML-DSA", fill: PAL.pq }] });

const inner = `<g id="${p}-scene">${L.w.g.client}${L.w.g.bridge}${L.w.g.server}</g>${ladder}${hiSvg}${lane1.svg}${lane2.svg}${swap1.svg}${swap2.svg}`;

const lab = (k, t) => `lab(tl, id, ${k}, ${pos(t)});`;
const T = [];
T.push(appear(`#${p}-scene`, 0.15, 0.6, 0));
["ch", "sh", "ce", "cv"].forEach((k, i) => T.push(fade(`#${p}-r-${k}`, 0.5 + i * 0.12, 0.5, 0, 0.35, true)));
T.push(fade(`#${p}-lane2`, 0.9, 0.5, 0, 0.3, true));
T.push(appear(`#${p}-h-ch`, 1.4, 0.5, 0), appear(`#${p}-h-sh`, 1.6, 0.5, 0), appear(`#${p}-lane1`, 1.9, 0.5, 0), lab(1, 1.8));
T.push(setBeat(2));
T.push(appear(`#${p}-h-ce`, 0, 0.8, 0), appear(`#${p}-h-cv`, 0.3, 0.8, 0), fade(`#${p}-lane2`, 0.6, 1.0, 0.3, 1), lab(2, 0.6));
T.push(setBeat(3));
T.push(appear(`#${p}-swap1`, 0, 0.8), appear(`#${p}-swap2`, 0.6, 1.0));
write(dir, { markup: `    ${L.wrap(inner)}`, timeline: T.join("\n") });
