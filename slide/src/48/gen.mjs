// Slide 48: the default depends on the tool (scene Listener, same world as slide 47). Two doors, console and IaC.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listenerWorld, SL, Z } from "../47/lw.mjs";import { boxOf } from "../layouts.mjs";
import { K, PAL, SOFT, appear, fade, setBeat, pill, txt, write } from "../42/helpers.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s48", BOX = boxOf(48);
const Wd = listenerWorld(p, BOX, { l: 40, r: 40, t: 250, b: 190 });
const { g, C } = Wd;
const [ax, ay] = K.iso(...C.alb);
const D1 = [50, 150, Z], D2 = [150, 50, Z];
const [d1x, d1y] = K.iso(...D1), [d2x, d2y] = K.iso(...D2);
const doors =
  `<g id="${p}-d1">${K.billboard({ id: `${p}-d1b`, x: D1[0], y: D1[1], z: Z, icon: "s48-console", size: 96 })}${K.label({ id: `${p}-d1t`, x: D1[0], y: D1[1], z: Z, dy: -96 - 24, text: "console", anchor: "middle" })}</g>` +
  `<g id="${p}-d2">${K.billboard({ id: `${p}-d2b`, x: D2[0], y: D2[1], z: Z, icon: "s48-terminal", size: 96 })}</g>`;
const POL = "ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09", OLD = "ELBSecurityPolicy-2016-08";
const top = pill({ id: `${p}-pa`, x: 24, y: 24, text: POL, color: PAL.pq, fill: PAL.pq, textFill: PAL.onFill });
const bot = pill({ id: `${p}-pb`, x: 584, y: BOX.h - 24 - 62, text: OLD, color: PAL.classical, fill: SOFT.classical, textFill: PAL.ink, sw: 4 });
const Yb = BOX.h - 24 - 62;
const iac = txt({ id: `${p}-iac`, x: 24, y: Yb + 44, text: "CLI, CloudFormation, CDK" });
const lead1 = `<path id="${p}-l1" d="M${d1x} ${d1y - 96 - 70} V${24 + 62}" fill="none" stroke="${PAL.pq}" stroke-width="4" stroke-dasharray="8 6"/>`;
const lead2 = `<path id="${p}-l2" d="M${d2x} ${d2y + 10} L${d2x} ${Yb - 6} H${584 + 20}" fill="none" stroke="${PAL.classical}" stroke-width="4" stroke-dasharray="8 6"/>`;
const nlb = pill({ id: `${p}-nlb`, x: ax, y: 112, text: "NLB: same policies, same defaults", color: PAL.ink, anchor: "middle" });
const lead3 = `<path id="${p}-l3" d="M${ax} 174 V${ay - 138 - 44}" fill="none" stroke="${PAL.ink}" stroke-width="4" stroke-dasharray="8 6"/>`;
const scene = K.defs(p) +
  `<g id="${p}-client-g">${g.client}</g>` + `<g id="${p}-alb-g">${g.alb}${g.albBb}${txt({ x: ax, y: ay - 138, text: "ALB", anchor: "middle" })}</g>` +
  `<g id="${p}-targets-g">${g.targets}${g.targetsBb}${g.targetsT}</g>` + g.deck1 + g.deck2 + doors;
const markup = K.svg(p, BOX.w, BOX.h, `<g id="${p}-cam">${scene}</g>${lead1}${lead2}${lead3}${top.svg}${iac}${bot.svg}${nlb.svg}`, "position:absolute;left:0;top:0;overflow:hidden");
const T = [];
T.push(appear(`#${p}-client-g`, 0.15, 0.6, -20), appear(`#${p}-alb-g`, 0.3, 0.6, -20), appear(`#${p}-targets-g`, 0.45, 0.6, -20));
T.push(fade(`#${p}-deck1`, 0.4, 0.5, 0, 1, true), fade(`#${p}-deck2`, 0.5, 0.5, 0, 1, true));
T.push(appear(`#${p}-d1`, 0.9, 0.6, -14), appear(`#${p}-d2`, 1.0, 0.6, -14));
T.push(fade(`#${p}-l1`, 1.3, 0.5, 0, 1, true), appear(`#${p}-pa`, 1.5, 0.9, 8));
T.push(setBeat(2));
T.push(appear(`#${p}-iac`, 0, 0.6, 8), fade(`#${p}-l2`, 0.4, 0.6, 0, 1, true), appear(`#${p}-pb`, 1.0, 1.0, 8));
T.push(setBeat(3));
T.push(appear(`#${p}-nlb`, 0, 0.9, 8), fade(`#${p}-l3`, 0.9, 0.7, 0, 1, true));
write(dir, { markup: `    ${markup}`, timeline: T.join("\n"), name: "48" });


