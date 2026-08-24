import { lazy, Suspense, useState } from 'react';
import Home from '../pages/Home/Home';
import Result from '../pages/Result/Result';
import './app.scss';

// Lazy-loaded so Phaser (~1.5 MB) stays out of the initial bundle
const Game = lazy(() => import('../pages/Game/Game'));

export default function App() {
  const [screen, setScreen] = useState('home'); // 'home' | 'game' | 'result'
  const [result, setResult] = useState(null);

  const startGame = () => {
    setResult(null);
    setScreen('game');
  };

  const finishGame = (gameResult) => {
    setResult(gameResult);
    setScreen('result');
  };

  const goHome = () => setScreen('home');

  return (
    <div className="app">
      {screen === 'home' && <Home onStart={startGame} />}
      {screen === 'game' && (
        <Suspense fallback={<div className="app__loading">Loading quiz…</div>}>
          <Game onComplete={finishGame} />
        </Suspense>
      )}
      {screen === 'result' && result && (
        <Result result={result} onPlayAgain={startGame} onHome={goHome} />
      )}
    </div>
  );
}
