# Little Creatures · Penguin Care: English launch kit — v10.3 RC1

Launch materials for **Penguin Care v10.3 RC1**, the customizable edition, made from the v10.2 artwork (unchanged in v10.3) and real renders of the widget configured with `examples/en-water-meds-move.json`. All records shown are fictional.

**Release candidate.** These materials show v10.3 RC1. Use them publicly only after v10.3 passes its real-device test, is approved, and the licensing and trademark review is complete.

## What changed from the v10.2 kit

- **Customization:** a new gallery image, `gallery/customization.png`, and a new Instagram post, `instagram/post-customize-1080x1350.png`, show the same widget with other daily activities: Read · Study · Write, Draw · Paint · Craft, Walk · Yoga · Sleep (English interface) and Café · Té · Siesta (Spanish interface). They are real renders of the example configurations, at the same fictional day.
- **Messaging:** a customizable, gamified habit tracker for any three daily activities, with its origin as a medication tracker. The feature line reads "Any three daily habits".
- **Renders:** every widget picture is a new render of v10.3 RC1. In English the activities, words and layout are those of the v10.2 English demo, which v10.3 replaces with `LANGUAGE = "en"`; the separate demo build (`demo-source/` in the v10.2 kit) is no longer needed.
- **Unchanged:** artwork, layouts, typography, branding, the optimized export pipeline and the fictional data.

## Contents

| Folder | What it holds |
|---|---|
| `github/` | README banner (1600 × 680) and social preview (1280 × 640) |
| `linkedin/` | Landscape post (1200 × 627), portrait post (1080 × 1350), profile banner (1584 × 396) |
| `instagram/` | Square post (1080 × 1080), portrait post (1080 × 1350), customization post (1080 × 1350), story (1080 × 1920) |
| `mockup/` | Phone mockups, landscape (1920 × 1080) and vertical (1080 × 1920), labelled MOCKUP |
| `gallery/` | Size gallery, dark mode, daily progression, customization examples, character sheet, sprite sheet |
| `video/` | 13-second demo: square MP4 (1080), vertical MP4 (1080 × 1920), GIF (600) |
| `web/` | Lossless WebP copies of every image, for Webflow and other websites |
| `MESSAGING.md` | Tagline, descriptions, customization, origin story, post copy and wording to avoid |

PNG files work in Canva. The MP4 files use H.264 at 30 fps with standard 4:2:0 colour, for broad platform compatibility; for the sharpest pixel edges on a website, use the PNG or WebP stills.

## Honesty labels

- Every image with widget content carries "Fictional demo data" in its signature line.
- Phone mockups carry a MOCKUP badge and say the home screen is illustrative.
- The videos say they are composed from real renders and fictional data, not screen recordings. Scenes change with a hard cut on each tap, as the widget does; it has no animation.
- Only implemented features are shown: exactly three activities, chosen before the widget is created. Medication tracking is presented as manual recording, not reminders or treatment management.

## Name check

Penguin Care was chosen after a preliminary search, subject to final trademark and app-name checks before public launch. The Little Creatures collection name should be checked the same way.

## Platform requirements

Currently available for Android through Claude's custom home screen widget feature. Requires an eligible paid Claude subscription. Not currently available for iOS. Penguin Care is created and runs inside the Claude app on Android; it is not a standalone app, and GitHub holds its source and setup guide rather than an installable download. Use this line wherever the kit's materials are published.
