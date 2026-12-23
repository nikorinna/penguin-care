# Penguin Care | Product documentation

## Overview

Penguin Care is a customizable, gamified Android home screen widget for three daily activities. Each can be recorded with one tap. Four pixel-art penguin poses tell the story of daily progress, ending with a catch and a warmly lit igloo.

## Problem statement

The product originated from a common challenge: on busy days, small but important routines, such as drinking water or taking a moment to move, can be easy to overlook. People benefit from knowing what is done and what remains at a glance, without opening a separate app. The design goals are:

1. to see at a glance, without opening anything, which of three daily items are done today;
2. to record each one with a single tap, in any order, and undo a mistaken tap;
3. a gentle, friendly cue that the day is complete, with no sound or notification;
4. a short memory of recent days (a streak and 15 days of history) to keep the habit going.

## Target audience

- People looking for a lightweight way to track three daily habits (hydration, medication, movement, reading, study, practice, creative work) who prefer a calm, playful record over notifications. They choose the activities themselves, with Claude or in the source (GETTING-STARTED.md).

The widget deliberately gives no advice, schedules or quantities. It only records what was checked.

## User stories

| # | As a user, I want to… | So that… | Implemented by |
|---|---|---|---|
| 1 | see how many of today's items are done | I know at a glance what's left | Headline `N of 3`, penguin pose |
| 2 | check an item with one tap on the Home Screen | I don't have to open an app | Three toggle buttons |
| 3 | uncheck an item I tapped by mistake | the record stays accurate | Toggle: a second tap un-checks |
| 4 | check items in any order | the routine fits my day | Items are independent; the pose counts items, not order |
| 5 | get a visible reward when all three are done | finishing feels good | Pose 3, lit igloo, `Catch of the day!` |
| 6 | see my streak of complete days, however long | I stay motivated | `N-day streak`, lifetime |
| 7 | see the last 15 days | I spot gaps | 15-day star/dot row |
| 8 | start fresh every day automatically | yesterday never blocks today | Reset at local midnight |
| 9 | use the widget at different sizes and in dark mode | it fits my Home Screen | Five layouts, light/dark palette |
| 10 | keep my records when I travel or change time zone | a revisited day isn't wiped | Per-day item records restore the day |
| 11 | choose my own three activities, in Spanish or English | the widget fits my routine | CONFIGURATION block, `tools/check-labels.mjs`, GETTING-STARTED.md |
| 12 | rename an activity without losing my streak | I can adjust it later | Records are kept by id; labels and descriptions can change freely |

## Feature inventory

| Feature | Small | Wide-flat | Wide | Tall | Large |
|---|---|---|---|---|---|
| Penguin pose (4 states) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Igloo (off / lit) | ✓ | – | ✓ (when space permits) | ✓ | ✓ |
| Headline `N of 3` / `Catch of the day!` | ✓ | ✓ | ✓ | ✓ | ✓ |
| Subtitle (pose state) | – | – | ✓ | ✓ | ✓ |
| Three toggle buttons with labels | ✓ | ✓ | ✓ | ✓ | ✓ |
| Three-segment progress bar | – | – | ✓ | ✓ | ✓ |
| Streak | – | – | – | ✓ | ✓ |
| 15-day history | – | – | – | ✓ | ✓ |
| Light and dark mode | ✓ | ✓ | ✓ | ✓ | ✓ |

Behaviour shared by every size: midnight reset, 60 days of daily records, a lifetime streak in constant storage, restoration of a revisited day if the local date moves backwards, and taps from a stale picture (yesterday's) are ignored.

## User flows

**Daily use**
1. Morning: the widget shows the sleeping penguin, `0 of 3`.
2. The user taps an item's fish button. The button fills and shows a check, and the penguin moves to the next pose.
3. Repeat for the other items, in any order.
4. The third check shows the celebrating penguin and the lit igloo. The streak goes up and today's history mark becomes a star.
5. At local midnight the widget returns to `0 of 3`, and yesterday's count is kept in the history.

**Correcting a mistake**
Tap a checked button again. It un-checks, the count goes down, and the pose steps back. Today's history value updates.

**Missed day**
A day with fewer than three items breaks the streak. The streak counts back from today if today is complete, otherwise from yesterday, so an unfinished morning doesn't show a broken streak.

## Accessibility

What the code does:
- UI and spoken state strings support English and Spanish; labels and descriptions are customizable.
- Each button is a real toggle (`toggleable`) with a spoken description: the activity's configured description plus a localized completion status.
- The progress bar is read as `N of 3 done`, and the history row as `X of 15 days complete`.
- State never depends on colour alone. Buttons change fill **and** show a check mark, and history uses star versus dot shapes.
- Labels auto-shrink to a minimum of 11 sp; longer labels can still be truncated. The headline is bold and large.
- Touch targets are at least 32 dp, and 36–44 dp in the usual sizes.

Gaps:
- The penguin and igloo have no spoken description. The state is carried by the text, although the illustration itself isn't described.
- In dark mode, the purple "Z"s of the sleeping pose have low contrast on the dark ground (Small).
- Long labels may be truncated at the minimum size; use the label checker.

## Scope

The current edition supports exactly three configurable activities. It is not a medication scheduler, reminder system or medical advice tool. It requires Claude's Android widget feature; it is not a standalone APK. Future enhancements are not part of the current release.

## Streak rule

Consecutive **local calendar days** with all three items checked.
- Travelling **westward across the International Date Line** (Americas → Asia) skips a local date, so the streak restarts.
- Travelling **eastward across it** (Asia → Americas) repeats a date. That day's record is restored and never counted twice.
