// Slide 14: TLS 1.2, two round trips (Link world). Writes markup.html, timeline.js, live.js, style.css beside itself.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setBeat, K, PAL, SOFT, linkIn, boxOf, chip, flight, hidePk, pos, appear, fade, slabGlow, write } from "./lib.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s14";
const BX = boxOf(14);                                  // 1180 x 800: scene card of L7
const L = linkIn(p, BX, { x: 0, y: 0, w: BX.w, h: 430 });
const { g, pts } = L.w;
const A = pts.bridgeA, B = pts.bridgeB;

// flights: 1 ClientHello (out), 2 ServerHello ... ServerHelloDone (back), 3 ClientKeyExchange + Finished (out), 4 Finished (back)
// badges carry the number of the note (label) that explains the chip: 1 first round trip, 2 second round trip, 3 RSA branch
const LX = 20, RX = 600, CW = 560;
const c1 = chip({ id: `${p}-c1`, x: LX, y: 440, w: CW, badge: 1, lines: [{ t: "ClientHello" }] });
const c3 = (id, stroke, sw) => chip({ id, x: LX, y: 526, w: CW, badge: 2, stroke, sw, fill: stroke === PAL.classical ? SOFT.classical : PAL.bg, lines: [{ t: "ClientKeyExchange" }, { t: "Finished" }] });
const rsa = chip({ id: `${p}-rsa`, x: LX, y: 664, w: CW, badge: 3, stroke: PAL.classical, sw: 4, fill: PAL.classical, lines: [{ t: "RSA key transport", fill: PAL.onFill }, { t: "no forward secrecy", fill: PAL.onFill }] });
const c2 = chip({ id: `${p}-c2`, x: RX, y: 440, w: CW, badge: 1, lines: [{ t: "ServerHello" }, { t: "to ServerHelloDone" }] });
const c4 = chip({ id: `${p}-c4`, x: RX, y: 582, w: CW, badge: 2, lines: [{ t: "Finished" }] });
const flowPath = K.pathD([A, B]);
const pk = (n, a) => K.packet({ id: `${p}-pk${n}`, x: a[0], y: a[1], z: a[2], r: 14 });

const inner =
  `<g id="${p}-client-g">${g.client}</g><g id="${p}-bridge-g">${g.bridge}<g id="${p}-bridge-rust" opacity="0">${K.bridge({ ...{ from: [260, 130], to: [700, 130], z: 16, h: 10, width: 44 }, color: PAL.classical, top: SOFT.classical })}</g>` +
  `<g id="${p}-ambw" opacity="0"><g class="amb"><path id="${p}-flow" d="${flowPath}" fill="none" stroke="${PAL.ink}" stroke-width="6" stroke-dasharray="16 14" stroke-linecap="round" opacity="0.75"/></g></g></g>` +
  `<g id="${p}-server-g">${g.server}</g>` +
  [1, 2, 3, 4].map((k) => pk(k, k % 2 ? A : B)).join("") +
  c1.svg + c3(`${p}-c3`, PAL.ink, 3).svg + c3(`${p}-c3r`, PAL.classical, 5).svg + rsa.svg + c2.svg + c4.svg;

const markup = `    ${L.wrap(inner)}`;

const lab = (k, t) => `lab(tl, id, ${k}, ${pos(t)});`;
const T = [];
T.push(...hidePk([1, 2, 3, 4].map((k) => `${p}-pk${k}`)));
// beat 1: arrival, slabs enter, round trip 1
T.push(appear(`#${p}-client-g`, 0.15, 0.6, -20), appear(`#${p}-bridge-g`, 0.35, 0.5, 0), appear(`#${p}-server-g`, 0.55, 0.6, -20));
T.push(fade(`#${p}-ambw`, 1, 0.3, 0, 1, true));
T.push(appear(`#${p}-c1`, 1.1, 0.4));
T.push(...flight(`${p}-pk1`, A, B, 1.2, 0.7));
T.push(appear(`#${p}-c2`, 1.95, 0.4));
T.push(...flight(`${p}-pk2`, B, A, 2.0, 0.7));
T.push(lab(1, 2.6));
T.push(setBeat(2));
// beat 2: round trip 2
T.push(appear(`#${p}-c3`, 0, 0.4));
T.push(...flight(`${p}-pk3`, A, B, 0.5, 1.0));
T.push(appear(`#${p}-c4`, 1.6, 0.4));
T.push(...flight(`${p}-pk4`, B, A, 1.7, 1.0));

T.push(lab(2, 2.4));
T.push(setBeat(3));
// beat 3: RSA branch glows rust
T.push(fade(`#${p}-bridge-rust`, 0, 0.7, 0, 1, true));
T.push(fade(`#${p}-c3r`, 0, 0.6, 0, 1, true));
T.push(appear(`#${p}-rsa`, 0.2, 1.0));
T.push(lab(3, 0.6));

const timeline = T.join("\n");
const live = `gsap.to("#${p}-flow", { strokeDashoffset: -60, duration: 1.2, ease: "none", repeat: 9999 });`;
const style = `/* Rules of slide 14 only. */\n#${p} .amb { display: none; }\n.live #${p} .amb { display: inline; }\n`;
write(dir, { markup, timeline, live, style });
