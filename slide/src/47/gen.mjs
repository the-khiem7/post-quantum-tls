// Slide 47: ALB and NLB policies with PQ in the name (scene Listener). TLS 1.3 reaches a hybrid group, TLS 1.2 gets a classical one.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listenerWorld, FLOW } from "./lw.mjs";
import { K, PAL, SOFT, appear, fade, flight, hidePk, setBeat, pill, txt, hybDefs, write, off } from "../42/helpers.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
import { boxOf } from "../layouts.mjs";
const p = "s47", BOX = boxOf(47);
const Wd = listenerWorld(p, BOX, { l: 30, r: 30, t: 250, b: 310 });
const { g, C } = Wd;
const [cx0, cy0] = K.iso(...C.client), [ax, ay] = K.iso(...C.alb), [tx, ty] = K.iso(...C.targets);
const HYB = `url(#${p}-hyb)`;
// dial above the balancer
const R = 70, dcx = ax, dcy = ay - 250;
const dial =
  `<g id="${p}-dial"><path d="M${dcx - R} ${dcy} A${R} ${R} 0 0 1 ${dcx} ${dcy - R}" fill="none" stroke="${PAL.classical}" stroke-width="18"/><path d="M${dcx} ${dcy - R} A${R} ${R} 0 0 1 ${dcx + R} ${dcy}" fill="none" stroke="${PAL.pq}" stroke-width="18"/>` +
  txt({ x: dcx - R - 24, y: dcy + 14, text: "classical", fill: PAL.classical, anchor: "end" }) + txt({ x: dcx + R + 24, y: dcy + 14, text: "PQ", fill: PAL.pq }) +
  `<g id="${p}-needle"><line x1="${dcx}" y1="${dcy}" x2="${dcx}" y2="${dcy - R + 6}" stroke="${PAL.ink}" stroke-width="8" stroke-linecap="round"/><circle cx="${dcx}" cy="${dcy}" r="11" fill="${PAL.ink}"/></g></g>`;
const albT = `<g id="${p}-albtg">${txt({ x: ax, y: ay - 138, text: "ALB", anchor: "middle" })}</g>`;
const tls13 = pill({ id: `${p}-t13`, x: 24, y: 24, text: "TLS 1.3", color: PAL.ink });
const tls12 = pill({ id: `${p}-t12`, x: 24, y: 24, text: "TLS 1.2", color: PAL.ink });
const rh = pill({ id: `${p}-rh`, x: BOX.w - 24, y: 24, text: "hybrid group", color: PAL.ink, fill: HYB, textFill: PAL.onFill, sw: 2, anchor: "end" });
const rc = pill({ id: `${p}-rc`, x: BOX.w - 24, y: 24, text: "classical group", color: PAL.classical, fill: SOFT.classical, anchor: "end", sw: 4 });
// beat 3 row at the bottom
const names = ["X25519MLKEM768", "SecP256r1MLKEM768", "SecP384r1MLKEM1024"];
const Y0 = BOX.h - 24 - 4 * 72; const lead = txt({ id: `${p}-gl`, x: 24, y: Y0 + 44, text: "PQ policy offers three hybrid groups:" });
const grp = names.map((nm, i) => { return pill({ id: `${p}-g${i + 1}`, x: 24, y: Y0 + 72 * (i + 1), text: nm, mono: true, color: PAL.ink, fill: HYB, textFill: PAL.onFill, sw: 2 }); });
const pk = (n, a) => K.packet({ id: `${p}-pk${n}`, x: a[0], y: a[1], z: a[2], r: 14 });
const pkOf = (n) => (n % 2 ? (n <= 2 ? FLOW.a1 : FLOW.a1) : FLOW.a2);
const scene = hybDefs(p) + K.defs(p) +
  `<g id="${p}-client-g">${g.client}${g.clientBb}${g.clientT}</g>` +
  `<g id="${p}-alb-g">${g.alb}${g.albBb}</g>${albT}` +
  `<g id="${p}-targets-g">${g.targets}${g.targetsBb}${g.targetsT}</g>` +
  g.deck1 + g.deck2 + dial +
  pk(1, FLOW.a1) + pk(2, FLOW.a2) + pk(3, FLOW.a1) + pk(4, FLOW.a2);
const markup = K.svg(p, BOX.w, BOX.h, `<g id="${p}-cam">${scene}</g>${tls13.svg}${tls12.svg}${rh.svg}${rc.svg}${lead}${grp.map((q) => q.svg).join("")}`, "position:absolute;left:0;top:0;overflow:hidden");

const mv = (id, a, b, t, d) => flight(id, a, b, t, d);
const T = [];
T.push(...hidePk([1, 2, 3, 4].map((k) => `${p}-pk${k}`)));
T.push(`tl.set("#${p}-needle", { rotation: 0, svgOrigin: "${dcx} ${dcy}" }, 0);`);
T.push(`tl.set("#${p}-t12, #${p}-rc", { opacity: 0 }, 0);`);
T.push(appear(`#${p}-client-g`, 0.15, 0.6, -20), appear(`#${p}-alb-g`, 0.3, 0.6, -20), appear(`#${p}-targets-g`, 0.45, 0.6, -20));
T.push(fade(`#${p}-albtg`, 0.45, 0.5, 0, 1, true), appear(`#${p}-dial`, 0.8, 0.5, 6));
T.push(fade(`#${p}-deck1`, 0.4, 0.5, 0, 1, true), fade(`#${p}-deck2`, 0.5, 0.5, 0, 1, true));
T.push(appear(`#${p}-t13`, 1.0, 0.5, 8));
T.push(`tl.fromTo("#${p}-needle", { rotation: 0, svgOrigin: "${dcx} ${dcy}" }, { rotation: 60, svgOrigin: "${dcx} ${dcy}", duration: 0.6, ease: "power2.out" }, 1.2);`);
T.push(...mv(`${p}-pk1`, FLOW.a1, FLOW.b1, 1.2, 0.5), ...mv(`${p}-pk2`, FLOW.a2, FLOW.b2, 1.7, 0.5));
T.push(appear(`#${p}-rh`, 1.8, 0.6, 8));
T.push(setBeat(2));
T.push(fade(`#${p}-rh`, 0, 0.4, 1, 0), fade(`#${p}-t13`, 0, 0.4, 1, 0));
T.push(fade(`#${p}-t12`, 0.4, 0.4, 0, 1));
T.push(`tl.fromTo("#${p}-needle", { rotation: 60, svgOrigin: "${dcx} ${dcy}" }, { rotation: -60, svgOrigin: "${dcx} ${dcy}", duration: 0.8, ease: "power2.inOut", immediateRender: false }, "b2+=0.4");`);
T.push(...mv(`${p}-pk3`, FLOW.a1, FLOW.b1, 0.6, 0.5), ...mv(`${p}-pk4`, FLOW.a2, FLOW.b2, 1.1, 0.5));
T.push(appear(`#${p}-rc`, 1.4, 0.6, 8));
T.push(setBeat(3));
T.push(appear(`#${p}-gl`, 0, 0.5, 8), appear(`#${p}-g1`, 0.1, 0.5, 8), appear(`#${p}-g2`, 0.5, 0.5, 8), appear(`#${p}-g3`, 0.9, 0.7, 8));
write(dir, { markup: `    ${markup}`, timeline: T.join("\n"), name: "47" });




