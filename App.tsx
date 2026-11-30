import { useEffect } from 'react';
import { LevelDashboard } from './LevelDashboard';

export default function App() {
  useEffect(() => {
    if (window.location.pathname === '/') {
      window.history.replaceState(null, '', '/Lvl-Dashboard');
    }
  }, []);

  return <LevelDashboard />;
}
