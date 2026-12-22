// Chrome and layout skeleton of one slide (round 3 layout system): the five-segment section bar, the mini marker, the
// 250 px opener band, the title, the key-point line, the text column, and the slots the slide's own files fill.
// Geometry comes from slide/src/layouts.mjs (the same numbers the slide's gen.mjs reads through boxOf()).
import { geometry, LAYOUTS, SECTIONS, estKeyLines, labelsHtml, PAD } from "../../slide/src/layouts.mjs";

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** A word joiner (U+2060) after each inner hyphen forbids a line break there, so a title never breaks inside "ML-DSA". */
export const wrap = (s) => esc(s).replace(/([A-Za-z0-9])-(?=[A-Za-z0-9])/g, "$1-\u2060");

/** Section state of the bar: 0 = Opening (nothing lit), 1..5 = that section lit, 6 = Close (all five passed). */
const segs = (cur) => SECTIONS.map((nm, i) => `<div class="pq-seg ${i + 1 < cur ? "past" : i + 1 === cur ? "cur" : ""}"><i>${i + 1}</i>${nm}</div>`).join("");
const count = (n, total) => `<div class="pq-count">${n}<small>/ ${total}</small></div>`;
export const navHtml = (n, total, cur) => `<nav class="pq-nav fcaj-overlay" id="s${String(n).padStart(2, "0")}-nav">${segs(cur)}${count(n, total)}</nav>`;
export const miniHtml = (n, total, cur) => `<div class="pq-mini fcaj-overlay"><i>${cur}</i><b>${SECTIONS[cur - 1] ?? ""}</b><span class="pq-dots">${SECTIONS.map((_, k) => `<u class="${k + 1 < cur ? "p" : k + 1 === cur ? "c" : ""}"></u>`).join("")}</span><em>${n}<small>/ ${total}</small></em></div>`;
export const counterHtml = (n, total) => `<div class="pq-mini fcaj-overlay pq-counter-only"><em>${n}<small>/ ${total}</small></em></div>`;
export const bandHtml = (n, total, cur, question) => `<div class="pq-band fcaj-overlay"><nav class="pq-nav">${segs(cur)}${count(n, total)}</nav><div class="pq-opn">0${cur}</div><div class="pq-opk">Section ${cur} of 5</div><div class="pq-opname">${SECTIONS[cur - 1]}</div><div class="pq-opq">${esc(question)}</div></div>`;

/** Replaces {{key}}, {{lab1}}..{{labN}}, {{labs}} in a slide's own markup, so the text stays in content/outline.md. */
export function fillText(html, { keyPoint, labels }) {
  return html
    .replace(/\{\{key\}\}/g, esc(keyPoint ?? ""))
    .replace(/\{\{lab(\d)\}\}/g, (_, k) => esc(labels[+k - 1]?.text ?? ""))
    .replace(/\{\{labs\}\}/g, () => labels.map((l) => esc(l.text)).join(" / "));
}

/**
 * Builds the markup of one slide. s: content slide ({ n, title, section, layoutSpec, opener }), meta: meta.json,
 * parts: { markup, side } (the slide's markup.html, and side.html when it replaces the default text column).
 * Returns { html, classes, geo, spec }.
 */
export function slideFrame({ s, meta, total, id, parts }) {
  const spec = s.layoutSpec ?? { section: 0, marker: "bar", layout: "L2", text: "key", keyPoint: "", labels: [], form: "" };
  const layout = meta.layout ?? spec.layout;
  const opener = meta.opener ?? !!s.opener;
  const marker = opener ? "band" : meta.marker ?? spec.marker;
  const text = meta.text ?? spec.text;
  const keyPoint = text === "none" ? "" : spec.keyPoint;
  const labels = text === "key+labels" ? spec.labels : [];
  const built = meta.built === true;
  const titleLines = meta.titleLines ?? (s.title.length > 46 ? 2 : 1);
  const keyLines = meta.keyLines ?? estKeyLines(keyPoint.length);
  const geo = geometry({ layout, titleLines, marker, opener, text, keyLines, labels: labels.length, built, side: !!meta.side || parts.side != null });
  const L = LAYOUTS[geo.layout] ?? LAYOUTS.L2;
  const cur = meta.section ?? spec.section;
  const box = (r, extra = "") => `style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px${extra}"`;
  const fill = (h) => fillText(h ?? "", { keyPoint, labels });

  let nav = "";
  if (marker === "band") nav = bandHtml(s.n, total, cur, s.opener ?? "");
  else if (marker === "mini") nav = miniHtml(s.n, total, cur);
  else if (marker === "counter") nav = counterHtml(s.n, total);
  else nav = navHtml(s.n, total, cur);

  const keyEl = (cls = "") => `<p class="pq-key ${cls}" id="${id}-key">${esc(keyPoint)}</p>`;
  const body = [];
  const columnLayout = built && geo.col && L.key === "col";
  if (geo.key && keyPoint) body.push(`<p class="pq-key pq-key-top" id="${id}-key" ${box(geo.key)}>${esc(keyPoint)}</p>`);

  // picture slot: the slide's markup.html. A card (slate) for scene layouts, transparent for layouts the slide draws itself.
  const plateCls = built && L.plate === "none" ? "pq-plate pq-plate-free" : "pq-plate";
  body.push(`<div class="${plateCls}" id="${id}-plate" ${box(geo.plate)}>\n${fill(parts.markup)}\n</div>`);

  if (geo.strip) body.push(`<ol class="pq-strip pq-labs" ${box(geo.strip)}>${labelsHtml(id, labels, meta.marks)}</ol>`);
  if (built && geo.col) {
    const side = parts.side != null ? fill(parts.side) : (L.key === "panel" ? keyEl("pq-key-panel") : keyEl("pq-key-bar")) + (L.labels === "col" && labels.length ? `<ol class="pq-labs" id="${id}-labs">${labelsHtml(id, labels, meta.marks)}</ol>` : "");
    body.push(`<aside class="${L.key === "panel" ? "pq-col pq-panel" : "pq-col"}" id="${id}-col" ${box(geo.col)}>${keyPoint || parts.side != null ? side : ""}</aside>`);
  }

  const classes = ["clip", "pq-slide", `pq--t${titleLines}`, `fcaj--t${titleLines}`, `pq--m-${marker}`, `pq--${geo.layout}`, built ? "pq--built" : "pq--legacy", meta.density ? `pq--${meta.density}` : ""].filter(Boolean);
  const html = `  <div class="pq-bg fcaj-bg" id="${id}-bg"></div>
  ${nav}
  <header class="pq-head fcaj-head" style="top:${geo.titleTop}px">
    <h1 class="pq-title fcaj-title" id="${id}-title" style="height:${geo.titleH}px">${wrap(s.title)}</h1>
  </header>
  <main class="pq-body fcaj-body" style="left:${PAD}px;top:${geo.bodyTop}px;width:${geo.bodyW}px;height:${geo.bodyH}px">
${body.join("\n")}
  </main>`;
  return { html, classes, geo, spec, keyPoint, labels, keyLines, built };
}
