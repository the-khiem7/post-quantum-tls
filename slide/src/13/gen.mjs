// Slide 13: ephemeral keys give forward secrecy (iso scene "Key shelf").
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pos, setBeat, K, PAL, SOFT, setLook, fitRect, off, appear, fade, write, boxOf } from "./lib.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s13";
setLook();
const { w: W, h: H } = boxOf(13);   // L3 without text: the scene takes the whole free area (1728 x 814)
const S = 170, h = 16, SUM = 1000;
const at = (c) => ({ x: c - S / 2, y: SUM - c - S / 2, w: S, d: S, h, z: 0 });
const C = { s1: 100, s2: 330, s3: 560, long: 800, att: 1030 };
const V13 = fitRect([[C.s1 - 85, SUM - C.s1 + 85, 0], [C.att + 85, SUM - C.att - 85, 0], [C.s1, SUM - C.s1, 260], [C.att, SUM - C.att, 260], [C.s2, SUM - C.s2 + 85, -150]], { w: W, h: H }, { l: 90, r: 90, t: 70, b: 80 });
K.view({ ...V13, oy: V13.oy + 110 });   // the scene is wide: centre it in the card
const top = (c, z = h) => [c, SUM - c, z];
const slab = (id, c, opts = {}) => K.slab({ id: `${p}-${id}-slab`, ...at(c), edge: PAL.ink, top: PAL.slab, ...opts });
const lab = (id, c, text, dy, fill = PAL.ink, weight = 700) => { const t = top(c); return K.label({ id: `${p}-${id}`, x: t[0], y: t[1], z: t[2], text, anchor: "middle", dy, fill, weight }); };
const key = (id, c, icon) => { const t = top(c); return K.billboard({ id: `${p}-${id}`, x: t[0], y: t[1], z: t[2], icon, size: 100 }); };

const sess = ["s1", "s2", "s3"];
const groups = sess.map((k, i) => `<g id="${p}-${k}">${slab(k, C[k])}<g id="${p}-${k}-key">${key(`${k}-kb`, C[k], "s13-key")}</g><g id="${p}-${k}-sh">${key(`${k}-sb`, C[k], "s13-key-shred")}</g>${lab(`${k}-t`, C[k], `session ${i + 1}`, 132)}<g id="${p}-${k}-shl">${lab(`${k}-t2`, C[k], "shredded", 178, PAL.muted, 400)}</g></g>`).join("");
const t = (c, dz = 0) => K.iso(...top(c, h + dz));
const arcs = sess.map((k) => {
  const a = t(C.att, 60), b = t(C[k], 60);
  const cy = Math.min(a[1], b[1]) - 170;
  return `<path id="${p}-arc-${k}" d="M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${cy} ${b[0]} ${b[1]}" fill="none" stroke="${PAL.attacker}" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>`;
}).join("");
const blocks = sess.map((k) => `<g id="${p}-${k}-blk">${K.block({ x: C[k], y: SUM - C[k], z: h + 60, r: 34 })}</g>`).join("");
const gl = 22, ls = at(C.long);
const glow = K.slab({ id: `${p}-long-glow`, x: ls.x - gl, y: ls.y - gl, w: S + 2 * gl, d: S + 2 * gl, h, edge: PAL.classical, top: SOFT.classical, sw: 5 });
const inner =
  groups +
  `<g id="${p}-long"><g id="${p}-long-gg">${glow}</g>${slab("long", C.long)}${key("long-kb", C.long, "s13-key-rust")}${lab("long-t", C.long, "long-term key", 132, PAL.classical)}</g>` +
  `<g id="${p}-att">${slab("att", C.att)}${K.billboard({ id: `${p}-att-bb`, ...(() => { const q = top(C.att); return { x: q[0], y: q[1], z: q[2] }; })(), icon: "attacker", size: 100 })}${lab("att-t", C.att, "attacker", 132)}</g>` +
  `<g id="${p}-copy">${key("copy-kb", C.long, "s13-key-rust")}</g>` +
  `<g id="${p}-stolen">${lab("stolen-t", C.long, "stolen", 178, PAL.classical)}</g>` +
  `<g id="${p}-arcs">${arcs}</g>${blocks}`;
const svg = K.svg(p, W, H, K.defs(p) + `<g id="${p}-cam">${inner}</g>`);
const o = off(top(C.long), top(C.att));

const T = [];
// beat 1: three sessions, each with its own key; the long-term key apart (2.4 s)
T.push(appear(`#${p}-s1`, 0.3, 0.6, -20), appear(`#${p}-s2`, 0.7, 0.6, -20), appear(`#${p}-s3`, 1.1, 0.6, -20), appear(`#${p}-long`, 1.5, 0.9, -20));
T.push(`tl.set("#${p}-att", { opacity: 0 }, 0);`, `tl.set("#${p}-copy", { opacity: 0, x: 0, y: 0 }, 0);`, `tl.set("#${p}-stolen", { opacity: 0 }, 0);`);
sess.forEach((k) => T.push(`tl.set("#${p}-${k}-sh", { opacity: 0 }, 0);`, `tl.set("#${p}-${k}-shl", { opacity: 0 }, 0);`, `tl.set("#${p}-${k}-blk", { opacity: 0 }, 0);`, `tl.set("#${p}-arc-${k}", { opacity: 0 }, 0);`));
T.push(`tl.set("#${p}-long-gg", { opacity: 0 }, 0);`);
T.push(setBeat(2));
// beat 2: the long-term key is stolen (1.6 s)
T.push(fade(`#${p}-long-gg`, 0, 0.5, 0, 1), fade(`#${p}-att`, 0.2, 0.5, 0, 1));
T.push(fade(`#${p}-copy`, 0.5, 0.15, 0, 1));
T.push(`tl.fromTo("#${p}-copy", { x: 0, y: 0 }, { x: ${o.x}, y: ${o.y}, duration: 0.9, ease: "power1.inOut", immediateRender: false }, ${pos(0.5)});`);
T.push(fade(`#${p}-stolen`, 1.1, 0.5, 0, 1));
T.push(setBeat(3));
// beat 3: the session keys do not open; shredded keys stay grey (2.4 s)
sess.forEach((k, i) => T.push(fade(`#${p}-arc-${k}`, i * 0.2, 0.6, 0, 1), fade(`#${p}-${k}-blk`, 0.6 + i * 0.2, 0.4, 0, 1)));
sess.forEach((k, i) => T.push(fade(`#${p}-${k}-key`, 1.2 + i * 0.2, 0.5, 1, 0), fade(`#${p}-${k}-sh`, 1.2 + i * 0.2, 0.5, 0, 1), fade(`#${p}-${k}-shl`, 1.4 + i * 0.2, 0.6, 0, 1)));
write(dir, { markup: `    ${svg}`, timeline: T.join("\n") });


