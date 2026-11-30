import { useEffect } from 'react';
import { LevelDashboard } from './pages/LevelDashboard/LevelDashboard';

export default function App() {
  useEffect(() => {
    // Support /Lvl-Dashboard cleanly without breaking root preview
    if (window.location.pathname === '/') {
      window.history.replaceState(null, '', '/Lvl-Dashboard');
    }
  }, []);

  return <LevelDashboard />;
}
