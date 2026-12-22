# Slide sources: per-slide files and layouts

Each slide has a folder `slide/src/NN/` with its own files; the shared files below serve all slides. The deck has 52 slides and 173 holds. The design decisions are in `content/outline.md`, "Layout system".

## Shared files (every slide depends on them)

`slide/src/look.css`, `slide/src/layout.css`, `slide/src/layouts.mjs`, `slide/src/world.mjs`, `slide/src/text.json` (generated), `slide/src/deck.json`, `engine/deck/*` (build, frame, content, text, runtime, derive-holds, fit-titles, snap, scaffold), `engine/skill/*`, `package.json`, `slide/assets/vendor/`, `slide/assets/fonts/`, `slide/index.html` (generated), `content/outline.md` (the source of titles, key points and labels).
A slide icon goes in `slide/assets/icons/` under a name starting with the slide number (`s27-lattice.svg`).

## What the build gives a slide

`engine/deck/build.mjs` + `frame.mjs` write, for every slide, from `meta.json`, `content/outline.md` and `layouts.mjs`:

- the **section bar** (five segments, current one lit, `N / 52`), or the **mini marker**, or the 250 px **opener band** (slides 3, 19, 27, 34, 43) at the top; no footer;
- the **title** (54 px bold, one line or two even lines; `titleLines` set by `fit-titles`);
- the **key-point line** and the **labels** of the mapping table, read from the outline ("Mapping of the 52 slides": columns Marker, Layout, Form, Text, Key-point line, Labels). Never type this text in a slide file: use `{{key}}` and `{{lab1}}` .. `{{labN}}` in `markup.html` or `side.html`; the build replaces them. `slide/src/text.json` is the generated copy (`node engine/deck/text.mjs`);
- the **picture slot** `#sNN-plate` (the file `markup.html` goes inside it, absolute coordinates from its top left corner), and, for column layouts, the text column `#sNN-col`.

A slide that is not built yet (`"built": false`, the default after the shared step) shows the old picture in a full-width plate under the key point. Set `"built": true` once its markup is made for its layout.

## Per-slide files (`slide/src/NN/`)

| File | Holds |
|---|---|
| `meta.json` | `titleLines` (1 or 2, run `fit-titles`), `keyLines` (measured), `layout` (L2..L14: the body pattern), `text` (`none`, `key`, `key+labels`), `marker` (`bar`, `mini`, `band`, `counter`), `opener` (true on 3, 19, 27, 34, 43: the band; `layout` then names the body under it), `form` (F1..F10), `built` (bool), `side` (bool, keep the text column of a text-free slide), `marks` (swatch of each label: `classical`, `pq`, `attacker`, `hybrid`, `dash`, `muted`, `ink`), `section` (0 to 6, only to override). The generator fills missing fields from the outline (`node engine/deck/text.mjs --meta`) and never overwrites one that is there |
| `markup.html` | Inner HTML of the picture slot. Every id and class starts with `sNN-` / `#sNN` (shared `pq-*` classes from `layout.css` are fine). SVG `<defs>` ids carry `sNN` |
| `side.html` | Optional.  Replaces the default text column (key point, labels) of L3, L4, L7, L10. Use `{{key}}` and `{{lab1}}`; keep the key as `<p class="pq-key" id="sNN-key">` so it enters with the title |
| `style.css` | Rules for this slide only, every selector starts with `#sNN` |
| `timeline.js` | Function body with `tl`, `beat`, `id`, `lab` in scope. Beat order: before `beat(2)` is beat 1 (arrival; the title and key point enter by the runtime). Every tween of a beat ends by its hold; no exit before a hold; use `fromTo`. `lab(tl, id, k, pos)` lands label k (`#sNN-labK`) with its beat |
| `live.js` | Optional.  Ambient loops, run inside `if (live) setTimeout(...)` (references/deck/live-motion.md) |
| `gen.mjs` | Optional.  Writes markup.html, side.html, timeline.js, live.js beside itself (`import ... from "../world.mjs"` and `"../layouts.mjs"`); `build.mjs` runs it. Generated files say so in a header |
| `holds.json` | Generated.  Written by `derive-holds`. Never edit by hand; it is committed. The 173 holds must not change: same number of beats per slide, same motion lengths |

Text the audience reads is at least 40 px (26 px only for chrome: axis ticks, the bar). Colour rule: classical = vermilion, post-quantum = teal, hybrid = classical|pq split, quantum attacker = violet; the blue accent is chrome only and never colours data.

## Layout contracts

Geometry comes from `slide/src/layouts.mjs` (`geometry()`); the same numbers the build uses are available to a generator: `import { boxOf, geoOf } from "../layouts.mjs"` (or from `../world.mjs`). `boxOf(n)` returns `{ w, h }` of the picture slot of slide n, so a scene is fitted to exactly the box it gets: `const B = boxOf(27); fit(points, B, pad)` (or `fitRect(points, B)`). All rects below are local to the body (x 96, y bodyTop on the page); the body ends at y 1032.

