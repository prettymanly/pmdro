# Focus Neue Architecture

A clean, maintainable architecture for our minimalist Pomodoro timer, emphasizing separation of concerns and minimal state management.

## Directory Structure

```
src/
├── components/          # Reusable UI components
├── containers/          # Complex components with business logic
├── layout/             # Layout components and structure
├── hooks/              # Custom React hooks
├── styles/             # Global styles, themes, and CSS
├── utils/              # Helper functions and utilities
├── context/            # React context providers
├── assets/             # Images, fonts, and static files
├── App.tsx             # Root application component
└── main.tsx            # Application entry point
```

## Architecture Principles

### 1. Separation of Concerns
- UI components are purely presentational
- Business logic lives in hooks and containers
- Global state managed via context
- Styles isolated in CSS modules

### 2. Minimal State Management
- Context used only for essential global state
- Props for component-specific state
- Local state for UI interactions
- No external state management library needed

### 3. Atomic Design
- Components built from smallest to largest
- Shared elements in components/
- Page-specific elements in containers/
- Layouts handle structure and spacing

### 4. Composability
- Components accept children when possible
- Props for configuration
- Render props for complex interactions
- Higher-order components when needed

### 5. Theme Isolation
- Theme variables in CSS custom properties
- Theme switching via context
- Component-specific themes via CSS modules
- Dark/Light/Graphite mode support

### 6. Animation Strategy
- CSS transitions for simple animations
- React Spring for complex animations
- Animation logic separated in hooks
- Performance-optimized rendering

## Core State Management

### SessionContext
```typescript
interface SessionState {
  mode: 'plan' | 'work' | 'break';
  duration: number;
  task?: string;
  cyclesRemaining: number;
  isPaused: boolean;
  timeLeft: number;
}
```

### Timer Synchronization
1. `usePomodoroTimer` manages countdown logic
2. Timer updates propagate through context
3. `useGlassFillAnimation` syncs with timer
4. State transitions trigger mode changes

## Theme System

### 1. Typography
```css
/* styles/typography.css */
:root {
  --font-primary: 'Inter', system-ui;
  --font-mono: 'JetBrains Mono', monospace;
  --type-display: 6rem;
  --type-title: 2rem;
  --type-body: 1rem;
}
```

### 2. Colors
```css
/* styles/theme.css */
[data-theme="light"] {
  --color-background: #ffffff;
  --color-text: #1a1a1a;
  --color-accent: #007AFF;
}

[data-theme="dark"] {
  --color-background: #1a1a1a;
  --color-text: #ffffff;
  --color-accent: #0A84FF;
}

[data-theme="graphite"] {
  --color-background: #2C2C2C;
  --color-text: #E5E5E5;
  --color-accent: #64D2FF;
}
```

## Future Enhancements

### Phase 1 (Post-MVP)
- Session history persistence
- Ambient audio integration
- PWA installation support
- Desktop widget mode

### Phase 2
- Cloud sync
- Multiple timers
- Custom presets
- Statistics and insights

## Performance Considerations

1. **Render Optimization**
   - React.memo for pure components
   - useMemo for expensive calculations
   - useCallback for event handlers
   - Virtual DOM reconciliation

2. **Animation Performance**
   - GPU-accelerated properties
   - RequestAnimationFrame for smooth timing
   - Debounced window events
   - Composition layers optimization

3. **Asset Loading**
   - Font loading optimization
   - Image lazy loading
   - Code splitting
   - Dynamic imports

## Development Guidelines

1. **Code Style**
   - TypeScript for type safety
   - ESLint + Prettier configuration
   - Consistent component structure
   - Documentation requirements

2. **Testing Strategy**
   - Jest for unit tests
   - React Testing Library
   - E2E with Cypress
   - Visual regression testing

3. **Git Workflow**
   - Feature branches
   - Conventional commits
   - Pull request templates
   - CI/CD integration 