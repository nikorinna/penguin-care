# Design system

All values come from `source/widget/widget.js`. Sizes are in dp (layout) and sp (text) unless stated. The interface supports English and Spanish; some examples use Spanish labels.

## 1. Visual concept

A calm lavender card with one bold move: a pixel-art penguin whose pose tells the day's progress, beside an igloo that lights up at the end. Level of play: "one's own life", playful but not loud. Everything else (counter, buttons, history) is flat and quiet so the character carries the emotion.

## 2. Pixel-art assets

### 2.1 Source artwork
`assets/reference/reference-sheet.png` (1536 × 1024, transparent): four penguin poses and one lit igloo, drawn on a single sheet. Provenance: AI-generated reference artwork, documented in [PROVENANCE.md](PROVENANCE.md).

### 2.2 Sprites as shipped

| Asset | Grid | Colours | Notes |
|---|---|---|---|
| Pose 0 — sleeping | 96 × 96 | 16 | Built with a 3×3 majority filter |
| Pose 1 — rod ready | 96 × 96 | 16 | No filter (keeps eye highlights) |
| Pose 2 — fishing | 96 × 96 | 16 | No filter |
| Pose 3 — celebrating | 96 × 96 | 16 | Built with the majority filter |
| Igloo | 96 × 96 | 24 | Same matrix for both states; 2 palette entries swapped when off |
| Face layer, per pose | 192-unit grid, cropped | same 16 as the pose | Only pixels that differ from the 96 px base |
| Fish button icon | 25 × 15 characters | 4 roles | Coloured in code per button state |

**Refined contour (v10.2).** Each pose has a 17th palette slot, a darker body purple, used only on the outer corners of the outline's stair-steps. Its `night` colour is the outline colour itself, so in dark mode, where the outline already blends into the background, those pixels look exactly like v10.1.2. The outline itself follows the reference sheet's contour smoothed by 0.7 sprite px. The palette table in `assets/palette/palette.json` lists the slot under `sprites_dark_mode_override`.

**Face layers (selective resolution).** Each pose has a second layer at twice the resolution, drawn over the 96 px sprite in the same box. It is taken from the same reference crop at 2× scale, quantised to the pose's own palette, and it stores only the pixels that change. So it adds detail without adding colours or redrawing anything by hand.

| Pose | High-resolution box (in 96 px units) | What it covers |
|---|---|---|
| 0 | x 24–66, y 36–54 | Closed eyes, beak, cheeks |
| 1 | x 28–57, y 30–46 | Eyes (pupils, iris, highlights) and beak |
| 2 | x 27–57, y 31–46 | Eyes and beak |
| 3 | x 26–86, y 26–56 | Smiling eyes, beak, most of the fish |

The boxes were shrunk until each picture fit the runtime's text budget (see ARCHITECTURE.md § Constraints).

Decoded PNGs are in `assets/sprites/` (light-mode colours): each pose as the plain 96 px sprite and as the final 96 px + face composite (192 px), both igloo states, and the fish icon in both states. Enlarged copies with nearest-neighbour scaling are in `assets/sprites/large/`. `assets/sprites/contact-sheet.png` shows them all together.

![Sprites](assets/sprites/contact-sheet.png)

### 2.3 Sprite matrix format

Each sprite is `{ pal, rows }`:
- `pal`: space-separated 6-digit hex colours. The index into this list is the colour number.
- `rows`: run-length rows separated by `|`. Each run is two characters: the colour index and the run length, both taken from the alphabet `0-9a-zA-Z` (`0` = 1 … `Z` = 62). `-` as the colour means transparent.
- Face layers add `x` and `y` (offset in 192-unit space). Their rows cover only the cropped box.

Example: `-Z-x` is 62 + 34 = 96 transparent pixels, an empty row.

### 2.4 Drawing instructions (how pixels become vector paths)

The runtime draws with vector paths on a `Canvas`. The technique that removed all seams ("v9 technique"):

