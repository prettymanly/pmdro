import { useMemo } from 'react';
import { useSession, TimerPreset } from '../../context/SessionContext';
import styles from './TimerPresetDial.module.css';

const OPTIONS: TimerPreset[] = [5, 15, 25];

export function TimerPresetDial() {
  const { state, setDuration, setShortMinutes } = useSession() as any;

  const angle = useMemo(() => {
    const idx = OPTIONS.indexOf(state.mode === 'break' ? state.breakSettings.shortMinutes as TimerPreset : state.duration);
    const step = 360 / OPTIONS.length;
    return idx >= 0 ? idx * step : 0;
  }, [state.mode, state.duration, state.breakSettings.shortMinutes]);

  const setTo = (value: TimerPreset) => {
    if (state.mode === 'break') {
      setShortMinutes(value);
    } else {
      setDuration(value);
    }
  };

  const step = 360 / OPTIONS.length;

  return (
    <div className={styles.container}>
      <div className={styles.dial} style={{ transform: `rotate(${angle}deg)` }}>
        {OPTIONS.map((opt, i) => {
          const rotation = step * i;
          const isActive = (state.mode === 'break' ? state.breakSettings.shortMinutes : state.duration) === opt;
          return (
            <button
              key={opt}
              className={`${styles.mark} ${isActive ? styles.active : ''}`}
              style={{ transform: `rotate(${rotation}deg)` }}
              onClick={() => setTo(opt)}
              aria-pressed={isActive}
            >
              <span
                className={styles.label}
                style={{ transform: `rotate(-${rotation + angle}deg)` }}
              >
                {opt}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}


