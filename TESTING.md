# Testing

What was tested in Penguin Care, on which version, and what has not been tested yet.

**Current version:** v10.3 RC1, the customizable edition

## In short

| Kind of test | Version | Result |
|---|---|---|
| Automated tests | v10.3 RC1 | All pass |
| Claude's widget checker, seven sets of activities | v10.3 RC1 | No faults |
| On one Android phone, with Read, Study and Write | v10.3 RC1 | Daily use and the change of day worked |
| On one Android phone, in four sizes | v10.2 test copy | Daily use and the change of day worked |

The phone tests were done by the author. The others are automated.

## Automated tests

You can run them from this repository, with Node.js 22 and Python 3 (Pillow, numpy and scipy):

```bash
bash tools/run_all_tests.sh          # all the tests
bash tools/run_all_tests.sh --promo  # also rebuilds the promotional images
```

| What they check | Result on v10.3 RC1 |
|---|---|
| Every combination of the three buttons, and that earlier days are kept | 8 of 8 combinations |
| The four daily states, drawn in five sizes | 20 of 20 |
| Streaks: long runs, missed days, midnight, daylight saving and time zones | 42 of 42 |
| Records when updating, going back a version or moving to an earlier date | 36 of 36 |
| Same behaviour as v10.2, in Spanish and in English | 4,980 of 4,980 each |
| Custom activities: 8 configurations in 10 sizes, and invalid ones refused | 2,667 of 2,667 |
| Label checker | 20 of 20 |

The scripts are in [`source/tests/`](source/tests/). They replace the drawing functions of the widget with simple stand-ins, so they check behaviour and text, not the final picture.

## Claude's widget checker

The checker is part of Claude's own tools and is not included here. It draws the widget in several sizes, in light and dark mode, and looks for cut text, overlaps, small touch targets and low contrast. Seven sets of activities passed with design notes only. The pictures were reviewed by eye in a selection of sizes and states.

## On a phone

- **v10.3 RC1.** The Read, Study and Write widget was used on one Android phone on 22 and 23 December 2026. All three activities were completed, the widget started the new day at 0 of 3, and the second day showed a two-day streak. The exact time of the overnight update was not recorded.
- **v10.2.** A test copy was used in Small, Wide, Tall and Large sizes. Shortly after midnight, every size had started the new day and kept the previous day's record. Cropped pictures are in [`screenshots/device-test/`](screenshots/device-test/).

## Recreating it from this repository

- A separate Claude session followed the [guide](GETTING-STARTED.md) with only these files and a new set of activities. It configured the widget and passed the tests and the checker, without creating it on a phone.
- A new conversation in the same Claude account created v10.3 RC1 from the two widget files, and it was installed on a phone.

## Not tested

- Creating it from another Claude account
- Other phones and Android versions
- The default Spanish activities of v10.3 RC1 on a phone, in all four sizes
- iPhone and iPad: this edition is for Android only
- A much larger system text size or a different system font

There is no automatic comparison of pictures.

## Known limits

- **Time zones.** The streak counts local calendar days. Travelling west across the International Date Line skips a date and restarts it.
- **Delayed updates.** The phone can redraw the widget a few minutes after midnight, or later with Battery Saver.
- **Going back to v10.** If you return to that old version and later update again, a partly completed day can become read-only. In rare cases, the buttons shown for an old day may not match. Counts, history and streak stay correct. If v10 was used for more than 60 days and an old day was changed and then removed from the history, the update can't detect it.
- **Contrast.** The purple "Z"s of the sleeping penguin are hard to see in dark mode, in the Small size.
- **Small sizes.** The penguin and the igloo are very small in the smallest Large size.
- **Accessibility.** The penguin and the igloo have no spoken description. The text gives the same information.
- **Checker time.** In the latest checks, Claude's widget checker took 82 to 89 seconds, close to its 100-second limit. Large additions to the artwork or layout may need to be simplified.
- **Records.** There is no backup or export. Removing the widget, signing out of Claude or clearing its data can erase them.

Penguin Care records what you tick. It is not a reminder or a medical tool, and it gives no advice about medication.
