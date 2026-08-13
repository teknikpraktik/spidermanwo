# Spider Workout PWA

## Complete MVP Product Specification

**Document purpose:** Implementation specification for Claude Code\
**Product type:** Progressive Web Application\
**Language:** English\
**MVP storage model:** Local device storage only\
**Core workout:** 5 Pull Ups, 10 Push Ups, 15 Air Squats, AMRAP for 20
minutes

## 1. Product vision

Spider Workout is a deliberately focused workout application built
around one fixed benchmark workout:

-   5 Pull Ups
-   10 Push Ups
-   15 Air Squats
-   Repeat for as many **complete rounds** as possible
-   Fixed duration: **20 minutes**

The product should feel immediate and lightweight. There is no account,
onboarding flow, workout builder, social layer, cloud synchronization,
or configurable workout duration in the MVP.

The central product principle is:

> Open the app. See the workout. Start. Train. Record complete rounds.

The fixed 20 minute format is part of the identity of the workout. The
application is not intended to be a generic AMRAP timer.

## 2. Product goals

The MVP should:

1.  Present the workout clearly within seconds of opening the app.
2.  Let the user start a 20 minute workout with minimal interaction.
3.  Make recording completed rounds extremely easy during physical
    exertion.
4.  Provide an accurate countdown timer.
5.  Give audible countdown cues at the beginning and end of the workout.
6.  Show a useful result immediately after the workout.
7.  Store workout history locally on the device.
8.  Track a single meaningful personal best based on completed rounds.
9.  Work as an installable PWA.
10. Work offline after the application has been installed or cached.
11. Have a strong spider inspired comic book aesthetic without relying
    on official Marvel or Spider Man intellectual property.

## 3. Non goals for MVP

Do not implement the following in the MVP:

-   User accounts
-   Authentication
-   Cloud storage
-   Cloud synchronization
-   Social features
-   Leaderboards
-   Sharing
-   Multiple workout programs
-   Configurable workout duration
-   Configurable rep schemes
-   Partial round or partial rep tracking
-   Pause functionality
-   Exercise specific completion buttons
-   Wearable integration
-   Health platform integration
-   Push notifications
-   Analytics requiring an external backend
-   Official Marvel, Spider Man, Sony, or Disney logos, artwork,
    costumes, names, fonts, audio, or other protected assets

## 4. Target experience

The interface should be usable while the user is exercising, potentially
breathing heavily and interacting with the screen quickly.

During the workout:

-   Information hierarchy must be obvious.
-   The countdown timer must be highly visible.
-   The current number of completed rounds must be visible.
-   The workout structure must remain visible.
-   `ROUND COMPLETE` must be the dominant interactive element.
-   `END WORKOUT` must be available but visually secondary.
-   There is no pause button.
-   Accidental interactions should be minimized.

## 5. Information architecture

The MVP contains five primary views:

1.  Home
2.  Workout
3.  Results
4.  History
5.  Settings

Recommended navigation outside an active workout:

-   Home
-   History
-   Settings

During an active workout, normal navigation should be suppressed to
reduce accidental exits.

## 6. Home screen

### Purpose

Explain the complete concept immediately and provide one clear action.

### Required content

Suggested hierarchy:

**SPIDER WORKOUT**

**5 PULL UPS**\
**10 PUSH UPS**\
**15 AIR SQUATS**

**20 MINUTES**\
**AS MANY COMPLETE ROUNDS AS POSSIBLE**

The screen should include a visual representation of each exercise.
These should use original or safely licensed artwork or imagery.

Suggested presentation:

-   One illustration for Pull Ups
-   One illustration for Push Ups
-   One illustration for Air Squats

### Primary action

Large button:

`START WORKOUT`

There is no workout configuration before starting.

### Secondary navigation

Provide access to:

-   History
-   Settings

These controls should remain visually subordinate to `START WORKOUT`.

## 7. Start sequence

Pressing `START WORKOUT` must count as the user interaction that
initializes or unlocks audio where required by mobile browser policies.

Do not start the 20 minute timer immediately.

Display a full screen countdown:

`3`

`2`

`1`

`GO!`

### Audio

Play a short audible cue for each countdown step.

The visual countdown and audio cue should be synchronized.

After `GO!`, transition immediately into the Workout screen and start
the 20 minute timer.

The pre workout countdown is not part of the 20 minute workout duration.

## 8. Workout screen

### Required information

Display:

-   Remaining time
-   Completed round count
-   Workout structure
-   Large Round Complete button
-   Secondary End Workout control

Example:

**19:24**

**ROUND 3**

5 PULL UPS\
10 PUSH UPS\
15 AIR SQUATS

**ROUND COMPLETE**

End Workout

### Timer

Initial workout duration:

`20:00`

The timer counts down toward:

`00:00`

The implementation should be based on elapsed wall clock time rather
than simply decrementing an integer once per second. This prevents timer
drift when rendering is delayed.

Store an absolute workout start timestamp and calculate remaining time
from it.

The timer must behave correctly if the browser temporarily throttles
rendering or the screen loses rendering frames.

### Round tracking

A round consists of exactly:

-   5 Pull Ups
-   10 Push Ups
-   15 Air Squats

A round is recorded only when the user taps:

`ROUND COMPLETE`

Each tap increments the completed round count by exactly 1.

Do not track individual exercise completion.

Do not track partial rounds.

Do not track partial reps.

### Round Complete interaction

This is the most important control on the Workout screen.

Requirements:

-   Large touch target
-   High contrast
-   Easy to reach one handed
-   Clearly separated from End Workout
-   Immediate visual feedback after tapping
-   Completed round count updates immediately

Prevent accidental double registration where practical, but do not
introduce enough delay to make legitimate fast interaction frustrating.

A short visual pressed state or micro animation is appropriate.

No sound should play when a round is completed.

## 9. Audio behavior

The application should be silent during normal workout operation.

Audio is used only for:

1.  The pre workout `3, 2, 1, GO!` sequence
2.  The final 10 second countdown
3.  The workout completion signal

No spoken voice is required.

Use short sound cues rather than spoken numbers.

### Final countdown

When 10 seconds remain, play one cue per second:

10\
9\
8\
7\
6\
5\
4\
3\
2\
1

The UI should visually emphasize the final countdown as well.

At zero, play a distinct completion cue and show:

`WORKOUT COMPLETE`

Audio should respect the application's Sound setting.

## 10. End Workout

The user must be able to end a workout manually.

Provide a secondary control:

`END WORKOUT`

Because accidental termination during exercise would be disruptive,
tapping this control should require confirmation.

Suggested confirmation:

**End workout?**

`KEEP GOING`

`END WORKOUT`

If the user confirms, immediately stop the timer and navigate to
Results.

All fully completed rounds must be preserved.

Any incomplete current round is ignored.

The Results screen should clearly indicate:

`WORKOUT ENDED EARLY`

The workout should still be saved in history.

## 11. Natural workout completion

When the timer reaches zero:

1.  Stop accepting additional `ROUND COMPLETE` input.
2.  Play the completion sound if Sound is enabled.
3.  Mark the workout as completed normally.
4.  Navigate to the Results screen.
5.  Persist the workout locally.

The user must not be able to add a round after time has expired.

## 12. Results screen

### Normal completion

Display:

**WORKOUT COMPLETE**

Then prominently show:

**12 ROUNDS**

Calculate:

-   Pull Ups = rounds × 5
-   Push Ups = rounds × 10
-   Air Squats = rounds × 15
-   Total reps = rounds × 30

Example for 12 rounds:

60 Pull Ups\
120 Push Ups\
180 Air Squats

**360 TOTAL REPS**

### Early completion

If manually ended, replace or supplement the heading with:

**WORKOUT ENDED EARLY**

Show the same round and rep calculations.

### Personal best

If the workout establishes a new personal best, display a prominent
message such as:

`NEW PERSONAL BEST`

A personal best is based exclusively on the highest number of complete
rounds recorded in a full 20 minute workout.

**Recommended rule:** An intentionally ended workout should be stored in
history but should not establish a Personal Best, because it is not
directly comparable with a completed 20 minute benchmark.

If product testing later indicates a different rule is desirable, this
can be changed, but the MVP should use the rule above.

### Actions

Provide:

`VIEW HISTORY`

`DONE`

`DONE` returns to Home.

## 13. History

### Purpose

Provide a simple record of previous workouts and visible progression.

### Personal Best section

At the top:

**PERSONAL BEST**

**14 ROUNDS**

Optionally show the date on which the PB was achieved.

Only normally completed 20 minute workouts qualify for Personal Best.

### Workout list

Show workouts in reverse chronological order.

Each item should contain at minimum:

-   Date
-   Completed rounds
-   Total reps