1. Count each colour's pixels and draw colours in order, most frequent first.
2. For each colour, merge horizontal runs into rectangles. A run may extend across pixels of colours that are drawn **later**, because they will be painted over anyway. That gives fewer, larger shapes.
3. Merge identical runs on consecutive rows into taller rectangles.
4. Draw each rectangle as a filled path that is 0.25 px taller than it should be, so neighbouring rows overlap and no background shows between them.
5. Rectangles thinner than 2.5 px are drawn as 1-pixel strokes. The stroke width is **scaled with the drawing size** (`size × 1.25 / grid`), because the runtime keeps stroke widths in dp, not in viewport units.
6. Paths are chunked (38 rectangles or 95 lines per path) to stay under the runtime's 200 steps per path.
7. A palette slot listed in the sprite's `night` map becomes a light/dark colour pair (`ColorProvider`), so a sprite pixel can follow the phone's theme. *(v10.2)*

The face layer uses the same steps, drawn in a second Canvas with a 192-unit viewport stacked on top in a `Box`.

## 3. Colour

### 3.1 Interface (light / dark)

| Token | Light | Dark | Used for |
|---|---|---|---|
| `ground` | `#ECE5FB` | `#2A1B3D` | Card background |
| `ink` | `#4B2384` | `#F1E6FF` | Headline, labels, streak |
| `soft` | `#6A4BA0` | `#D7B8E8` | Subtitle, "Últimos 15 días" |
| `deep` | `#8E6FD0` | `#B79AF0` | Progress bar, filled segments |
| `track` | `#D9CDF5` | `#4E3A6E` | Empty progress segments |

### 3.2 Fixed colours (both modes)

| Value | Used for |
|---|---|
| `#F3EEFF` / `#A98BE3` | Pending button: fill / 2 dp outline |
| `#8E6FD0` | Done button fill |
| `#C9ADF5`, `#A98BE3`, `#5B2C83` | Pending fish: body, stripes, outline |
| `#F1EBFF`, `#D8C8F7`, `#3D1A66` | Done fish: body, stripes, outline |
| `#FFFFFF` | Fish eye glint, check mark, corner snow dots |
| `#FFC857` | History star (complete day) |
| `#9B7FDB` | History dot (partial day) |
| `#D9CDF5` | History dot (empty day) |
| `#5E5694`, `#8F86C9` | Igloo door while not all items are done (replaces palette entries 4 `#F0A365` and 15 `#FCDF99`) |

The full sprite palettes are in `assets/palette/palette.json`.

## 4. Typography

The runtime's default family (Roboto on most Android phones), letter spacing 0, single line, centred, with step-based auto-size (minimum 11 sp) so long text shrinks instead of wrapping.

| Role | Size | Weight |
|---|---|---|
| Headline (`2 de 3`, `¡Pesca lograda!`) | Small 18 · Wide-flat 18 · Wide 24 or 30 · Tall 32 · Large 34 | Bold |
| Subtitle (pose state) | 13 (Large 14) | Medium |
| Button label | 13, shrinking to 11 if needed, then "…" | SemiBold |
| Streak | 12 (Large 13) | Medium |
| "Últimos 15 días" | 11 | Medium |

Each text line sits in a fixed-height box (`size × 1.4`, headline `× 1.1`), so a shrinking text never moves the buttons below it.

## 5. Layout and spacing

Outer padding `E` = 16, or 12 when the cell is narrower than 150 or shorter than 130. Vertical gaps are 6, or 8 in a roomy Tall cell. Penguin `p` and igloo `q` are square sprite sizes.

| Size | Arrangement | Sprite sizing | Buttons |
|---|---|---|---|
| Small (< 250 wide, < 280 high) | Penguin + igloo row, headline, buttons | `p = clamp(inner/2 − 6, …, H − 2E − 88)`, min 40; `q = 0.8 p` | 36 (32 under 150 wide) |
| Wide-flat (wide, < 160 high) | Penguin left; headline and buttons right; no igloo | `p` 48–80 | 32 |
| Wide | Penguin · column (headline, subtitle, buttons, bar) · igloo | `p` 72–150 (≤ 40% width); igloo responsive, see § 5.1 | 32–36 |
| Tall | Spacer, penguin + igloo row, spacer, headline, subtitle, buttons, bar, streak, history | `q` 36–58, `p` fills the rest of the width | 44 when roomy, else 36 |
| Large | Penguin + igloo row (fills free height), headline, subtitle, buttons, bar, streak, history | `p` ≤ 55% width and ≤ 200; `q` fills the rest | 40 |

