// Slide 46: mobile clients, Android and Flutter. The Android 18 row is the [UNVERIFIED] item: "reported", dashed, last.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tableCss, writeSlide } from "../09/table.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url)), p = "s46";
const row = (i, cls, cells) => `<tr id="${p}-r${i}"${cls ? ` class="${cls}"` : ""}>${cells}</tr>`;
const markup = `
    <div class="${p}-wrap">
      <table class="pq-table" id="${p}-table">
        <thead><tr id="${p}-th"><th>Platform</th><th>Client</th><th>Post-quantum key exchange</th><th>Status</th></tr></thead>
        <tbody>
          ${row(1, "", `<td class="${p}-g">Android</td><td class="${p}-b">Android 17</td><td class="${p}-b ${p}-classical">No</td><td>ML-DSA in Verified Boot, no PQ TLS</td>`)}
          ${row(2, "", `<td class="${p}-g">Apple</td><td class="${p}-b">iOS 26</td><td class="${p}-b ${p}-pq">Yes</td><td class="mono">X25519MLKEM768, system-wide</td>`)}
          ${row(3, "", `<td class="${p}-g">Flutter</td><td class="${p}-b mono">dart:io</td><td class="${p}-b ${p}-classical">No</td><td>not yet implemented in any channel</td>`)}
          ${row(4, "", `<td class="${p}-g">Flutter</td><td class="${p}-b mono">cronet_http, cupertino_http</td><td class="${p}-b ${p}-pq">Yes</td><td>native-engine HTTP clients</td>`)}
          ${row(5, `${p}-dash`, `<td class="${p}-g">Android</td><td class="${p}-b">Android 18</td><td colspan="2" class="${p}-rep">reported by press (Android Authority, 14 Dec 2026, firmware code in Beta 1); not stated in Android documentation</td>`)}
        </tbody>
      </table>
    </div>
`;
const r = (i, d = 1) => `tl.fromTo("#${p}-r${i}", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: ${d}, ease: "power2.out" });`;
const timeline = `tl.fromTo("#${p}-th", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 0.3);
tl.fromTo("#${p}-r1", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.3, ease: "power2.out" }, 1.1);
beat(2);
${r(2)}
beat(3);
${r(3)}
beat(4);
${r(4)}
beat(5);
${r(5, 1.6)}
`;
const css = tableCss(p, { pad: 8 }) + `#${p} .pq-table { table-layout: fixed; }
#${p} .pq-table th { white-space: normal; font-size: 28px; line-height: 34px; }
#${p} .pq-table td { vertical-align: middle; }
#${p} .pq-table td { white-space: normal; }
#${p} .pq-table td.mono { white-space: normal; font-size: 40px; }
#${p} .pq-table th:nth-child(1), #${p} .pq-table td:nth-child(1) { width: 170px; }
#${p} .pq-table th:nth-child(3), #${p} .pq-table td:nth-child(3) { width: 350px; }
#${p} .pq-table th:nth-child(2), #${p} .pq-table td:nth-child(2) { width: 430px; }
#${p} .pq-table tr.${p}-dash td { border-top: 3px dashed var(--muted); border-bottom: 3px dashed var(--muted); }
#${p} .pq-table tr.${p}-dash td:first-child { border-left: 3px dashed var(--muted); }
#${p} .pq-table tr.${p}-dash td:last-child { border-right: 3px dashed var(--muted); }
#${p} .${p}-g { color: var(--muted); font-weight: 600; }
#${p} .${p}-rep { color: var(--muted); }
`;
writeSlide(dir, { css, markup, timeline, name: "46" });