Because all standard workouts are 20 minutes, duration does not need to
be repeated for every normal entry.

Example:

**AUG 13, 2026**\
12 rounds · 360 reps

For an early ended workout, visually indicate that status:

**AUG 10, 2026**\
9 rounds · 270 reps\
Ended early

Do not overcomplicate the history with charts or analytics in the MVP.

## 14. Settings

Settings should remain minimal.

### Sound

Setting:

`SOUND`

Values:

-   On
-   Off

Default:

`On`

The setting controls all application audio.

Persist the setting locally.

### Clear history

Provide:

`CLEAR WORKOUT HISTORY`

This action must require explicit confirmation.

Suggested dialog:

**Clear workout history?**

This permanently removes all saved workouts and your personal best from
this device.

`CANCEL`

`CLEAR HISTORY`

After confirmation:

-   Delete all stored workout records.
-   Personal Best returns to its empty state.
-   Preserve unrelated preferences such as the Sound setting.

## 15. Empty states

### History with no workouts

Suggested copy:

**NO WORKOUTS YET**

Complete your first Spider Workout to start your history.

### Personal Best with no qualifying workouts

Do not show `0 ROUNDS` as a PB.

Use an empty or neutral state such as:

`NO PERSONAL BEST YET`

## 16. Local data model

Use IndexedDB for workout history.

A small wrapper library may be used if it materially simplifies robust
IndexedDB handling, but avoid unnecessary dependencies.

Preferences may be stored in IndexedDB or localStorage. Consistency
favors IndexedDB, while localStorage is acceptable for simple settings.

### Workout record

Recommended TypeScript shape:

``` ts
type WorkoutRecord = {
  id: string;
  startedAt: string;
  endedAt: string;
  completedRounds: number;
  pullUps: number;
  pushUps: number;
  airSquats: number;
  totalReps: number;
  plannedDurationSeconds: 1200;
  actualDurationSeconds: number;
  status: "completed" | "ended_early";
};
```

Derived rep totals may either be stored as shown or calculated from
`completedRounds`. If stored, treat `completedRounds` as the canonical
source and ensure totals cannot diverge.

### Preferences

``` ts
type Preferences = {
  soundEnabled: boolean;
};
```

### Personal Best

Personal Best should preferably be derived from qualifying workout
records rather than maintained as a separate mutable value.

Qualification:

``` ts
status === "completed"
```

PB:

``` ts
Math.max(...qualifyingWorkouts.map(workout => workout.completedRounds))
```

This avoids synchronization bugs when history is deleted or modified in
future versions.

## 17. State model

Recommended workout states:

``` text
idle
countdown
active
confirming_end
completed
ended_early
```

Transitions:

``` text
idle -> countdown
countdown -> active
active -> completed
active -> confirming_end
confirming_end -> active
confirming_end -> ended_early
completed -> results
ended_early -> results
results -> home
results -> history
```

Prevent impossible transitions and duplicate result persistence.

## 18. Timer implementation requirements

Timer accuracy is important.

Do not implement the timer solely as:

``` ts
setInterval(() => remainingSeconds--, 1000);
```

Instead:

1.  Capture the timestamp at `GO!`.
2.  Set `targetEndTime = startTime + 20 minutes`.
3.  On each UI update calculate `targetEndTime - Date.now()`.
4.  Clamp remaining time to zero.
5.  Trigger completion exactly once.

This makes the timer resilient to delayed JavaScript execution and
rendering throttling.

Consider `visibilitychange` so the UI immediately recalculates correct
remaining time when the application returns to the foreground.

## 19. Background and screen behavior

A mobile browser may throttle timers while backgrounded.

The application must therefore treat timestamps as authoritative.

When returning to the foreground:

-   Recalculate remaining time.
-   If the target end time has passed, immediately complete the workout.
-   Do not extend the workout because the application was backgrounded.

Where supported, consider the Screen Wake Lock API during an active
workout so the display remains awake.

Wake Lock must be treated as progressive enhancement. The workout must
function correctly without it.

Release any Wake Lock when the workout finishes or is ended.

## 20. PWA requirements

The application must be installable as a Progressive Web Application.

Include:

-   Web app manifest
-   App name
-   Short name
-   App icons
-   Theme color
-   Background color
-   Standalone display mode
-   Service worker
-   Offline application shell caching
-   Appropriate viewport configuration
-   Mobile first responsive layout

