# Penguin Care v10.3 RC1: original package audit (before licensing and GitHub staging) · 2026-12-22

**Historical audit:** these results describe the original RC1 package before repository staging and licensing decisions. The listed hashes refer to that original package, not the current repository. See [LICENSING.md](LICENSING.md) for current licensing.

## Packages

| File | SHA-256 |
|---|---|
| penguin-care-v10.3-rc1.zip (308 files) | 61af5e36502c8c7d44a986b9cf09c944fe5224735199f0a4b73ff291c4ec9c12 |
| penguin-care-v10.3-rc1-english-launch-kit.zip | d2add06a3ae080af32faf9fa77946ab3e4dee1c9101dd8b8a9942457a17dfe4e |
| penguin-care-v10.3-rc1-spanish-items-launch-set.zip | c7d7fbf557f93ef3f538647626f7d716666be6b0d9d0ebbc1adf8a1c06cf805c |

## Fresh-copy audit

The package was unzipped into an empty folder and checked with `bash tools/run_all_tests.sh --promo` (2 min 32 s). All checks passed:

- v10.2 rebuilds byte for byte from v10.1.2; v10.3 rebuilds byte for byte from v10.2.
- Spanish and English suites: button combinations, 20 of 20 renders, 42 of 42 streak checks, 36 of 36 upgrade checks.
- Behaviour identical to v10.2 and to the v10.2 English demo: 4,980 of 4,980 checks each.
- Customization: 2,667 of 2,667 checks over 8 configurations. Labels: 20 of 20.
- Sprite PNGs decode identically.
- Both launch kits regenerate identically: 74 of 74 files (images pixel for pixel, videos byte for byte).
- No `__pycache__` or `.pyc` files.

## Widget checker (real renders)

Each run passed on the first try with "design only" notes. Times were 75–90 s, under the 100 s limit.

- 8 kit states (Spanish and English, s0–s3).
- 4 example configurations.
- 4 screenshot states.
- The test widget.

## Privacy scan

The original package was scanned for personal identifiers, account and artifact links, real records and device metadata. The audit reported no matches requiring redaction.

- the source, configurations and history;
- tests, tools and docs;
- screenshots and promo assets;
- videos and build scripts.

Two short 3-letter fragments matched inside ordinary words; they are not item names.

Other checks:

- Image files carry no text metadata.
- The MP4 files carry only encoder tags.
- `America/Chicago` appears only as a fixed time zone in the tests.
- Historical source comments retain references to earlier drawing techniques.

## Scope

The preceding stable release was preserved. This historical audit covers RC1 package contents and does not establish the privacy or publication status of subsequent Git commits.
