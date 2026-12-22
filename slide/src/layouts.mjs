// Layout library of the layout system. SHARED FILE (see slide/src/README.md).
// One source of geometry for the generator (engine/deck/build.mjs + frame.mjs) and for a slide's gen.mjs, so a scene is
// fitted to exactly the box the build gives it:   import { boxOf, L } from "../layouts.mjs";   const B = boxOf(27);  // { w, h }
// The CSS for the same layouts is slide/src/layout.css. All lengths are px at 1920 x 1080.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CANVAS = { w: 1920, h: 1080 };
export const PAD = 96;                 // left and right page margin
export const BODY_W = 1728;            // 1920 - 2 * PAD
export const BOTTOM = 1032;            // lowest pixel of the body (no footer: the section bar and counter moved to the top)
export const SECTIONS = ["Foundations", "Quantum threat", "New mathematics", "Standards", "Deployment"];
export const KEY_LINE = 52;            // key point: 40 px text, 52 px line height
export const TITLE_LINE = 62;          // title: 54 px, 62 px line height

/**
 * The 14 layouts. `key`: where the key-point line goes ("top" under the title, "col" at the top of the text column,
 * "panel" in the takeaway panel). `labels`: where the build puts the labels of the mapping ("col", "strip", or "inline":
 * the slide places them itself with {{lab1}} .. {{labN}} in markup.html). `plate`: the picture slot is a slate card or none.
 * L1 (section opener) is not a body: it is the 250 px band of meta.opener, over the body pattern named by meta.layout.
 */
export const LAYOUTS = {
  L1: { name: "Section opener band", key: "top", labels: "inline", plate: "none", note: "the band of meta.opener; the body is meta.layout" },
  L2: { name: "Hero scene with callouts", key: "top", labels: "strip", plate: "card" },
  L3: { name: "Scene left, text right", key: "col", labels: "col", plate: "card" },
  L4: { name: "Text left, scene right", key: "col", labels: "col", plate: "card" },
  L5: { name: "Two-column comparison", key: "top", labels: "inline", plate: "none" },
  L6: { name: "Timeline or ladder", key: "top", labels: "inline", plate: "none" },
  L7: { name: "Annotated diagram", key: "col", labels: "col", plate: "card" },
  L8: { name: "Definition cards", key: "top", labels: "inline", plate: "none" },
  L9: { name: "Matrix or grid", key: "top", labels: "inline", plate: "card" },
  L10: { name: "Bars with takeaway panel", key: "panel", labels: "inline", plate: "card" },
  L11: { name: "Keynote board", key: "top", labels: "inline", plate: "card" },
  L12: { name: "Process strip", key: "top", labels: "inline", plate: "none" },
  L13: { name: "Cheat sheet or paged strip", key: "top", labels: "inline", plate: "card" },
  L14: { name: "Big number", key: "top", labels: "inline", plate: "none" },
};

const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "") : null);
const NN = (n) => String(n).padStart(2, "0");
const R = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });

/** Number of lines a key point of `len` characters takes at 40 px in `width` px (estimate; fit-titles measures the real count into meta.keyLines). */
export const estKeyLines = (len, width = BODY_W) => Math.max(1, Math.ceil((len * 20.5) / width));

/**
 * Geometry of one slide. m: { layout, titleLines, marker, opener, text, keyLines, labels (count), built }.
 * Every rect is local to the body (.pq-body), whose page position is { x: PAD, y: bodyTop }.
 * Returns { marker, navH, titleTop, titleH, bodyTop, bodyW, bodyH, key, free, plate, col, strip, parts }.
 */
