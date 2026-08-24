export default function QuizHeader({ current, total, score }) {
  return (
    <header className="quiz-header">
      <div className="quiz-header__brand">
        D&amp;I <span>Challenge</span>
      </div>
      <div className="quiz-header__counter">
        Question <strong>{current}</strong> of {total}
      </div>
      <div className="quiz-header__score">
        Score <strong>{score}</strong>
      </div>
    </header>
  );
}
