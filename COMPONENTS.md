# Focus Neue Components

A clean breakdown of UI and logic components for our minimalist Pomodoro app, organized by mode and function.

## Component Overview

### Layout Components

| Component | Description |
|-----------|-------------|
| `AppLayout` | Wraps all screens, handles responsive margins and theme logic |
| `ModeManager` | Controls whether app is in Plan Mode or Work Mode |
| `ThemeProvider` | Applies light/dark/graphite themes and stores preference |

## 1. Plan Mode Components

| Component | Purpose |
|-----------|----------|
| `TimerPresetSelector` | Horizontal preset list (25, 35, 50) — one tap to select |
| `CustomTimerDial` | Modal or inline dial UI for custom time (hidden in MVP if unnecessary) |
| `TaskInput` | Optional single-task field with placeholder text |
| `CycleSelector` | Toggle for 1–4 Pomodoro cycles (+ / – or stepper buttons) |
| `SessionSummary` | Displays planned end time and number of breaks |
| `StartButton` | Large primary button that transitions to Work Mode |

## 2. Work Mode Components

| Component | Purpose |
|-----------|----------|
| `TimerDisplay` | Huge timer, center-aligned (primary type element) |
| `TaskLabel` | Optional task, smaller text under timer |
| `GlassFillBackground` | Animated background element (reverse progress fill) |
| `InteractionOverlay` | Invisible layer for detecting pause, resume, end gestures |

## 3. Shared UI Elements

| Component | Purpose |
|-----------|----------|
| `ThemeToggle` | Light/Dark/Graphite switcher (placed in corner or Plan Mode) |
| `AppTransition` | Handles transitions between Plan ↔ Work Modes |
| `TypographySystem` | Applies consistent font sizes, line heights, letter spacing |

## 4. Logic / Utility Modules

| Module | Purpose |
|--------|----------|
| `usePomodoroTimer` | Custom hook for timer countdown, session flow, pause/resume logic |
| `useSessionPlanner` | Stores current duration, cycles, task, start time, end time calc |
| `useTheme` | Manages theme state and persistence |
| `useGlassFillAnimation` | Controls background fill animation synced with timer progress |

## Pomodoro Session Flow

```mermaid
graph TD
    A[Plan Mode] --> B[Set Duration]
    B --> C[Set Cycles]
    C --> D[Optional Task]
    D --> E[Start]
    E --> F[Work Mode]
    F --> G[Pomodoro 1]
    G --> H[Break 1]
    H --> I[Pomodoro 2]
    I --> J[...]
    J --> K[Pomodoro x]
    K --> L[Session Complete]
    L --> A
```

## Component Directory Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   ├── ModeManager.tsx
│   │   └── ThemeProvider.tsx
│   ├── plan/
│   │   ├── TimerPresetSelector.tsx
│   │   ├── CustomTimerDial.tsx
│   │   ├── TaskInput.tsx
│   │   ├── CycleSelector.tsx
│   │   ├── SessionSummary.tsx
│   │   └── StartButton.tsx
│   ├── work/
│   │   ├── TimerDisplay.tsx
│   │   ├── TaskLabel.tsx
│   │   ├── GlassFillBackground.tsx
│   │   └── InteractionOverlay.tsx
│   └── shared/
│       ├── ThemeToggle.tsx
│       ├── AppTransition.tsx
│       └── TypographySystem.tsx
└── hooks/
    ├── usePomodoroTimer.ts
    ├── useSessionPlanner.ts
    ├── useTheme.ts
    └── useGlassFillAnimation.ts
``` 