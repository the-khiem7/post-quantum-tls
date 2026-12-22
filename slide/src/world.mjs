// Shared isometric world, look B Ledger. SHARED FILE. Slide generators (slide/src/NN/gen.mjs) import it:
//   import { K, PAL, FONT, MONO, BODY, BODY2, setLook, fit, off, linkWorld } from "../world.mjs";
// Scene worlds that only some slides share (Lockbox 31-32, Listener 47-48, ...) go in slide/src/world/<scene>.mjs,
// kept next to the slides that use them. The kit itself is engine/skill/iso-kit.mjs, untouched.
import * as K from "../../engine/skill/iso-kit.mjs";

export { K };
export { boxOf, geoOf, geometry, LAYOUTS } from "./layouts.mjs";
/**
 * Look B (Ledger) palette. Same values as the CSS variables in look.css (use var(--name) in markup and style.css, PAL in generators).
 * Flat-shaded iso: white tops, slate side tones, thin slate outline, no shadow, no glow.
 * New names: bg, surface, ink, muted, accent (chrome only, never data), grid, classical, pq, hybridA/hybridB, attacker, onFill, side, soft tints.
 */
export const PAL = {
  bg: "#FFFFFF", surface: "#F1F5F9", ink: "#0F172A", muted: "#475569", accent: "#1D4ED8", grid: "#CBD5E1",
  classical: "#C2380A", pq: "#1D6B72", attacker: "#AA0CDF", hybridA: "#C2380A", hybridB: "#1D6B72", onFill: "#FFFFFF", side: "#CBD5E1", slab: "#FFFFFF",
  classicalSoft: "#EFECED", pqSoft: "#E6EEF2", attackerSoft: "#EDE9F8",
};
/** Font families for SVG font-family attributes in generators. Look B is Inter only; MONO is Inter too (no monospace). */
export const FONT = "'Inter', Arial, sans-serif";
export const MONO = FONT;
/** Inner size of the plate (px) that a scene svg is drawn in. Measured in the built deck: the plate is 1728 wide, 707 tall with a one-line title
 *  and a one-line claim, 639 with a two-line title (a two-line claim takes 50 px more). BODY / BODY2 are the safe sizes for one-line / two-line titles. */
export const BODY = { w: 1728, h: 700 };
export const BODY2 = { w: 1728, h: 626 };

/** Sets the kit theme for look B. Call once at the top of a generator. */
export function setLook() {
  K.theme({
    face: PAL.slab, shadow: PAL.side, edge: PAL.ink, text: PAL.ink, font: FONT, mono: MONO,
    iconDir: "assets/icons/", base: PAL.grid, baseEdge: PAL.muted, leader: PAL.muted,
    flow: PAL.classical, flowTop: PAL.classicalSoft, sphere: ["#FFEBE3", "#E6794F", PAL.classical], blocked: PAL.attacker, blockedSphere: ["#F3DAFB", "#C85EE8", PAL.attacker], blockEdge: PAL.bg,
  });
}
/** Sets the view so that the world points fill `box` ({ w, h }) with a margin; returns { ox, oy, s }. */
export function fit(points, box = BODY, pad = { l: 40, r: 40, t: 150, b: 50 }) {
  K.view({ ox: 0, oy: 0, s: 1 });
  const p = points.map(([x, y, z]) => K.iso(x, y, z ?? 0));
  const minX = Math.min(...p.map((q) => q[0])), maxX = Math.max(...p.map((q) => q[0]));
  const minY = Math.min(...p.map((q) => q[1])), maxY = Math.max(...p.map((q) => q[1]));
  const s = Math.min((box.w - pad.l - pad.r) / (maxX - minX), (box.h - pad.t - pad.b) / (maxY - minY));
  const v = { ox: Math.round(pad.l + (box.w - pad.l - pad.r - (maxX - minX) * s) / 2 - minX * s), oy: Math.round(pad.t - minY * s), s: Math.round(s * 1000) / 1000 };
  K.view(v);
  return v;
}

/** Screen offset { x, y } between two world points, for a GSAP tween of a packet placed at the first point. */
export function off(a, b) {
  const [ax, ay] = K.iso(...a), [bx, by] = K.iso(...b);
  return { x: Math.round((bx - ax) * 10) / 10, y: Math.round((by - ay) * 10) / 10 };
}

/** n world points on a circle of radius r around (cx, cy) at height z. */
export const ring = (cx, cy, r, n, z = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / n), cy + r * Math.sin((2 * Math.PI * i) / n), z]);

