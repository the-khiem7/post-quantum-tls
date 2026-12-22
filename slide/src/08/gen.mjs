// Slide 8: isometric scene "Curve walk". Run by build.mjs: writes markup.html, style.css, timeline.js beside itself.
// A grid slab with an elliptic curve y^2 = x^3 - 2x + 3 drawn on it. The client hops from G to aG, the server from G
// to bG, then each continues from the other's point and both land on abG. The hop counts are not shown.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { K, PAL, setLook, fitRect, boxOf } from "../world.mjs";
import { writeSlide } from "../09/table.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url)), p = "s08";
const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
const { w: W, h: H } = boxOf(8);   // L4: scene card 1088 x 856, text column 610 at the left
setLook();

const Z = 16, S = 560;
const SERVER_RUST = K.shade(PAL.classical, 0.55);
const CLIENT = PAL.classical, SERVER = SERVER_RUST;

// Curve: solve x^3 - 2x + 3 = y^2 for x (one real root), map into the slab.
const xOf = (y) => { let lo = -2.2, hi = 4.5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (m ** 3 - 2 * m + 3 - y * y > 0 ? (hi = m) : (lo = m)); } return (lo + hi) / 2; };
const P = (y) => { const a = -270 + ((xOf(y) + 1.9) / 5.3) * 400, b = y * 44; return [280 + (a + b) / 2, 280 + (b - a) / 2, Z]; };

// Points by their parameter y along the curve.
const pts = { G: -5.2, s1: -3.4, c1: -1.6, abG: 0.2, bG: 2.2, aG: 4.6 };
const W3 = Object.fromEntries(Object.entries(pts).map(([k, y]) => [k, P(y)]));

const client = [-30, 600, 0], server = [600, -30, 0];
const slabPts = [[0, 0, 0], [S, 0, 0], [0, S, 0], [S, S, 0], [client[0], client[1], 190], [server[0], server[1], 190], [client[0] - 60, client[1], 0], [server[0] + 60, server[1], 0]];
{ const v = fitRect(slabPts, { w: W, h: H }, { l: 130, r: 130, t: 110, b: 90 }); K.view({ ...v, oy: v.oy + 70 }); }

const sc = (w) => K.iso(...w);
const arc = (a, b, lift = 70) => {
  const [ax, ay] = sc(a), [bx, by] = sc(b);
  const d = Math.hypot(bx - ax, by - ay);
  const cx = (ax + bx) / 2, cy = (ay + by) / 2 - Math.max(lift, d * 0.4);
  return `M${ax} ${ay} Q${Math.round(cx * 10) / 10} ${Math.round(cy * 10) / 10} ${bx} ${by}`;
};
const hop = (id, a, b, color, sw) => `<path id="${id}" d="${arc(a, b)}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
const dot = (id, w, color, r = 13) => { const [x, y] = sc(w); return `<circle id="${id}" cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${PAL.bg}" stroke-width="4"/>`; };
const lab = (id, w, text, dx, dy, fill = PAL.ink, anchor = "middle") => K.label({ id, x: w[0], y: w[1], z: w[2], text, dx, dy, mono: true, anchor, fill, size: 44 });

