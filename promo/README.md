# Launch-kit pipeline

Regenerates `launch-kits/english` and `launch-kits/spanish-items` from this repository. All data shown is fictional.

| Step | Command | Needs | Output |
|---|---|---|---|
| 1. Render inputs | `python3 promo/make_render_inputs.py` | Python 3, Node 22 | `build/renders/{es,en}/{s0..s3}/`: the shipped widget (Spanish) and a copy configured with `examples/en-water-meds-move.json` (English), with the fictional records of `demo-states.json` as their first state; `build/renders/examples/<name>/s2/`: four other example configurations, for the customization gallery |
| — | Run the Claude Android widget checker on each of those 12 folders | The checker (part of Claude's proprietary tooling, not included) | `sheet-1.png`, `sheet-2.png`, `sheet-4.png` in each folder |
| 2. Tiles | `python3 promo/extract_tiles.py` | Pillow, numpy, scipy | `promo/tiles/{es,en}/` and `promo/tiles/examples/`: each widget picture cut out of the sheets |
| 3. Kits | `python3 promo/make_kit.py en` and `python3 promo/make_kit.py es` | Pillow, ffmpeg with libx264 | `build/launch-kits/english`, `build/launch-kits/spanish-items` |

`promo/tiles/` already holds the v10.3 RC1 renders used for the kits, so step 3 works on its own: `bash tools/run_all_tests.sh --promo` runs it and compares every file with `launch-kits/` (images pixel for pixel, videos byte for byte, with the versions in `requirements.txt`). The demo day number 20809 is 22 December 2026; to render on another day, move the day numbers in `demo-states.json` by the same amount.

What each output is and how to use it: `launch-kits/english/README.md` and `launch-kits/english/MESSAGING.md`.

## Export settings

- Widget pictures are resized by area averaging (`Image.BOX`): exact at the ½, ⅓ and 1:1 scales the layouts use, with no Lanczos ringing at the others.
- Sprites are enlarged only by whole numbers, nearest-neighbour.
- PNG: RGB. WebP: lossless (`method=6`), pixel-identical to the PNG, named `<folder>-<file>.webp`.
- MP4: H.264, CRF 14, `tune=animation`, 30 fps, yuv420p for platform compatibility. GIF: 15 fps, 600 px, scaled by area, 128-colour palette, no dithering.

## Fonts

`fonts/` holds Poppins Regular, Medium and Bold, unmodified, licensed under the SIL Open Font License 1.1 (`fonts/OFL.txt`, from the Poppins project's repository).

## Vector renders for the GitHub images and galleries

`promo/svg/` holds the widget runtime's own vector drawing of each render (`<lang>/<state>/sheet-1.svg` and `sheet-4.svg`, `examples/<name>/sheet-1.svg`). `promo/vector_tiles.py` rasterizes one widget from them at an exact density, once, with the sprite grid on pixel boundaries; `make_kit.py` uses it for `github/` and `gallery/`. To refresh `promo/svg/` after re-rendering, run the checker with the SVG keeper first on the PATH, then copy each folder's `kept-svg/` sheets:

    PATH="$PWD/tools/keep-svg:$PATH" node <checker>/check.mjs build/renders/en/s2

`tools/keep-svg/rsvg-convert` only copies the SVG the checker is about to rasterize, then calls the real `rsvg-convert` unchanged. Needs librsvg's `rsvg-convert` on the system.