/**
 * "Link world": client slab, server slab, one bridge. Slides 1, 14, 15, 16, 18, 25, 42, 43 draw the same objects
 * at the same world coordinates, so a hand-off keeps its place. Call linkWorld(prefix) after setLook(); it sets the view.
 * Returns { view, g: { client, server, bridge, ... }, pts, svg(inner) }: `g` holds the layers separately so each slide
 * reveals them in its own order; ids start with the slide prefix.
 */
export const LINK = { client: { x: 0, y: 0, w: 260, d: 260, h: 16 }, server: { x: 700, y: 0, w: 260, d: 260, h: 16 }, bridge: { from: [260, 130], to: [700, 130], z: 16, h: 10, width: 44 }, size: 110 };
export function linkWorld(p) {
  setLook();
  const c = LINK.client, s = LINK.server, b = LINK.bridge;
  const corners = [[c.x, c.y, 0], [s.x + s.w, s.y, 0], [c.x, c.y + c.d, 0], [s.x + s.w, s.y + s.d, 0], [c.x + 130, c.y + 130, 190], [s.x + 130, s.y + 130, 190]];
  const view = fit(corners);
  const top = (r) => [r.x + r.w / 2, r.y + r.d / 2, r.h];
  const g = {
    defs: K.defs(p),
    client: K.slab({ id: `${p}-client`, ...c, edge: PAL.ink, top: PAL.slab }) + K.billboard({ id: `${p}-client-bb`, x: top(c)[0], y: top(c)[1], z: c.h, icon: "laptop", size: LINK.size }) + K.label({ id: `${p}-client-t`, x: top(c)[0], y: top(c)[1], z: c.h, dy: -LINK.size - 28, text: "client", anchor: "middle" }),
    server: K.slab({ id: `${p}-server`, ...s, edge: PAL.ink, top: PAL.slab }) + K.billboard({ id: `${p}-server-bb`, x: top(s)[0], y: top(s)[1], z: s.h, icon: "server", size: LINK.size }) + K.label({ id: `${p}-server-t`, x: top(s)[0], y: top(s)[1], z: s.h, dy: -LINK.size - 28, text: "server", anchor: "middle" }),
    bridge: K.bridge({ id: `${p}-bridge`, ...b, color: PAL.ink, pathId: `${p}-path`, post: 0 }),
  };
  const pts = { client: top(c), server: top(s), bridgeA: [b.from[0], b.from[1], b.z + b.h], bridgeB: [b.to[0], b.to[1], b.z + b.h] };
  return { view, g, pts, svg: (inner, w = BODY.w, h = BODY.h) => K.svg(p, w, h, `<g id="${p}-cam">${inner}</g>`) };
}

// ---------- round 3: a scene in a frame of any size (full-bleed, half, third, opener split) ----------
/**
 * Standard picture frames of the layout system (px, the plate slot of layouts.mjs). The slide's own frame comes from boxOf(n):
 * it follows the real title lines, key point lines, marker and layout of that slide, so prefer boxOf(n) over these constants.
 */
export const FRAMES = {
  full: { w: 1728, h: 856 },        // L2 under a one-line title, no key point
  fullKey: { w: 1728, h: 784 },     // L2 with a one-line key point under the title
  half: { w: 1180, h: 800 },        // L3 and L7 scene card (text column 516 px at the right)
  twoThirds: { w: 1088, h: 800 },   // L4 scene card (text column 610 px at the left)
  opener: { w: 1088, h: 612 },      // L4 under the 250 px opener band (slide 27)
  third: { w: 516, h: 800 },        // a narrow scene card
};
/**
 * Fits world points into a rectangle { w, h } with margins in proportion to it, same geometry and camera model as fit():
 * only the view (ox, oy, s) changes. pad is { l, r, t, b } in px and overrides the proportional default.
 * Returns the view; draw with K.svg(prefix, rect.w, rect.h, ...) or sceneIn().
 */
export function fitRect(points, rect, pad) {
  const p = pad ?? { l: Math.round(rect.w * 0.03), r: Math.round(rect.w * 0.03), t: Math.round(rect.h * 0.06), b: Math.round(rect.h * 0.05) };
  return fit(points, rect, p);
}
/** Wraps scene markup in the svg of a rect (id prefix, one camera group `<prefix>-cam`), as linkWorld(p).svg does for the full frame. */
export const sceneIn = (prefix, rect, inner) => K.svg(prefix, rect.w, rect.h, `<g id="${prefix}-cam">${inner}</g>`);