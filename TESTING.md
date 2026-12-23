# Testing

## 1. Local tests (included)

`source/tests/` holds Node scripts that load `widget.js` into a `vm` sandbox, where the runtime's UI functions are stubbed (they accept any call and draw nothing). `Canvas` callbacks still run, so drawing-code errors are caught. Text drawn by the widget is collected, so tests assert what a user would read.

```bash
cd source/tests
node run.js ../widget/widget.js
node render.js ../widget/widget.js
node streak.test.js ../widget/widget.js
node regression.test.js ../widget/widget.js ../history/v10/widget.js
```

| Script | What it checks |
|---|---|
| `harness.js`, `loader.js` | Load one widget (or two versions on one shared state) with runtime stubs |
| `run.js` | All **8 combinations** of the three buttons: checked count, stored day value, un-checking one item without touching the others, and the headline actually drawn, both with the full combination and after un-checking. Also **record preservation**: 59 earlier days survive a tap, today is updated, and pruning keeps 60 days. |
| `render.js` | States 0–3 at Small 179×204 and 130×160, Wide 374×204, Tall 179×419 and Large 374×419 |
| `streak.test.js` | **42 checks**, through the widget's own action and the drawn `Racha N días`: 1, 59, 60, 61, 90, 180 and 365 consecutive days (with history bounded to 60 entries); missed and partial days; un-checking and re-checking; completing at 23:59 and opening at 00:01; taps on yesterday's picture after midnight; New York daylight-saving changes in March and November (taps at 00:00 and 23:00); New York → Madrid; Tokyo → Los Angeles (eastward over the International Date Line, a date repeats); Los Angeles → Tokyo (westward over it, a date is skipped); upgrading a v10 state with a 45-day streak; a rollback with a stale stored run |
| `regression.test.js` | **36 checks**, running v10.1 and v10 on one shared state: rollback to v10 then upgrade, with un-checking on the last day, completing a new day, a 65-day streak (beyond the history) and a missed day; the local date moving backwards (Tokyo → Honolulu) with complete and partial days, including v10-written records that can't be reconstructed (marking and un-marking such a day leaves its stored count unchanged); the documented same-count rollback limitation; storage stays bounded over 200 days |

| `equivalence.test.js` | **4,980 checks**, v10.1.2 and v10.2 each on its own copy of the state: 4,000 random taps in five time zones (Chicago, New York, Madrid, Tokyo, Honolulu), including taps on the previous day's picture after midnight, date jumps of up to three days and an upgrade and rollback on one stored state. After every tap the stored state must match; every 5th tap all drawn text in five sizes; every 25th tap the midnight update (`timeline`) |

| `custom.test.js` | **2,667 checks** on the customizable edition, for the configuration in the widget under test, every configuration in `examples/` and one with accented letters and a 24-character id, in 10 widget sizes (Small 179×204 and 130×160, Wide 374×204, 250×160, 340×180 and 374×99, Tall 179×419 and 130×280, Large 374×419 and 250×280): a clean first state; 0, 1, 2 and 3 of 3 with the matching stage and headline; every label drawn; every screen-reader description, pending and done; the streak line; the midnight update scheduled one second after local midnight; the rollover to 0 of 3 keeping the streak and history; a stale tap on yesterday's picture ignored; a 5-day streak, a missed day, un-ticking. Then, on a state with records: new labels, descriptions and language keep everything; a changed id clears only that tick, and an old id can never complete a day. And seven invalid configurations are refused with a clear message |
| `labels.test.mjs` | **20 checks** on `tools/check-labels.mjs`: every example passes; the shipped configuration passes; eight label sets agree with what the widget runtime's checker reported on 2026-12-22; long labels are refused; accented letters are measured, letters outside Latin scripts flagged |
| `fixtures-v10.2-es.json`, `fixtures-v10.2-en.json` | v10.2's own activities, so the v10.2 suites and the equivalence tests run on the customizable edition |

`bash tools/run_all_tests.sh` runs all of them, plus the rebuild checks, the label check of the shipped configuration and the sprite decoding check; `--promo` adds the launch-kit regeneration. The English tests are in `source/tests/en/`.

### Results on v10.3 RC1, the customizable edition (this repository)