Shared pieces:
- **Button**: square toggle with rounded corners (radius 12 of 40 units), with the fish icon centred and the label below.
- **Progress bar**: three equal segments, 8 high, radius 4, gap 4.
- **History**: 15 equal columns, mark size 6–12 (`floor(width/15) − 2`), star 2 larger than the dots.
- **Backdrop**: four tiny white dots in the corners.

### 5.1 Responsive Wide layout (v10.3)

Wide (at least 250 dp wide and 160 dp high) is a row: penguin `p` · column (headline, subtitle, three buttons with labels, progress bar) · igloo. The igloo is the part that gives way, so the three label columns never get narrower than 36 dp.

- `p = max(72, min(H − 32, 150, floor(0.4 W)))` and `room = W − 32 − p − 8` (the width left after the outer padding, the penguin and one gap).
- **Igloo size** = `min(96, floor(0.18 W), room − 8 − 3 × 36)`: at most 96 dp, at most 18% of the width (the responsive Wide layout rule), and never so large that a label column would drop below 36 dp.
- **The igloo is left out** when the widget is narrower than **300 dp**, or when that size would be **under 40 dp** (an igloo too small to read). Then the column takes the whole room.
- At the usual Wide size, 374 × 204 dp, the igloo is **67 dp**, and each label column is 36.7 dp.

| Width (height 204) | Penguin | Igloo | Each label column |
|---|---|---|---|
| 250–299 | 100–119 | left out (under 300 dp) | 36.7–46.7 |
| 300–325 | 120–130 | left out (would be under 40 dp) | 46.7–50.7 |
| 326 | 130 | 40 | 36.0 |
| 350 | 140 | 54 | 36.0 |
| 374 (usual) | 149 | 67 | 36.7 |
| 400 | 150 | 72 | 43.3 |
| 533 and wider | 150 | 95–96 | 80 and more |

Heights from 160 to 278 give the same igloo; at height 160 the penguin is 128 dp and the igloo appears from 324 dp. **Wide-flat** (under 160 dp high, a phone on its side) never shows the igloo: it has a single row, the penguin, the headline and the buttons. Small, Tall and Large are unchanged from v10.2. `tools/check-labels.mjs` uses the same formulas, so a label that passes it fits at every Wide width.

## 6. Visual state transitions

The widget has no animation: each state is a separate still picture, redrawn after a tap or at midnight.

```
0 de 3  Sleeping, Z's  ──tap──▶  1 de 3  Rod ready  ──tap──▶  2 de 3  Fishing  ──tap──▶  3 de 3  Celebrating
igloo door dark                   igloo door dark              igloo door dark            igloo door LIT
                    ◀── untap (any button, any order) ──
midnight (local) ──▶ back to 0 de 3; yesterday's count goes into the 15-day history
```

The pose depends only on **how many** items are checked, not which. The buttons can be tapped in any order.

## 7. Design decisions

- **One integrated scene in every size.** The penguin and igloo sit side by side on the same baseline. An oval "snow field" and a horizontal snow bar were tried and rejected (v5–v6) as reading like geometric plates.
- **96 px base + 2× face, not 128 px everywhere.** 128 px with 16, 24 or 32 colours was measured and did not fit the runtime's text budget. Spending the extra budget only on the face kept the expression where it matters.
- **No redrawn features.** Circular painted eyes (v5) were rejected. All detail comes from the reference artwork.
- **Fish buttons instead of plain checkboxes.** They match the story (each item is "a fish caught"). State is shown by fill and check mark, not by colour alone.
- **Lavender and violet palette, no pink.** Pink accents were removed earlier in development.
