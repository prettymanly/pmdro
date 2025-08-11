import { useEffect, useRef, useState } from 'react';
import { useSession } from '../context/SessionContext';
import { TaskList } from '../components/plan/TaskList';
import { TimerControls } from '../components/plan/TimerControls';
import { BreakControls } from '../components/plan/BreakControls';
import { TimerPresetDial } from '../components/plan/TimerPresetDial';
import { StatusScreen } from '../components/plan/StatusScreen';
import { Logo } from '../components/layout/Logo';
import styles from './PlanMode.module.css';

export function PlanMode() {
  const { state } = useSession();
  const [visualRatio, setVisualRatio] = useState(0);
  const lastTimeLeftChangeAtRef = useRef<number>(performance.now());
  const rafRef = useRef<number | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  //
  
  const displayTime = state.mode === 'plan' 
    ? `${state.duration}:00`
    : formatTime(state.timeLeft);
  
  // Smooth visual progress using rAF to interpolate between 1s ticks
  useEffect(() => {
    // whenever timeLeft changes (once per second), remember boundary time
    lastTimeLeftChangeAtRef.current = performance.now();
  }, [state.timeLeft]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handle = () => setPrefersReducedMotion(mq.matches);
    handle();
    mq.addEventListener?.('change', handle);
    return () => mq.removeEventListener?.('change', handle);
  }, []);

  useEffect(() => {
    const animate = () => {
      const totalTimeSeconds = state.mode === 'work' ? state.duration * 60 : 5 * 60;
      if (state.mode === 'plan' || totalTimeSeconds <= 0) {
        setVisualRatio(0);
      } else {
        const now = performance.now();
        const dtSeconds = Math.min(1, Math.max(0, (now - lastTimeLeftChangeAtRef.current) / 1000));
        // Interpolate between discrete seconds for smoother movement
        const interpolatedTimeLeft = state.timeLeft - dtSeconds;
        const clampedTimeLeft = Math.max(0, Math.min(totalTimeSeconds, interpolatedTimeLeft));
        const ratio = (totalTimeSeconds - clampedTimeLeft) / totalTimeSeconds;
        setVisualRatio(ratio);
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    if (prefersReducedMotion) {
      const totalTimeSeconds = state.mode === 'work' ? state.duration * 60 : state.mode === 'break' ? (state.breakTotalSeconds || state.timeLeft) : 0;
      const ratio = totalTimeSeconds > 0 ? (totalTimeSeconds - state.timeLeft) / totalTimeSeconds : 0;
      setVisualRatio(Math.max(0, Math.min(1, ratio)));
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      };
    }
    if ((state.mode === 'work' || state.mode === 'break') && !state.isPaused) {
      rafRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [state.mode, state.isPaused, state.duration, state.timeLeft, prefersReducedMotion, state.breakTotalSeconds]);

  const effectiveRatio = state.mode === 'plan' ? 0 : visualRatio;
  const progressLeft = `calc(40px + (100% - 80px) * ${effectiveRatio})`;
  const currentTotalMinutes = state.mode === 'break'
    ? Math.round((state.breakTotalSeconds || state.timeLeft) / 60)
    : state.duration;
  const tickCount = Math.max(2, Math.floor(currentTotalMinutes / 5) + 1); // 5-minute increments across current duration
  
  return (
    <div className={styles.container}>
      <Logo />
      
      {/* Timer Section */}
      <div className={styles.timerSection}>
        <div className={styles.timerDisplay}>
          <div 
            className={styles.progressBar} 
            style={{ 
              left: progressLeft,
              transition: 'none',
              background: state.mode === 'break' ? 'var(--color-break-accent)' : '#FF0000'
            }}
          />
          <div className={styles.time}>{displayTime}</div>
          {(state.mode === 'work' || state.mode === 'break') && (
            <div className={styles.modeLabel} aria-hidden>
              {state.mode === 'break' ? 'BREAK' : 'FOCUS'}
            </div>
          )}
          <div className={styles.counterLine}>
            {Array.from({ length: tickCount }).map((_, i) => (
              <div key={i} className={styles.counterSegment} />
            ))}
          </div>
          {state.mode === 'work' && state.task && null}
        </div>
        
        {/* Timer Controls */}
        {state.mode === 'break' ? <BreakControls /> : <TimerControls />}
        <TimerPresetDial />
      </div>

      <StatusScreen />


      {/* Paper feed wrapper and task list */}
      <div className={styles.paperFeedWrapper}>
        <div className={styles.feedSlot} />
        <div className={styles.paperSheet}>
          <div className={styles.taskSection}>
            <TaskList />
          </div>
        </div>
      </div>
    </div>
  );
} 