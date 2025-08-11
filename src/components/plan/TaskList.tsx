import { useRef, KeyboardEvent } from 'react';
import { useSession } from '../../context/SessionContext';
import styles from './TaskList.module.css';

interface Task {
  id: string;
  content: string;
  cycles: number;
}

export function TaskList() {
  const { state, setTask, setTasks, setCycles } = useSession();
  const tasks = state.tasks as Task[];
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleTaskChange = (id: string, content: string) => {
    const newTasks = tasks.map(task => (task.id === id ? { ...task, content } : task));
    const isLastTask = tasks[tasks.length - 1]?.id === id;
    const hadNoContent = tasks.find(t => t.id === id)?.content === '';
    const nowHasContent = content.trim() !== '';
    if (isLastTask && hadNoContent && nowHasContent) {
      const newId = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now());
      newTasks.push({ id: newId, content: '', cycles: 1 });
      // defer focus to next tick after state update
      setTimeout(() => {
        inputRefs.current[newId]?.focus();
      }, 0);
    }
    setTasks(newTasks);
    const firstTask = newTasks.find(task => task.content.trim() !== '');
    setTask(firstTask?.content || '');
  };

  const handleCycleChange = (id: string, delta: number) => {
    const updated = tasks.map(task =>
      task.id === id
        ? { ...task, cycles: Math.max(1, Math.min(4, task.cycles + delta)) }
        : task
    );
    setTasks(updated);
    // If this is the active task in work mode, update session cycles too
    if (state.mode === 'work' && tasks[state.currentTaskIndex]?.id === id) {
      const newCycles = Math.max(1, Math.min(4, (tasks[state.currentTaskIndex].cycles || 1) + delta));
      setCycles(newCycles);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, taskId: string) => {
    const currentTaskIndex = tasks.findIndex(t => t.id === taskId);
    switch (e.key) {
      case 'ArrowUp':
        if (e.metaKey || e.ctrlKey) {
          e.preventDefault();
          handleCycleChange(taskId, 1);
        } else if (currentTaskIndex > 0) {
          e.preventDefault();
          const prevId = tasks[currentTaskIndex - 1].id;
          inputRefs.current[prevId]?.focus();
        }
        break;
      case 'ArrowDown':
        if (e.metaKey || e.ctrlKey) {
          e.preventDefault();
          handleCycleChange(taskId, -1);
        } else if (currentTaskIndex < tasks.length - 1) {
          e.preventDefault();
          const nextId = tasks[currentTaskIndex + 1].id;
          inputRefs.current[nextId]?.focus();
        }
        break;
      case 'Enter':
        e.preventDefault();
        {
          const newId = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now());
          const newTasks = [...tasks.slice(0, currentTaskIndex + 1), { id: newId, content: '', cycles: 1 }, ...tasks.slice(currentTaskIndex + 1)];
          setTasks(newTasks);
          setTimeout(() => inputRefs.current[newId]?.focus(), 0);
        }
        break;
      case 'Backspace': {
        const task = tasks[currentTaskIndex];
        if (e.currentTarget.selectionStart === 0 && task.content === '') {
          e.preventDefault();
          const newTasks = tasks.filter(t => t.id !== taskId);
          if (newTasks.length > 0) {
            const prevTask = newTasks[Math.max(0, currentTaskIndex - 1)];
            setTasks(newTasks);
            setTimeout(() => inputRefs.current[prevTask.id]?.focus(), 0);
          }
        }
        break;
      }
    }
  };

  return (
    <div className={styles.container}>
      {tasks
        .map((task, idx) => ({ task, idx }))
        .sort((a, b) => {
          if (state.mode !== 'work') return 0;
          const activeId = tasks[state.currentTaskIndex]?.id;
          if (a.task.id === activeId) return -1;
          if (b.task.id === activeId) return 1;
          return 0;
        })
        .map(({ task, idx }) => (
        <div
          key={task.id}
          className={`${styles.taskRow} ${state.mode === 'work' ? (idx === state.currentTaskIndex ? styles.pinned : styles.faded) : ''}`}
          onClick={() => inputRefs.current[task.id]?.focus()}
        >
          <input
            type="text"
            value={task.content}
            onChange={e => handleTaskChange(task.id, e.target.value)}
            onKeyDown={e => handleKeyDown(e, task.id)}
            placeholder="ADD TASK"
            className={styles.taskInput}
            ref={el => (inputRefs.current[task.id] = el)}
          />
          
          <div className={styles.cycleControls}>
            <span className={styles.cycleCount}>{task.cycles}x</span>
            <button
              className={styles.cycleButton}
              onClick={e => {
                e.stopPropagation();
                handleCycleChange(task.id, -1);
              }}
            >
              <span>-</span>
            </button>
            <button
              className={styles.cycleButton}
              onClick={e => {
                e.stopPropagation();
                handleCycleChange(task.id, 1);
              }}
            >
              <span>+</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
} 