# Penguin Care

![Penguin Care, English interface](launch-kits/english/github/readme-banner-1600x680.png)

A cozy, customizable pixel-art companion built with Claude's integrated Android home screen widget feature. Pick any three daily activities, help your penguin catch fish, light up its igloo and keep track of your progress.

**[Get the source kit](downloads/penguin-care-user-kit.zip) · [Installation and customization guide](GETTING-STARTED.md)**

Designed and built by **Nicole Venegas**. Part of the **Little Creatures** collection. Runs in the Claude Android app's widget runtime. English and Spanish interfaces.

## What you need to try it

Penguin Care is made and runs inside the Claude app. It is not a standalone Android app or an APK.

- An Android phone or tablet running **Android 12 or later**, with **Android System WebView 140 or later**.
- The latest **Claude app** for Android, signed in to a Claude account.
- An eligible paid Claude subscription with access to custom home screen widgets (currently in beta on Pro, Max and Ultra). A free account is not enough.

This edition is Android-only; it has not been ported or tested on iOS. The source kit contains the files and instructions to create the widget in your own Claude account, not an installable app.

## Why I built Penguin Care

On busy days, small but important routines can be easy to overlook. Penguin Care grew from a simple question: could small daily routines feel more intuitive, visible and rewarding?

I designed a small home screen companion that makes progress visible at a glance. The idea evolved into a customizable habit tracker for any three meaningful daily activities, from self-care to study and creative work.

I developed Penguin Care with AI-assisted tools, including Claude and ChatGPT, combining product design, visual storytelling and iterative technical testing.

## How I approached the problem

- **Product design:** a daily routine should be easy to record, with one tap per activity and no extra app navigation.
- **Visual experience:** AI-assisted concept art refined into a pixel-art sprite system turns progress into a four-stage fishing story.
- **Engineering and quality:** a configurable, bilingual widget that preserves records and adapts to several screen sizes. See the [testing results](TESTING.md) and [design system](DESIGN.md).

## See Penguin Care in action

<p align="center">
  <img src="launch-kits/english/video/demo-square-600x600.gif" alt="Animated demonstration of the penguin's daily progress" width="400">
</p>

![Four daily progress states](launch-kits/english/gallery/daily-states.png)

## Find your favorite size

![Penguin Care in four widget sizes](launch-kits/english/gallery/sizes.png)

## Make it yours

![Examples of customizable habits for study, creativity and self-care](launch-kits/english/gallery/customization.png)

## Light and dark mode

![Penguin Care in dark mode](launch-kits/english/gallery/dark-mode.png)

The previews use fictional demo data. [Spanish gallery](launch-kits/spanish-items/gallery/).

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
- [Artwork and development provenance](PROVENANCE.md).
- [Future direction](FUTURE-DIRECTION.md), a standalone version is an idea to evaluate, not an implemented feature.

## Release and licensing

**v10.3 RC1** is a customizable release candidate. Its midnight rollover was confirmed on one Android phone with the Read, Study and Write configuration; other phones and installation from another Claude account have not been tested. The phone pictures in `screenshots/device-test/` is from v10.2 (see [testing details](TESTING.md)).

Code: MIT. Original artwork: CC BY-NC 4.0, to the extent rights can be granted. Reference artwork created with AI assistance. See [licensing details](LICENSING.md) and [LICENSE](LICENSE).
