import { useEffect, useState } from 'react';
import { getPerformanceMessage } from '../../features/quiz/utils/quizUtils';
import './result.scss';

const RING_RADIUS = 82;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const CONFETTI_COLORS = ['#F4C95D', '#F3B5D8', '#7B3FC6', '#62B78A', '#FFFFFF'];

/** Animates a number from 0 to `target` with an ease-out curve. */
function useCountUp(target, duration = 1200, delay = 400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    let startTime;
    const timer = setTimeout(() => {
      const step = (now) => {
        if (startTime === undefined) startTime = now;
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(target * eased));
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, delay);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [target, duration, delay]);

  return value;
}

function makeConfettiPieces() {
  return [...Array(60)].map((_, i) => ({
    id: i,
    style: {
      left: `${Math.random() * 100}%`,
      background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      animationDelay: `${Math.random() * 2.4}s`,
      animationDuration: `${2.6 + Math.random() * 2}s`,
      width: `${6 + Math.random() * 6}px`,
      height: `${10 + Math.random() * 8}px`,
    },
  }));
}

function Confetti() {
  // Lazy initializer: pieces are randomized once per mount
  const [pieces] = useState(makeConfettiPieces);

  return (
    <div className="result__confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span key={piece.id} style={piece.style} />
      ))}
    </div>
  );
}

export default function Result({ result, onPlayAgain, onHome }) {
  const { score, maxScore, correctAnswers, incorrectAnswers, totalQuestions, percentage } = result;
  const displayScore = useCountUp(score);
  const displayPercent = useCountUp(percentage);
  const [ringFilled, setRingFilled] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRingFilled(true), 350);
    return () => clearTimeout(timer);
  }, []);

  const ringOffset = ringFilled
    ? RING_CIRCUMFERENCE * (1 - percentage / 100)
    : RING_CIRCUMFERENCE;

  return (
    <main className="result">
      {percentage >= 75 && <Confetti />}

      <section className="result__card">
        <h1 className="result__heading">Quiz Complete!</h1>

        <div className="result__ring">
          <svg viewBox="0 0 200 200" role="img" aria-label={`You scored ${percentage} percent`}>
            <circle className="result__ring-track" cx="100" cy="100" r={RING_RADIUS} />
            <circle
              className="result__ring-fill"
              cx="100"
              cy="100"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <div className="result__ring-center">
            <strong>{displayPercent}%</strong>
            <span>accuracy</span>
          </div>
        </div>

        <p className="result__score">
          {displayScore}
          <span> / {maxScore}</span>
        </p>

        <div className="result__stats">
          <span className="result__chip result__chip--correct">
            ✓ {correctAnswers} / {totalQuestions} Correct
          </span>
          <span className="result__chip result__chip--incorrect">✕ {incorrectAnswers} Incorrect</span>
        </div>

        <p className="result__message">{getPerformanceMessage(percentage)}</p>

        <div className="result__actions">
          <button type="button" className="btn btn--primary" onClick={onPlayAgain}>
            Play Again
          </button>
          <button type="button" className="btn btn--ghost" onClick={onHome}>
            Back to Home
          </button>
        </div>
      </section>
    </main>
  );
}