Body top: bar marker `76 + title + gap`; mini and counter markers `62 + ...`; opener band `270 + ...`. Title is 62 px per line; the gap is 38 px (one line) or 32 px (two); under the band 32 and 26. So the body is 856 px tall under a one-line title, 800 under two lines, 612 under the band with two lines, 870 with the mini marker. A full-width key point sits at the body top (52 px per line, `meta.keyLines`), then 24 px, then the free area.

| Id | Pattern | Picture slot (w x h, x) | Key point and labels | Clicks reveal |
|---|---|---|---|---|
| L1 | Section opener | not a body: `opener: true` adds the band (bar, big number, name, question from the outline) and moves the title to 270 | the body pattern of `layout` follows | The band is at rest in beat 1; the body follows its own beats |
| L2 | Hero scene with callouts | free area, 1728 wide (856 high without key point; the legend strip, 64 px, takes the bottom when there are labels) | key under the title; labels in the strip (`.pq-strip`) | One callout (`callout()` disc) per beat; `lab()` lights the strip item |
| L3 | Scene left, text right | 1180 x body, x 0; column 516 at x 1212 | key with blue bar at the top of the column, labels below as numbered notes or swatch legend | `lab(tl, id, k)` in the beat that explains label k |
| L4 | Text left, scene right | 1088 x body, x 640; column 610 at x 0 | as L3, column at the left | as L3 |
| L5 | Two-column comparison | whole free area (transparent plate); `geoOf(n).parts.left`, `.right` (828 each, 72 apart) and `.strip` (196 high) in body coordinates | key under the title; labels are yours (`{{labN}}`) | Left, right, then the strip |
| L6 | Timeline or ladder | free area; `rail()` marks (`#id-m1..`) | key under the title; labels yours | One mark per beat |
| L7 | Annotated diagram | as L3 | numbered notes (`n` from the outline) in the column; discs of `callout()` on the diagram carry the same numbers | Note k lights when disc k appears (`lab`) |
| L8 | Definition cards | free area; `geoOf(n).parts.cards(n, gap)` | key under the title; labels yours | One card per beat (`defCard()`) |
| L9 | Matrix or grid | free area on a slate card; `.pq-mx` table, `dot()`, `chip()`, `pill()` | key under the title; legend yours | Row per beat |
| L10 | Bars with takeaway panel | 1160 x body, x 0; panel (`.pq-panel`) 536 at x 1192 | key in the panel; give a `side.html` with the big figure | Bar per beat (`logBars()` rows `#id-r1..`); the figure on the last beat |
| L11 | Keynote board | free area on a slate card; `tiles()` | key under the title | Group of tiles per beat |
| L12 | Process strip | free area; `stepper()` | key under the title | Step per beat |
| L13 | Cheat sheet or paged strip | free area on a slate card (slide 52 keeps its real table, one page per hold) | key under the title | Page per hold |
| L14 | Big number | free area; `bigNumber()` at 170 px | key under the title | The number lands first, then its comparison |

`meta.text`: `none` (no key point, no column: the picture takes the width, unless `side` is true), `key`, `key+labels`. A slide that needs more or less text than the mapping says changes `meta.json`, not the layout code. For bars to scale use `logBars()` (one bar per row on a log axis, value label 40 px at the bar end) or `compareCol()` (two-column comparison). Proof slides, to copy from: **27** (opener band, L4, scene fitted to 1088 x 612, labels `lab()`-lit with the beats), **35** (L10, bars on a log axis, `side.html` panel), **39** (L5, paired bars on one log axis, 40x strip).

Fitting a 3D or iso scene: `import { boxOf, fitRect, sceneIn, FRAMES } from "../world.mjs"`. The geometry, the camera and the clicks are the scene's own; only the view changes: `fitRect(points, boxOf(n))` fits the same world points into any rectangle (full 1728 wide, half 1180, two thirds 1088, third 516, opener 1088 x 612). Captions that became labels leave the scene (they come from the outline); a hard-coded camera focus (slide 31 `CAM_FOCUS`) is recomputed for the new box.

## Look B variables

Replace literal hex, `rgba(...)`, `#fff` and font names in your files with a variable (CSS, markup, style.css) or a `PAL` / `FONT` export (generators, `import { PAL, FONT } from "../world.mjs"`). Inter is the only family. Tint behind coloured text: `--classical-soft`, `--pq-soft`, `--attacker-soft`. Text on a solid fill is `--on-fill`. Scenes get no shadows, glows or gradients. Billboard icon files stay unrecoloured. Slide 6 paint colours stay (they are the subject).

### Look A to look B names (reference)

