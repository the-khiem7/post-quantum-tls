// Reads content/outline.md and returns what the generator needs for every slide: title, section, visual type, claim,
// storyboard beats (label + authored motion seconds), notes. Nothing here is typed twice: the content file is the
// only source of titles, beat counts and notes.
import fs from "node:fs";

/** Capitalises the first word of a label unless it is a single letter (a variable such as p or n). */
const cap = (s) => (/^[a-z][a-z]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);
const SECTION_OF = { Opening: 0, F: 1, T: 2, M: 3, S: 4, D: 5, Close: 6 };
/** Parses one row of the round 3 mapping table. Text levels: none | key | key+labels. A label is "text", or "N text" for a numbered note. */
function parseSpec(c) {
  const kp = c[6].replace(/^none\b.*$/i, "").trim();
  const text = /^none/i.test(c[5]) ? "none" : /labels/i.test(c[5]) ? "key+labels" : "key";
  const labels = /^none\b/i.test(c[7]) ? [] : c[7].split(/\s+\/\s+/).map((x) => x.trim()).filter(Boolean).map((x, i) => {
    const m = /^(\d)\s+(.*)$/.exec(x);
    return m && +m[1] === i + 1 ? { n: +m[1], text: cap(m[2]) } : { n: 0, text: cap(x) };
  });
  const marker = /counter/i.test(c[2]) ? "counter" : c[2].trim().toLowerCase();
  const layout = /^L(\d+)/.exec(c[3]);
  const body = /^L1\b.*?\+\s*(L\d+)/.exec(c[3]);
  return {
    section: SECTION_OF[c[1].trim()] ?? 0, marker,
    layout: layout ? (layout[1] === "1" ? (body ? body[1] : "L5") : "L" + layout[1]) : "L2",
    form: c[4].trim(), text, keyPoint: text === "none" ? "" : kp, labels: text === "key+labels" ? labels : [], why: c[8],
  };
}
const cells = (line) => line.replace(/^\|\s*/, "").replace(/\s*\|\s*$/, "").split(/\s*\|\s*/);

