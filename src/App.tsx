import { useState } from 'react';
import { SessionProvider } from './context/SessionContext';
import { PlanMode } from './containers/PlanMode';
import './styles/fonts.css';
import './styles/typography.css';
import './styles/theme.css';
import './styles/global.css';
import './styles/app.css';

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  return (
    <SessionProvider>
      <div className="app" data-theme={theme}>
        <div className="noise" />
        <div className="app-container">
          {/* Theme switcher: minimalist light/dark toggle */}
          <button
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="theme-toggle"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          >
            <span className="toggle-knob" />
          </button>

          {/* Main content */}
          <main className="main-content">
            <PlanMode />
          </main>
        </div>
      </div>
    </SessionProvider>
  );
}

export default App;
