# D&I Challenge

An interactive Diversity & Inclusion quiz game built with **React**, **Phaser 3**, **Vite**, and **SCSS**.

Test your knowledge across 20 multiple-choice questions, earn 100 points per correct answer, and see your final score with a performance rating.

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run preview  # preview the production build
```

## How it works

- **React** owns the application flow: three screens (`home` → `game` → `result`) managed with plain `useState` in `src/app/App.jsx`.
- **Phaser 3** renders the interactive quiz gameplay. `QuizGame.jsx` creates the `Phaser.Game` on mount and destroys it on unmount; `QuizScene.js` handles questions, answers, feedback, and transitions.
- The two communicate through the Phaser game's event emitter (`quiz-progress` and `quiz-complete` events).
- All quiz content lives in one local data file — there is no backend and no API.

## Project structure

```
src/
├── app/                    # App shell + screen switching
├── features/quiz/
│   ├── components/         # QuizGame (React↔Phaser bridge), QuizHeader, ProgressBar
│   ├── scenes/             # QuizScene (Phaser gameplay)
│   ├── data/               # questions.js — edit quiz content here
│   ├── utils/              # shuffling, scoring, result helpers
│   └── styles/             # quiz feature styles
├── pages/                  # Home, Game, Result screens
└── styles/                 # SCSS variables, globals, animations
```

## Editing quiz content

Add or change questions in `src/features/quiz/data/questions.js`. Each entry needs a unique `id`, a `question`, exactly 4 `options`, and a `correctAnswer` that matches one of the options. Question and answer order are shuffled automatically on every new game.

## Scoring

- Correct answer: **+100 points** (max 2000)
- Final screen shows score, correct/incorrect counts, accuracy percentage, and a performance message.
