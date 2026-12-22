// Helper (slides 30-52): the scene box of a slide from its meta.json (title lines, claim lines), in the sizes
// world.mjs recommends: BODY (700) for a one-line title, BODY2 (626) for a two-line title, 50 px less with a two-line claim.
import fs from "node:fs";
import { BODY, BODY2 } from "../world.mjs";

/** boxOf(import.meta.url) -> { w, h } for the slide whose gen.mjs calls it. */
export function boxOf(metaUrl) {
  const m = JSON.parse(fs.readFileSync(new URL("./meta.json", metaUrl), "utf8"));
  const base = m.titleLines === 2 ? BODY2 : BODY;
  return { w: base.w, h: base.h - (m.claimLines === 2 ? 50 : 0) };
}
