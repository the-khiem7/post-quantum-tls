// Helpers shared by the generators of slides 13-18. Not a slide file: gen.mjs of each slide imports it.
import fs from "node:fs";
import path from "node:path";
import { K, PAL, FONT, BODY, setLook, fit, off, LINK, linkWorld, boxOf, fitRect, sceneIn, FRAMES } from "../world.mjs";

export { K, PAL, BODY, setLook, fit, off, LINK, linkWorld, boxOf, fitRect, sceneIn, FRAMES };
export const W = 1728;
const MONO = FONT, SANS = FONT;

const FILL = { classical: PAL.classicalSoft, pq: PAL.pqSoft, attacker: PAL.attackerSoft, bg: PAL.bg, surface: PAL.surface, rust: PAL.classicalSoft, teal: PAL.pqSoft, violet: PAL.attackerSoft, paper: PAL.bg, grey: PAL.bg };
export const SOFT = FILL;

/** Estimated text width (px) of a 40 px label. */
export const tw = (text, mono = false, size = 40) => Math.ceil(String(text).length * size * (mono ? 0.62 : 0.6));

/**
 * Rounded message chip. lines: [{ t, mono, fill, size }]; badge: number in a circle at the left; returns { svg, w, h }.
 * Every id and class is given by the caller (slide prefix).
 */
