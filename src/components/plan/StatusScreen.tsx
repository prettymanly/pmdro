import { useSession } from '../../context/SessionContext';
import styles from './StatusScreen.module.css';

export function StatusScreen() {
  const { state } = useSession();
  let content: JSX.Element | string = '';
  if (state.mode === 'plan') content = 'Planning...';
  else if (state.mode === 'break') content = 'Take a break...';
  else if (state.mode === 'work') content = `${state.task ?? ''}`;

  return (
    <div className={styles.container}>
      <div className={styles.text}>{content}</div>
      {state.mode === 'work' && (
        <div className={styles.meta}>{state.currentCycle}x</div>
      )}
    </div>
  );
}


