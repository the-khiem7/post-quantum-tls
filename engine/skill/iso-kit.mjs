// Isometric kit: small pure functions that return SVG markup strings for isometric scenes. Deterministic (no
// randomness), so a generator reruns to the same bytes. Theme-neutral: colours, fonts and the icon folder come from
// theme(), with neutral defaults for a dark slide.
//
// PROJECTION (true isometric, 30 degrees):
//   screen x = (x - y) * cos 30 * s + ox
//   screen y = ((x + y) * sin 30 - z) * s + oy
// With s = 1 a world unit is 1 px of screen height along z, and the ground axes x and y each map to 1 px of
// screen length along their diagonal. Axes: x runs to the lower right, y runs to the lower left, z is up.
// So a larger x moves right and down, a larger y moves left and down, a larger z moves straight up.
// The viewer looks from the (+x, +y, +z) side: the visible faces of a block are its top, its +y face (front left)
// and its +x face (front right). Painter's order: draw far things (small x + y) and low things (small z) first.
//
// VIEW: view({ ox, oy, s }) sets the screen position of the world origin and the world scale for every later call
// (module state, so call it once at the top of a generator script). ox, oy default to 0, s to 1.
//
// THEME: theme({ ... }) sets the palette, fonts and icon folder for every later call (module state, like view()).
// Call it once at the top of a generator, before any drawing. Keys and neutral defaults are in THEME below; a key
// left out keeps its current value.
//
// CAMERA: the slide wraps the whole scene in <g id="sNN-cam"> and moves it with GSAP (svgOrigin "0 0"). Use
// camTo(worldPoint, viewportCentre, scale) to get the { x, y, scale } that puts a world point at a viewport point.
//
// EXAMPLE
//   import * as K from "../../../engine/skill/iso-kit.mjs";
//   K.theme({ font: "Inter, Arial, sans-serif", iconDir: "assets/icons/" });
//   K.view({ ox: 864, oy: 150 });
//   const a = { x: 0, y: 0, w: 560, d: 560, z: 0, h: 16 };
//   const svg = K.svg("s03", 1728, 760, K.defs("s03") + `<g id="s03-cam">` +
//     K.slab({ id: "s03-cloud", ...a, edge: "#00a4a6" }) +
//     K.billboard({ id: "s03-app", x: 280, y: 280, z: 16, icon: "server", size: 96 }) +
//     K.label({ id: "s03-t", x: 280, y: 280, z: 16, dy: -150, text: "your app", anchor: "middle" }) +
//     `</g>`);
//
// Icons stay upright and unaltered (billboard); labels are flat, upright and carry a halo in the shadow colour.

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const V = { ox: 0, oy: 0, s: 1 };
const r1 = (n) => Math.round(n * 10) / 10;

// Neutral defaults for a dark slide. Packet and blocked colours mean flow and refusal, not a brand, so they keep
// an amber and a red unless a theme overrides them.
const THEME = {
  face: "#1a1f2b", // default top fill of a slab or prism
  shadow: "#0b0e14", // side faces are mixed toward it; also the label halo
  edge: "#c8cdd8", // default outline of a slab, prism or zone
  text: "#fff", // label fill
  font: "system-ui, Arial, sans-serif", // label font
  mono: "Consolas, 'Courier New', monospace", // label font with mono: true
  iconDir: "assets/icons/", // folder of the icon files, relative to the deck page, with a trailing slash
  base: "#05070b", // fill of the ellipse an icon stands on
  baseEdge: "rgba(220,224,232,0.45)", // its outline unless glow is given
  leader: "rgba(220,224,232,0.6)", // leader line colour
  flow: "#ff9900", // packet glow, bridge default
  flowTop: "#2a1d0a", // bridge deck top
  sphere: ["#fff2cc", "#ffb43a", "#e07800"], // packet gradient stops: highlight, body, rim
  blocked: "#ff5c5c", // blocked packet halo and block marker
  blockedSphere: ["#ffd0d0", "#ff7a7a", "#c22a2a"], // blocked packet gradient stops
  blockEdge: "#11141b", // block marker outline
};
const T = { ...THEME };

/** Sets theme keys (see THEME) for every later call. theme() with no argument restores the neutral defaults. */
export function theme(opts) {
  if (!opts) Object.assign(T, THEME);
  else Object.assign(T, opts);
  return { ...T };
}

/** Sets the screen position of the world origin (x=y=z=0) and a uniform world scale s (screen px per world unit, default 1). Icon sizes, text sizes and line widths are screen px and ignore s. */
export function view({ ox = 0, oy = 0, s = 1 } = {}) {
  V.ox = ox;
  V.oy = oy;
  V.s = s;
}

