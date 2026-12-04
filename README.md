# Tracker

Workout tracker plus a **Habits** tab (formerly the separate Habits phone app): Yes/No and measurable habits,
a day grid that slides back day by day, habit-strength and value line graphs, and import from the Habits app's CSV export.
Morning/Evening Reps habits can fill themselves from the workout log.

Personal tracker for a 6-day full-body plan (plates, Smith machine, dual-stack functional trainer):
morning and evening sessions, a 160–320 daily rep target, muscle-level anatomy per exercise,
progressive loading, weekly muscle coverage, charts and a calendar. Light / Med dark / Dark modes.

## Two ways to run it, one data set

| | Where the data lives | Use it for |
|---|---|---|
| **Claude page** (main copy) | The page's own database | Phone and any computer, live across devices |
| **Flask desktop app** (this repo) | `Documents\WorkoutApp\workout.db` (SQLite) | Full local copy on each PC, works offline and without Claude |

When the Claude page is installed as a desktop app (Claude desktop app → Install as app), it writes
`Documents\WorkoutApp\backup.json` a few seconds after every change. The Flask app imports that file
on start and whenever it checks for changes. You can also download a backup from the page's Settings
and restore it in either app. If you ever stop using the Claude page, turn on **Make this PC the main
copy** in the Flask app's Settings.

## Run on Windows

* **Download the exe:** Actions → latest `build-windows` run → `WorkoutTracker-windows` artifact →
  run `WorkoutTracker.exe`. It opens in its own window.
* **From source:** install Python 3.12, then double-click `start.cmd`.

Phone on home Wi-Fi without Claude: run `set WORKOUT_HOST=0.0.0.0` before `python server\app.py`,
then open `http://<pc-name>:8765/` on the phone and use "Add to Home Screen".

## Develop

The app is one HTML file built from `web/src/` (`library.js` = muscles, anatomy shapes, exercise
library and the printed plan; `habits.js` = the Habits tab; `app.js` = everything else).

```
python build.py          # writes web/index.html (Flask) and dist/artifact.html (Claude page)
cd server && python -m pytest -q
```

## Anatomy figures

* 2D atlas: own vector art in `web/src/anatomy.js` (7.5-head proportions, striations, tendons, labels, deep layer, zoom viewer).
* 3D view: `web/anatomy/body.gltf.json`, derived from Z-Anatomy (CC BY-SA 4.0), itself based on BodyParts3D (CC BY 4.0, DBCLS). See `web/anatomy/LICENSE.txt`. Rebuild with the manual `anatomy-models` workflow. three.js 0.160 loads from jsDelivr the first time 3D is opened.