| Check | Result |
|---|---|
| `tools/build_customizable.py --check`, `tools/build_v10_2.py --check` | Byte-identical rebuilds |
| v10.2 suites on the edition with v10.2's Spanish activities | `run.js` all 8 combinations; `render.js` 20 / 20; `streak.test.js` 42 / 42; `regression.test.js` 36 / 36 |
| The same with the English demo's activities | `run.js`, `render.js` 20 / 20, `streak.test.js` 42 / 42 |
| `equivalence.test.js` against v10.2 and the v10.2 English demo | 4,980 / 4,980 each |
| `custom.test.js` | 2,667 / 2,667 |
| `labels.test.mjs` | 20 / 20 |
| Widget runtime checker, seven configurations (Agua · Medi · Activa, Agua · Medi · Mueve, Water · Meds · Move, Read · Study · Write, Draw · Paint · Craft, Café · Té · Siesta, Walk · Yoga · Sleep) | All "design only" (no faults), 82–89 s each. Pictures reviewed: every size the checker draws in light mode, and Small and Large in dark mode, for Agua · Medi · Activa and Agua · Medi · Mueve; Wide (0 and 3 of 3), the narrowest Small and Tall for the others |
| Picture budget | 130,680 characters at most (98.0% of the limit), +98 over v10.2 |

### Results on v10.2 (historical reference)

| Script | Public edition | English demo |
|---|---|---|
| `tools/build_v10_2.py --check` | Byte-identical rebuild | Byte-identical rebuild |
| `run.js` | All 8 combinations and history preservation pass | Same |
| `render.js` | 20 / 20 | 20 / 20 |
| `streak.test.js` | 42 / 42 | 42 / 42 |
| `regression.test.js` | 36 / 36 | Not applicable (tests upgrading from the Spanish v10) |
| `equivalence.test.js` | 4,980 / 4,980 against v10.1.2 | 4,980 / 4,980 against its v10.1.2 version |
| Sprite decoding (`tools/export_assets.py`) | Identical to `assets/sprites/` | — |
| Launch kits (`--promo`) | 30 images pixel-identical, 3 videos byte-identical | Same |

The fish icons were also rasterised separately at four sizes and four screen densities, ticked and unticked: 8 of 32 renders bit-identical to v10.1.2, the rest within 1/255 at single edge pixels.

v10.1.2 passes the same suites (`source/history/v10.1.2/`).

All four `demo-data/` states also render at four sizes without errors.

### The same suites on the earlier v10, for reference

| Script | Result | Why |
|---|---|---|
| `streak.test.js` | 38 / 42 | Streaks of 61, 90, 180 and 365 days display as 60 |
| `regression.test.js` (v10 as both versions) | 12 / 36 | The 60-day cap, and when the local date moves backwards a revisited day shows `0 de 3` and the next tap overwrites its record |

## 2. Runtime checker (not included)

Every version is also checked by the Claude widget runtime's own checker, which is part of Claude's proprietary tooling. It renders the widget at the size corners (Small, Wide, Wide-flat, Tall, Large, the smallest and tallest cells, and dark mode) and after simulated taps over 30 days. It checks:
- the text budget per size;
- cut, overlapping or out-of-bounds elements, and touch-target sizes;
- contrast in light and dark mode;
- total check time (100 s limit).

The current preview images in `screenshots/` and the launch-kit gallery were produced with the runtime checker; development and device-test folders contain historical evidence. Measured on the same machine on 2026-12-21: v10.1 passed in 94 s and v10 in 92 s. In a sequential series with nothing else running, v10.2 (as RC1) passed six of six runs in 82–96 s and v10.1.2 two of two in 90–96 s; one earlier v10.1.2 run and one English-demo render timed out at 100 s and passed on a re-run. Repeated checks show timing variability, including between identical runs. Exact picture-text measurements are in ARCHITECTURE.md § Constraints.

## 3. Visual and isolated tests (selected results included)

| Test | Result | File |
|---|---|---|
| Sprite data decoded pixel by pixel outside the widget | Clean: the stripes were not in the data | — |
| One pose, four drawing techniques, same rasteriser | The fixed-stroke and v9 methods were clean in SVG; the nested-outline method showed edge lines | `screenshots/development/rendering-techniques-isolated-test.png` |
| One pose in a minimal widget, v9 technique | No stripes at any size | `screenshots/development/rendering-fix-stripes-before-after.png` |
| 2× face layer | Clear gain in eyes and beak | `screenshots/development/face-layer-2x-comparison.png` |
| Final sprite against the reference | Matches; slightly less violet in the iris | `screenshots/development/v9-vs-reference.png` |
| Wide labels with long names, v10 vs v10.1 | Clipped vs shrink-then-ellipsis | `screenshots/development/wide-labels-v10-vs-v10.1.png` |

## 4. Device testing

Earlier versions were tested on an Android phone; only simulated or anonymized evidence is distributed. **v10.2 real-device rollover test, passed.** A separate test copy of v10.2 RC1, with the fictional items, was installed in Small, Wide, Tall and Large sizes on an Android phone and all three items were completed on 21 December 2026. Shortly after local midnight on 22 December, every size had reset to `0 de 3` with the sleeping penguin and the igloo off, and the previous day's record and the one-day streak were kept (`Racha 1 día`, a gold star in the 15-day row). Cropped pictures showing only the widgets are in `screenshots/device-test/`; the full screenshots are kept privately. RC1 differs from v10.2 only in the first-line comment; the upgrade preserved existing records.