The core application should remain usable offline after required assets
have been cached.

Workout history must remain available offline because it is local.

Do not require network connectivity to start or complete a workout.

## 21. Visual direction

### Overall aesthetic

The visual language should evoke:

-   Spider inspired superhero energy
-   Comic books
-   Urban action
-   Athletic intensity

Without copying official Spider Man branding.

### Palette

Use a visual system centered around:

-   Deep navy or near black backgrounds
-   Strong red primary accent
-   White or off white typography
-   Optional restrained secondary blue accents

Ensure WCAG appropriate contrast for important text and controls.

### Graphic language

Suitable motifs:

-   Original web patterns
-   Halftone textures
-   Comic panel framing
-   Angular containers
-   Bold borders
-   Speed lines used sparingly
-   Dot patterns
-   High impact condensed typography
-   Original masked athlete silhouettes or exercise illustrations

### Intellectual property constraint

Do not use:

-   Official Spider Man logo
-   Spider chest emblem copied from existing suits
-   Official suit designs
-   Movie stills
-   Marvel logos
-   Sony logos
-   Disney logos
-   Tom Holland imagery
-   Official comic panels
-   Copyrighted character artwork
-   Official audio
-   Trademarked typography copied directly from existing products

The app may be spider inspired, but all production visual assets should
be original, appropriately licensed, or generated specifically for this
product.

Consider using a distinct public product name if publication is planned.
`Spider Workout` is a working product name in this specification.

## 22. Exercise imagery

Home should visually represent all three exercises.

The imagery should be stylistically consistent.

Preferred approach:

-   Original comic style illustrations
-   Same athlete character across all three
-   Clear exercise posture
-   Dark background
-   Red and white accents
-   No official superhero costume

The images are explanatory and atmospheric. They must not interfere with
understanding the rep scheme.

Workout screen imagery should be minimal or absent if it reduces
legibility.

## 23. Typography

Use highly legible typography.

Recommended hierarchy:

-   Condensed display face for major numbers and headings
-   Clean sans serif for labels and secondary information
-   Tabular numerals for timer if supported

The timer should not visually shift horizontally as digits change.

Do not use an official Spider Man or Marvel font.

## 24. Interaction design

Design for sweaty hands and quick interactions.

Requirements:

-   Large touch targets
-   Strong pressed states
-   Minimal small controls during active workout
-   No swipe gestures required
-   No precision interaction required
-   No critical control immediately adjacent to `ROUND COMPLETE`
-   Avoid accidental page scrolling on the active Workout screen where
    practical

The active workout should fit comfortably within a mobile viewport.

## 25. Accessibility

At minimum:

-   Semantic HTML
-   Keyboard accessible controls
-   Visible focus states
-   Sufficient color contrast
-   Do not communicate critical information through color alone
-   Appropriate ARIA labels where native semantics are insufficient
-   Respect `prefers-reduced-motion`
-   Keep text readable at mobile sizes
-   Do not rely exclusively on sound for the final countdown
-   Show the visual countdown simultaneously with sound

## 26. Responsive behavior

Primary target:

-   Modern mobile phones
-   Portrait orientation

Also support:

-   Larger phones
-   Tablets
-   Desktop browsers

The mobile experience takes priority.

Do not require landscape orientation.

## 27. Suggested route structure

A simple route model could be:

``` text
/
/workout
/results
/history
/settings
```

An active workout should not depend solely on transient route state that
disappears on an accidental render or navigation.

## 28. Active workout resilience

For MVP, persist enough temporary active workout state to survive an
accidental page refresh if reasonably straightforward.

Suggested active session state:

``` ts
type ActiveWorkout = {
  startedAt: string;
  targetEndAt: string;
  completedRounds: number;
};
```

On reload:

-   If an active session exists and time remains, restore it.
-   If its target end time has passed, finalize it safely.
-   Never create duplicate history records.

If robust recovery significantly complicates the first implementation,
prioritize timer correctness and workout history integrity over
sophisticated recovery UX.

## 29. Navigation protection

While a workout is active:

-   Suppress normal app navigation.
-   Do not expose History or Settings controls.
-   Use the explicit `END WORKOUT` flow for intentional termination.

Browser level navigation cannot be completely prevented. Ensure
returning to the app does not corrupt state.

## 30. Calculation rules

For `R` completed rounds:

``` text
Pull Ups = R × 5
Push Ups = R × 10
Air Squats = R × 15
Total Reps = R × 30
```

