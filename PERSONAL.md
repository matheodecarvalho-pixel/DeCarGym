# Personal build

This is a private fork of [openGym](https://github.com/DuarteSantos8/openGym) (AGPL-3.0-or-later),
kept for personal use. All credit for the app belongs to its author; the changes here are small.

## What changed (all on top of the upstream code)

- `VITE_PERSONAL=1` (with `VITE_DEMO=1`, the no-backend mode): no example history. The first launch
  creates a **Home** and a **Gym** equipment profile and a set of routines for each
  (`frontend/src/lib/personal.js`). Everything is kept in this browser; use Settings, backup to export.
- **Today's workout** (`/today`, `frontend/src/views/Today.jsx`, `lib/today.js`): choose where you
  are (an equipment profile) and which muscle groups, then start a matching routine.
- **Voice guide** (`frontend/src/components/GuidedCoach.jsx`, `lib/guided.js`): in a workout, counts
  the reps or the seconds of a hold out loud, ticks the set, waits out the rest and goes on.
- `personal/apply.mjs` wires these into a few upstream files at build time; `.github/workflows/pages.yml` builds the personal version.

## Licence

AGPL-3.0-or-later, as upstream (see `LICENSE`). Exercise images and animations are (c) Gym visual and
are licensed for use in openGym only, unmodified at 180 px, non-commercially (see `NOTICE.md`).
This copy is for personal, non-commercial use. Source of this fork: this repository.
