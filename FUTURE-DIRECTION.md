# Future direction: standalone Little Creatures widgets

**Status: an idea to evaluate later. No migration has started, and the current release is not affected.**

Penguin Care v10.3 is a creative and technical experiment built on Claude's home screen widget feature. That choice made it quick to design, test and customize, but it also means people need an Android phone, the Claude app and an eligible paid Claude subscription to use it. A future option is to release Penguin Care, and later Little Creatures products, as standalone Android widgets that anyone can install.

## What would carry over
- The character, its four poses, the igloo, the palettes and the face layers (`assets/sprites/`, DESIGN.md).
- The product rules: three activities, one tap each, the streak, the 15-day history, the midnight rollover (PRODUCT.md, `source/tests/`).
- The layouts and their measurements for each widget format (DESIGN.md § 5).

## What would be new work
- A native Android app that hosts the widget (for example Kotlin with Jetpack Glance), with its own storage for records and a settings screen for the three activities.
- Rendering the sprites natively, and re-checking every size, dark mode and the midnight update on several phones.
- Distribution through Google Play: a developer account, store listing, privacy policy and updates.
- Review of the existing artwork licence for standalone distribution and the final name and trademark checks (see LICENSING.md and PROVENANCE.md).

## Questions to answer before deciding
- Is the audience large enough to justify a native app and its maintenance?
- Should customization stay simple (three labels) or grow, and what would that change in the design?
- Would the Claude edition continue alongside a standalone one?

Until then, every public material states the current requirements plainly.
