import QuizGame from '../../features/quiz/components/QuizGame';
import './game.scss';

export default function Game({ onComplete }) {
  return (
    <main className="game-page">
      <QuizGame onComplete={onComplete} />
    </main>
  );
}
