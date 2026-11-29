import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { AppProvider } from './context/AppContext';
import { GameProvider } from './context/GameContext';
import { GameOverPage } from './pages/GameOverPage';
import { GameplayPage } from './pages/GameplayPage';
import { LandingPage } from './pages/LandingPage';
import { SetupPage } from './pages/SetupPage';

export function App() {
  return (
    <HashRouter>
      <AppProvider>
        <GameProvider>
          <AppShell>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/setup" element={<SetupPage />} />
              <Route path="/play" element={<GameplayPage />} />
              <Route path="/gameover" element={<GameOverPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </GameProvider>
      </AppProvider>
    </HashRouter>
  );
}

export default App;
