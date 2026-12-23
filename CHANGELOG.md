# Changelog

Only versions that can be verified from the local snapshots in `source/history/`, or from the live widget, are described. Dates are development record dates. Version numbers are the working labels used during development, not runtime identifiers.

## Platform requirements and future direction · 2026-12-22
README.md gains a "What you need to try it" section, and GETTING-STARTED.md, both kit READMEs and MESSAGING.md now state plainly that Penguin Care is made and runs inside the Claude app (Android 12 or later, the latest Claude app, a Claude account with access to home screen widgets) and is not a standalone app: "Currently available for Android through Claude's custom home screen widget feature. Requires an eligible paid Claude subscription. Not currently available for iOS." FUTURE-DIRECTION.md records the idea of standalone Little Creatures widgets, not started. The widget is unchanged.

## Launch kits: GitHub images and galleries from vector renders · 2026-12-22
The GitHub README banner, the social preview and the four widget galleries (sizes, dark mode, daily states, customization) in both kits are now drawn from the widget runtime's own vector output (`promo/svg/`), rasterized once at their final size, instead of resizing the checker's PNG tiles. Resizing anti-aliased pixel art by a non-whole factor made some face pixels sharp and their neighbours soft. Where the penguin is shown, each face pixel is now a whole number of screen pixels on an aligned grid. The widget code, its behaviour and the artwork are unchanged (`source/widget/widget.js` byte-identical); the LinkedIn, Instagram, mockup and video assets of the kits are unchanged.

