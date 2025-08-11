import { useSession } from '../../context/SessionContext';
import styles from './BreakControls.module.css';

export function BreakControls() {
  const { extendBreakBy, skipBreak } = useSession();

  return (
    <div className={styles.container}>
      <button className={styles.primary} onClick={() => skipBreak()}>
        <span className={styles.label}>Skip Break</span>
      </button>
      <button className={styles.secondary} onClick={() => extendBreakBy(5)}>
        <span className={styles.label}>+5 MIN</span>
      </button>
    </div>
  );
}