export function chip({ id, x, y, w, lines, stroke = PAL.ink, fill = PAL.bg, sw = 3, badge, badgeFill = PAL.ink, dash }) {
  const lh = 52, padY = 12, h = padY * 2 + lines.length * lh;
  const left = badge != null ? 74 : 22;
  const need = left + Math.max(...lines.map((l) => tw(l.t, l.mono, l.size ?? 40))) + 22;
  const ww = w ?? need;
  let s = `<g id="${id}"><rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  if (badge != null) s += `<circle cx="${x + 38}" cy="${y + h / 2}" r="24" fill="${badgeFill}"/><text x="${x + 38}" y="${y + h / 2 + 14}" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="40" fill="${PAL.onFill}">${badge}</text>`;
  lines.forEach((l, i) => {
    s += `<text x="${x + left}" y="${y + padY + i * lh + 38}" font-family="${l.mono ? MONO : SANS}" font-weight="${l.weight ?? (l.mono ? 600 : 700)}" font-size="${l.size ?? 40}" fill="${l.fill ?? PAL.ink}">${l.t}</text>`;
  });
  return { svg: s + `</g>`, w: ww, h };
}

/** Link world of a slide: client, server, bridge (same world coordinates as linkWorld) fitted into the middle column between the
 *  left and right chip columns (x 494 to 1214 of the plate) so no chip overlaps a slab; the view is set by fit(), labels keep 40 px. */
export const COL = { x: 494, w: 720 };
export function link(p, h) {
  setLook();
  const c = LINK.client, s = LINK.server, b = LINK.bridge;
  const corners = [[c.x, c.y, 0], [s.x + s.w, s.y, 0], [c.x, c.y + c.d, 0], [s.x + s.w, s.y + s.d, 0], [c.x + 130, c.y + 130, 190], [s.x + 130, s.y + 130, 190]];
  const v0 = fit(corners, { w: COL.w, h }, { l: 50, r: 50, t: 120, b: 30 });
  const view = { ...v0, ox: v0.ox + COL.x };
  K.view(view);
  const top = (r) => [r.x + r.w / 2, r.y + r.d / 2, r.h];
  const g = {
    defs: K.defs(p),
    client: K.slab({ id: `${p}-client`, ...c, edge: PAL.ink, top: PAL.slab }) + K.billboard({ id: `${p}-client-bb`, x: top(c)[0], y: top(c)[1], z: c.h, icon: "laptop", size: LINK.size }) + K.label({ id: `${p}-client-t`, x: top(c)[0], y: top(c)[1], z: c.h, dy: -LINK.size - 28, text: "client", anchor: "middle" }),
    server: K.slab({ id: `${p}-server`, ...s, edge: PAL.ink, top: PAL.slab }) + K.billboard({ id: `${p}-server-bb`, x: top(s)[0], y: top(s)[1], z: s.h, icon: "server", size: LINK.size }) + K.label({ id: `${p}-server-t`, x: top(s)[0], y: top(s)[1], z: s.h, dy: -LINK.size - 28, text: "server", anchor: "middle" }),
    bridge: K.bridge({ id: `${p}-bridge`, ...b, color: PAL.ink, pathId: `${p}-path`, post: 0 }),
  };
  const pts = { client: top(c), server: top(s), bridgeA: [b.from[0], b.from[1], b.z + b.h], bridgeB: [b.to[0], b.to[1], b.z + b.h] };
  const w = { view, g, pts };
  return { w, dy: 0, wrap: (inner) => K.svg(p, W, h, `${g.defs}<g id="${p}-cam">${inner}</g>`) };
}
/** Link world fitted into a rectangle of the slide's own picture box B = boxOf(n): `rect` { x, y, w, h } (default the whole box).
 *  Same world coordinates as linkWorld; only the view changes. wrap() draws the svg of the whole box. */
export function linkIn(p, B, rect = { x: 0, y: 0, w: B.w, h: B.h }, pad = { l: 40, r: 40, t: 150, b: 24 }) {
  setLook();
  const c = LINK.client, s = LINK.server, b = LINK.bridge;
  const corners = [[c.x, c.y, 0], [s.x + s.w, s.y, 0], [c.x, c.y + c.d, 0], [s.x + s.w, s.y + s.d, 0], [c.x + 130, c.y + 130, 190], [s.x + 130, s.y + 130, 190]];
  const v0 = fit(corners, { w: rect.w, h: rect.h }, pad);
  const view = { ...v0, ox: v0.ox + rect.x, oy: v0.oy + rect.y };
  K.view(view);
  const top = (r) => [r.x + r.w / 2, r.y + r.d / 2, r.h];
  const g = {
    defs: K.defs(p),
    client: K.slab({ id: `${p}-client`, ...c, edge: PAL.ink, top: PAL.slab }) + K.billboard({ id: `${p}-client-bb`, x: top(c)[0], y: top(c)[1], z: c.h, icon: "laptop", size: LINK.size }) + K.label({ id: `${p}-client-t`, x: top(c)[0], y: top(c)[1], z: c.h, dy: -LINK.size - 28, text: "client", anchor: "middle" }),
    server: K.slab({ id: `${p}-server`, ...s, edge: PAL.ink, top: PAL.slab }) + K.billboard({ id: `${p}-server-bb`, x: top(s)[0], y: top(s)[1], z: s.h, icon: "server", size: LINK.size }) + K.label({ id: `${p}-server-t`, x: top(s)[0], y: top(s)[1], z: s.h, dy: -LINK.size - 28, text: "server", anchor: "middle" }),
    bridge: K.bridge({ id: `${p}-bridge`, ...b, color: PAL.ink, pathId: `${p}-path`, post: 0 }),
  };
  const pts = { client: top(c), server: top(s), bridgeA: [b.from[0], b.from[1], b.z + b.h], bridgeB: [b.to[0], b.to[1], b.z + b.h] };
  return { w: { view, g, pts }, dy: 0, wrap: (inner) => K.svg(p, B.w, B.h, `${g.defs}<g id="${p}-cam">${inner}</g>`) };
}
/** Rust or teal overlay of a link slab (a glow): same geometry, tinted top, thicker edge. */
export function slabGlow(p, which, color, soft) {
  const s = LINK[which], m = 22;
  return K.slab({ id: `${p}-${which}-glow`, x: s.x - m, y: s.y - m, w: s.w + 2 * m, d: s.d + 2 * m, h: s.h, edge: color, top: soft, sw: 5 });
}

// ---- timeline emitters (return JS source lines) ----
const n = (v) => Math.round(v * 1000) / 1000;
let LABEL = "";
/** Beats after the first are positioned from a label at the timeline end, so GSAP keeps children in creation order (build moves them). */
export const setBeat = (k) => { LABEL = `b${k}`; return `beat(${k}); tl.addLabel("${LABEL}");`; };
const T0 = (t) => (LABEL ? `"${LABEL}+=${n(t)}"` : n(t));
export const pos = T0;
/** Fade and rise in. */
export const appear = (sel, t, d = 0.4, y = 12) => `tl.fromTo("${sel}", { opacity: 0, y: ${y} }, { opacity: 1, y: 0, duration: ${n(d)}, ease: "power2.out" }, ${T0(t)});`;
/** Opacity only, from a to b; later tweens must not render early. */
export const fade = (sel, t, d, a, b, early = false) => `tl.fromTo("${sel}", { opacity: ${a} }, { opacity: ${b}, duration: ${n(d)}, ease: "power1.inOut"${early ? "" : ", immediateRender: false"} }, ${T0(t)});`;
/** One packet flight from world point a to b: the packet exists from the start hidden (set in beat 1). */
export function flight(id, a, b, t, d) {
  const o = off(a, b);
  return [
    `tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", immediateRender: false }, ${T0(t)});`,
    `tl.fromTo("#${id}", { x: 0, y: 0 }, { x: ${o.x}, y: ${o.y}, duration: ${n(d)}, ease: "power1.inOut", immediateRender: false }, ${T0(t)});`,
    `tl.fromTo("#${id}", { opacity: 1 }, { opacity: 0, duration: 0.12, ease: "none", immediateRender: false }, ${T0(t + d - 0.12)});`,
  ];
}
export const hidePk = (ids) => ids.map((id) => `tl.set("#${id}", { opacity: 0, x: 0, y: 0 }, 0);`);

/** Writes the three generated files beside the slide. */
export function write(dir, { markup, timeline, live, style }) {
  const hdr = (c) => `GENERATED by gen.mjs (edit that, not this file)`;
  fs.writeFileSync(path.join(dir, "markup.html"), `    <!-- ${hdr()} -->
${markup}
`);
  fs.writeFileSync(path.join(dir, "timeline.js"), `// ${hdr()}
${timeline}
`);
  if (live) fs.writeFileSync(path.join(dir, "live.js"), `// ${hdr()}
${live}
`);
  if (style) fs.writeFileSync(path.join(dir, "style.css"), style);
}
