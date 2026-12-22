#!/usr/bin/env node
// Check an audience quiz file and, on request, write it as a Kahoot import spreadsheet.
// The quiz file is markdown: one "### <n>. <question>" heading per question, four "- A. <answer>" to "- D. <answer>"
// lines with " ✅" after the correct one, a "Time: <seconds> s." line, and an answer key table whose row starts
// "| Correct |". Findings:
//   FAIL count     - a question without exactly four answers or without exactly one marked correct
//   FAIL length    - a question or an answer longer than --limits (default 120,75: the Kahoot creator's limits)
//   FAIL time      - a time limit Kahoot does not offer (5, 10, 20, 30, 60, 90, 120, 240)
//   FAIL key       - the answer key table differs from the marked answers, so the presenter reads a wrong key
//   FAIL spread    - one letter holds the correct answer more than one time above or below an even share, so
//                    players can guess by position
//   WARN template  - longer than 95 or 60 characters: the downloadable Kahoot spreadsheet template states these
//                    lower limits, so an import may cut or refuse the text
// Usage: node scripts/quiz-check.mjs <file.quiz.md> [--limits 120,75] [--xlsx <out.xlsx>]
//   --xlsx writes rows in the layout of the Kahoot spreadsheet template: headers on row 8, the first question on
//   row 9, columns A number, B question, C to F answers 1 to 4, G time limit, H correct answer number.
// Exit code 1 when any FAIL finding exists; no file is written then.
import fs from "node:fs";

const args = process.argv.slice(2);
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const file = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!file) { console.error("usage: node scripts/quiz-check.mjs <file.quiz.md> [--limits 120,75] [--xlsx out.xlsx]"); process.exit(2); }
const [QMAX, AMAX] = (val("--limits") ?? "120,75").split(",").map(Number);
const TEMPLATE = [95, 60];
const TIMES = [5, 10, 20, 30, 60, 90, 120, 240];
const LETTERS = ["A", "B", "C", "D"];

const text = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const fails = [], warns = [];
const questions = text.split(/^### /m).slice(1).map((block, i) => {
  const [head, ...rest] = block.split("\n");
  const q = { n: i + 1, text: head.replace(/^\d+\.\s*/, "").trim(), answers: [], correct: [], time: null };
  for (const line of rest) {
    const a = line.match(/^- ([A-D])\. (.*?)\s*(✅)?\s*$/u);
    if (a) { q.answers.push(a[2]); if (a[3]) q.correct.push(LETTERS.indexOf(a[1])); }
    const t = line.match(/^Time: (\d+) s/);
    if (t) q.time = Number(t[1]);
  }
  return q;
});

for (const q of questions) {
  const id = `Q${q.n}`;
  if (q.answers.length !== 4) fails.push(`count    ${id}: ${q.answers.length} answers, want 4`);
  if (q.correct.length !== 1) fails.push(`count    ${id}: ${q.correct.length} marked correct, want 1`);
  if (q.text.length > QMAX) fails.push(`length   ${id}: question ${q.text.length} > ${QMAX}`);
  else if (q.text.length > TEMPLATE[0]) warns.push(`template ${id}: question ${q.text.length} > ${TEMPLATE[0]}`);
  q.answers.forEach((a, k) => {
    if (a.length > AMAX) fails.push(`length   ${id}${LETTERS[k]}: answer ${a.length} > ${AMAX}`);
    else if (a.length > TEMPLATE[1]) warns.push(`template ${id}${LETTERS[k]}: answer ${a.length} > ${TEMPLATE[1]}`);
  });
  if (!TIMES.includes(q.time)) fails.push(`time     ${id}: ${q.time ?? "missing"} s is not one of ${TIMES.join(", ")}`);
}

const marked = questions.map((q) => (q.correct.length === 1 ? LETTERS[q.correct[0]] : "?")).join("");
const keyRow = text.split("\n").find((l) => /^\|\s*Correct\s*\|/.test(l));
const key = keyRow ? keyRow.split("|").slice(2, -1).map((c) => c.trim()).join("") : "";
if (key !== marked) fails.push(`key      answer key table "${key || "missing"}" differs from the marked answers "${marked}"`);

const share = questions.length / 4;
const counts = Object.fromEntries(LETTERS.map((l) => [l, [...marked].filter((c) => c === l).length]));
for (const l of LETTERS) if (Math.abs(counts[l] - share) > 1) fails.push(`spread   ${l} is correct ${counts[l]} times, an even share is ${share.toFixed(1)}`);

for (const f of fails) console.log("FAIL " + f);
for (const w of warns) console.log("WARN " + w);
console.log(`${questions.length} questions, key ${marked}, per letter ${LETTERS.map((l) => `${l}:${counts[l]}`).join(" ")}, ${fails.length} FAIL, ${warns.length} WARN`);
if (fails.length) process.exit(1);

const out = val("--xlsx");
if (out) { fs.writeFileSync(out, xlsx(questions)); console.log(`wrote ${out}`); }

// Minimal .xlsx writer: one sheet of inline strings and numbers, stored in a zip without compression, so the script
// needs no package.
function xlsx(qs) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const cell = (ref, v) => (typeof v === "number" ? `<c r="${ref}"><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`);
  const row = (r, cells) => `<row r="${r}">${cells.map(([col, v]) => cell(col + r, v)).join("")}</row>`;
  const rows = [
    row(2, [["B", "Quiz"]]),
    row(3, [["B", "Imported with quiz-check.mjs. One correct answer per question, given by its number in column H."]]),
    row(8, [["B", "Question - max 120 characters"], ["C", "Answer 1 - max 75 characters"], ["D", "Answer 2 - max 75 characters"], ["E", "Answer 3 - max 75 characters"], ["F", "Answer 4 - max 75 characters"], ["G", "Time limit (sec) - 5,10,20,30,60,90,120 or 240 secs"], ["H", "Correct answer(s) - choose at least one"]]),
    ...qs.map((q, i) => row(9 + i, [["A", q.n], ["B", q.text], ["C", q.answers[0]], ["D", q.answers[1]], ["E", q.answers[2]], ["F", q.answers[3]], ["G", q.time], ["H", String(q.correct[0] + 1)]])),
  ];
  const files = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    "xl/worksheets/sheet1.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.join("")}</sheetData></worksheet>`,
  };
  return zip(Object.entries(files).map(([name, body]) => [name, Buffer.from(body, "utf8")]));
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; }
  return (crc ^ 0xffffffff) >>> 0;
}

function zip(entries) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const n = Buffer.from(name, "utf8"), crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8);
    central.writeUInt32LE(crc, 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(n.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, n, data); centrals.push(central, n);
    offset += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, dir, end]);
}