export function readContent(file) {
  const raw = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const lines = raw.split(/\r?\n/);
  const at = (re, from = 0) => { const i = lines.findIndex((l, k) => k >= from && re.test(l)); return i < 0 ? lines.length : i; };
  const span = (a, b) => lines.slice(a, b);

  // Word outline: carried slides keep the word-outline title (the visual outline says so).
  const wi = at(/^## Word outline/), we = at(/^## /, wi + 1);
  const wordTitle = new Map();
  for (const l of span(wi, we)) {
    const c = l.startsWith("|") ? cells(l) : [];
    if (c.length === 6 && /^\d+$/.test(c[0])) wordTitle.set(+c[0], c[2]);
  }

  // Visual outline rows: # | From | Title (short) | Claim | Visual | Motion | Evidence | Notes hook | Min
  const vi = at(/^## Visual outline/), ve = at(/^### Isometric scenes/, vi);
  const slides = new Map();
  for (const l of span(vi, ve)) {
    const c = l.startsWith("|") ? cells(l) : [];
    if (c.length === 9 && /^\d+$/.test(c[0])) {
      const n = +c[0];
      const carried = /^W(\d+)$/.exec(c[1]);
      const title = carried && wordTitle.get(+carried[1]) ? wordTitle.get(+carried[1]) : c[2];
      slides.set(n, { n, from: c[1], short: c[2], title, claim: c[3], visual: c[4], motion: c[5], evidence: c[6], hook: c[7], minutes: +c[8], beats: [], section: "", kind: "", notes: "" });
    }
  }

  // Visual types: "| iso scene (23 slides) | 1, 4, ... |"
  const kindOf = { "iso scene": "iso", table: "table", diagram: "diagram", chart: "chart", "text plate or keynote board": "text" };
  for (const l of span(vi, ve)) {
    const m = /^\|\s*(iso scene|table|diagram|chart|text plate or keynote board) \(\d+ slides\)\s*\|\s*([\d,\s]+)\|/.exec(l);
    if (m) for (const n of m[2].split(",").map((x) => +x.trim()).filter(Boolean)) if (slides.get(n)) slides.get(n).kind = kindOf[m[1]];
  }

  // Storyboard: section headings, summary rows, and beat rows.
  const si = at(/^## Storyboard/), se = at(/^## Outline rounds/, si);
  let section = null, sectionRange = null;
  const sections = [];
  for (const l of span(si, se)) {
    const h = /^#### Storyboard: (.+) \(slides (\d+)-(\d+)\)/.exec(l);
    if (h) { section = h[1]; sectionRange = [+h[2], +h[3]]; sections.push({ name: section, from: +h[2], to: +h[3] }); continue; }
    const c = l.startsWith("|") ? cells(l) : [];
    if (c.length === 6 && /^\d+$/.test(c[0]) && /^\d+$/.test(c[2]) && /^[\d.]+$/.test(c[3])) {
      const s = slides.get(+c[0]);
      if (s) Object.assign(s, { name: c[1], beatCount: +c[2], length: +c[3], ambient: c[4], hook: c[5] || s.hook });
    } else if (c.length === 5 && /^\d+$/.test(c[0]) && (/^\d+$/.test(c[1]) || /^1 \(arrival\)$/.test(c[1])) && /^[\d.]+$/.test(c[3]) && /^[\d.]+$/.test(c[4])) {
      const s = slides.get(+c[0]);
      if (s) s.beats.push({ k: parseInt(c[1], 10), label: c[2], motion: +c[3], hold: +c[4] });
    }
  }
  for (const sec of sections) for (let n = sec.from; n <= sec.to; n++) if (slides.get(n)) slides.get(n).section = sec.name;

  // Notes: "### Slide N - title" sections once the script is written; until then the storyboard's notes hook.
  for (let i = 0; i < lines.length; i++) {
    const m = /^### Slide (\d+) - /.exec(lines[i]);
    if (!m || !slides.get(+m[1])) continue;
    let j = i + 1;
    while (j < lines.length && !/^#{1,3} /.test(lines[j])) j++;
    slides.get(+m[1]).notes = lines.slice(i + 1, j).join("\n").trim();
  }
  for (const s of slides.values()) if (!s.notes) s.notes = s.hook;

  // Round 3 layout system (machine-readable, the only source of layout, text level, marker, key point and labels):
  //   "#### Mapping of the 52 slides" table: # | Sec | Marker | Layout | Form | Text | Key-point line | Labels | Why
  //   "#### Section openers" table:  Section | Slides | Opener on slide | Question in the band
  const mi = at(/^#### Mapping of the 52 slides/), me = at(/^#{1,4} /, mi + 1);
  for (const l of span(mi, me)) {
    const c = l.startsWith("|") ? cells(l) : [];
    if (c.length !== 9 || !/^\d+$/.test(c[0]) || !slides.get(+c[0])) continue;
    slides.get(+c[0]).layoutSpec = parseSpec(c);
  }
  const oi = at(/^#### Section openers/), oe = at(/^#{1,4} /, oi + 1);
  const openers = new Map();
  for (const l of span(oi, oe)) {
    const c = l.startsWith("|") ? cells(l) : [];
    if (c.length === 4 && /^\d+$/.test(c[2])) openers.set(+c[2], c[3]);
  }
  for (const [n, q] of openers) if (slides.get(n)) slides.get(n).opener = q;

  const list = [...slides.values()].sort((a, b) => a.n - b.n);
  const problems = [];
  list.forEach((s, i) => {
    if (s.n !== i + 1) problems.push(`slide numbers are not 1..N: expected ${i + 1}, found ${s.n}`);
    if (!s.beats.length) problems.push(`slide ${s.n}: no storyboard beats`);
    if (s.beats.length !== s.beatCount) problems.push(`slide ${s.n}: summary says ${s.beatCount} beats, ${s.beats.length} beat rows found`);
    s.beats.forEach((b, k) => { if (b.k !== k + 1) problems.push(`slide ${s.n}: beat rows out of order`); });
    if (!s.kind) problems.push(`slide ${s.n}: no visual type`);
    if (!s.section) problems.push(`slide ${s.n}: no section`);
  });
  return { slides: list, sections, problems, beatTotal: list.reduce((a, s) => a + s.beats.length, 0) };
}
