# Spiderman Workout

One workout. No settings to fiddle with, no account, no cloud.

> **5 Pull Ups. 10 Push Ups. 15 Air Squats.**
> As many complete rounds as possible in **20 minutes**.

An installable PWA that works offline and keeps every workout on the device it
was performed on.

## Running it

```bash
npm install
npm run dev        # development server
npm run build      # type-check and build to dist/
npm run preview    # serve the production build (needed to test the service worker)
npm run icons      # regenerate the icon set
npm run art        # re-cut the exercise drawings from art/spider-exercises.png
```

Requires Node 20.19+ (Vite 7).

## How it is built

| Area | Choice |
| --- | --- |
| Stack | React 19 + TypeScript + Vite |
| Runtime dependencies | React only — routing, storage and audio are ~400 lines of local code |
| History | IndexedDB (`spider-workout` → `workouts`) |
| Preferences and in-progress session | localStorage, read synchronously on first paint |
| Offline | `vite-plugin-pwa` (Workbox `generateSW`), precached app shell, fonts and icons |
| Audio | Web Audio oscillators — no audio files |

### The parts worth knowing about

**The timer is wall-clock based.** `src/components/WorkoutTimer.tsx` stores an
absolute `targetEndAt` and renders `targetEndAt - Date.now()` on every tick, so
throttled timers, dropped frames or a backgrounded tab cannot stretch or shrink
the 20 minutes. It also recalculates on `visibilitychange`, and lives in its own
memoised component so ticking repaints the digits rather than the whole screen.

**A workout in progress survives a reload.** The active session
(`id`, `startedAt`, `targetEndAt`, `completedRounds`) is written to localStorage
on every round. On startup the app restores it, or — if its end time has already
passed — finalises it at the time it actually ended. The session id becomes the
record id, so finalising twice overwrites one row instead of creating two.

**Personal Best is derived, never stored.** It is the highest `completedRounds`
among records with `status: "completed"`, computed on read. Clearing history
therefore clears the PB with no separate value to keep in sync. Workouts ended
early are saved and listed, but never qualify.

**`completedRounds` is canonical.** Rep totals are recomputed from it on every
read in `src/lib/db.ts`, so stored totals cannot drift. Records that fail
validation are skipped rather than allowed to break History.

**Failures stay out of the way.** Missing audio, a refused Wake Lock, an
unavailable service worker or a failed IndexedDB write never block a workout;
a failed save is reported on the results screen instead.

## Colour system

Every colour lives as a token in `:root` at the top of `src/styles/global.css`.
No component carries a hex value of its own.

| Role | Tokens | Where it appears |
| --- | --- | --- |
| Primary — normal actions | `--blue` `#1565C0`, `--blue-strong` `#0D47A1`, `--blue-hover`, `--blue-surface`, `--blue-line` | Start Workout, Done, links, back and nav controls, rep counts, the round counter, the Personal Best card, the sound toggle when on, focus rings |
| Positive completion | `--green` `#2E7D32`, `--green-strong`, `--green-hover`, `--green-surface`, `--green-line` | Round Complete, GO!, the new personal best banner |
| Error, destructive, negative status — and identity | `--red` `#D32F2F`, `--red-strong`, `--red-hover`, `--red-surface`, `--red-line` | Confirm buttons in destructive dialogs, Clear Workout History, warning notices, the final ten seconds, the "ended early" tag, the spider mark and the halftone dots |
| Neutral | `--bg` `#F5F7FA`, `--surface` `#FFFFFF`, `--surface-sunken`, `--text` `#17202A`, `--text-secondary`, `--border`, `--border-strong` | Everything else, which is most of the screen |

Red is never a general action colour. The one place it could be mistaken for one
is the confirm button inside a destructive dialog, which is exactly what red is
for.

Contrast was measured on the rendered pages rather than assumed: every visible
text element clears WCAG AA against the surface it actually sits on, the lowest
being 4.92:1. Status is never carried by colour alone — the ended-early tag, the
sound toggle and the final countdown all say what they mean in words.

## Artwork and fonts

Everything visual is original to this project. `art/spider-exercises.png` is the
source drawing of the spider performing the three exercises;
`scripts/prepare-exercise-art.mjs` finds the three panels in it, cuts them out,
redraws the white line art in `--text` so it reads on light surfaces, replaces
the black background with transparency and exports them at a single shared
scale, along with `panels.json` so a row of them keeps the proportions of the
original drawing. The spider mark and web backdrop are hand-authored SVG, and
`scripts/generate-icons.mjs` builds the icon set from the same mark.

Type is Fredoka for headings and Nunito for everything else, both self-hosted
variable fonts under the SIL Open Font License (`public/fonts/OFL-NOTICE.txt`).
Every number in the app is set in Nunito: its digits are uniform width, so the
timer does not shift sideways as it counts down.

No Marvel, Spider-Man, Sony or Disney artwork, logos, costumes, fonts or audio
are used, referenced or required — every asset here is original to this project.

Note that the product name itself is another matter: "Spiderman" is close enough
to a Marvel trademark that publishing under it carries a real risk of a takedown
or an app store rejection. A distinct name would need to be chosen before any
public release.

## Deployment

Deployed on Vercel as a static build. `vercel.json` sends unknown paths to
`index.html` for client-side routing, keeps `sw.js` uncached, and marks hashed
assets immutable.