| Old (look A) | Hex | CSS (markup, style.css) | JS generator (`PAL.`) | Notes |
|---|---|---|---|---|
| paper | `#F6F3EC` | `var(--bg)` (page), `var(--surface)` (card, plate fill inside the plate) | `PAL.bg`, `PAL.surface` | `#FFFFFF` stays `var(--bg)`; `#fff` as text on a fill is `var(--on-fill)` |
| paper-2 | `#EFEBE1` | `var(--surface)`; iso slab top: `PAL.slab` | `PAL.surface`, `PAL.slab` | the plate is already `--surface`, so a box on it is white (`--bg`) with a `--grid` border |
| ink | `#1B1F2A` | `var(--ink)` | `PAL.ink` | `rgba(27,31,42,a)` becomes `color-mix(in srgb, var(--ink) a%, transparent)` |
| muted | `#565B66` | `var(--muted)` | `PAL.muted` | |
| grid | `#D9D3C7` | `var(--grid)` | `PAL.grid` | lines only, never text |
| rust | `#B3541E` | `var(--classical)` (alias `--rust`) | `PAL.classical` | classical crypto; also the flow colour |
| rust soft | `#F1DDD0`, `#E9D3C4`, `#E9C3A6`, `#F1C9AE` | `var(--classical-soft)` | `PAL.classicalSoft` | |
| teal | `#0F766E` | `var(--pq)` (alias `--teal`) | `PAL.pq` | post-quantum; teal tints `#D5E8E5`, `#86C3BC`, `#9ED0CA` become `var(--pq-soft)` |
| violet | `#5B3FA0` | `var(--attacker)` (alias `--violet`) | `PAL.attacker` | quantum attacker; `#E4DDF1` becomes `var(--attacker-soft)` |
| hybrid split | rust 50% / teal 50% | `var(--hybrid)` | `PAL.hybridA` / `PAL.hybridB` | label `var(--on-fill)` |
| `--serif`, `--sans`, `--mono` | Source Serif 4, Source Sans 3, JetBrains Mono | `var(--font)` | `FONT` (and `MONO`, same value) | all three old variables alias `--font` for now |
| `'Source Serif 4', Georgia, serif` | | `font-family: var(--font)` | `FONT` | in SVG `font-family` attributes use `FONT` from `world.mjs` |
| `'Source Sans 3', Arial, sans-serif` | | same | same | |
| `'JetBrains Mono', Consolas, monospace` | | same, with `font-weight: 600` | `MONO`, 600 | |
| accent (new) | `#1D4ED8` | `var(--accent)` | `PAL.accent` | chrome only: never a data colour |
| slide 6 paint colours | | stay as they are | | they are the subject (jar colours) |

Transitional aliases: `look.css` loads Inter under the names "Source Sans 3", "Source Serif 4" and "JetBrains Mono" so unedited files render in Inter, and keeps `--paper`, `--paper-2`, `--rust`, `--teal`, `--violet`, `--serif`, `--sans`, `--mono`. They can be deleted once no file uses them.
## Previewing a range of slides (run from the repo root)

```
node engine/deck/text.mjs --meta                                       # only if a meta.json lacks the layout fields
node engine/deck/derive-holds.mjs --only 14-26 --out slide/.work/preview    # measure holds -> src/NN/holds.json of your slides only; it must write 0 changes
node engine/deck/fit-titles.mjs --only 14-26 --write                   # titleLines and keyLines in meta.json
node engine/skill/timing-audit.mjs --deck slide/.work/preview               # midair, cut, empty, stale, fade must be 0
node engine/skill/layout-audit.mjs --deck slide/.work/preview --only 14,15  # title, head-gap, foot clear; align-x and align-y are heuristics
node engine/deck/snap.mjs --only 14-26 --name preview                       # stills at every hold -> .work/snap/preview/sNN-hK.png (the folder is emptied on each run)
pnpm exec hyperframes check slide/.work/preview --json                      # a preview is a complete deck folder
pnpm exec hyperframes present slide/.work/preview --port 3221               # one port per preview; stop it when done
```

For each slide: set `layout`, `text`, `marker` in `meta.json` (already filled from the outline), make `markup.html` (or `gen.mjs`) for the picture slot size of `boxOf(n)`, add `side.html` where the layout needs one, light the labels with `lab()` in the beat that explains them, set `"built": true`, then derive-holds, fit-titles, audits, snap, and look at **every** hold PNG (overlaps, clipped text, text under 40 px, a label without its beat, a scene touching the card edge). The holds list of each slide must be identical to the committed `holds.json` (derive-holds writes 0 changed files); the storyboard fixes the click count, so a layout never changes it.

Previews go to `slide/.work/<name>/` (ignored), and `.work/` is ignored too. `slide/index.html` is written only by the full build (`pnpm run build`).

## Known audit noise

`align-x` and `align-y` are heuristics (on the grey skeleton markers, and on rows of chips that are meant to differ). `check` warnings `composition_file_too_large`, `dead_stretch`, `film_silent` do not apply to a deck. `timing-audit` `long` on slides 14 and 15 (arrival 3.2 s) is allowed by the storyboard. `fit-titles` reports "key point 4+ lines" for a key point that sits in a narrow text column; that count matters only for a full-width key point.