# Architecture

## Runtime

The widget is a single JavaScript file, `widget.js`, plus a manifest, `widget.json`. It runs inside the **Claude Android app's widget runtime** (proprietary, harness 2.0):

- **Engine:** V8, ES2022, strict mode. No DOM, no Node, no imports, no network (`hosts: []`).
- **UI model:** a Jetpack Compose–like tree (`Surface`, `Column`, `Row`, `Box`, `Text`, `Canvas`, `Modifier`…). The host lays it out by Compose rules and paints it as a static picture for the launcher.
- **Lifecycle:** code runs only when the host renders the widget (on install, on a timeline entry, on refresh) and when the user taps a control. After an action, the host saves `ctx.state` and renders again.
- **Platform requirements** (from the runtime's documentation): Android 12 or later, and a current version of the Claude app. The widget source makes no network requests and requests no device permissions; the host app has its own behaviour and privacy terms.

The manifest declares `platform: "android"`, `harness: "2.0"`, no hosts, no connector, and an inferred daily `clock` update.

## v10.3 RC1, the customizable edition (`source/widget/widget.js`, 370 lines)

The customizable edition is v10.2 with a configuration layer; `tools/build_customizable.py` rebuilds it from `source/history/v10.2/widget.js` and lists every change.

| Lines | Part |
|---|---|
| 1–3 | What the widget is |
| 6–22 | **CONFIGURATION**: `LANGUAGE` (`"es"` or `"en"`) and `ACTIVITIES` (three `{ id, label, description }`) |
| 24–32 | `CONFIG_ERRORS`: the widget refuses to load, with a message beginning "Penguin Care CONFIGURATION", if the configuration is invalid |
| 33 | `ITEMS`, built from `ACTIVITIES` (`name` = description, `short` = label), so the rest of the v10.2 code is unchanged |
| 35–46 | `WORDS`: the widget's own words in Spanish and English |
| 47 onwards | v10.2, with these changes: the screen-reader and headline texts come from `WORDS`; each label has 1 dp padding; the Wide igloo is 18% of the width and shrinks or is left out where a label would get less than 36 dp (DESIGN.md § 5.1); the `mark` action ignores ticks saved under ids that are no longer configured |

**What is kept by id, and what by position.** Today's ticks (`done`) are stored as ids, so a label or description can change freely, and a changed id only clears that activity's tick for the current day. The history (`days`, how many were done each day) needs no ids. `marks`, the bit mask of which activities were done on each of the last 60 days, is by position: it is only used to restore a day after the local date moves backwards, so reordering activities affects nothing visible.

**Labels.** Every widget size gives each label a column: about 35 dp in the narrowest Small and Tall widgets (130 dp wide), 36–37 dp in Wide, more elsewhere. Labels start at 13 sp and shrink in 1 sp steps to 11 sp before they would be cut. `tools/check-labels.mjs` repeats the widget's own layout formulas for every Small and Tall width from 130 to 249 dp, every Wide and flat Wide height, and Wide and Large widths up to 800 dp, and measures labels with Roboto SemiBold advance widths (`tools/label-metrics.json`, from Roboto, Apache License 2.0). It requires 2 dp to spare at 11 sp, and 3 dp (about one word space) between neighbouring labels at the sizes they are actually drawn. It is slightly stricter than the widget runtime's checker, which renders only its own test sizes; both results are compared in `source/tests/labels.test.mjs`.

**Cost of the configuration.** The heaviest picture is 130,680 characters with Agua · Medi · Activa and 130,660 with Read · Study · Write, against 130,582 for v10.2: +0.07%, 98.0% of the runtime's limit. Loading and drawing in the test harness show no difference beyond run-to-run noise (about 0.7–1.0 ms to load, 80–110 µs a picture). Full runtime checks took 82–89 s for each of seven configurations, as for v10.2.

## Code structure of v10.2 (`source/history/v10.2/widget.js`, 328 lines)

| Lines | Part |
|---|---|
| 1–28 | Item list (`ITEMS`, fictional), interface colours `K`, subtitles, date helpers (`dayOf`) |
| 29–44 | Day records: `maskOf`, `idsOf`, and `recordOn`, which restores what was checked on any day |
| 45–59 | Streak: `runOf` (history first, stored run only for pruned days) and `streakOf` |
| 61–121 | `SPR`: four pose sprites and the igloo as run-length matrices; each pose has one extra palette slot with a `night` colour *(v10.2)* |
| 122 | `COLD`: the two igloo palette entries swapped while the door is off |
| 126–150 | `compile`: matrix → vector paths (layered rectangles, scaled thin strokes); a slot listed in `night` becomes a light/dark colour pair *(v10.2)* |
| 152–163 | `FACE`: 2× face layers; `once`, a memoiser; lazily compiled drawings; `sprite` |
| 165–197 | Fish icon matrix and its path chunks; rows that repeat inside a chunk merge into one block *(v10.2)* |
| 199–231 | Backdrop, star and dot marks, button face, toggle button, button with label |
| 233–252 | `widget`: initial state, refresh, the `mark` action, timeline |
| 254–327 | `render`: shared pieces, then one branch per size (Tall, Large, Wide-flat, Wide, Small) |

v10.2 changed only drawing data and the three marked parts; state, actions, timeline and layout are byte-identical to v10.1.2 (`source/history/v10.1.2/`). `tools/build_v10_2.py` rebuilds v10.2 from v10.1.2 and the reference sheet. The earlier v10 is in `source/history/v10/`.

## State and storage

`ctx.state` is plain JSON, saved by the host on the device:

```json
{
  "day": 21988,
  "done": ["agua", "te"],
  "days":  { "21986": 3, "21987": 3, "21988": 2 },
  "marks": { "21986": 7, "21987": 7, "21988": 3 },
  "run":   { "start": 21986, "end": 21987 }
}
```

| Key | Type | Meaning |
|---|---|---|
| `day` | integer or `null` | The local date `done` belongs to, counted in days since 1970-01-01 |
| `done` | array of item ids | Items checked on `day` |
| `days` | object, day → 0–3 | How many items were checked each day. The last 60 days only. Same format as v10. |
| `marks` | object, day → 0–7 | Which items were checked each day, as a bit mask (1, 2, 4). Same 60 days. *(v10.1)* |
| `run` | `{start, end}` or `null` | First and last day of the current streak, used only to extend it beyond the 60-day history. *(v10.1)* |

The values above are fictional: a 2-day streak, with today at 2 of 3. More examples are in `demo-data/`. Storage is bounded: a 200-day test state is under 2 KB.

**Day number.** `dayOf(ms, timeZone)` reads the calendar date in the widget's time zone with `Intl.DateTimeFormat` and converts it to a UTC day count, so midnight follows the phone's local time.

**Restoring a day: `recordOn(state, day)`.**
- If `day` is the current `state.day`, it returns `done`.
- Otherwise it uses `marks`, if the mask agrees with `days`.
- A count of 0 or 3 is unambiguous.
- A partial count written by v10 (which items is unknown) is returned as a count only.

This is what keeps records intact when the local date moves backwards.

**Streak: `runOf(state, today)`.** Streak rule: consecutive local calendar days with all three items checked.
1. Count back through `days`, starting from today if it's complete, otherwise from yesterday.
2. If the count reaches a day that may already have been pruned (60 days before the newest record), and the stored `run` covers that day, the streak continues back to `run.start`.
3. `run` is rewritten from this result on every tap.

So `run` never contradicts the history; it only supplies days the history has forgotten. This keeps the result correct even if v10 (which doesn't update `run`) was used in between.

## Interaction logic

There is one action, `mark(ctx, { id, day, value })`, called by each button's `toggleable`. `value` is the new checked state, supplied by the host.

1. If `day` isn't today (a tap on a picture drawn before midnight), or the id is unknown, nothing happens.
2. Today's existing record is restored with `recordOn`, even if the date has just moved backwards.
3. `id` is added or removed according to `value`.
4. `days[today]` and `marks[today]` are written, and days older than 60 are dropped. Before that, if today's record is a partial v10 record whose items can't be reconstructed (count 1–2, no matching `marks` entry), the tap is **ignored**: that day is read-only, and its count is neither guessed nor overwritten.
5. `run` is recomputed.

Render is pure: it reads only `ctx` and `state`, and shows today's record from `recordOn`.

**Timeline.** One entry at the next local midnight + 1 s, which makes the host redraw for the new day without any user action. `refreshMinutes: 720` gives a backup redraw twice a day.

## Rendering pipeline

```
reference-sheet.png ──(Python, offline)──▶ sprite matrices (96 px, 16–24 colours) + 2× face crops
                                                   │ embedded in widget.js
                                                   ▼
            compile() at first use ──▶ coloured path strings (memoised per sprite)
                                                   │
render() ──▶ Box[ Canvas 96-unit viewport (base) , Canvas 192-unit viewport (face) ] + UI tree
                                                   │
                                     host lays out and rasterises the picture
```

**Responsive rules.** `ctx.size` picks the arrangement, and `ctx.width`/`ctx.height` set sprite and button sizes (see DESIGN.md § 5). Text uses step-based auto-size. Every text line has a fixed-height slot, so the layout skeleton doesn't change between states.

## Constraints that shaped the design

| Constraint (from the runtime's checker) | Effect |
|---|---|
| About 400,000 characters of picture text per size, across a size's pictures, so about 133,000 per picture | Limited sprites to 96 px and 16 colours; capped the 2× face boxes. 128 px measured 162,000–194,000 per picture. Measured exactly on 2026-12-21: v10.1.2 used 132,890 per picture in its heaviest state (Tall or Large, all done), 99.7% of the limit; v10.2 uses 130,582 (97.9%). See the budget table below. |
| Checks must finish within 100 s | Sprites compile lazily, only when shown. Loading the code went from about 40 ms to about 1–2 ms. Full checks took 82–100 s (v10 to v10.2 alike; the variation comes from the checker), close to the limit; one v10.1.2 run and one English-demo run timed out and passed on a re-run. |

### Picture budget (v10.1.2, heaviest picture)

| Part | Characters | Share |
|---|---|---|
| Igloo sprite | 53,300 | 40% |
| Penguin base sprite (96 px) | 27,100 | 20% |
| Penguin face layer (192 px) | 24,400 | 18% |
| Three fish buttons (about 8,200 each) | 24,500 | 18% |
| 15-day history marks | about 4,000 | 3% |
| Text, layout, background | about 1,000 | 1% |

v10.2 saves about 3,000 characters per picture on the fish buttons and spends about 700 on the refined contour. Drawing the 15 history marks as one shape saves almost nothing (measured: 5 characters). A higher-resolution (2×) penguin outline measured 133,420, just over the limit, and a whole 2× penguin 162,000–168,000; neither was adopted. Six items would add three fish buttons, about 24,600 characters, and would need a much cheaper button icon.
| 200 steps per path, 400 draw calls per Canvas | Paths are chunked (38 rectangles or 95 lines each) |
| Stroke widths stay in dp, not in viewport units | Thin strokes are scaled with the drawing size; this was the cause of the "stripes" bug |

## Portability assessment

### What is portable

| Component | Portability |
|---|---|
| Sprite matrices (`SPR`, `FACE`, fish) | **Fully portable data.** Decoded without the runtime by `tools/export_assets.py`. |
| `compile()` | **Portable JavaScript.** Outputs standard SVG path strings, usable as-is in `<svg><path d="…">` or `Path2D` on an HTML canvas. Scale thin strokes the same way. |
| `dayOf`, `recordOn`, `runOf`, `streakOf`, the `mark` logic | **Portable JavaScript.** Uses only `Intl` and `Date`. |
| State shape | **Portable JSON.** |
| Python sprite pipeline | Portable (Pillow, NumPy, SciPy). |
| Layout (`Surface`, `Column`, `Modifier`, `Canvas`, `toggleable`, `action`, `ColorProvider`, `TextAutoSize`…) | **Runtime-specific.** The Compose-like DSL exists only in the Claude widget runtime. |
| Lifecycle (`timeline`, `refreshMinutes`, `ctx.state` persistence, `ctx.size`) | **Runtime-specific.** |

### Could a browser demo reproduce it?

Yes, visually and functionally, as a single web page (not a Home Screen widget). The sprites, path compiler, date logic and state code can be reused as they are. The layout would be rewritten in HTML/CSS following DESIGN.md. `localStorage` would replace `ctx.state`, and a timer or a date check on load would replace the timeline. No such demo exists yet. The sketch below is a **proposal, not exported code**:

```js
// PROPOSED — not part of the widget. Reuses the exported compile() unchanged.
function drawSprite(svg, paths, size, grid) {
  for (const p of paths) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    el.setAttribute("d", p.d);
    if (p.line) { el.setAttribute("stroke", p.color); el.setAttribute("stroke-width", 1.25); el.setAttribute("fill", "none"); }
    else el.setAttribute("fill", p.color);
    svg.appendChild(el);          // svg has viewBox="0 0 96 96" (or 192 for the face layer)
  }
}
```

In SVG, `stroke-width` is in viewBox units, so the dp scaling the widget needs isn't required in a browser.

### Could a native Android app or widget reproduce it?

Yes, with some differences. A native Home Screen widget would use Jetpack Glance (or RemoteViews):
- **Sprites:** Glance has no custom Canvas, so each pose would be pre-rendered to a bitmap from the exported matrices, either at build time or once at runtime. This avoids all the vector-seam issues.
- **Buttons:** `ActionCallback` and toggles in Glance replace `action("mark")`.
- **Storage:** DataStore (Glance state) replaces `ctx.state`.
- **Midnight reset:** a WorkManager job or an exact alarm replaces the timeline.
- **Layout:** Glance's size modes can map to the five arrangements.

So the experience is reproducible natively. None of the layout code can be reused directly, but all of the data and logic can.
