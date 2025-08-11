import { useSession } from '../../context/SessionContext';
import styles from './StartButton.module.css';

export function StartButton() {
  const { startSession } = useSession();
  
  return (
    <button 
      className={styles.startButton}
      onClick={startSession}
    >
      <span className={styles.label}>START</span>
    </button>
  );
} 