/** World point -> screen point [sx, sy]. */
export function iso(x, y, z = 0) {
  return [r1((x - y) * COS * V.s + V.ox), r1(((x + y) * SIN - z) * V.s + V.oy)];
}

/** Camera transform { x, y, scale } for GSAP (svgOrigin "0 0") that puts the screen point of world point `p` ([x,y,z]) at `centre` ([cx, cy]) at `scale`. */
export function camTo(p, centre, scale) {
  const [sx, sy] = iso(p[0], p[1], p[2] ?? 0);
  return { x: r1(centre[0] - scale * sx), y: r1(centre[1] - scale * sy), scale };
}

/** Space-separated "sx,sy" string of world points, for polygon points. */
const pts = (list) => list.map(([x, y, z]) => iso(x, y, z).join(",")).join(" ");

/** Multiplies a #rrggbb colour by f (0..1 darkens). */
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return "#" + [16, 8, 0].map((s) => c(s).toString(16).padStart(2, "0")).join("");
}

/** Blends hex colour a toward hex colour b by t (0 = a, 1 = b). */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (sh) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return "#" + [16, 8, 0].map((sh) => c(sh).toString(16).padStart(2, "0")).join("");
}

/** SVG path data through world points: pathD([[x,y,z], ...], radius?). A radius rounds the corners (in screen px). */
export function pathD(points, radius = 0) {
  const p = points.map(([x, y, z]) => iso(x, y, z ?? 0));
  if (!radius || p.length < 3) return "M" + p.map((q) => q.join(" ")).join(" L");
  let d = "M" + p[0].join(" ");
  for (let i = 1; i < p.length - 1; i++) {
    const [px, py] = p[i - 1], [cx, cy] = p[i], [nx, ny] = p[i + 1];
    const l1 = Math.hypot(cx - px, cy - py), l2 = Math.hypot(nx - cx, ny - cy);
    const a = Math.min(radius, l1 / 2), b = Math.min(radius, l2 / 2);
    d += ` L${r1(cx - ((cx - px) / l1) * a)} ${r1(cy - ((cy - py) / l1) * a)} Q${cx} ${cy} ${r1(cx + ((nx - cx) / l2) * b)} ${r1(cy + ((ny - cy) / l2) * b)}`;
  }
  const last = p[p.length - 1];
  return d + ` L${last.join(" ")}`;
}

/**
 * Vertical prism over a convex ground polygon (world [x,y] list, clockwise on screen as x right/y left).
 * Draws the visible side faces (outward normal with nx + ny > 0) and the top face. z is the base, h the height.
 * opts: id, top, sideL (face toward +y), sideR (face toward +x), edge, sw, dash, topOpacity.
 */
export function prism(poly, { z = 0, h = 10, id, top = T.face, sideL, sideR, edge = T.edge, sw = 2, dash = false, topOpacity = 0.92 } = {}) {
  const sides = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n];
    // outward normal of an edge for polygons wound x+ then y+ (as the callers build them)
    const nx = y2 - y1, ny = -(x2 - x1);
    if (nx + ny <= 0) continue;
    const fill = nx >= ny ? (sideR ?? mix(edge, T.shadow, 0.84)) : (sideL ?? mix(edge, T.shadow, 0.72));
    sides.push(`<polygon points="${pts([[x1, y1, z], [x2, y2, z], [x2, y2, z + h], [x1, y1, z + h]])}" fill="${fill}" stroke="${edge}" stroke-width="${sw}" stroke-linejoin="round"/>`);
  }
  const topPts = pts(poly.map(([x, y]) => [x, y, z + h]));
  const da = dash ? ` stroke-dasharray="14 10"` : "";
  return `<g${id ? ` id="${id}"` : ""}>${sides.join("")}<polygon points="${topPts}" fill="${top}" fill-opacity="${topOpacity}" stroke="${edge}" stroke-width="${sw}" stroke-linejoin="round"${da}/></g>`;
}

/** Axis-aligned rectangle as a ground polygon, wound for prism(): (x,y) -> (x+w,y) -> (x+w,y+d) -> (x,y+d). */
const rect = (x, y, w, d) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];

/**
 * Platform: top face plus the two visible side faces.
 * slab({ x, y, w, d, h, z, edge, top, side, id, dash }): x, y = back corner on the ground, w along x, d along y,
 * z = bottom height, h = thickness, edge = outline colour, top = top fill, side = side fill (the +x face is drawn darker),
 * dash = dashed top outline (an Availability Zone drawn as a raised dashed slab).
 */
