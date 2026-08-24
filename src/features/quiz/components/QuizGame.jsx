import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import QuizScene, { GAME_WIDTH, GAME_HEIGHT } from '../scenes/QuizScene';
import { QUIZ_EVENTS, TOTAL_QUESTIONS, prepareQuestions } from '../utils/quizUtils';
import QuizHeader from './QuizHeader';
import ProgressBar from './ProgressBar';
import '../styles/quiz.scss';

/**
 * Bridge between React and Phaser.
 * Owns the Phaser.Game lifecycle: created on mount, destroyed on unmount.
 * The scene reports progress/completion through the game's event emitter.
 */
export default function QuizGame({ onComplete }) {
  const stageRef = useRef(null);

  // Keep the latest callback available to Phaser event handlers
  // without re-creating the game when the prop changes.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const [progress, setProgress] = useState({
    current: 1,
    total: TOTAL_QUESTIONS,
    score: 0,
    answered: 0,
  });

  useEffect(() => {
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: stageRef.current,
      backgroundColor: '#17152B',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
      },
    });

    // A freshly shuffled question set for every new game
    game.scene.add('QuizScene', QuizScene, true, { questions: prepareQuestions() });

    const handleProgress = (data) => setProgress(data);
    const handleComplete = (result) => onCompleteRef.current(result);
    game.events.on(QUIZ_EVENTS.PROGRESS, handleProgress);
    game.events.on(QUIZ_EVENTS.COMPLETE, handleComplete);

    return () => {
      game.events.off(QUIZ_EVENTS.PROGRESS, handleProgress);
      game.events.off(QUIZ_EVENTS.COMPLETE, handleComplete);
      game.destroy(true);
    };
  }, []);

  return (
    <div className="quiz-game">
      <QuizHeader current={progress.current} total={progress.total} score={progress.score} />
      <ProgressBar value={progress.answered} max={progress.total} />
      <div className="quiz-game__stage" ref={stageRef} />
    </div>
  );
}
