// Slide 15: TLS 1.3, key share in the first message, one round trip (Link world, same framing as slide 14).
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setBeat, K, PAL, SOFT, linkIn, boxOf, chip, flight, hidePk, pos, appear, fade, slabGlow, write } from "../14/lib.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s15";
const BX = boxOf(15);                                 // 1180 x 800: scene card of L7
const L = linkIn(p, BX, { x: 0, y: 0, w: BX.w, h: 430 });
const { g, pts } = L.w;
const A = pts.bridgeA, B = pts.bridgeB;
const LX = 20, RX = 600, CW = 560;

// badges carry the number of the note that explains the chip
const c1 = chip({ id: `${p}-c1`, x: LX, y: 440, w: CW, badge: 1, lines: [{ t: "ClientHello" }, { t: "key_share", mono: true, fill: PAL.classical }] });
const c2 = chip({ id: `${p}-c2`, x: RX, y: 440, w: CW, badge: 2, lines: [{ t: "ServerHello" }, { t: "key_share", mono: true, fill: PAL.classical }] });
const c3 = chip({ id: `${p}-c3`, x: RX, y: 582, w: CW, badge: 3, lines: [{ t: "Certificate" }, { t: "CertificateVerify" }, { t: "Finished" }].map((l) => ({ ...l, fill: PAL.ink })) });
const keys = chip({ id: `${p}-keys`, x: LX, y: 582, w: CW, stroke: PAL.classical, sw: 4, fill: SOFT.classical, lines: [{ t: "handshake keys", fill: PAL.classical }, { t: "derived", fill: PAL.classical }] });
const flowPath = K.pathD([A, B]);
const pk = (n, a) => K.packet({ id: `${p}-pk${n}`, x: a[0], y: a[1], z: a[2], r: 14 });

const inner =
  `<g id="${p}-client-g"><g id="${p}-client-gg" opacity="0">${slabGlow(p, "client", PAL.classical, SOFT.classical)}</g>${g.client}</g>` +
  `<g id="${p}-bridge-g">${g.bridge}<g id="${p}-ambw" opacity="0"><g class="amb"><path id="${p}-flow" d="${flowPath}" fill="none" stroke="${PAL.ink}" stroke-width="6" stroke-dasharray="16 14" stroke-linecap="round" opacity="0.75"/></g></g></g>` +
  `<g id="${p}-server-g"><g id="${p}-server-gg" opacity="0">${slabGlow(p, "server", PAL.classical, SOFT.classical)}</g>${g.server}</g>` +
  [1, 2, 3, 4, 5].map((k) => pk(k, k === 1 ? A : B)).join("") +
  c1.svg + c2.svg + c3.svg + keys.svg;

const lab = (k, t) => `lab(tl, id, ${k}, ${pos(t)});`;
const T = [];
T.push(...hidePk([1, 2, 3, 4, 5].map((k) => `${p}-pk${k}`)));
// beat 1: ClientHello with key_share crosses (3.0 s)
T.push(appear(`#${p}-client-g`, 0.15, 0.6, -20), appear(`#${p}-bridge-g`, 0.35, 0.5, 0), appear(`#${p}-server-g`, 0.55, 0.6, -20));
T.push(fade(`#${p}-ambw`, 1, 0.3, 0, 1, true));
T.push(appear(`#${p}-c1`, 1.4, 0.5), lab(1, 1.4));
T.push(...flight(`${p}-pk1`, A, B, 1.9, 1.1));
// (the arrival ends when the packet lands)
T.push(setBeat(2));
// beat 2: ServerHello with key_share returns, keys derived (2.4 s)
T.push(appear(`#${p}-c2`, 0, 0.5), lab(2, 0));
T.push(...flight(`${p}-pk2`, B, A, 0.4, 1.1));
T.push(fade(`#${p}-client-gg`, 1.5, 0.6, 0, 1, true), fade(`#${p}-server-gg`, 1.5, 0.6, 0, 1, true));
T.push(appear(`#${p}-keys`, 1.5, 0.9, 0));
T.push(setBeat(3));
// beat 3: encrypted flight returns (2.4 s)
T.push(appear(`#${p}-c3`, 0, 0.5), lab(3, 1.8));
T.push(...flight(`${p}-pk3`, B, A, 0.4, 1.2));
T.push(...flight(`${p}-pk4`, B, A, 0.6, 1.2));
T.push(...flight(`${p}-pk5`, B, A, 0.8, 1.2));

const live = `gsap.to("#${p}-flow", { strokeDashoffset: -60, duration: 1.2, ease: "none", repeat: 9999 });`;
const style = `/* Rules of slide 15 only. */\n#${p} .amb { display: none; }\n.live #${p} .amb { display: inline; }\n`;
write(dir, { markup: `    ${L.wrap(inner)}`, timeline: T.join("\n"), live, style });