export function slab({ x, y, w, d, h = 12, z = 0, edge = T.edge, top = T.face, side, id, dash = false, sw = 2.5, topOpacity = 0.92 }) {
  return prism(rect(x, y, w, d), { z, h, id, top, edge, sw, dash, topOpacity, sideL: side, sideR: side ? shade(side, 0.75) : undefined });
}

/** Dashed outline drawn flat on a top face at height z (no thickness). zone({ x, y, w, d, z, color, fill, id, sw }). */
export function zone({ x, y, w, d, z = 0, color = T.edge, fill = "none", fillOpacity = 0.08, id, sw = 3, dash = "16 10" }) {
  return `<polygon${id ? ` id="${id}"` : ""} points="${pts(rect(x, y, w, d).map(([a, b]) => [a, b, z]))}" fill="${fill}" fill-opacity="${fillOpacity}" stroke="${color}" stroke-width="${sw}" stroke-dasharray="${dash}" stroke-linejoin="round"/>`;
}

/**
 * Raised connector between two points on the ground, e.g. a peering between two slabs.
 * bridge({ from: [x,y], to: [x,y], z, h, width, color, id, pathId, post }): a deck of `width` (world units) along the
 * line from `from` to `to`, base height z, thickness h. Axis-aligned runs (same x or same y) are drawn exactly;
 * a pathId adds an invisible <path> along the deck centre, h above the deck top, for packets (see pathD, packet).
 * post adds two short pillars of that height under the ends. The deck is drawn as a prism, so it sorts like a slab.
 */
export function bridge({ from, to, z = 30, h = 10, width = 40, color = T.flow, id, pathId, post = 0, top = T.flowTop }) {
  const [x1, y1] = from, [x2, y2] = to;
  const hw = width / 2;
  let poly;
  if (Math.abs(y2 - y1) < 1e-6) poly = rect(Math.min(x1, x2), y1 - hw, Math.abs(x2 - x1), width);
  else if (Math.abs(x2 - x1) < 1e-6) poly = rect(x1 - hw, Math.min(y1, y2), width, Math.abs(y2 - y1));
  else throw new Error("bridge: use axis-aligned endpoints (same x or same y)");
  const posts = post
    ? [from, to].map(([px, py], i) => prism(rect(px - 6, py - 6, 12, 12), { z: z - post, h: post, edge: color, top: shade(color, 0.4), sw: 1.5, topOpacity: 1 })).join("")
    : "";
  const cl = (zz) => pathD([[x1, y1, zz], [x2, y2, zz]]);
  return `<g${id ? ` id="${id}"` : ""}>${posts}${prism(poly, { z, h, edge: color, top, sw: 2.5 })}${pathId ? `<path id="${pathId}" d="${cl(z + h + 18)}" fill="none" stroke="none"/>` : ""}</g>`;
}

/**
 * Upright icon standing on a small elliptical base. Never skewed.
 * billboard({ x, y, z, icon, size, id, base }): icon = file name without .svg in the theme's iconDir, size = icon edge in px.
 * The icon's bottom edge sits `lift` px above the world point; the shadow ellipse is centred on the point.
 */
export function billboard({ x, y, z = 0, icon, size = 96, id, lift = 8, base = true, glow }) {
  const [sx, sy] = iso(x, y, z);
  const shadow = base ? `<ellipse cx="${sx}" cy="${sy}" rx="${r1(size * 0.5)}" ry="${r1(size * 0.2)}" fill="${T.base}" fill-opacity="0.7" stroke="${glow ?? T.baseEdge}" stroke-width="2"/>` : "";
  return `<g${id ? ` id="${id}"` : ""}>${shadow}<image href="${T.iconDir}${icon}.svg" x="${r1(sx - size / 2)}" y="${r1(sy - size - lift)}" width="${size}" height="${size}"/></g>`;
}

/**
 * Flat upright text anchored at a world point, with a halo in the shadow colour so it reads over any slab.
 * label({ x, y, z, text, size, anchor, fill, weight, dx, dy, id, mono, icon, iconSize }): dx, dy shift in screen px;
 * anchor = "start" | "middle" | "end"; icon = icon file name drawn 48 px left of the text (start/middle: before it).
 * text may contain <tspan> markup. Default size 40 (the minimum for audience text).
 */
