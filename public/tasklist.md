### Done

- Core bug: correct start-session task index
- Single source of truth for tasks (moved to `SessionContext`)
- Persistence to `localStorage` and hydration on load
- Keyboard UX: Enter inserts new row; Up/Down moves focus; Cmd/Ctrl + Arrow adjusts cycles
- Focus handling: inputs use refs; new rows auto-focus
- IDs: use `crypto.randomUUID()` when available (fallback to timestamp)

### Remaining (ordered with dependencies)

- **Accessibility (no deps)**
  - Add aria-labels/aria-live where appropriate for “+” and “−” buttons and task inputs.
  - Ensure focus-visible styles meet contrast and keyboard users can operate all controls.

- **Deletion and empty-row handling (no deps)**
  - Prevent stray empty rows in the middle; clean on blur.
  - Allow clearing all tasks in one action.

- **Reordering (depends on context as single source: done)**
  - Keyboard reordering (Option+Arrow) with focus retention.
  - Optional: drag-and-drop (e.g., `@dnd-kit/core`).

- **Planning feedback (depends on context tasks)**
  - Show total planned time = sum(non-empty tasks × cycles × current duration).

- **Work mode validation and UX (depends on correct start index: done)**
  - Verify cycle → break → next task transitions across all edge cases.
  - Ensure `currentTaskIndex` increments correctly; “next task” works mid-session.
  - Display current task and cycle consistently; progress bar position and timing.
  - Decide behavior when editing tasks during work mode (lock vs. allow with warnings).
  - Ensure end/reset returns cleanly to plan mode and clears timers.
  - Optional: persist session state (mode/timeLeft) for refresh resilience.

- **Break Mode (REST) — UX + Logic (depends on session flow basics)**
  - Plan Mode configuration (compact row below `TimerControls`):
    - “Breaks: Auto” toggle (persist to localStorage).
    - Short break duration chip (3–10m, default 5m) with +/- micro-controls.
    - Long break toggle “Long after 4” with duration chip (10–25m, default 15m) and cadence (every N cycles, default 4).
  - SessionContext enhancements:
    - Add `breakSettings` to state: `{ autoEnabled, shortMinutes, longMinutes, longEveryNCycles }`.
    - Auto-start break after each focus; select short vs. long based on cadence.
    - Add `extendBreakBy(minutes)` action with cap (e.g., max +10 total).
    - Implement `skipBreak()` to immediately start next focus with correct `timeLeft`.
    - Honor `prefers-reduced-motion` for progress smoothing.
  - Break UI (during break):
    - Mode-aware timer display with label “BREAK”, calm accent color, same large type.
    - Reuse counter line with 5-minute ticks; keep first/last ticks hidden; smooth left→right marker.
    - Controls: Primary “Skip Break”, Secondary “+5 MIN”.
    - Keyboard: Space/Enter → Skip, ArrowUp → +5.
    - Show “Next: {task} (cycle x/y)” context line.
  - Accessibility:
    - `aria-live="polite"` announcements on mode switch (break started, focus starting).
    - Manage focus on entering/exiting break; visible focus rings.
  - Optional notifications:
    - Web Notifications: “Break started” and “Focus starting” with permission gate.
  - Tests:
    - Auto-selection of short vs. long break per cadence.
    - Extend and skip actions update state and timing correctly.
    - Long-break cadence after N cycles.
    - rAF-smoothing produces monotonic progress without drift.

- **Work mode task list behavior**
  - Show task list in work mode; pin active task to top, fade others.
  - Allow +/- cycles on the active task while in work mode.

- **Anamorphic press animations**
  - Add pressed-state transform to all primary/secondary buttons.

- **Theme control**
  - Replace dropdown with minimalist light/dark toggle using existing design language.

- **Data import/export (depends on context tasks)**
  - Import from `/public/tasklist.md` on demand to seed tasks.
  - Export current tasks to Markdown to keep parity with localStorage content.

- **Tests and polish**
  - Unit tests for startSession index selection and nextTask transitions.
  - Refine hover/focus styles for accessibility.