export function geometry(m) {
  const layout = m.built === false ? "L2" : m.layout || "L2";   // an unbuilt slide gets a full-width plate under the key point
  const L = LAYOUTS[layout] ?? LAYOUTS.L2;
  const marker = m.opener ? "band" : m.marker || "bar";
  const navH = { bar: 60, mini: 52, counter: 52, band: 250 }[marker] ?? 60;
  const titleTop = { bar: 76, mini: 62, counter: 62, band: 270 }[marker] ?? 76;
  const t = m.titleLines === 2 ? 2 : 1;
  const titleH = TITLE_LINE * t;
  const gap = marker === "band" ? (t === 2 ? 26 : 32) : t === 2 ? 32 : 38;
  const bodyTop = titleTop + titleH + gap;
  const bodyH = BOTTOM - bodyTop;
  const hasKey = m.text !== "none";
  const nLab = m.text === "key+labels" ? m.labels ?? 0 : 0;
  const keyTop = hasKey && (L.key === "top" || m.built === false);
  const keyLines = Math.max(1, m.keyLines ?? 1);
  const keyH = keyTop ? KEY_LINE * keyLines : 0;
  const key = keyTop ? R(0, 0, BODY_W, keyH) : null;
  const fy = keyTop ? keyH + 24 : 0;
  const free = R(0, fy, BODY_W, bodyH - fy);
  const g = { marker, navH, titleTop, titleH, bodyTop, bodyW: BODY_W, bodyH, key, free, plate: free, col: null, strip: null, parts: {}, layout };
  const built = m.built !== false;
  const useCol = hasKey || !!m.side;   // a text-free slide keeps the whole width unless meta.side (or a side.html) asks for the column
  if (built && useCol && (layout === "L3" || layout === "L7")) { g.plate = R(0, 0, 1180, bodyH); g.col = R(1212, 0, 516, bodyH); g.free = g.plate; }
  else if (built && useCol && layout === "L4") { g.col = R(0, 0, 610, bodyH); g.plate = R(640, 0, 1088, bodyH); g.free = g.plate; }
  else if (built && useCol && layout === "L10") { g.plate = R(0, 0, 1160, bodyH); g.col = R(1192, 0, 536, bodyH); g.free = R(0, 0, BODY_W, bodyH); }
  else if (built && layout === "L2" && nLab) { const sh = 64; g.strip = R(0, free.y + free.h - sh, BODY_W, sh); g.plate = R(0, free.y, BODY_W, free.h - sh - 20); }
  else if (built && layout === "L5") {
    const sh = 196, ch = free.h - sh - 20;
    g.parts = { left: R(0, free.y, 828, ch), right: R(900, free.y, 828, ch), strip: R(0, free.y + free.h - sh, BODY_W, sh) };
  }
  g.parts.cards = (n, gapPx = 36) => { const w = (BODY_W - gapPx * (n - 1)) / n; return Array.from({ length: n }, (_, i) => R(i * (w + gapPx), free.y, w, free.h)); };
  return g;
}

/** Geometry of slide n from its meta.json and the key point of slide/src/text.json. */
export function geoOf(n) {
  const dir = path.join(HERE, NN(n));
  const meta = JSON.parse(read(path.join(dir, "meta.json")) ?? "{}");
  const text = JSON.parse(read(path.join(HERE, "text.json")) ?? "{}")[n] ?? {};
  const t = meta.text ?? text.text ?? "key";
  const kp = text.keyPoint ?? "";
  return geometry({
    layout: meta.layout ?? text.layout, titleLines: meta.titleLines ?? 1, marker: meta.marker ?? text.marker, opener: meta.opener ?? !!text.opener,
    text: t, side: meta.side, keyLines: meta.keyLines ?? estKeyLines(kp.length), labels: (text.labels ?? []).length, built: meta.built,
  });
}
/** The picture box { w, h } of slide n: what a scene svg of that slide is drawn in (the .pq-plate slot). */
export const boxOf = (n) => { const g = geoOf(n); return { w: g.plate.w, h: g.plate.h }; };

// ---------- value helpers (generators) ----------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Non-breaking hyphen so a name such as ML-KEM-768 never wraps. */
export const nb = (s) => String(s).replace(/-/g, "\u2011");
/** Log axis: returns f(v) -> 0..1 for min..max. */
export const logScale = (min, max) => (v) => Math.log10(v / min) / Math.log10(max / min);
export const COLORS = { classical: "var(--classical)", pq: "var(--pq)", hybrid: "var(--hybrid)", attacker: "var(--attacker)", ink: "var(--ink)", muted: "var(--muted)" };
const col = (c) => COLORS[c] ?? c;

