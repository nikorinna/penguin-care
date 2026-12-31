# Penguin Care

![Penguin Care, a tiny habit widget for Android made with Claude. A pixel-art penguin holds its fish in the snow beside a phone showing the widget.](assets/readme/banner.png)

A cozy, customizable pixel-art companion built with Claude's integrated Android home screen widget feature. Pick any three daily activities, help your penguin catch fish, light up its igloo and keep track of your progress.

Created and designed by **Nicole Venegas**, with AI-assisted development. Part of the **Little Creatures** collection. Runs in the Claude Android app's widget runtime. English and Spanish interfaces.

## What you need to try it

Penguin Care is made and runs inside the Claude app. It is not a standalone Android app or an APK.

- An Android phone or tablet running **Android 12 or later**, with **Android System WebView 140 or later**.
- The latest **Claude app** for Android, signed in to a Claude account.
- An eligible paid Claude subscription with access to custom home screen widgets (currently in beta on Pro, Max and Ultra). A free account is not enough.

These are requirements of the Claude app and can change. Checked on 26 December 2026 in [Claude's help page](https://support.claude.com/en/articles/18999073).

This edition is Android-only and has not been tested on iOS. Claude can also create widgets from scratch for iPhone and iPad; see [Claude's iOS help page](https://support.claude.com/en/articles/18999074) for its requirements. The source kit contains the files and instructions to create the widget in your own Claude account, not an installable app.

**[Get the source kit](downloads/penguin-care-user-kit.zip) · [Installation and customization guide](GETTING-STARTED.md)**

## Why I built Penguin Care

On busy days, small but important routines can be easy to overlook. Penguin Care grew from a simple question: could small daily routines feel more intuitive, visible and rewarding?

I designed a small home screen companion that makes progress visible at a glance. The idea evolved into a customizable habit tracker for any three meaningful daily activities, from self-care to study and creative work.

I worked on the concept, the product design, the visual story and the tests on my own phone, with Claude as my coding partner and ChatGPT for illustrations and reviews. The [credits](PROVENANCE.md#credits) are in one place.

## How I approached the problem

- **Product design:** a daily routine should be easy to record, with one tap per activity and no extra app navigation.
- **Visual experience:** AI-assisted concept art refined into a pixel-art sprite system turns progress into a four-stage fishing story.
- **Engineering and quality:** a configurable, bilingual widget that preserves records and adapts to several screen sizes. See the [testing results](TESTING.md) and [design system](DESIGN.md).

## See Penguin Care in action

<p align="center">
  <img src="launch-kits/english/video/demo-square-600x600.gif" alt="Animated demonstration of the penguin's daily progress" width="400">
</p>

![Four penguin poses, from asleep with no activities done to holding a fish with all three done.](assets/readme/daily-states.png)

## Find your favorite size

![Penguin Care in four widget sizes, each at a different point of the day: small, asleep, 0 of 3; wide, ready to fish, 1 of 3; tall, fishing, 2 of 3; large, catch of the day, all done.](assets/readme/sizes.png)

## Make it yours

![Three widgets with different activities: Read, Study, Write; Draw, Paint, Craft; Walk, Yoga, Sleep.](assets/readme/customization.png)

## Light and dark mode

![The widget in dark mode on a phone, beside a lit igloo under a starry sky.](assets/readme/dark-mode.png)

The previews use fictional demo data. The phones, landscapes and activity icons are illustrations. [Spanish gallery](launch-kits/spanish-items/gallery/).

## Features

- Choose any three daily activities.
- Watch your penguin progress through four fishing stages.
- Track your daily progress, streak and 15-day history.
- Four widget formats (Small, Wide, Tall and Large), with five responsive layouts, light and dark themes, and English or Spanish.

## Getting started

1. [Get the source kit](downloads/penguin-care-user-kit.zip).
2. Extract the widget files and follow the [installation guide](GETTING-STARTED.md).
3. Create the widget in a new Claude conversation, choose your activities and add it to your Android home screen.

Penguin Care requires the Claude Android app and an eligible paid subscription with custom widget access. It is a habit tracker, not a reminder or medical advice tool.

## For developers

- [Source code](source/widget/) and [configuration examples](examples/).
- [Architecture](ARCHITECTURE.md) and [design documentation](DESIGN.md).
- [Testing](TESTING.md) and [changelog](CHANGELOG.md).
- [Provenance and credits](PROVENANCE.md).
- [Future direction](FUTURE-DIRECTION.md), a standalone version is an idea to evaluate, not an implemented feature.

## Release and licensing

**v10.3 RC1** is a customizable release candidate. It was tested on one Android phone, with one set of activities. Other phones and installation from another Claude account have not been tested. See [testing and known limits](TESTING.md).

Penguin Care is free to explore, learn from and adapt. The code is under the MIT licence, and the original artwork is under CC BY-NC 4.0, to the extent rights can be granted. See [licensing details](LICENSING.md) and [LICENSE](LICENSE).