**v10.3 RC1 real-device rollover, confirmed for one configuration.** The English Read · Study · Write widget was completed on 22 December 2026 on one Android phone. On 23 December it started the day at `0 of 3`, as reported by the creator. After the three activities were completed again it showed a two-day streak and two consecutive gold stars, as seen in a phone screenshot of the Large size that is kept privately. The exact time of the overnight redraw was not recorded.

**v10.3 RC1 full checklist, not completed.** This extended check covers the default activities in all four sizes. The test configuration uses `source/widget/widget.js` unchanged (Agua · Medi · Activa) in an isolated test widget. Checklist, on one Android phone, in Small, Wide, Tall and Large:

1. Day 1: each size shows `0 de 3`, the sleeping penguin, the dark igloo and the labels Agua, Medi and Activa, whole and apart. The Wide igloo shows at the usual Wide size.
2. Tap Agua, then Medi, then Activa: `1 de 3` (rod ready), `2 de 3` (fishing), `¡Pesca lograda!` with the igloo lit; the bar fills one segment a tap. Tap one again: it un-ticks, then tick it again.
3. All sizes show the same count after each tap.
4. After local midnight: every size reads `0 de 3` with the penguin asleep; `Racha 1 día` and a gold star at the end of the 15-day row keep the previous day.
5. Day 2: tick one activity; the row shows the star for day 1 and a violet dot for day 2 after the next midnight.
6. Optional: resize a Wide widget narrower until the igloo disappears (under about 326 dp) and back; nothing else changes.

## 5. Known issues and limits

| Issue | Status |
|---|---|
| Westward travel across the International Date Line skips a local date and restarts the streak | By design: the rule is consecutive local calendar days |
| If v10 were reinstalled for more than 60 days and an old day changed and then pruned, v10.1 can't detect it | Documented limit; very unlikely |
| A partial day recorded by v10 (1–2 items, unknown which) shows its count with no buttons checked if revisited after the date moves back; that day is read-only, so taps can't guess or overwrite it | Documented limit |
| After a rollback to v10, if v10 swaps which items are checked on a day while keeping the same count, v10.1 can't detect it. Counts, history and streak stay correct; only the buttons shown for that day can be stale if the date later moves back to it | Documented limit. Safe procedure: before upgrading again, clear `marks` for the days recorded under v10 (those days become read-only if revisited) |
| Purple "Z"s have low contrast in dark mode (Small, sleeping pose) | Known, accepted |
| Penguin and igloo very small in the smallest Large cell | Known, accepted |
| Iris less violet than the reference (poses 1–2); fish tail not at 2× (pose 3) | Limited by the text budget |
| The timeline computes midnight with the host's local clock while the rest uses `ctx.timeZone` | Observation; the two match on a phone in its own time zone |
| Runtime check time close to its 100 s limit | Watch when installing |

## 6. Recreation test

On 2026-12-22 a separate Claude session was given only a freshly extracted copy of this repository and a user's request: "in English, with my own three daily habits: drinking enough water, a short stretching routine, and writing in my journal". Following GETTING-STARTED.md (scenario 3, with `tools/configure.mjs`), it:

- chose ids `water`, `stretch`, `journal`, with the user's words as descriptions;
- found with `tools/check-labels.mjs` that "Stretch", "Journal" and "Limber" are too long, and chose **Water · Flex · Diary** (OK, labels at least 7.4 dp apart);
- ran `tools/run_all_tests.sh` (all passed) and the widget runtime's checker: `Kind: design only` in 82 s, every label whole in every size, before and after taps;
- changed nothing outside the configuration block.

It stopped before creating the widget in the Claude app, which needs an account, and could not test a phone. Its notes on the documentation were applied: an explanation of the checker's `design(...)` lines, a list of short labels that fit, a clearer "narrowest room" line, `custom.test.js` now testing the widget it is given, corrected file names, English design notes in `widget.json`, and no compiled Python files in the package. It also pointed out that a real session should ask the user to accept shortened labels before building, as the ready-to-copy prompt asks.

## 7. Remaining test gaps

- There is no automated pixel comparison; visual checks were done by eye.
- The runtime's real midnight redraw can't be run outside the runtime. The tests render at 23:59 and 00:01 instead.

## Recreation on a real device (2026-12-22)

A fresh Claude conversation in the same account recreated v10.3 RC1 from the two public files using English with Read, Study and Write. The checker initially treated accepted visual notes as blockers; when checked as an existing approved design, it returned design-only notes and creation succeeded. The widget was installed on an Android home screen, completed all three items, and observed a one-day streak and a gold star. The next day's rollover was confirmed on 23 December (§ 4). Recreation from another account remains unverified. 
