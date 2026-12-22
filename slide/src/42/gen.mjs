// Slide 42: post-quantum signatures add about 14 KB. Chart-in-scene on the Link world bridge: bars stand on the deck.
// Bar heights are in the ratio the source gives (ML-DSA about 40 times ECDSA): 5 and 200 world units.
import path from "node:path";
import { boxOf, fitRect } from "../world.mjs";
import { fileURLToPath } from "node:url";
import { K, PAL, setLook, fit, LINK, appear, fade, setBeat, pill, txt, write, n } from "./helpers.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s42", { w: W, h: H } = boxOf(42);
setLook();
const c = LINK.client, s = LINK.server, b = LINK.bridge;
const corners = [];
for (const r of [c, s]) corners.push([r.x, r.y, 0], [r.x + r.w, r.y, 0], [r.x, r.y + r.d, 0], [r.x + r.w, r.y + r.d, 0]);
corners.push([c.x + 130, c.y + 130, 190], [s.x + 130, s.y + 130, 190], [480, 130, 200]);
fit(corners, { w: W, h: H }, { l: 540, r: 60, t: 50, b: 30 });

const TOPZ = b.z + b.h;                       // deck top
const U = 4;                                   // world units per "1x"
const bar = (id, x, h, edge, top, side) => K.slab({ id, x, y: 130 - 17, w: 34, d: 34, z: TOPZ, h, edge, top, side, sw: 3, topOpacity: 1 });
const ctr = (r) => [r.x + r.w / 2, r.y + r.d / 2, r.h];
const slab = (id, r) => K.slab({ id, ...r, edge: PAL.ink, top: PAL.slab });
const lab = (id, at, text, o) => K.label({ id, x: at[0], y: at[1], z: at[2], text, ...o });

const RX = 330, TX = 470;
const scene =
  K.defs(p) +
  `<g id="${p}-client-g">${slab(`${p}-client`, c)}${K.billboard({ id: `${p}-cbb`, x: ctr(c)[0], y: ctr(c)[1], z: c.h, icon: "laptop", size: LINK.size })}${lab(`${p}-ct`, ctr(c), "client", { dy: -LINK.size - 28, anchor: "middle" })}</g>` +
  `<g id="${p}-bridge-g">${K.bridge({ id: `${p}-bridge`, ...b, color: PAL.ink, post: 0 })}</g>` +
  `<g id="${p}-server-g">${slab(`${p}-server`, s)}${K.billboard({ id: `${p}-sbb`, x: ctr(s)[0], y: ctr(s)[1], z: s.h, icon: "server", size: LINK.size })}${lab(`${p}-st`, ctr(s), "server", { dy: -LINK.size - 28, anchor: "middle" })}</g>` +
  `<g id="${p}-rbar">${bar(`${p}-rbar-s`, RX, U, PAL.ink, PAL.classical, K.shade(PAL.classical, 0.8))}</g>` +
  `<g id="${p}-rlab">${lab(`${p}-rlab-t`, [RX + 17, 235, 0], "ECDSA 1x", { anchor: "end", dx: 70, dy: 30, fill: PAL.classical })}</g>` +
  `<g id="${p}-tbar">${bar(`${p}-tbar-s`, TX, 40 * U, PAL.ink, PAL.pq, K.shade(PAL.pq, 0.8))}</g>` +
  `<g id="${p}-tlab">${lab(`${p}-tlab-t`, [TX + 17, 130, TOPZ + 40 * U], "ML-DSA about 40x", { anchor: "start", dx: 34, dy: 14, fill: PAL.pq })}</g>`;

// leader from the +14 KB pill to the top of the teal bar
const [bx, by] = K.iso(TX + 17, 130, TOPZ + 40 * U);
const P3 = pill({ id: `${p}-p3`, x: W - 24, y: 36, text: "naive swap: about +14 KB", color: PAL.pq, fill: PAL.pq, textFill: PAL.onFill, anchor: "end" });
const lead = `<path id="${p}-lead" d="M${P3.left + 40} ${36 + 62} L${bx + 24} ${by - 14}" fill="none" stroke="${PAL.pq}" stroke-width="3" stroke-dasharray="8 6"/>`;
const P1 = pill({ id: `${p}-p1`, x: 24, y: 22, text: "classical handshake", color: PAL.classical });
// chain row, bottom
const row = [["leaf", "s17-seal"], ["intermediate", "s17-seal"], ["CertificateVerify", "s17-seal"]];
let Y = 120; const chain = [];
row.forEach(([t, ic], i) => { const q = pill({ id: `${p}-c${i + 1}`, x: 24, y: Y, text: t, color: PAL.classical, icon: ic }); chain.push(q); Y += 82; });
const tail = txt({ id: `${p}-c4`, x: 28, y: Y + 40, text: "each about 40x larger", fill: PAL.pq });

const markup = K.svg(p, W, H, `<g id="${p}-cam">${scene}</g>${lead}${P3.svg}${chain.map((q) => q.svg).join("")}${tail}`, "position:absolute;left:0;top:0;overflow:hidden");

const T = [];
// beat 1: arrival, 2.4 s
T.push(appear(`#${p}-client-g`, 0.15, 0.6, -20), appear(`#${p}-bridge-g`, 0.35, 0.5, 0), appear(`#${p}-server-g`, 0.55, 0.6, -20));
T.push(appear(`#${p}-rbar`, 1.2, 0.6, -30), appear(`#${p}-rlab`, 1.8, 0.6, 6));
T.push(setBeat(2));
T.push(appear(`#${p}-tbar`, 0, 1.0, -120), appear(`#${p}-tlab`, 1.0, 0.6, 6));
T.push(setBeat(3));
T.push(appear(`#${p}-p3`, 0, 0.8, 10), fade(`#${p}-lead`, 0.8, 0.8, 0, 1, true));
T.push(setBeat(4));
T.push(appear(`#${p}-c1`, 0, 0.6, 10), appear(`#${p}-c2`, 0.5, 0.6, 10), appear(`#${p}-c3`, 1.0, 0.6, 10), appear(`#${p}-c4`, 1.6, 0.8, 10));
write(dir, { markup: `    ${markup}`, timeline: T.join("\n"), name: "42" });