Example:

``` text
R = 12

Pull Ups = 60
Push Ups = 120
Air Squats = 180
Total Reps = 360
```

Only completed rounds contribute to any result.

## 31. Personal Best rules

There is one Personal Best because there is one standardized workout.

A workout qualifies if:

-   It used the standard 20 minute duration.
-   It reached natural timer completion.
-   Its status is `completed`.

An early ended workout:

-   Is saved.
-   Appears in History.
-   Shows its completed rounds and reps.
-   Does not qualify for Personal Best.

If two workouts have the same highest number of rounds, the PB remains
that number. The application does not need tie breaking logic for the
MVP.

## 32. Suggested copy

All user facing copy is English.

### Home

``` text
SPIDER WORKOUT

5 PULL UPS
10 PUSH UPS
15 AIR SQUATS

20 MINUTES
AS MANY COMPLETE ROUNDS AS POSSIBLE

START WORKOUT
```

### Start

``` text
3
2
1
GO!
```

### Workout

``` text
19:24

ROUND 3

5 PULL UPS
10 PUSH UPS
15 AIR SQUATS

ROUND COMPLETE

END WORKOUT
```

Interpret `ROUND 3` consistently. Prefer displaying the number of
**completed rounds** explicitly to avoid ambiguity, for example:

``` text
3 ROUNDS COMPLETE
```

### End confirmation

``` text
END WORKOUT?

Your completed rounds will be saved.

KEEP GOING
END WORKOUT
```

### Results

``` text
WORKOUT COMPLETE

12 ROUNDS

60 PULL UPS
120 PUSH UPS
180 AIR SQUATS

360 TOTAL REPS

VIEW HISTORY
DONE
```

### New PB

``` text
NEW PERSONAL BEST
```

### Early end

``` text
WORKOUT ENDED EARLY
```

### History

``` text
HISTORY

PERSONAL BEST
14 ROUNDS
```

### Settings

``` text
SETTINGS

SOUND
ON

CLEAR WORKOUT HISTORY
```

## 33. Error handling

The application should fail safely.

Examples:

### Audio unavailable

Continue workout normally. Visual countdown remains sufficient.

### IndexedDB write failure

Do not block the workout result screen.

Inform the user that the result could not be saved locally.

### Wake Lock unavailable

Continue without it.

### Service worker unavailable

The web application should still work while online.

### Corrupt local record

Ignore invalid records rather than crashing History.

## 34. Privacy

The MVP should require no personal data.

Workout records remain on the user's device.

No account is required.

No workout history should be transmitted to a server as part of core
functionality.

If analytics are introduced later, that should be treated as a separate
product and privacy decision.

## 35. Performance

The application should feel immediate on a modern phone.

Targets:

-   Minimal JavaScript bundle where practical
-   Avoid large runtime dependencies
-   Optimize exercise images
-   Cache required assets
-   No network dependency during an active workout
-   Smooth countdown and button feedback
-   Avoid unnecessary re renders of the full screen every timer tick

## 36. Suggested implementation stack

Claude Code may select an equivalent modern stack, but a suitable
implementation is:

-   React
-   TypeScript
-   Vite
-   CSS or a lightweight styling solution
-   IndexedDB
-   Vite PWA plugin or equivalent service worker tooling

Avoid introducing a backend.

Avoid introducing a database server.

Avoid a large state management library unless implementation complexity
demonstrably requires it. React state plus small dedicated persistence
utilities should be sufficient for this MVP.

## 37. Suggested component structure

``` text
App
├── HomePage
│   ├── WorkoutOverview
│   ├── ExerciseCard
│   └── StartWorkoutButton
├── CountdownPage
│   └── CountdownDisplay
├── WorkoutPage
│   ├── WorkoutTimer
│   ├── RoundCounter
│   ├── ExerciseSequence
│   ├── RoundCompleteButton
│   └── EndWorkoutButton
├── ResultsPage
│   ├── ResultSummary
│   ├── PersonalBestBanner
│   └── ResultActions
├── HistoryPage
│   ├── PersonalBestCard
│   └── WorkoutHistoryList
├── SettingsPage
│   ├── SoundToggle
│   └── ClearHistoryAction
└── shared
    ├── ConfirmDialog
    ├── Navigation
    └── ComicUI
```

This is illustrative rather than mandatory.

## 38. Acceptance criteria

