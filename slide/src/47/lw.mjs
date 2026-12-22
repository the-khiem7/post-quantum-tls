// Scene world "Listener" for slides 47 and 48 (copy of world/listener.mjs that takes the box and the pad of the slide): client, load balancer (ALB) and targets on one screen row,
// joined by two diagonal decks, with the policy dial above the balancer. Slide 48 draws the same objects at the same positions.
import { K, PAL, BODY2, setLook, fit, LINK } from "../world.mjs";

export const BOX = BODY2;  // default box of the old frame; the round 3 slides pass their own box and pad
export const Z = 16;
export const SL = { client: { x: 0, y: 0, w: 200, d: 200, h: 16 }, alb: { x: 330, y: -330, w: 200, d: 200, h: 16 }, targets: { x: 660, y: -660, w: 200, d: 200, h: 16 } };
const ctr = (r) => [r.x + r.w / 2, r.y + r.d / 2, r.h];
export const C = { client: ctr(SL.client), alb: ctr(SL.alb), targets: ctr(SL.targets) };
export const DECK1 = { a: [185, 15], b: [345, -145] }, DECK2 = { a: [515, -315], b: [675, -475] };
export const FLOW = { a1: [185, 15, 46], b1: [345, -145, 46], a2: [515, -315, 46], b2: [675, -475, 46] };

/** Deck of width 44 on the diagonal between two ground points (prism over an oriented rectangle). */
function deck(id, a, b, z, h, hw = 22) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  let n = [-u[1], u[0]];
  if (u[0] * n[1] - u[1] * n[0] <= 0) n = [-n[0], -n[1]];
  const pt = (p, s) => [p[0] + n[0] * hw * s, p[1] + n[1] * hw * s];
  return K.prism([pt(a, -1), pt(b, -1), pt(b, 1), pt(a, 1)], { id, z, h, edge: PAL.ink, top: PAL.classicalSoft, sw: 2.5 });
}

export function listenerWorld(p, box = BOX, pad = { l: 40, r: 40, t: 40, b: 120 }) {
  setLook();
  const corners = [];
  for (const r of Object.values(SL)) corners.push([r.x, r.y, 0], [r.x + r.w, r.y, 0], [r.x, r.y + r.d, 0], [r.x + r.w, r.y + r.d, 0]);
  corners.push([C.client[0], C.client[1], 200], [C.alb[0], C.alb[1], 330], [C.targets[0], C.targets[1], 200]);
  const view = fit(corners, box, pad);
  const slab = (id, r) => K.slab({ id, ...r, edge: PAL.ink, top: PAL.slab });
  const bb = (id, at, icon, size = LINK.size) => K.billboard({ id, x: at[0], y: at[1], z: at[2], icon, size });
  const lab = (id, at, text, o = {}) => K.label({ id, x: at[0], y: at[1], z: at[2], text, anchor: "middle", dy: -LINK.size - 28, ...o });
  const g = {
    client: slab(`${p}-client`, SL.client), clientBb: bb(`${p}-client-bb`, C.client, "laptop"), clientT: lab(`${p}-client-t`, C.client, "client"),
    alb: slab(`${p}-alb`, SL.alb), albBb: bb(`${p}-alb-bb`, C.alb, "s47-balancer"),
    targets: slab(`${p}-targets`, SL.targets), targetsBb: bb(`${p}-targets-bb`, C.targets, "server"), targetsT: lab(`${p}-targets-t`, C.targets, "targets"),
    deck1: deck(`${p}-deck1`, DECK1.a, DECK1.b, Z, 10), deck2: deck(`${p}-deck2`, DECK2.a, DECK2.b, Z, 10),
  };
  return { view, g, K, PAL, BOX, C, FLOW, lab, bb, scr: (at) => K.iso(...at) };
}

