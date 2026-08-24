import { questions } from '../data/questions';

export const POINTS_PER_CORRECT = 100;
export const TOTAL_QUESTIONS = questions.length;
export const MAX_SCORE = TOTAL_QUESTIONS * POINTS_PER_CORRECT;

// Event names used on the Phaser -> React bridge (game.events emitter).
export const QUIZ_EVENTS = {
  PROGRESS: 'quiz-progress',
  COMPLETE: 'quiz-complete',
};

/** Fisher–Yates shuffle. Returns a new array; never mutates the input. */
export function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds a fresh, randomized question set for one game:
 * question order and answer order are both shuffled.
 * The original dataset is left untouched.
 */
export function prepareQuestions() {
  return shuffle(questions).map((q) => ({ ...q, options: shuffle(q.options) }));
}

export function calculateResult({ correctAnswers, totalQuestions }) {
  return {
    score: correctAnswers * POINTS_PER_CORRECT,
    maxScore: totalQuestions * POINTS_PER_CORRECT,
    correctAnswers,
    incorrectAnswers: totalQuestions - correctAnswers,
    totalQuestions,
    percentage: Math.round((correctAnswers / totalQuestions) * 100),
  };
}

export function getPerformanceMessage(percentage) {
  if (percentage >= 90) return "Outstanding! You're a D&I Champion!";
  if (percentage >= 75) return 'Great job! You have a strong understanding of D&I.';
  if (percentage >= 50) return 'Good effort! Keep learning and growing.';
  return 'Keep exploring! Every question is an opportunity to learn.';
}
