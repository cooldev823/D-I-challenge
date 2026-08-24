import { TOTAL_QUESTIONS, MAX_SCORE } from '../../features/quiz/utils/quizUtils';
import './home.scss';

const HOW_TO_PLAY = [
  `You will be asked ${TOTAL_QUESTIONS} D&I-related questions.`,
  'Select the answer you think is correct.',
  'Each question has only one correct answer.',
  'Complete all questions to see your final score.',
  `Try to achieve the highest score — ${MAX_SCORE} points!`,
];

export default function Home({ onStart }) {
  return (
    <main className="home">
      <div className="home__decor" aria-hidden="true">
        <span className="home__blob home__blob--1" />
        <span className="home__blob home__blob--2" />
        <span className="home__blob home__blob--3" />
        <span className="home__ring" />
        {[...Array(10)].map((_, i) => (
          <span key={i} className={`home__spark home__spark--${i + 1}`} />
        ))}
      </div>

      <div className="home__content">
        <section className="home__hero">
          <span className="home__badge">Interactive Learning Game</span>
          <h1 className="home__title">
            D&amp;I <span>Challenge</span>
          </h1>
          <p className="home__subtitle">
            Test your knowledge. Celebrate diversity. Build inclusion.
          </p>

          <button type="button" className="btn btn--primary home__start" onClick={onStart}>
            Start Quiz
          </button>

          <ul className="home__stats">
            <li>
              <strong>{TOTAL_QUESTIONS}</strong>
              <span>Questions</span>
            </li>
            <li>
              <strong>MCQ</strong>
              <span>Multiple choice</span>
            </li>
            <li>
              <strong>Goal</strong>
              <span>Test your D&amp;I knowledge</span>
            </li>
          </ul>
        </section>

        <section className="home__howto" aria-labelledby="howto-title">
          <h2 id="howto-title">How to play</h2>
          <ol>
            {HOW_TO_PLAY.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
