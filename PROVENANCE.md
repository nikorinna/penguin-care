# Provenance

Where each part of Penguin Care comes from.

## Credits

Penguin Care was created and designed by **Nicole Venegas**, with AI-assisted development.

| Who | Contribution |
|---|---|
| Nicole Venegas | Concept, product design, creative direction, tests on her phone and decisions |
| Claude | Coding partner: took part in building and configuring the widget |
| ChatGPT | Took part in the illustrations and in independent reviews |

These are contributions to the project as a whole. There is no record of who wrote each file.

## Where each part comes from

| Part | Origin |
|---|---|
| Reference artwork | Generated with ChatGPT. See below |
| Sprites | Made from that artwork with the scripts in `source/sprite-pipeline/` |
| Fonts and font measurements | Poppins (SIL Open Font License 1.1) and Roboto advance widths (Apache License 2.0). See below |
| Widget runtime | Part of the Claude app. It is not included here |

## Reference artwork

| | |
|---|---|
| File in this repository | `assets/reference/reference-sheet.png` (1536 × 1024 px, PNG with transparency) |
| Origin | Generated with ChatGPT (creator-reported) |
| SHA-256 | `3ebcdb9c46193f666ea7f470d84737b45daed4f26c5bb2d812005dd8178e8b23` |
| Hash check | The creator verified that the reference file matches the original SHA-256 |
| Created | December 2026 |

Every sprite in the widget was derived from this sheet by the scripts in `source/sprite-pipeline/`. The only hand edits are eight single cells: two in the sleeping pose (v10.1.1) and six in the happy pose (v10.1.2), each set to a colour already beside it. The v10.2 contour refinement is computed from this sheet by `tools/build_v10_2.py`, not drawn by hand. Nothing else was redrawn.

The author has selected CC BY-NC 4.0 for artwork to the extent applicable rights exist; see LICENSING.md. The use of AI does not guarantee exclusive rights.

## Code and files

| Files | Origin |
|---|---|
| `source/widget/` | v10.3 RC1, built from v10.2 with `tools/build_customizable.py` |
| `source/history/` | Earlier versions, prepared for the public edition |
| `source/tests/`, `source/sprite-pipeline/`, `tools/` | Written for this project |
| `assets/sprites/` | Exported from the widget with `tools/export_assets.py` |
| `screenshots/`, `launch-kits/`, `promo/svg/` | Real renders of the widget with fictional records. The phone mockups are illustrations, and the videos are composed from those renders |
| `screenshots/device-test/` | Cropped pictures of a v10.2 test copy on an Android phone, with fictional activities |
| `promo/fonts/` | Three weights of Poppins, unmodified, under the SIL Open Font License 1.1 (`promo/fonts/OFL.txt`) |
| `tools/label-metrics.json` | Advance widths taken from the Roboto font, Apache License 2.0. No font file is included |

## The public edition

Earlier versions use fictional activities, neutral names and demonstration records. These changes affect names, wording and comments, not the behaviour, layout or graphics.

Not included: account or artifact identifiers, uncropped screenshots, real records, and the checker of the Claude widget runtime.

## Version snapshots

| Folder | Status |
|---|---|
| `source/widget/` | v10.3 RC1, customizable edition, release candidate |
| `source/history/v10.2/` | v10.2, stable release, installed 2026-12-22; reference for the equivalence tests |
| `source/history/en-demo-v10.2/` | The v10.2 English demo build; reference for its equivalence test |
| `source/history/v10.1.2/` | v10.1.2, previous stable release, installed 2026-12-21; reference for the equivalence test |
| `source/history/en-demo-v10.1.2/` | The v10.1.2 English demo build; reference for its equivalence test |
| `source/history/v10.1.1/` | v10.1.1, previous release, kept as a backup |
| `source/history/v10` | v10, installed 2026-12-19 and replaced by v10.1 on 2026-12-21 |
| `source/history/v9`, `v7`, `v4` | Earlier installed versions |
| `source/history/v5`, `v6`, `v8` | Design studies, not installed |
| `source/history/pre-v4-128px` | A local working copy; it can't be matched to one of the four saved versions that came before v4 |