// grid on the slab top
let grid = "";
for (let i = 1; i < 8; i++) {
  const t = (S / 8) * i;
  grid += `<path d="${K.pathD([[t, 0, Z], [t, S, Z]])}" stroke="${PAL.grid}" stroke-width="2" fill="none"/><path d="${K.pathD([[0, t, Z], [S, t, Z]])}" stroke="${PAL.grid}" stroke-width="2" fill="none"/>`;
}
const curvePts = []; for (let y = -6; y <= 6.001; y += 0.2) curvePts.push(P(y));
const curve = `<path id="${p}-curve" d="${K.pathD(curvePts)}" fill="none" stroke="${PAL.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;

const scene =
  `<g id="${p}-slab">${K.slab({ id: `${p}-slab-body`, ...{ x: 0, y: 0, w: S, d: S, h: Z }, edge: PAL.ink, top: PAL.slab })}</g>` +
  `<g id="${p}-grid">${grid}</g>` + curve +
  `<g id="${p}-actors">` +
  K.billboard({ id: `${p}-client-bb`, x: client[0], y: client[1], z: 0, icon: "laptop", size: 110 }) +
  K.label({ id: `${p}-client-t`, x: client[0], y: client[1], z: 0, dy: -150, text: "client", anchor: "middle", size: 40 }) + K.label({ id: `${p}-client-s`, x: client[0], y: client[1], z: 0, dy: 62, text: "secret a", anchor: "middle", size: 40 }) +
  K.billboard({ id: `${p}-server-bb`, x: server[0], y: server[1], z: 0, icon: "server", size: 110 }) +
  K.label({ id: `${p}-server-t`, x: server[0], y: server[1], z: 0, dy: -150, text: "server", anchor: "middle", size: 40 }) + K.label({ id: `${p}-server-s`, x: server[0], y: server[1], z: 0, dy: 62, text: "secret b", anchor: "middle", size: 40 }) +
  `</g>` +
  // hops: client (solid rust), server (dark rust)
  hop(`${p}-ca1`, W3.G, W3.c1, CLIENT, 7) + hop(`${p}-ca2`, W3.c1, W3.aG, CLIENT, 7) +
  hop(`${p}-sa1`, W3.G, W3.s1, SERVER, 7) + hop(`${p}-sa2`, W3.s1, W3.bG, SERVER, 7) +
  hop(`${p}-ca4`, W3.bG, W3.abG, CLIENT, 7) + hop(`${p}-sa3`, W3.aG, W3.abG, SERVER, 7) +
  // points and labels
  `<g id="${p}-pG">${dot(`${p}-dG`, W3.G, PAL.ink, 16)}${lab(`${p}-lG`, W3.G, "G", 52, -14)}</g>` +
  dot(`${p}-dc1`, W3.c1, CLIENT, 11) +
  `<g id="${p}-paG">${dot(`${p}-daG`, W3.aG, CLIENT, 16)}${lab(`${p}-laG`, W3.aG, "aG", 60, 14, CLIENT)}</g>` +
  dot(`${p}-ds1`, W3.s1, SERVER, 11) +
  `<g id="${p}-pbG">${dot(`${p}-dbG`, W3.bG, SERVER, 16)}${lab(`${p}-lbG`, W3.bG, "bG", 60, 14, SERVER)}</g>` +
  `<g id="${p}-pabG"><circle id="${p}-halo" cx="${sc(W3.abG)[0]}" cy="${sc(W3.abG)[1]}" r="38" fill="${PAL.classical}" fill-opacity="0.18" stroke="${PAL.classical}" stroke-width="5"/>${dot(`${p}-dabG`, W3.abG, PAL.ink, 18)}${lab(`${p}-labG`, W3.abG, "abG", -92, 14, PAL.ink)}</g>`;

const markup = K.svg(p, W, H, `<g id="${p}-cam">${scene}</g>`);

const tl = [];
let cur = 1;
const T = (s) => { if (typeof s === "string" && s.startsWith("beat(")) { cur = +s.slice(5, -2); tl.push(s, `tl.addLabel("b${cur}");`); } else tl.push(s); };
const at = (o) => (cur === 1 ? String(o) : `"b${cur}+=${o}"`);
const fade = (sel, o, dur) => `tl.fromTo("${sel}", { opacity: 0 }, { opacity: 1, duration: ${dur}, ease: "power2.out" }, ${at(o)});`;
const draw = (sel, o, dur) => `tl.fromTo("${sel}", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: ${dur}, ease: "power1.inOut" }, ${at(o)});`;

// Beat 1 (2.4 s): slab, grid, curve, actors, G.
T(fade(`#${p}-slab`, 0.3, 0.8));
T(fade(`#${p}-grid`, 0.5, 0.7));
T(fade(`#${p}-actors`, 0.7, 0.8));
T(draw(`#${p}-curve`, 0.9, 1.1));
T(fade(`#${p}-pG`, 1.9, 0.5));
// Beat 2 (2.4 s): client hops three times, ends at aG.
T("beat(2);");
T(draw(`#${p}-ca1`, 0, 1.0)); T(fade(`#${p}-dc1`, 0.9, 0.2));
T(draw(`#${p}-ca2`, 1.0, 0.9)); T(fade(`#${p}-paG`, 1.9, 0.5));
// Beat 3 (2.4 s): server hops, ends at bG.
T("beat(3);");
T(draw(`#${p}-sa1`, 0, 1.0)); T(fade(`#${p}-ds1`, 0.9, 0.2));
T(draw(`#${p}-sa2`, 1.0, 0.9)); T(fade(`#${p}-pbG`, 1.9, 0.5));
// Beat 4 (1.6 s): each continues from the other's point; both land on abG.
T("beat(4);");
T(draw(`#${p}-ca4`, 0, 1.0)); T(draw(`#${p}-sa3`, 0, 1.0));
T(`tl.fromTo("#${p}-pabG", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, ${at(1.0)});`);
T(`tl.fromTo("#${p}-halo", { scale: 0.3, svgOrigin: "${sc(W3.abG).join(" ")}" }, { scale: 1, duration: 0.6, ease: "back.out(3)" }, ${at(1.0)});`);

const css = `/* GENERATED by gen.mjs. Rules of slide 08 only. */
#s08 #s08-svg { position: absolute; left: 0; top: 0; }
`;
writeSlide(dir, { css, markup, timeline: tl.join("\n") + "\n", name: "08" });



