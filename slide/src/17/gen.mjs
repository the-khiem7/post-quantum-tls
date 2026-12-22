// Slide 17: a certificate chain is a chain of signatures (iso scene "Chain").
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setBeat, fade, K, PAL, SOFT, setLook, fit, appear, write, boxOf } from "../14/lib.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const p = "s17";
setLook();
const { w: W, h: H } = boxOf(17);   // 1088 x 856: scene card of L4
const S = { w: 150, d: 150, h: 16 };
const slabs = { root: { x: 25, y: 725, z: 0 }, mid: { x: 375, y: 375, z: 0 }, leaf: { x: 725, y: 25, z: 0 } };
const pts = [[25, 875, 0], [875, 25, 0], [25, 725, 0], [875, 175, 0], [100, 800, 220], [800, 100, 220], [1100, 520, 0]];
fit(pts, { w: W, h: H }, { l: 130, r: 70, t: 250, b: 170 });
const top = (s) => [s.x + S.w / 2, s.y + S.d / 2, s.z + S.h];
const slab = (k) => K.slab({ id: `${p}-${k}-slab`, ...S, ...slabs[k], edge: PAL.ink, top: PAL.slab });
const cert = (k) => { const t = top(slabs[k]); return K.billboard({ id: `${p}-${k}-cert`, x: t[0], y: t[1], z: t[2], icon: "s17-cert", size: 100 }); };
const lab = (k, text) => { const t = top(slabs[k]); return K.label({ id: `${p}-${k}-t`, x: t[0], y: t[1], z: t[2], text, anchor: "middle", dy: -140 }); };
const seal = (id, x, y, z, l1, l2) => K.billboard({ id: `${p}-${id}`, x, y, z, icon: "s17-seal", size: 100 }) +
  K.label({ id: `${p}-${id}-t`, x, y, z, text: l1, anchor: "middle", fill: PAL.classical, dy: 84 }) + (l2 ? K.label({ id: `${p}-${id}-t2`, x, y, z, text: l2, anchor: "middle", fill: PAL.classical, dy: 130 }) : "");

const group = (id, inner) => `<g id="${p}-${id}">${inner}</g>`;
const parts = {
  leaf: group("leaf", slab("leaf") + cert("leaf") + lab("leaf", "leaf")),
  mid: group("mid", slab("mid") + cert("mid") + lab("mid", "intermediate")),
  sealMid: group("seal-mid", seal("sealA", 575, 275, 16, "signs", "the leaf")),
  root: group("root", slab("root") + cert("root") + lab("root", "root")),
  sealRoot: group("seal-root", seal("sealB", 225, 625, 16, "signs the", "intermediate")),
  cv: group("cv", seal("sealC", 1100, 520, 0, "CertificateVerify", "proves the key")),
};
const ghosts = group("ghost-mid", slab("mid")) + group("ghost-root", slab("root"));
// painter's order: far (small x + y) first
const inner = ghosts + parts.leaf + parts.sealMid + parts.mid + parts.sealRoot + parts.root + parts.cv;const svg = K.svg(p, W, H, K.defs(p) + `<g id="${p}-cam">${inner}</g>`);

const T = [];
T.push(appear(`#${p}-leaf`, 0.5, 1.9, -24), `tl.fromTo("#${p}-ghost-mid", { opacity: 0 }, { opacity: 0.3, duration: 1.2, ease: "power1.out" }, 1.0);`, `tl.fromTo("#${p}-ghost-root", { opacity: 0 }, { opacity: 0.3, duration: 1.2, ease: "power1.out" }, 1.2);`);
T.push(setBeat(2));
T.push(fade(`#${p}-ghost-mid`, 0, 0.5, 0.3, 0), appear(`#${p}-mid`, 0, 0.9, 0), appear(`#${p}-seal-mid`, 0.7, 0.9));
T.push(setBeat(3));
T.push(fade(`#${p}-ghost-root`, 0, 0.5, 0.3, 0), appear(`#${p}-root`, 0, 0.9, 0), appear(`#${p}-seal-root`, 0.7, 0.9));
T.push(setBeat(4));
T.push(appear(`#${p}-cv`, 0, 1.6));
write(dir, { markup: `    ${svg}`, timeline: T.filter(Boolean).join("\n") });
