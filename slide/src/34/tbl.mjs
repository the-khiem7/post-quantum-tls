// Table helper of slides 34-41: journal table with a row fill by type (classical, post-quantum,
// split hybrid), one row per beat. Imports the shared table CSS and writer of slide 09 without editing them.
import { tableCss, writeSlide } from "../09/table.mjs";
export { writeSlide };

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Cell: string or { t, m (mono), b (bold), c: "rust" | "teal" | "hybrid" | "ink" }. */
export function cellHtml(p, c, tag = "td") {
  const o = typeof c === "string" ? { t: c } : c;
  const cls = [o.m ? "mono" : "", o.b ? `${p}-b` : "", o.c ? `${p}-${o.c}` : ""].filter(Boolean).join(" ");
  return `<${tag}${cls ? ` class="${cls}"` : ""}>${esc(o.t)}</${tag}>`;
}
/** rows: { cells: [...], kind: "rust" | "teal" | "hybrid" | undefined, dashed }. */
export function tableMarkup(p, cols, rows, { note } = {}) {
  const head = `<tr id="${p}-th">${cols.map((c) => cellHtml(p, c, "th")).join("")}</tr>`;
  const body = rows.map((r, i) => `<tr id="${p}-r${i + 1}"${r.kind ? ` class="${p}-k-${r.kind}"` : ""}>${r.cells.map((c) => cellHtml(p, c)).join("")}</tr>`).join("\n          ");
  return `
    <div class="${p}-wrap">
      <table class="pq-table" id="${p}-table">
        <thead>${head}</thead>
        <tbody>
          ${body}
        </tbody>
      </table>${note ? `\n      <p class="${p}-note" id="${p}-note">${esc(note)}</p>` : ""}
    </div>
`;
}
export function css(p, { pad = 12, hpad = 18 } = {}) {
  return tableCss(p, { pad }) + `#${p} .pq-table th, #${p} .pq-table td { padding-left: ${hpad}px; padding-right: ${hpad}px; }
#${p} .pq-table th { font-size: 30px; line-height: 40px; }
#${p} .${p}-rust { color: var(--classical); }
#${p} .${p}-teal { color: var(--pq); }
#${p} .${p}-violet { color: var(--attacker); }
#${p} .${p}-b { font-weight: 700; }
#${p} .${p}-hybrid { background: linear-gradient(90deg, var(--classical) 0 50%, var(--pq) 50% 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
#${p} .${p}-ink { color: var(--ink); }
#${p} .${p}-k-rust { background: var(--classical-soft); }
#${p} .${p}-k-teal { background: var(--pq-soft); }
#${p} .${p}-k-hybrid { background: linear-gradient(90deg, var(--classical-soft), var(--pq-soft)); }
#${p} .pq-table tr:last-child td { border-bottom: 3px solid var(--ink); }
`;
}
/** Timeline: header and row 1 arrive; each further row is a beat of `durs[i]` seconds. extra(i) adds tweens to beat i+1. */
export function timeline(p, n, { durs = [], extra = () => "" } = {}) {
  let t = `tl.fromTo("#${p}-th", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 0.3);
tl.fromTo("#${p}-r1", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.3, ease: "power2.out" }, 1.1);
${extra(0)}`;
  for (let i = 2; i <= n; i++) {
    t += `beat(${i});
tl.fromTo("#${p}-r${i}", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: ${durs[i - 2] ?? 1}, ease: "power2.out" });
${extra(i - 1)}`;
  }
  return t;
}