## v10.3 RC1: customizable edition, release candidate 1 · 2026-12-22
Presented in `source/widget/`; built from stable v10.2 by `tools/build_customizable.py`, byte for byte. Release candidate; the daily rollover was confirmed on one Android phone on 2026-12-23 with Read, Study and Write (TESTING.md § 4). The version number is new because customization is a new feature.
- **One configuration block** at the top of `widget.js`: `LANGUAGE` (`"es"` or `"en"`) and three `ACTIVITIES`, each with a persistent `id`, a visible `label` and a screen-reader `description`. The widget refuses to load, with a message beginning "Penguin Care CONFIGURATION", if there are not exactly three activities, an id repeats or is not 1–24 lower-case letters, digits, `-` or `_`, a label or description is empty, or the language is unknown.
- **Spanish and English in one source.** The widget's own words come from a table per language: v10.2's Spanish words and the v10.2 English demo's words, unchanged. The separate English demo build is no longer needed for new configurations.
- **Demonstration activities:** Agua · Medi · Activa (Spanish; descriptions Hidratación, Medicación, Actividad física), and Water · Meds · Move (English, `examples/en-water-meds-move.json`). Earlier public versions used Agua · Té · Sol.
- **Wide layout:** the English demo's responsive layout adjustment now applies to both languages (igloo 18% of the width, 1 dp beside each label). Between 300 and about 370 dp wide, where the igloo would leave a label less than 36 dp, the igloo gets smaller or is left out; at the usual Wide size it is 67 dp. Exact rules: DESIGN.md § 5.1.
- **Changed ids can't complete a day.** A tick saved under an id that is no longer in the configuration is ignored; in v10.2 it could still count towards three. With unchanged ids, behaviour is identical to v10.2 (4,980 of 4,980 checks, Spanish and English).
- **Tools:** `tools/check-labels.mjs` checks every label in every supported widget size (fit with 2 dp to spare, and one word space between neighbours), with Roboto SemiBold advance widths in `tools/label-metrics.json`; `tools/configure.mjs` writes a JSON configuration into a copy of the widget; six example configurations in `examples/`.
- **Tests:** `source/tests/custom.test.js` (2,667 checks over 8 configurations and 10 sizes each), `source/tests/labels.test.mjs` (20 checks, including agreement with the widget checker's results).
- **English without a separate build.** `source/en-demo/` is retired: English is `LANGUAGE = "en"`. The v10.2 English demo stays in `source/history/en-demo-v10.2/` as the reference for its equivalence test; its test suites moved to `source/tests/en/`.
- **Launch kits v10.3 RC1:** both kits rebuilt from v10.3 RC1 renders (Agua · Medi · Activa; Water · Meds · Move), with the same optimized export pipeline, and a new customization gallery and post made from real renders of four example configurations.
- **Unchanged:** artwork, colours, typography, sizes, state format, actions and the midnight update.

## v10.2: stable release · 2026-12-22
Archived in `source/history/v10.2/`. Built and tested as v10.2 RC1 on 2026-12-21; a test copy passed a real-device test of the daily rollover on 2026-12-22 (TESTING.md § 4, `screenshots/device-test/`), with preservation of existing records verified during upgrade. The only change from RC1 is the first-line comment. v10.1.2, the previous stable release, is kept in `source/history/v10.1.2/`. `tools/build_v10_2.py` rebuilds v10.2 from v10.1.2 and the reference sheet byte for byte.
- **Refined 96 px penguin contour.** In each pose, the outer outline now follows a gently smoothed version of the reference sheet's contour, which removes one-pixel bumps (17–25 outline pixels removed and 6–14 added per pose). Outline pixels on a stair-step's outer corner use the body's own darker purple by day (32–57 per pose) and the outline colour itself by night, through one new palette slot per pose with a `night` colour, read by `compile()`. About 60–80 edge pixels change per pose; the face layers, accessories (Z marks, rod, ripples, sparkles, fish), the inside of the body, proportions and the igloo are unchanged.
- **Fish button icons drawn with fewer steps.** Inside each drawn path (the same groups of 36 runs as before), runs that repeat on the next row merge into one taller block. Each path covers exactly the same area: 32 renders at four sizes and four screen densities were bit-identical or differed by at most 1/255 at single edge pixels. Rectangles 106 → 92.
- **Picture budget.** The heaviest picture drops from 132,890 to 130,582 characters of the runtime's about 133,300 (99.7% → 97.9%).
- **Unchanged.** State, actions, timeline, layout, text and saved records. An equivalence test (`source/tests/equivalence.test.js`) sends 4,000 random taps in five time zones to v10.1.2 and v10.2 and compares the stored state, all drawn text in five sizes and the midnight update after every tap: 4,980 of 4,980 identical. All other suites pass, and six timed runtime checks passed in 82–96 s.
- **Real-device test.** Daily rollover, streak and history verified on an Android phone in four sizes on 2026-12-22.
- **Considered, not adopted.** A 2× body outline (133,420 characters, over the limit) and a whole 2× penguin (162,000–168,000). Drawing the 15 history marks as one shape saved only 5 characters.

## Launch kits v10.2 · 2026-12-22
`launch-kits/` holds the English launch kit and the Spanish-items launch set, rebuilt from the v10.2 artwork with an optimized export pipeline: widget renders are resized by area averaging instead of Lanczos, sprites only by whole numbers, the GIF by area; WebP files are lossless and pixel-identical to their PNGs, and named after their folder, because the LinkedIn and Instagram portrait posts share a size and previously overwrote each other. Layouts, branding, messaging and the fictional data are unchanged. `promo/` regenerates both kits: images pixel for pixel and videos byte for byte. The v10.1.2 kits are archived outside this repository. Compared with the RC1 kits, only two text labels changed ("v10.2 RC1" became "v10.2" in the sprite-sheet subtitle and the Spanish mockups' note), in 4 PNG files and their WebP copies.

## v10.1.2: stable release · 2026-12-21
Archived in `source/history/v10.1.2/`. Validated and marked stable on 2026-12-21. The previous version, v10.1.1, is kept as a backup in `source/history/v10.1.1/`.
- **Happy-pose sprite fix (6 base-sprite cells).** A pixel review of all four poses against the original artwork found two artifacts, both in the base sprite of the happy pose (`SPR.pose3`) just above the 2× face layer:
  - Above the left eye (viewer's left), two cream cells bulged into the dark cap (row 24, columns 34–35) and a three-cell mauve block sat one row too high (row 23, columns 36–38). They now follow the original's arc: the cap colour `#503F6B` for row 23, and the rim colours `#604D78` and `#7E6586` for row 24.
  - One isolated pinkish-white cell (`#BF98B7`) in the dark cap above the right cream patch (row 20, column 57) is plain cap in the original; it now uses the cap colour `#503F6B`.
- Every replacement colour already sits next to the cell it replaces. The face layers, expressions, highlights, shading, proportions, palettes, other poses, layout and code are unchanged, and saved records are unaffected. Intentional highlights found in the review (for example the light pixel near the fishing pose's feet, which is in the original) were kept.
- All suites pass (`run.js`, `render.js` 20/20, `streak.test.js` 42/42, `regression.test.js` 36/36) and the full runtime check passes.
- **Assets.** The decoded sprite PNGs, their enlargements and the contact sheet in `assets/sprites/` were regenerated from this source with `tools/export_assets.py`, which now also builds the contact sheet. Earlier exports still showed the sleeping- and happy-pose cells fixed in v10.1.1 and v10.1.2.

## v10.1.1 · 2026-12-21
Validated on 2026-12-21, replaced the same day by v10.1.2 and kept as its backup in `source/history/v10.1.1/`.
- **Sprite fix.** In the sleeping pose, two stacked pixels in the dark edge above the cream patch over the left eye (viewer's left) were pale mauve (`#C196BF`) and showed as a thin light streak. Both now use the edge's own purple (`#5B4773`). It comes from the base sprite (`SPR.pose0`, column 35, rows 33–34), not the 2× face layer. No other pixel, colour, pose, proportion, layout or code changed, and saved records are unaffected.
- All suites pass unchanged (`run.js`, `render.js` 20/20, `streak.test.js` 42/42, `regression.test.js` 36/36) and the full runtime check passes.

## v10.1 · 2026-12-21
Validated on 2026-12-21, replaced the same day by v10.1.1. The earlier v10 is in `source/history/v10/`.
- **Lifetime streak with constant storage.** The 60-day daily history stays the source of truth. A stored run (first and last day) only extends the streak beyond days already pruned from it, and is recomputed on every tap. Fixes the 60-day cap.
- **Records protected when the local date moves backwards.** A per-day record of which items were checked (`marks`, same 60 days) restores a revisited day instead of resetting it. In v10, a revisited day showed `0 de 3`, and the next tap overwrote its record. Partial v10 records that can't be reconstructed are read-only: taps on such a day are ignored, so their count is never guessed or overwritten.
- **Rollback-safe.** Because the history decides, using v10 for a while and upgrading again gives the right streak.
- **Wide labels.** Shrink from 13 to 11 sp, then end in "…", instead of being clipped. Penguin size and layout are unchanged.
- **Comments.** Outdated comments corrected: sprite resolution, row overlap, backdrop, history colours, Tall layout.
- **Development note.** A first design of the stored streak (revision 1) trusted the stored run whenever it reached yesterday. An independent regression review showed it could disagree with the history after a rollback to v10: it showed 5 instead of 4, 5 instead of 6, and 65 instead of 66. It could also overwrite an earlier day when the local date moved backwards. Revision 2 fixed all of these. A further audit found that marking and then un-marking a partial v10 day (revisited after the date moved back) lowered its stored count from 2 to 0; revision 3, the released v10.1, makes such days read-only. All cases are now in `regression.test.js`.

## Public edition · 2026-12-21
- Neutral item names, identifiers, spoken descriptions and comments. No behaviour change.
- Tests: `run.js` asserts the headline actually drawn (the old report printed a hard-coded headline and described the state before an item was un-checked). New: `streak.test.js` (42 checks), `regression.test.js` (36 checks), `loader.js`.

## Before v4: unverifiable

The widget's history lists **four earlier saved versions** before v4. Their code is not accessible to this export, so they are not described. `source/history/pre-v4-128px/` is a local working copy from the same day, with 128 × 128 sprites drawn as fixed 1.04 dp strokes. Whether it matches one of those four saved versions **can't be verified**.

## v4: saved to the widget · 2026-12-18
- Sprites rebuilt at **96 × 96** (from 128), 16 colours per pose and 24 for the igloo, to fit the runtime's text budget.
- Rows drawn as horizontal strokes, fixed 1.6 dp wide.
- Accepted at the time: horizontal stripes in the tallest Large cell.

## v5: candidate, rejected · 2026-12-18
- Tried circular, hand-painted eyes for poses 1–2, and a snow "scene" under the penguin and igloo in Tall and Large.
- **Design issue:** eyes diverged from the original art, and the snow read as a flat bar.

## v6: candidate, rejected · 2026-12-18
- Eyes rebuilt from the reference without the majority filter (no painting).
- Shared oval snow field for Tall and Large.
- **Rejected:** the oval read as a geometric plate; the igloo looked as if it was floating in Tall.

## v7: saved to the widget · 2026-12-18
- Oval removed. Tall and Large reuse Small's horizontal composition: penguin left, igloo right, same baseline, centred.
- Eye sprites from v6 retained after a side-by-side comparison with the reference.
- Verified on the phone: **stripes visible in Large** (not only the tallest cell), and the crest looked blurry in Small.

## v8: candidate, rejected · 2026-12-18 (late evening)
- Tried filled rectangles plus 1-pixel strokes of 1.3 dp.
- **Rejected:** stripes got worse and also appeared in Wide and on the igloo.

## v9: saved to the widget · 2026-12-19
- **Root cause found:** in the runtime, a `Canvas` viewport scales path coordinates but **not stroke widths**, which stay in dp. A fixed 1.6 dp stroke left gaps between rows wherever a sprite pixel was larger than 1.6 dp (Large and Wide: stripes), and overflowed into the next row wherever it was smaller (Small: blur).
- New drawing technique, based on an earlier drawing technique: colours drawn in order of frequency, runs merged into rectangles that can extend under later colours, a 0.25 px vertical overlap, and only thin runs drawn as strokes, **with the width scaled to the drawing size**.
- Tall rebalanced: free space split above and below the scene, larger buttons when roomy.
- Also removed the large-high stripe limitation accepted in v4.

## v10: installed · 2026-12-19
Replaced by v10.1 on 2026-12-21; kept in `source/history/v10/`.
- **Selective resolution:** a 2× face layer per pose, from the same reference and the same palette, storing only changed pixels. Pose 3's layer also covers most of the fish.
- Face boxes shrunk until every picture fit the text budget (pose 1 and pose 2: eyes and beak only).
- **Performance:** sprites compile lazily and are memoised, because the full check had started to exceed its 100 s limit.
- Layout, colours, storage keys and the `mark` action are unchanged from v9, so existing records are kept.

## Investigated and not shipped

| Idea | Result |
|---|---|
| 128 × 128 sprites with 16, 24 or 32 colours (v9 technique) | About 162,000 / 178,000 / 194,000 characters per picture against a limit of about 133,000. Did not fit. |
| Larger 2-D rectangle merging per colour | Pixel-identical, but no text saving |
| Nested colour layers traced as continuous outlines | Visible edge lines between light colours. Discarded. |
| Full pose 1 face box (including the face outline) | Over budget. Reduced to eyes and beak. |
| Pose 3 face box including the whole fish | About 450 characters over. The fish tail stays at 96 px. |

## Bugs found and fixed

| Bug | Version fixed | Fix |
|---|---|---|
| Text budget exceeded with 24-colour poses | v4 | 16 colours for poses; majority filter on poses 0 and 3 only |
| Majority filter erased the eye highlights | v6/v7 | No filter on poses 1–2 |
| Snow oval drawn behind the headline in dark mode | v6 | Oval kept inside its box (the oval was later removed in v7) |
| Horizontal stripes in Large and Wide | v9 | Stroke width scaled with the drawing size; filled, overlapping rectangles |
| Blurry crest and head in Small | v9 | Same fix (strokes no longer overflow) |
| Too much empty space at the top of Tall | v9 | Space split with two weighted spacers |
| Faces lost definition at 96 px | v10 | 2× face layers |
| Checker timed out after the face layers were added | v10 | Lazy, memoised sprite compilation |
