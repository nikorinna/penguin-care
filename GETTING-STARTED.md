# Getting started with Penguin Care

Penguin Care is a home screen widget for Android, made in the Claude app. You choose three things you want to do every day. A pixel-art penguin gets ready to fish as you tick them, the igloo lights up when all three are done, and the widget keeps your streak and the last 15 days.

The demonstration activities are **Water, Meds and Move** (English) and **Agua, Medi and Activa** (Spanish). They are examples: replace them with anything you want to do daily — reading, practising an instrument, stretching, a language lesson.

This guide is for **v10.3 RC1**, the customizable edition.

Penguin Care records what you tick. It does not remind you, and it is not medical software: for medication, it is a manual checklist, not advice or a schedule.

---

## Quick start

1. Check the requirements below, then [get the user kit](downloads/penguin-care-user-kit.zip) and extract its source files.
2. In a new Claude conversation on your Android phone, attach `widget.js` and `widget.json`.
3. Copy the prompt in the kit's `START-HERE.md`. Choose your language and three short activity labels.
4. Once the widget card is created, tap **Add to home screen**.

No programming or artwork recreation is required. The detailed options below are for choosing activities, adjusting the source and troubleshooting.

## What you need

| You need | Why |
|---|---|
| An Android phone with **Android 12 or later** | Home screen widgets made in Claude need it |
| The **Claude app** for Android, up to date, signed in to a Claude account | Claude makes the widget, and the app runs it on your home screen |
| **Android System WebView 140 or later** | Required by Claude's custom home screen widgets |
| An eligible paid Claude plan that includes **Home screen widgets** | Currently in beta on Pro, Max and Ultra; a free account is not enough |
| The two files in [`source/widget/`](source/widget/): `widget.js` and `widget.json` | The whole widget: artwork, behaviour and your configuration |

For source-level testing in scenario 3, a computer with **Node.js 22** (and Python 3 with Pillow, numpy and scipy if you want to run every check).

Penguin Care is not a standalone Android app. It cannot run without the Claude app and an eligible Claude account: there is no APK, no Google Play listing and no iOS edition.

