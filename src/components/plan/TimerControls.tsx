import { useSession } from '../../context/SessionContext';
import styles from './TimerControls.module.css';

export function TimerControls() {
  const { state, startSession, pauseSession, nextTask } = useSession();
  
  const handleStart = () => {
    if (state.mode === 'plan') {
      startSession();
    } else if (state.isPaused) {
      pauseSession();
    }
  };
  
  const buttonLabel = state.mode === 'plan' 
    ? 'START' 
    : state.isPaused 
      ? 'RESUME' 
      : 'START';
  
  return (
    <div className={styles.container}>
      <button 
        className={styles.startButton}
        onClick={handleStart}
      >
        <span className={styles.label}>{buttonLabel}</span>
      </button>
      
      <button 
        className={styles.greyButton}
        onClick={pauseSession}
        disabled={state.mode === 'plan'}
      >
        <div className={styles.pauseIcon}>
          <div className={styles.pauseBar}></div>
          <div className={styles.pauseBar}></div>
        </div>
      </button>
      
      <button 
        className={styles.greyButton}
        onClick={nextTask}
        disabled={state.mode === 'plan'}
      >
        <div className={styles.nextIcon}>
          <div className={styles.nextArrow}></div>
          <div className={styles.nextArrow}></div>
        </div>
      </button>
    </div>
  );
}