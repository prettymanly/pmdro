import { useSession, TimerPreset } from '../../context/SessionContext';
import styles from './TimerPresetSelector.module.css';

const PRESETS: TimerPreset[] = [5, 15, 25];

export function TimerPresetSelector() {
  const { state, setDuration } = useSession();
  
  return (
    <div className={styles.container}>
      {PRESETS.map(preset => (
        <button
          key={preset}
          className={`${styles.preset} ${state.duration === preset ? styles.active : ''}`}
          onClick={() => setDuration(preset)}
        >
          <span className={styles.time}>{preset}</span>
          <span className={styles.unit}>min</span>
        </button>
      ))}
    </div>
  );
} 