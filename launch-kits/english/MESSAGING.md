# Penguin Care messaging · v10.3 RC1

## Name and tagline

**Penguin Care**, part of the **Little Creatures** collection.

> A cozy little companion for your daily self-care routine.

## Short description (about 25 words)

Penguin Care is a customizable pixel-art habit tracker for your home screen: choose any three daily activities, tick them off, and watch a penguin go fishing.

## Medium description (about 70 words)

Penguin Care turns three small daily habits into a little game. You choose the activities: the demonstration uses Water, Meds and Move, but reading, study, drawing or a walk work just as well. As you tick each one, a pixel-art penguin wakes up, gets ready to fish, casts its line and celebrates its catch of the day, while the igloo lights up. A streak and a 15-day history show your routine at a glance.

## Customization

- **Any three daily activities**, each with a short label under its button and a longer description for screen readers. The widget's own words are in English or Spanish.
- **Demonstration activities:** Water · Meds · Move (English) and Agua · Medi · Activa (Spanish). They are examples, not a fixed set.
- **Shown in the kits:** Read · Study · Write, Draw · Paint · Craft, Walk · Yoga · Sleep and Café · Té · Siesta, real renders of the example configurations in the repository.
- **How:** the activities are set before the widget is created, by asking Claude in the Claude app or by editing one block of the source. They can't be changed from the home screen.
- Labels are short: about six narrow letters, so they fit the smallest widgets.

## Why Water, Meds and Move

Each demonstration item covers a different part of everyday self-care: drinking water, taking your medications and moving your body. They are examples, not recommendations or requirements.

## Origin

On busy days, small but important routines can be easy to overlook. I created Penguin Care to make recording daily medication more intuitive and enjoyable. The idea evolved into a customizable tracker for any three daily activities that matter to you.

## Platform requirements

> Currently available for Android through Claude's custom home screen widget feature. Requires an eligible paid Claude subscription. Not currently available for iOS.

Include the requirement near every call to action. People need Android 12 or later, Android System WebView 140 or later, the latest Claude app and an eligible paid Claude account with custom widget access (currently Pro, Max or Ultra). GitHub provides source files and a setup guide, not an installable app.

## What Penguin Care is, and isn't

- **It is** a manual recording tool: you tap an activity when you've done it.
- **It isn't** a reminder, alarm or notification service, and it gives no medical advice or treatment guidance.
- **Where records live:** on your phone, inside the widget.
- **Exactly three activities** in this edition. Don't promise more activities, weekly rewards, new scenes or in-widget settings: they are not implemented.

## Suggested post copy

**LinkedIn**

> Meet Penguin Care, a cozy little companion for your daily routine. 🐧
>
> It's a pixel-art home screen widget for three daily habits of your choice. Each one you tick moves a little penguin through its day, from sleeping to fishing to its catch of the day. Finish all three and the igloo lights up.
>
> It grew from a simple idea: make recording daily medication more intuitive and enjoyable on busy days. Now the three activities are yours to choose: Water, Meds and Move, or Read, Study and Write, or anything else you do every day. First in the Little Creatures collection.
>
> Requires the Claude Android app and an eligible paid subscription with custom widget access.

**Instagram**

> Three little habits ✔✔✔ … and the igloo lights up. 🐧✨
> Penguin Care is a cozy pixel-art widget for any three daily habits you choose.
> Requires the Claude Android app and an eligible paid subscription with custom widget access.
> #pixelart #habittracker #androidwidget #cozy #littlecreatures

**GitHub (repository description, under 350 characters)**

> Penguin Care: a customizable pixel-art Android home screen widget for three daily activities of your choice, with a penguin that follows your day, a daily streak and a 15-day history. English and Spanish. Built with the Claude app's widget runtime.

## Wording to avoid

- "Reminds you", "alerts", "notifies": the widget has no reminders.
- "Treatment", "dosage", "adherence management" or any medical claim.
- Real medication names in examples. Use "Meds".
- "Install from GitHub", "free standalone app" or "available on iPhone". Distinguish a downloadable source kit from an installable application.
- "Unlimited", "as many habits as you like", "settings", "change from the home screen": the edition has exactly three activities, set in advance.