> Currently available for Android through Claude's custom home screen widget feature. Requires an eligible paid Claude subscription. This edition has not been tested on iOS. For iPhone or iPad, you can ask Claude to create a widget from scratch; see [Claude's iOS help page](https://support.claude.com/en/articles/18999074).

---

## Scenario 1 · Use the demonstration activities

1. Download `widget.js` and `widget.json` from [`source/widget/`](source/widget/) to your phone.
2. Open the Claude app, start a new chat, attach both files and send:

   > Please make an Android home screen widget from the two attached files, exactly as they are. Don't change the artwork, layout or logic. Treat it as an existing approved design; accept non-blocking design-only checker notes. If a genuine hard error prevents creation, report it rather than changing the artwork. Check it and create it so I can add it to my home screen.

3. Claude checks the widget and creates it. The reply shows a widget card.
4. Add it to your home screen (see [Adding the widget](#adding-the-widget-to-your-home-screen)).

The supplied source uses the Spanish interface (`LANGUAGE = "es"`) and the Spanish demonstration activities. For the English demonstration, use scenario 2 with the "Water, Meds, Move" example below, or attach [`examples/en-water-meds-move.json`](examples/en-water-meds-move.json) and ask Claude to apply it.

---

## Scenario 2 · Choose your own activities with Claude (no programming)

1. Decide your three activities. For each, pick:
   - a **label**, shown under the button: short, about **6 narrow letters at most** ("Read", "Study", "Agua", "Café");
   - a **description**, read aloud by screen readers: any length ("Reading before bed");
   - an **id**, saved with your records: lower-case letters, digits, `-` or `_`, no spaces or accents ("read", "cafe"). Choose it once and keep it.
2. Attach `widget.js` and `widget.json` in a new Claude chat on your phone, and send the prompt below with your own choices filled in.
3. Add the widget card to your home screen.

### Ready-to-copy prompt

```text
Please make an Android home screen widget from the two attached Penguin Care files (widget.js and widget.json).

Change only the CONFIGURATION block at the top of widget.js (Claude will find it):
- LANGUAGE = "en"            (use "es" for the Spanish interface)
- Activity 1: id "read",  label "Read",  description "Reading"
- Activity 2: id "study", label "Study", description "Study session"
- Activity 3: id "write", label "Write", description "Writing"

Leave everything else exactly as it is: the artwork, colours, layout and logic.
Labels must fit every widget size. If a label would be cut or would touch its neighbour, tell me and suggest a shorter one before you build.
Treat it as an existing approved design. Accept non-blocking design-only checker notes; report genuine hard errors without changing the artwork. Then check the widget and create it, so I can add it to my home screen.
```

To change the activities later, ask in the same way. Keep the ids if you want to keep today's ticks (see [Changing labels or ids](#changing-labels-descriptions-or-ids)).

---

## Scenario 3 · Download and edit the source

1. Download this repository and open `source/widget/widget.js` in a text editor.
2. Edit only the block between `CONFIGURATION · CONFIGURACIÓN` and `END · FIN`:

   ```js
   const LANGUAGE = "en";
   const ACTIVITIES = [
     { id: "read", label: "Read", description: "Reading" },
     { id: "study", label: "Study", description: "Study session" },
     { id: "write", label: "Write", description: "Writing" },
   ];
   ```

   Or write the same thing as a small JSON file, like those in [`examples/`](examples/), and let the tool write it in for you:

   ```bash
   node tools/configure.mjs examples/en-read-study-write.json    # writes build/configured/en-read-study-write/
   ```

3. Check the labels in every widget size:

   ```bash
   node tools/check-labels.mjs                       # the configuration in source/widget/widget.js
   node tools/check-labels.mjs --json my-config.json # a JSON configuration
   ```

   `OK` means every label fits with at least 2 dp to spare and stays at least one word space from its neighbours (the "narrowest room" line shows what is left beyond those 2 dp). `TIGHT` means two labels can run together on narrow widgets. `TOO LONG` names the label and the widget size where it would be cut.

   Then test your configuration with the widget's own logic: `node source/tests/custom.test.js build/configured/<name>/widget.js`.
4. Optionally, run every test: `bash tools/run_all_tests.sh` (Node.js, Python 3 with Pillow, numpy and scipy).
5. Create it with Claude, as in scenario 1, attaching your edited `widget.js` and `widget.json`. Claude runs the widget runtime's own checker, which renders every size and has the final word.

   **What the checker's result means.** The runtime checker may report `Kind: design only`, sometimes after a few lines marked `design(...)` and the words "They do not stop the publish". For Penguin Care these lines are expected and come from the approved artwork and layout, not from your activities (for example, that part of a very tall Large widget is empty). `Kind: hard` means something must change first: usually a label that is cut, or a configuration error.

Everything outside the configuration block (artwork, colours, layout, records, streak logic) works with any three activities and needs no change.

---

## Adding the widget to your home screen

- **From the chat:** on the widget card in Claude's reply, tap **Add to home screen**, then place it.
- **From the home screen:** touch and hold an empty spot, tap **Widgets**, find **Claude**, and drag the widget onto the home screen.
- **Size:** touch and hold the widget, then drag its handles. Small, Wide, Tall and Large layouts are all designed: Wide shows the igloo when there is room, Tall and Large add the streak and the 15-day history.

If the card has no **Add to home screen**, check Android 12 or later, Android System WebView 140 or later, the latest Claude app and an eligible paid plan with custom home screen widgets.

---

## Customization examples

Checked with `tools/check-labels.mjs` (all sizes) and, for the ones marked ✓✓, also rendered by the widget runtime's checker. The JSON files are in [`examples/`](examples/).

| Interface | Labels | Label check | Widget checker |
|---|---|---|---|
| English | Water · Meds · Move | OK | ✓✓ passes |
| Spanish | Agua · Medi · Activa | OK | ✓✓ passes |
| English | Read · Study · Write | OK | ✓✓ passes |
| English | Draw · Paint · Craft | OK | ✓✓ passes |
| English | Walk · Yoga · Sleep | OK | ✓✓ passes |
| Spanish | Café · Té · Siesta (accents) | OK | ✓✓ passes |
| Spanish | Agua · Medi · Mueve | TOO LONG ("Mueve") | passes with very little margin; not recommended |
| English | Floss · Vitamins · Steps | TOO LONG ("Vitamins") | not tried |

**Short labels that fit.** Each of these fits in every size on its own. Two long ones side by side can still come too close (for example "Water · Books"), so always check your full set of three:

| Habit | English | Spanish |
|---|---|---|
| Water | Water | Agua |
| Medication | Meds, Pills | Medi |
| Exercise | Move, Walk, Run, Gym, Yoga | Activa, Paseo, Yoga |
| Stretching | Flex | Estira |
| Reading | Read, Books | Leer, Libro |
| Writing, journal | Write, Diary | Diario |
| Study, language | Study, Learn | Inglés |
| Sleep | Sleep, Bed | Sueño, Cama |
| Creative | Draw, Paint, Craft, Music | Pinta, Arte |
| Mind | Calm, Pray | Paz, Orar |

Longer words such as "Stretch", "Journal", "Breathe", "Vitamins", "Actívate", "Camina" or "Mueve" do not meet the conservative label-fit check for the narrowest widgets: use a shorter word, and put the full name in the description.

**Label limits.** Each label gets about 33 dp in the narrowest Small and Tall widgets. At the smallest text size the widget uses (11 sp), that is about **6 narrow letters** ("Activa", "Siesta") or **5 wide ones** ("Water", "Mover"). Wide letters such as M and W take more room than i, l or t. Accented letters (á, é, í, ó, ú, ñ, ü, ç) are measured like any other letter. Letters outside Latin scripts, and emoji, are not measured and are counted as wide letters; the widget checker still decides.

---

## Where your records are kept

| | |
|---|---|
| **Where** | In the widget's own storage on your phone, kept by the Claude app. The widget code makes no network requests and asks no questions to Claude. The Claude app itself is governed by its own privacy terms. |
| **What** | Today's ticks (by activity id), how many activities were done on each of the last 60 days and which ones, and your current streak. Nothing else. |
| **New widget** | Starts empty: 0 of 3, streak 0, an empty history. |
| **Daily rollover** | At local midnight the widget starts a new day: 0 of 3, the sleeping penguin, the igloo off. Yesterday stays in the history and the streak. The widget asks the phone to redraw one second after midnight; the phone may do it a few minutes late, and Battery Saver may hold it until you next look or tap. |
| **Streak** | Consecutive days with all three ticked. It survives the 60-day history limit. |
| **Time zones** | Days follow the phone's time zone. Travelling back across a date line restores that day's ticks instead of starting it empty. |
| **Removing the widget** | Its records go with it. Signing out of the Claude app, reinstalling it or clearing its data can also erase widget data. |
| **Updating the widget** | Keeps the records, as long as the activity ids stay the same. |

### Changing labels, descriptions or ids

| You change | What happens |
|---|---|
| A **label** or **description** | Only the words change. Today's ticks, the streak and the history stay. |
| **LANGUAGE** | Only the widget's own words change. Everything is kept. |
| An activity's **id** | That activity's tick for **today** is cleared, because the widget no longer recognises the old id. Past days, the history and the streak stay. A tick saved under the old id can never complete a day. |
| The **order** of activities | Today's ticks stay with their activities. Past days keep their counts, which is all the history shows. |
| The **number** of activities | Not supported: the widget always has exactly three, and refuses to load with any other number. |

---

## Troubleshooting

| Problem | What to do |
|---|---|
| A label ends in "…" or touches its neighbour | Use a shorter label. Check it with `node tools/check-labels.mjs`, or ask Claude to suggest one. |
| Claude says the widget "fails" a check | Read the line it quotes: a label that is cut, or a configuration error such as a repeated id. The widget explains configuration errors in a message beginning "Penguin Care CONFIGURATION". |
| The widget did not change at midnight | Wait a few minutes or tap it. Battery Saver delays updates. The widget can stop updating if the Claude app has not been opened online for about 7 days: open it once. |
| No igloo in a Wide widget | By design. The Wide igloo is left out when the widget is narrower than 300 dp, when it would be smaller than 40 dp (about 300–325 dp wide), and always in the short one-row Wide widget (under 160 dp high). It shrinks before the labels do. At the usual Wide size it shows at full size. Make the widget a little wider to bring it back. Details: DESIGN.md § 5.1. |
| The card has no "Add to home screen" | Android 12 or later, Android System WebView 140 or later, the latest Claude app and an eligible paid plan with Home screen widgets are needed. |
| Records disappeared | Removing the widget, signing out, reinstalling or clearing the Claude app's data can erase them. There is no backup or export. |

Avoid signing out, reinstalling or clearing app data to troubleshoot, as these actions can erase widget records.

---

## Known limitations

- Exactly **three** activities. More activities, additional scenes and in-widget settings are not implemented.
- The widget's interface is available in **English and Spanish** only. Labels and descriptions can be in any language, but are only measured for Latin scripts.
- Labels are about **6 narrow letters** at most, so that they fit the narrowest widgets.
- **No reminders or notifications**, and no export of your records.
- Configuration is done in the file, by you or by Claude, before the widget is created; it cannot be changed from the home screen.
- The widget runtime's checker takes 75–100 seconds of its 100-second limit for this widget, so large additions to the artwork or layout may need simplifying.

---

## What has been verified

| Verified | How |
|---|---|
| Every example configuration: all four penguin stages, the all-done state, labels, screen-reader descriptions, rollover, midnight update, streaks, history, clean first state | `source/tests/custom.test.js`, in 10 widget sizes each |
| Label fit and spacing in every supported widget size | `tools/check-labels.mjs`, compared with the widget checker's results |
| Rendering in every size, light and dark | The widget runtime's checker, on each ✓✓ example above |
| Behaviour identical to stable v10.2 with the v10.2 activities | `source/tests/equivalence.test.js` |
| Changing labels, descriptions, language and ids on existing records | `source/tests/custom.test.js` |
| An independent Claude session can configure and check the widget from the public files alone | See [testing](TESTING.md#recreating-it-from-this-repository) |

| Needs your own account or phone | |
|---|---|
| Repeating creation and installation on another user’s account | Creation and installation succeeded on an Android phone using a fresh conversation in the same account; another account has not been tested |
| Midnight rollover on a real phone | Verified for stable v10.2 on one Android phone ([testing](TESTING.md#on-a-phone)). Also confirmed for v10.3 RC1 on one Android phone with Read, Study and Write; not repeated for every configuration or size |
| Text rendering with your phone's own font and text size | The checks use Roboto at the standard text size; a much larger system text size can shrink labels to 11 sp |