export function label({ x = 0, y = 0, z = 0, text, size = 40, anchor = "start", fill = T.text, weight = 700, dx = 0, dy = 0, id, mono = false, icon, iconSize = 48 }) {
  const [sx0, sy0] = iso(x, y, z);
  const sx = sx0 + dx, sy = sy0 + dy;
  const font = `font-family="${mono ? T.mono : T.font}"`;
  // Rough text width for aligning the icon next to the text.
  const plain = String(text).replace(/<[^>]+>/g, "");
  const tw = plain.length * size * (mono ? 0.6 : 0.56);
  const gap = icon ? iconSize + 10 : 0;
  const total = tw + gap;
  const left = anchor === "start" ? sx : anchor === "middle" ? sx - total / 2 : sx - total;
  const ic = icon ? `<image href="${T.iconDir}${icon}.svg" x="${r1(left)}" y="${r1(sy - iconSize + 8)}" width="${iconSize}" height="${iconSize}"/>` : "";
  const tx = icon ? left + gap : sx;
  const ta = icon ? "start" : anchor;
  return `<g${id ? ` id="${id}"` : ""}>${ic}<text x="${r1(tx)}" y="${r1(sy)}" text-anchor="${ta}" ${font} font-size="${size}" font-weight="${weight}" fill="${fill}" stroke="${T.shadow}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${text}</text></g>`;
}

/** Thin dashed leader line from a world point to a world point plus a screen shift (dx, dy px) on the end, for tying a label to a slab. leader({ from:[x,y,z], to:[x,y,z], dx, dy, color, id, sw }) */
export function leader({ from, to, dx = 0, dy = 0, color = T.leader, id, sw = 2 }) {
  const a = iso(...from), b = iso(...to);
  b[0] += dx;
  b[1] += dy;
  return `<path${id ? ` id="${id}"` : ""} d="M${a.join(" ")} L${b.join(" ")}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="6 6"/>`;
}

/** Shared gradient and filter defs for a slide; prefix must be the slide id ("s03"). Ids: <p>-sphere, <p>-blocked, <p>-glow. */
export function defs(p) {
  const stops = (c) => `<stop offset="0" stop-color="${c[0]}"/><stop offset="0.35" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/>`;
  return `<defs>` +
    `<radialGradient id="${p}-sphere" cx="35%" cy="30%" r="75%">${stops(T.sphere)}</radialGradient>` +
    `<radialGradient id="${p}-blocked" cx="35%" cy="30%" r="75%">${stops(T.blockedSphere)}</radialGradient>` +
    `<radialGradient id="${p}-glow"><stop offset="0" stop-color="${T.flow}" stop-opacity="0.75"/><stop offset="1" stop-color="${T.flow}" stop-opacity="0"/></radialGradient>` +
    `</defs>`;
}

/**
 * Packet sphere centred on its element origin (move it with GSAP x / y, or give it cx, cy via a world point).
 * packet({ id, x, y, z, r, blocked }): positioned at the world point; GSAP then moves it by screen offsets.
 * The sphere uses the theme's flow colours with a soft glow, the blocked colours when blocked. The id must start with
 * the slide prefix used in defs(), because the gradients are looked up as <prefix>-sphere.
 */
export function packet({ id, x = 0, y = 0, z = 0, r = 14, blocked = false }) {
  const [sx, sy] = iso(x, y, z);
  const p = id.split("-")[0];
  const g = blocked ? T.blocked : `url(#${p}-glow)`;
  return `<g id="${id}"><circle cx="${sx}" cy="${sy}" r="${r * 2.6}" fill="${blocked ? T.blocked : g}" fill-opacity="${blocked ? 0.25 : 1}"/><circle cx="${sx}" cy="${sy}" r="${r}" fill="url(#${p}-${blocked ? "blocked" : "sphere"})"/></g>`;
}

/** Blocked marker (flat, upright) at a world point: a circle with a cross. block({ x, y, z, r, id }) */
export function block({ x = 0, y = 0, z = 0, r = 30, id }) {
  const [sx, sy] = iso(x, y, z);
  return `<g${id ? ` id="${id}"` : ""}><circle cx="${sx}" cy="${sy}" r="${r}" fill="${T.blocked}" stroke="${T.blockEdge}" stroke-width="4"/><path d="M${sx - r * 0.38} ${sy - r * 0.38} L${sx + r * 0.38} ${sy + r * 0.38} M${sx + r * 0.38} ${sy - r * 0.38} L${sx - r * 0.38} ${sy + r * 0.38}" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`;
}

/** Wraps scene markup in the slide's <svg>: svg(prefix, width, height, inner, style) with the body-relative box. */
export function svg(p, w, h, inner, style = "position:absolute;left:0;top:0;overflow:hidden") {
  return `<svg id="${p}-svg" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="${style}">${inner}</svg>\n`;
}