The MVP is complete when all of the following are true:

1.  Opening the app immediately explains the 5, 10, 15, 20 workout.
2.  The user can start the workout with one primary action.
3.  A `3, 2, 1, GO!` sequence occurs before workout timing begins.
4.  The workout timer starts at 20:00.
5.  The timer remains accurate based on elapsed wall clock time.
6.  The user can record completed rounds using one large button.
7.  Each press adds exactly one complete round.
8.  Partial reps are never requested or recorded.
9.  There is no pause functionality.
10. The user can intentionally end a workout early.
11. Ending early requires confirmation.
12. Early ended workouts preserve completed rounds.
13. Early ended workouts appear in History.
14. Early ended workouts do not establish a Personal Best.
15. The app is silent during normal rounds.
16. Audio cues occur during the start countdown when Sound is enabled.
17. Audio cues occur during the final 10 seconds when Sound is enabled.
18. A distinct completion state occurs at zero.
19. No rounds can be added after zero.
20. Results correctly calculate all exercise totals.
21. Total reps equal rounds multiplied by 30.
22. Completed workouts are stored locally.
23. History survives application restart.
24. History displays date, rounds, and total reps.
25. History identifies early ended workouts.
26. A Personal Best is calculated from qualifying completed workouts.
27. Sound can be disabled in Settings.
28. Workout history can be cleared after confirmation.
29. Clearing history removes the Personal Best.
30. Clearing history does not reset the Sound preference.
31. The app requires no account.
32. Core workout functionality requires no backend.
33. The app can be installed as a PWA.
34. The cached application can run offline.
35. The visual design has a strong original spider inspired comic
    aesthetic.
36. No official Marvel or Spider Man assets are required.
37. The primary mobile experience is clear and usable during exercise.

## 39. Recommended implementation order

### Phase 1: Functional core

1.  App shell and routing
2.  Home screen
3.  Start countdown
4.  Accurate 20 minute timer
5.  Round tracking
6.  Manual end flow
7.  Results calculations

### Phase 2: Persistence

1.  IndexedDB data layer
2.  Workout saving
3.  History
4.  Personal Best
5.  Settings persistence
6.  Clear history flow

### Phase 3: PWA

1.  Manifest
2.  Icons
3.  Service worker
4.  Offline caching
5.  Installability validation
6.  Wake Lock progressive enhancement

### Phase 4: Visual system

1.  Comic inspired design tokens
2.  Typography
3.  Web pattern
4.  Halftone and panel treatments
5.  Exercise illustrations
6.  Button feedback
7.  Final countdown treatment
8.  Responsive refinement

### Phase 5: QA

Test at minimum:

-   Normal 20 minute completion
-   Multiple Round Complete presses
-   Zero round completion
-   Early end
-   Early end with zero rounds
-   Final 10 second countdown
-   Sound disabled
-   Reload during workout
-   Background and foreground transition
-   History persistence
-   Personal Best creation
-   Equal PB result
-   Non qualifying early result above current PB
-   Clear history
-   Offline launch
-   Installed PWA launch
-   Small mobile viewport
-   Reduced motion preference

## 40. Product decisions already made

These decisions should not be reopened during initial implementation
unless a technical blocker is discovered:

-   Workout duration is fixed at 20 minutes.
-   The workout is always 5 Pull Ups, 10 Push Ups, 15 Air Squats.
-   Only complete rounds are tracked.
-   Partial reps are ignored.
-   There is one Round Complete button.
-   There is no pause button.
-   The user can end a workout early.
-   Start sequence is 3, 2, 1, GO.
-   Final 10 seconds use audio cues.
-   There is otherwise no workout audio.
-   History is local only in the MVP.
-   History shows date, rounds, and total reps.
-   The application tracks a Personal Best.
-   No login is required.
-   No onboarding is required.
-   The application is an installable PWA.
-   History can be deleted from Settings.
-   The UI language is English.
-   The visual direction is red, deep navy, web motifs, and comic book
    styling.
-   Production design must avoid official logos and other protected
    franchise assets.
-   Round Complete is the dominant active workout control.

## 41. Key product principle for implementation

Do not turn this into a generic fitness application.

The constraint is the product:

> **5 Pull Ups. 10 Push Ups. 15 Air Squats. 20 Minutes. As Many Complete
> Rounds As Possible.**

Every implementation decision should preserve the speed, simplicity,
comparability, and identity created by that fixed format.
