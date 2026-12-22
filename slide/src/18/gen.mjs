// Slide 18: a stolen private key lets an attacker impersonate the server (Link world with an attacker slab).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setBeat, K, PAL, SOFT, linkIn, boxOf, chip, flight, hidePk, appear, fade, write } from "../14/lib.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s18";
const BX = boxOf(18);                                 // 1728 x 814: hero scene of L2, no text column
const L = linkIn(p, BX, { x: 0, y: 0, w: BX.w, h: 640 }, { l: 160, r: 160, t: 170, b: 20 });
const { g, pts } = L.w;
const A = pts.bridgeA, B = pts.bridgeB, M = [480, 130, 26];
const pk = (n, a) => K.packet({ id: `${p}-pk${n}`, x: a[0], y: a[1], z: a[2], r: 14 });
const att = { x: 410, y: 60, w: 140, d: 140, h: 14, z: 26 };
const top = [480, 130, 40];
const attacker = `<g id="${p}-att">${K.slab({ id: `${p}-att-slab`, ...att, edge: PAL.ink, top: SOFT.attacker })}` +
  K.billboard({ id: `${p}-att-bb`, x: top[0], y: top[1], z: top[2], icon: "attacker", size: 100 }) +
  K.label({ id: `${p}-att-t`, x: top[0], y: top[1], z: top[2], text: "attacker", anchor: "middle", dy: -130 }) + `</g>`;

const n1 = chip({ id: `${p}-n1`, x: 40, y: 672, w: 520, lines: [{ t: "normal path" }, { t: "client to server", weight: 400 }], fill: SOFT.bg });
const st = chip({ id: `${p}-st`, x: 1168, y: 672, w: 520, stroke: PAL.classical, sw: 4, fill: PAL.classical, lines: [{ t: "stolen private key", fill: PAL.onFill }, { t: "held by the attacker", fill: PAL.onFill, weight: 400 }] });
const ac = chip({ id: `${p}-ac`, x: 604, y: 672, w: 520, stroke: PAL.classical, sw: 5, fill: SOFT.classical, lines: [{ t: "client accepts", fill: PAL.classical }, { t: "signature verifies", weight: 400 }] });
const key = K.billboard({ id: `${p}-key`, x: 480, y: 130, z: 40, icon: "s13-key-rust", size: 90 });
const inner = `<g id="${p}-client-g">${g.client}</g><g id="${p}-bridge-g">${g.bridge}</g><g id="${p}-server-g">${g.server}</g>` +
  [1, 2, 3, 4].map((k) => pk(k, k === 2 ? B : k === 4 ? M : A)).join("") +
  attacker + `<g id="${p}-keyg" transform="translate(120 -60)">${key}</g>` + n1.svg + st.svg + ac.svg;

const T = [];
T.push(...hidePk([1, 2, 3, 4].map((k) => `${p}-pk${k}`)));
T.push(`tl.set("#${p}-att", { opacity: 0 }, 0);`, `tl.set("#${p}-keyg", { opacity: 0 }, 0);`);
T.push(appear(`#${p}-client-g`, 0.15, 0.6, -20), appear(`#${p}-bridge-g`, 0.35, 0.5, 0), appear(`#${p}-server-g`, 0.55, 0.6, -20));
T.push(appear(`#${p}-n1`, 0.9, 0.5));
T.push(...flight(`${p}-pk1`, A, B, 1.0, 0.9));
T.push(...flight(`${p}-pk2`, B, A, 1.4, 1.0));
T.push(setBeat(2));
T.push(fade(`#${p}-att`, 0, 0.8, 0, 1), fade(`#${p}-keyg`, 0.3, 0.6, 0, 1), appear(`#${p}-st`, 0.6, 1.0));
T.push(setBeat(3));
T.push(appear(`#${p}-ac`, 0, 0.5));
T.push(...flight(`${p}-pk3`, A, M, 0.3, 0.9));
T.push(...flight(`${p}-pk4`, M, B, 1.3, 1.1));
write(dir, { markup: `    ${L.wrap(inner)}`, timeline: T.join("\n") });
