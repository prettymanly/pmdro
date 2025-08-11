import { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';

export type SessionMode = 'plan' | 'work' | 'break';
export type TimerPreset = 5 | 15 | 25;

interface SessionState {
  mode: SessionMode;
  duration: TimerPreset;
  task?: string;
  cycles: number;
  currentCycle: number;
  isPaused: boolean;
  timeLeft: number;
  tasks: Array<{ id: string; content: string; cycles: number }>;
  currentTaskIndex: number;
  breakSettings: {
    autoEnabled: boolean;
    shortMinutes: number;
    longMinutes: number;
    longEveryNCycles: number;
  };
  breakInitialSeconds: number; // base break length when the break started
  breakTotalSeconds: number;   // total break length including extensions
}

interface SessionContextType {
  state: SessionState;
  setDuration: (duration: TimerPreset) => void;
  setTask: (task: string) => void;
  setCycles: (cycles: number) => void;
  startSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  endSession: () => void;
  nextTask: () => void;
  setTasks: (tasks: Array<{ id: string; content: string; cycles: number }>) => void;
  setBreakAutoEnabled: (enabled: boolean) => void;
  setShortMinutes: (minutes: number) => void;
  setLongMinutes: (minutes: number) => void;
  setLongEveryNCycles: (n: number) => void;
  extendBreakBy: (minutes: number) => void;
  skipBreak: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({
    mode: 'plan',
    duration: 25,
    cycles: 1,
    currentCycle: 0,
    isPaused: false,
    timeLeft: 0,
    tasks: [],
    currentTaskIndex: 0,
    breakSettings: {
      autoEnabled: true,
      shortMinutes: 5,
      longMinutes: 15,
      longEveryNCycles: 4,
    },
    breakInitialSeconds: 0,
    breakTotalSeconds: 0,
  });

  // Hydrate tasks from localStorage on first load (no markdown seeding)
  useEffect(() => {
    const persisted = window.localStorage.getItem('focus.tasks');
    const persistedBreaks = window.localStorage.getItem('focus.breakSettings');
    const migrationFlag = window.localStorage.getItem('focus.migratedTasksV2');
    if (persisted) {
      try {
        const tasks = JSON.parse(persisted) as Array<{ id: string; content: string; cycles: number }>;
        // One-time migration to clear previously seeded markdown tasks
        if (!migrationFlag) {
          const cleared = [{ id: '1', content: '', cycles: 1 }];
          setState(prev => ({ ...prev, tasks: cleared }));
          window.localStorage.setItem('focus.tasks', JSON.stringify(cleared));
          window.localStorage.setItem('focus.migratedTasksV2', '1');
        } else {
          setState(prev => ({
            ...prev,
            tasks: tasks.length > 0 ? tasks : [{ id: '1', content: '', cycles: 1 }],
          }));
        }
      } catch {
        // ignore parse errors and fall back to fetch
      }
    }
    if (persistedBreaks) {
      try {
        const breaks = JSON.parse(persistedBreaks) as SessionState['breakSettings'];
        setState(prev => ({ ...prev, breakSettings: { ...prev.breakSettings, ...breaks } }));
      } catch { /* ignore */ }
    }
  }, []);

  // Persist tasks to localStorage when they change
  useEffect(() => {
    try {
      window.localStorage.setItem('focus.tasks', JSON.stringify(state.tasks));
    } catch {
      // ignore
    }
  }, [state.tasks]);

  // Persist break settings
  useEffect(() => {
    try {
      window.localStorage.setItem('focus.breakSettings', JSON.stringify(state.breakSettings));
    } catch {
      // ignore
    }
  }, [state.breakSettings]);
  
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (state.mode === 'work' && !state.isPaused && state.timeLeft > 0) {
      intervalRef.current = window.setInterval(() => {
        setState(prev => {
          const newTimeLeft = prev.timeLeft - 1;
          
          if (newTimeLeft <= 0) {
            if (prev.currentCycle < prev.cycles) {
              const isLong = prev.breakSettings.autoEnabled && ((prev.currentCycle + 1) % prev.breakSettings.longEveryNCycles === 0);
              const minutes = isLong ? prev.breakSettings.longMinutes : prev.breakSettings.shortMinutes;
              const seconds = minutes * 60;
              return {
                ...prev,
                mode: 'break',
                currentCycle: prev.currentCycle + 1,
                timeLeft: seconds,
                breakInitialSeconds: seconds,
                breakTotalSeconds: seconds,
              };
            } else {
              const nextTaskIdx = prev.currentTaskIndex + 1;
              if (nextTaskIdx < prev.tasks.length) {
                const nextTask = prev.tasks[nextTaskIdx];
                return {
                  ...prev,
                  currentTaskIndex: nextTaskIdx,
                  task: nextTask.content,
                  cycles: nextTask.cycles,
                  currentCycle: 1,
                  timeLeft: prev.duration * 60,
                };
              } else {
                return {
                  ...prev,
                  mode: 'plan',
                  currentCycle: 0,
                  timeLeft: 0,
                };
              }
            }
          }
          
          return { ...prev, timeLeft: newTimeLeft };
        });
      }, 1000);
    } else if (state.mode === 'break' && !state.isPaused && state.timeLeft > 0) {
      intervalRef.current = window.setInterval(() => {
        setState(prev => {
          const newTimeLeft = prev.timeLeft - 1;
          
          if (newTimeLeft <= 0) {
            return {
              ...prev,
              mode: 'work',
              timeLeft: prev.duration * 60,
              breakInitialSeconds: 0,
              breakTotalSeconds: 0,
            };
          }
          
          return { ...prev, timeLeft: newTimeLeft };
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [state.mode, state.isPaused, state.timeLeft, state.duration]);

  const setDuration = (duration: TimerPreset) => {
    setState(prev => ({ ...prev, duration }));
  };

  const setTask = (task: string) => {
    setState(prev => ({ ...prev, task }));
  };

  const setCycles = (cycles: number) => {
    setState(prev => ({ ...prev, cycles: Math.max(1, Math.min(4, cycles)) }));
  };

  const setTasks = (tasks: Array<{ id: string; content: string; cycles: number }>) => {
    const next = tasks.length > 0 ? tasks : [{ id: '1', content: '', cycles: 1 }];
    setState(prev => ({ ...prev, tasks: next }));
  };

  const setBreakAutoEnabled = (enabled: boolean) => {
    setState(prev => ({ ...prev, breakSettings: { ...prev.breakSettings, autoEnabled: enabled } }));
  };

  const setShortMinutes = (minutes: number) => {
    const clamped = Math.min(10, Math.max(3, Math.round(minutes)));
    setState(prev => ({ ...prev, breakSettings: { ...prev.breakSettings, shortMinutes: clamped } }));
  };

  const setLongMinutes = (minutes: number) => {
    const clamped = Math.min(25, Math.max(10, Math.round(minutes)));
    setState(prev => ({ ...prev, breakSettings: { ...prev.breakSettings, longMinutes: clamped } }));
  };

  const setLongEveryNCycles = (n: number) => {
    const clamped = Math.min(6, Math.max(2, Math.round(n)));
    setState(prev => ({ ...prev, breakSettings: { ...prev.breakSettings, longEveryNCycles: clamped } }));
  };

  const startSession = () => {
    setState(prev => {
      const firstIndex = prev.tasks.findIndex(t => t.content.trim() !== '');
      if (firstIndex !== -1) {
        const firstTask = prev.tasks[firstIndex];
        return {
          ...prev,
          mode: 'work',
          currentCycle: 1,
          timeLeft: prev.duration * 60,
          isPaused: false,
          task: firstTask.content,
          cycles: firstTask.cycles,
          currentTaskIndex: firstIndex,
        };
      }
      return prev;
    });
  };

  const pauseSession = () => {
    setState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  };

  const resumeSession = () => {
    setState(prev => ({ ...prev, isPaused: false }));
  };

  const nextTask = () => {
    setState(prev => {
      const nextIdx = prev.currentTaskIndex + 1;
      if (nextIdx < prev.tasks.length) {
        const nextTask = prev.tasks[nextIdx];
        return {
          ...prev,
          currentTaskIndex: nextIdx,
          task: nextTask.content,
          cycles: nextTask.cycles,
          currentCycle: 1,
          timeLeft: prev.duration * 60,
          mode: 'work',
          isPaused: false,
          breakInitialSeconds: 0,
          breakTotalSeconds: 0,
        };
      }
      return {
        ...prev,
        mode: 'plan',
        currentCycle: 0,
        timeLeft: 0,
        isPaused: false,
        breakInitialSeconds: 0,
        breakTotalSeconds: 0,
      };
    });
  };

  const extendBreakBy = (minutes: number) => {
    setState(prev => {
      if (prev.mode !== 'break') return prev;
      const maxExtra = 10 * 60; // cap +10 min total extension
      const requestedExtra = minutes * 60;
      const extraUsed = Math.min(requestedExtra, Math.max(0, prev.breakInitialSeconds + maxExtra - prev.breakTotalSeconds));
      if (extraUsed <= 0) return prev;
      return {
        ...prev,
        timeLeft: prev.timeLeft + extraUsed,
        breakTotalSeconds: prev.breakTotalSeconds + extraUsed,
        isPaused: false,
      };
    });
  };

  const skipBreak = () => {
    setState(prev => {
      if (prev.mode !== 'break') return prev;
      return { ...prev, mode: 'work', timeLeft: prev.duration * 60, isPaused: false, breakInitialSeconds: 0, breakTotalSeconds: 0 };
    });
  };

  // removed unused setBreakMinutesNow helper

  const endSession = () => {
    setState(prev => ({
      ...prev,
      mode: 'plan',
      currentCycle: 0,
      timeLeft: 0,
      isPaused: false,
      currentTaskIndex: 0,
    }));
  };

  return (
    <SessionContext.Provider
      value={{
        state,
        setDuration,
        setTask,
        setCycles,
        startSession,
        pauseSession,
        resumeSession,
        endSession,
        nextTask,
        setTasks,
        setBreakAutoEnabled,
        setShortMinutes,
        setLongMinutes,
        setLongEveryNCycles,
        extendBreakBy,
        skipBreak,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
} 