/** Numbered callout disc (L2, L7): put it on the scene at (x, y) of the plate. The note of the same number lights in the column. */
export const callout = (id, k, x, y, color = "ink") => `<div class="pq-disc" id="${id}-c${k}" style="left:${x - 26}px;top:${y - 26}px;background:${col(color)}">${k}</div>`;
/** Legend item with a colour swatch ("dash" draws the dashed line of a bad basis). */
export const legend = (id, k, text, mark = "ink") => `<div class="pq-leg" id="${id}-g${k}"><span class="pq-sw pq-sw-${mark}"></span><span>${esc(text)}</span></div>`;
/** Matrix dot (L9): filled when on. */
export const dot = (on, color = "ink") => `<span class="pq-dot${on ? " on" : ""}" style="${on ? `background:${col(color)}` : ""}"></span>`;
export const chip = (text, tone = "pq") => `<span class="pq-chip pq-chip-${tone}">${nb(esc(text))}</span>`;
export const pill = (text, tone = "pq") => `<span class="pq-pill pq-pill-${tone}">${esc(text)}</span>`;

/**
 * Bars to scale on a log axis (F2). opts: { id, w, h, rows: [{ label, value, text, color }], min, max, ticks: [{ v, text }], axis, labelW, x0 }.
 * Draws absolute rows inside a plate of w x h: row i is #id-r{i+1} (reveal it with its beat), the grid lines and tick labels are #id-grid.
 * The bar length is the log of value/min over max/min of `barW`; value labels (40 px) sit at the bar end.
 */
export function logBars({ id, w, h, rows, min, max, ticks = [], axis = "", x0 = 40, top = 96, rowH = 112, barW }) {
  const f = logScale(min, max), bw = barW ?? w - x0 - 280;
  const grid = ticks.map((t) => { const x = x0 + Math.round(bw * f(t.v)); return `<i class="pq-gl" style="left:${x}px;top:${top - 14}px;bottom:70px"></i><span class="pq-ax" style="left:${x - 70}px;bottom:30px;width:140px;text-align:center">${esc(t.text)}</span>`; }).join("");
  const rowsHtml = rows.map((r, i) => {
    const y = top + i * rowH, bwid = Math.max(8, Math.round(bw * f(r.value)));
    return `<div class="pq-brow" id="${id}-r${i + 1}" style="left:${x0}px;top:${y}px"><div class="pq-blab" style="color:${col(r.labelColor ?? r.color)}">${nb(esc(r.label))}</div><div class="pq-bline"><span class="pq-bar" style="width:${bwid}px;background:${col(r.color)}"></span><span class="pq-bval">${esc(r.text ?? String(r.value))}</span></div></div>`;
  }).join("");
  return `${axis ? `<div class="pq-ax pq-ax-t" style="left:${x0}px;top:26px">${esc(axis)}</div>` : ""}<div id="${id}-grid">${grid}</div>${rowsHtml}`;
}

/**
 * One column of the two-column comparison (L5, F2): coloured header band and paired bars on a shared log axis.
 * opts: { id, cls, x, w, h, head, color, rows: [{ label, sub, value, text }], min, max, barW }.
 * Rows are #rowId-r{k} (rowId defaults to id; k from `first`), so the left column can be rows 1..3 and the right 4..6, one per beat.
 */
export function compareCol({ id, rowId = id, x, y = 0, w, h, head, color, rows, min, max, barW = 480, first = 1, rowH = 170, top = 104 }) {
  const f = logScale(min, max), c = col(color);
  const body = rows.map((r, i) => {
    const bwid = Math.max(8, Math.round(barW * f(r.value)));
    return `<div class="pq-crow" id="${rowId}-r${first + i}" style="left:32px;right:32px;top:${top + i * rowH}px"><div class="pq-cname"><span style="color:${c}">${nb(esc(r.label))}</span><span class="pq-csub">${esc(r.sub ?? "")}</span></div><div class="pq-bline"><span class="pq-bar" style="width:${bwid}px;background:${c}"></span><span class="pq-bval">${esc(r.text ?? String(r.value))}</span></div></div>`;
  }).join("");
  return `<div class="pq-ccol" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="pq-chead" style="background:${c}">${esc(head)}</div>${body}</div>`;
}

/** Definition card (L8, F3): term (44 px), meaning, one figure. */
export const defCard = ({ id, rect, term, meaning, figure = "", color = "ink" }) => `<div class="pq-def" id="${id}" style="left:${rect.x}px;top:${rect.y}px;width:${rect.w}px;height:${rect.h}px"><div class="pq-def-t" style="color:${col(color)}">${nb(esc(term))}</div><div class="pq-def-m">${esc(meaning)}</div>${figure ? `<div class="pq-def-f">${esc(figure)}</div>` : ""}</div>`;

/** Timeline or ladder (L6, F7): a rail across the free area with n marks (#id-m{k}) and a caption card under each. */
export function rail({ id, w, h, marks, y }) {
  const n = marks.length, cw = Math.floor((w - 36 * (n - 1)) / n), ry = y ?? Math.round(h * 0.34);
  const items = marks.map((m, i) => { const x = i * (cw + 36); return `<div class="pq-mark" id="${id}-m${i + 1}" style="left:${x}px;top:0;width:${cw}px;height:${h}px"><div class="pq-mk-l" style="top:${ry - 108}px">${esc(m.label)}</div><i class="pq-mk-d" style="top:${ry - 14}px;left:${cw / 2 - 14}px"></i><div class="pq-mk-c" style="top:${ry + 40}px">${esc(m.caption ?? "")}</div></div>`; }).join("");
  return `<div class="pq-rail-line" style="top:${ry}px"></div>${items}`;
}

/** Process strip (L12): n step cards joined by arrows; step k is #id-s{k}. */
export function stepper({ id, w, h, steps, y = 0 }) {
  const n = steps.length, aw = 56, cw = Math.floor((w - aw * (n - 1)) / n);
  return steps.map((s, i) => `<div class="pq-step" id="${id}-s${i + 1}" style="left:${i * (cw + aw)}px;top:${y}px;width:${cw}px;height:${h}px"><div class="pq-step-n">${i + 1}</div><div class="pq-step-t">${esc(s.name)}</div><div class="pq-step-d">${esc(s.text ?? "")}</div></div>${i < n - 1 ? `<div class="pq-arrow" style="left:${i * (cw + aw) + cw}px;top:${y + h / 2 - 20}px;width:${aw}px">&#8594;</div>` : ""}`).join("");
}

/** Keynote tiles (L11): tiles = [{ x, y, w, h, big, text, tone }] in plate px; tile k is #id-t{k}. Rules: 8 to 11 tiles, mixed sizes. */
export const tiles = (id, list) => list.map((t, k) => `<div class="pq-tile pq-tile-${t.tone ?? "plain"}" id="${id}-t${k + 1}" style="left:${t.x}px;top:${t.y}px;width:${t.w}px;height:${t.h}px"><div class="pq-tile-b">${esc(t.big ?? "")}</div><div class="pq-tile-x">${esc(t.text ?? "")}</div></div>`).join("");

/** Big number (L14): the number at 170 px, its unit and a line beside it. */
export const bigNumber = ({ id, num, unit = "", line = "", color = "ink" }) => `<div class="pq-big" id="${id}-big" style="color:${col(color)}">${esc(num)}</div><div class="pq-big-u" id="${id}-unit">${esc(unit)}</div>${line ? `<div class="pq-big-l" id="${id}-line">${esc(line)}</div>` : ""}`;

/** HTML of the label list of the text column (built by build.mjs; exported so a side.html generator can reuse it). */
export function labelsHtml(id, labels, marks = []) {
  return labels.map((l, i) => `<li class="pq-lab" id="${id}-lab${i + 1}">${l.n ? `<b class="pq-n">${l.n}</b>` : `<span class="pq-sw pq-sw-${marks[i] ?? "ink"}"></span>`}<span>${esc(l.text)}</span></li>`).join("");
}
