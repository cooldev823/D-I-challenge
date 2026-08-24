import Phaser from 'phaser';
import { POINTS_PER_CORRECT, QUIZ_EVENTS, calculateResult } from '../utils/quizUtils';

// Design resolution — Phaser's Scale.FIT keeps this ratio on any screen.
export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 600;

const FONT = '"Outfit", "Segoe UI", sans-serif';

const COLORS = {
  bgTop: 0x24143d,
  bgBottom: 0x17152b,
  card: 0xffffff,
  answerFill: 0x2e2052,
  answerFillHover: 0x3d2a6d,
  answerBorder: 0x7b3fc6,
  correct: 0x2e7d55,
  incorrect: 0xc0374a,
  gold: 0xf4c95d,
  pink: 0xf3b5d8,
};

const TEXT_COLORS = {
  question: '#24143D',
  label: '#7B3FC6',
  answer: '#EDE3F7',
  hint: '#9D8BBF',
  correct: '#7FD6A6',
  incorrect: '#FF8A9A',
};

const LAYOUT = {
  card: { x: 70, y: 30, width: 820, height: 190, radius: 24 },
  button: { width: 400, height: 96, radius: 18 },
  columns: [270, 690],
  rows: [300, 412],
  feedbackY: 512,
  hintY: 572,
};

const ANSWER_LETTERS = ['A', 'B', 'C', 'D'];
const FEEDBACK_DELAY = 1600; // ms shown before moving to the next question

export default class QuizScene extends Phaser.Scene {
  constructor() {
    super('QuizScene');
  }

  init(data) {
    this.questions = data.questions;
    this.currentIndex = 0;
    this.correctAnswers = 0;
    this.answeredCount = 0;
    this.score = 0;
    this.answerLocked = true; // unlocked once the first question is shown
    this.answerButtons = [];
  }

  create() {
    this.createDotTexture();
    this.createBackground();
    this.createFeedbackText();
    this.createHintText();
    this.setupKeyboard();
    this.showQuestion(false);
  }

  // --- setup -------------------------------------------------------------

  createDotTexture() {
    if (this.textures.exists('dot')) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture('dot', 8, 8);
    g.destroy();
  }

  createBackground() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(COLORS.bgTop, COLORS.bgTop, COLORS.bgBottom, COLORS.bgBottom, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Large soft circles drifting slowly behind the UI
    const blobs = [
      { x: 90, y: 110, r: 130, color: COLORS.answerBorder, alpha: 0.1 },
      { x: 880, y: 480, r: 160, color: COLORS.answerBorder, alpha: 0.09 },
      { x: 830, y: 90, r: 70, color: COLORS.pink, alpha: 0.08 },
      { x: 120, y: 500, r: 80, color: COLORS.gold, alpha: 0.06 },
    ];
    blobs.forEach((b, i) => {
      const circle = this.add.circle(b.x, b.y, b.r, b.color, b.alpha);
      this.tweens.add({
        targets: circle,
        y: b.y - 18,
        duration: 3200 + i * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // Tiny twinkling stars
    for (let i = 0; i < 26; i += 1) {
      const star = this.add.image(
        Phaser.Math.Between(20, GAME_WIDTH - 20),
        Phaser.Math.Between(20, GAME_HEIGHT - 20),
        'dot',
      );
      star.setScale(Phaser.Math.FloatBetween(0.3, 0.8));
      star.setAlpha(Phaser.Math.FloatBetween(0.05, 0.25));
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.3, 0.6),
        duration: Phaser.Math.Between(1200, 2600),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
      });
    }
  }

  createFeedbackText() {
    this.feedbackText = this.add
      .text(GAME_WIDTH / 2, LAYOUT.feedbackY, '', {
        fontFamily: FONT,
        fontSize: '30px',
        fontStyle: '800',
      })
      .setOrigin(0.5)
      .setVisible(false);
  }

  createHintText() {
    this.add
      .text(GAME_WIDTH / 2, LAYOUT.hintY, 'Click an answer, or press 1–4 / A–D', {
        fontFamily: FONT,
        fontSize: '15px',
        color: TEXT_COLORS.hint,
      })
      .setOrigin(0.5)
      .setAlpha(0.8);
  }

  setupKeyboard() {
    const keyMap = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 };
    this.input.keyboard.on('keydown', (event) => {
      const index = keyMap[event.key.toLowerCase()];
      if (index !== undefined) this.selectAnswer(index);
    });
  }

  // --- question rendering --------------------------------------------------

  showQuestion(animate) {
    const question = this.questions[this.currentIndex];
    this.answerButtons = [];
    this.questionView = this.buildQuestionView(question);
    this.emitProgress();

    if (animate) {
      this.questionView.x = GAME_WIDTH;
      this.questionView.setAlpha(0);
      this.tweens.add({
        targets: this.questionView,
        x: 0,
        alpha: 1,
        duration: 380,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          this.answerLocked = false;
        },
      });
    } else {
      this.answerLocked = false;
    }
  }

  buildQuestionView(question) {
    const view = this.add.container(0, 0);
    view.add(this.buildQuestionCard(question));
    question.options.forEach((option, index) => {
      const button = this.buildAnswerButton(option, index);
      this.answerButtons.push(button);
      view.add(button.container);
    });
    return view;
  }

  buildQuestionCard(question) {
    const { x, y, width, height, radius } = LAYOUT.card;
    const card = this.add.container(0, 0);

    const bg = this.add.graphics();
    bg.fillStyle(COLORS.card, 1);
    bg.fillRoundedRect(x, y, width, height, radius);
    // Gold accent bar on the left edge of the card
    bg.fillStyle(COLORS.gold, 1);
    bg.fillRoundedRect(x + 28, y + 30, 52, 5, 2.5);

    const label = this.add.text(
      x + 28,
      y + 46,
      `QUESTION ${this.currentIndex + 1} OF ${this.questions.length}`,
      {
        fontFamily: FONT,
        fontSize: '15px',
        fontStyle: '700',
        color: TEXT_COLORS.label,
        letterSpacing: 2,
      },
    );

    const questionText = this.add
      .text(GAME_WIDTH / 2, y + height / 2 + 22, question.question, {
        fontFamily: FONT,
        fontSize: '27px',
        fontStyle: '600',
        color: TEXT_COLORS.question,
        align: 'center',
        wordWrap: { width: width - 90 },
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    // Shrink very long questions so they never overflow the card
    let fontSize = 27;
    while (questionText.height > height - 84 && fontSize > 18) {
      fontSize -= 2;
      questionText.setFontSize(fontSize);
    }

    card.add([bg, label, questionText]);
    return card;
  }

  buildAnswerButton(option, index) {
    const { width, height } = LAYOUT.button;
    const x = LAYOUT.columns[index % 2];
    const y = LAYOUT.rows[Math.floor(index / 2)];

    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    this.drawButtonBg(bg, COLORS.answerFill, COLORS.answerBorder, 0.55);

    const letterCircle = this.add.circle(-width / 2 + 40, 0, 21, COLORS.answerBorder, 1);
    const letterText = this.add
      .text(-width / 2 + 40, 0, ANSWER_LETTERS[index], {
        fontFamily: FONT,
        fontSize: '18px',
        fontStyle: '800',
        color: '#FFFFFF',
      })
      .setOrigin(0.5);

    const optionText = this.add
      .text(-width / 2 + 76, 0, option, {
        fontFamily: FONT,
        fontSize: '20px',
        fontStyle: '600',
        color: TEXT_COLORS.answer,
        wordWrap: { width: width - 116 },
      })
      .setOrigin(0, 0.5);

    container.add([bg, letterCircle, letterText, optionText]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      if (this.answerLocked) return;
      this.drawButtonBg(bg, COLORS.answerFillHover, COLORS.answerBorder, 1);
      this.tweens.add({ targets: container, scale: 1.03, duration: 120, ease: 'Sine.easeOut' });
    });
    container.on('pointerout', () => {
      if (this.answerLocked) return;
      this.drawButtonBg(bg, COLORS.answerFill, COLORS.answerBorder, 0.55);
      this.tweens.add({ targets: container, scale: 1, duration: 120, ease: 'Sine.easeOut' });
    });
    container.on('pointerdown', () => {
      if (this.answerLocked) return;
      this.tweens.add({ targets: container, scale: 0.97, duration: 70, yoyo: true });
    });
    container.on('pointerup', () => this.selectAnswer(index));

    return { container, bg, letterCircle, letterText, optionText, option };
  }

  drawButtonBg(bg, fillColor, borderColor, borderAlpha) {
    const { width, height, radius } = LAYOUT.button;
    bg.clear();
    bg.fillStyle(fillColor, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    bg.lineStyle(2.5, borderColor, borderAlpha);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
  }

  // --- answer handling -------------------------------------------------

  selectAnswer(index) {
    if (this.answerLocked || !this.answerButtons[index]) return;
    this.answerLocked = true;

    const question = this.questions[this.currentIndex];
    const selected = this.answerButtons[index];
    const isCorrect = selected.option === question.correctAnswer;
    this.answeredCount += 1;

    this.answerButtons.forEach((button) => {
      button.container.disableInteractive();
      button.container.setScale(1);
    });

    if (isCorrect) {
      this.correctAnswers += 1;
      this.score += POINTS_PER_CORRECT;
      this.markButton(selected, true);
      this.showFeedback('Correct!', TEXT_COLORS.correct);
      this.celebrateAt(selected.container.x, selected.container.y);
      this.floatScorePopup(selected.container.x, selected.container.y);
      this.tweens.add({
        targets: selected.container,
        scale: 1.05,
        duration: 140,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    } else {
      this.markButton(selected, false);
      const correctButton = this.answerButtons.find((b) => b.option === question.correctAnswer);
      if (correctButton) this.markButton(correctButton, true);
      this.showFeedback('Incorrect!', TEXT_COLORS.incorrect);
      this.tweens.add({
        targets: selected.container,
        x: selected.container.x + 8,
        duration: 55,
        yoyo: true,
        repeat: 3,
        ease: 'Sine.easeInOut',
      });
    }

    // Fade out the untouched options so focus lands on the outcome
    this.answerButtons.forEach((button) => {
      const isMarked =
        button === selected || button.option === question.correctAnswer;
      if (!isMarked) button.container.setAlpha(0.4);
    });

    this.emitProgress();
    this.time.delayedCall(FEEDBACK_DELAY, () => this.nextQuestion());
  }

  markButton(button, asCorrect) {
    const fill = asCorrect ? COLORS.correct : COLORS.incorrect;
    this.drawButtonBg(button.bg, fill, 0xffffff, 0.85);
    button.letterCircle.setFillStyle(0xffffff, 1);
    button.letterText.setColor(asCorrect ? '#2E7D55' : '#C0374A');
    // Icon + color together, so the outcome isn't communicated by color alone
    button.letterText.setText(asCorrect ? '✓' : '✕');
    button.optionText.setColor('#FFFFFF');
  }

  showFeedback(message, color) {
    this.feedbackText.setText(message).setColor(color).setVisible(true).setScale(0.5);
    this.tweens.add({
      targets: this.feedbackText,
      scale: 1,
      duration: 260,
      ease: 'Back.easeOut',
    });
  }

  celebrateAt(x, y) {
    const emitter = this.add.particles(x, y, 'dot', {
      speed: { min: 120, max: 300 },
      angle: { min: 0, max: 360 },
      lifespan: 700,
      scale: { start: 1.1, end: 0 },
      gravityY: 320,
      tint: [COLORS.gold, 0x62b78a, COLORS.pink, 0xffffff],
      emitting: false,
    });
    emitter.explode(26);
    this.time.delayedCall(900, () => emitter.destroy());
  }

  floatScorePopup(x, y) {
    const popup = this.add
      .text(x, y - 40, `+${POINTS_PER_CORRECT}`, {
        fontFamily: FONT,
        fontSize: '26px',
        fontStyle: '800',
        color: '#F4C95D',
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: popup,
      y: y - 100,
      alpha: 0,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => popup.destroy(),
    });
  }

  // --- flow ---------------------------------------------------------------

  nextQuestion() {
    this.currentIndex += 1;
    this.feedbackText.setVisible(false);

    if (this.currentIndex >= this.questions.length) {
      this.finishQuiz();
      return;
    }

    const oldView = this.questionView;
    this.tweens.add({
      targets: oldView,
      x: -GAME_WIDTH,
      alpha: 0,
      duration: 320,
      ease: 'Cubic.easeIn',
      onComplete: () => oldView.destroy(),
    });
    this.showQuestion(true);
  }

  finishQuiz() {
    const result = calculateResult({
      correctAnswers: this.correctAnswers,
      totalQuestions: this.questions.length,
    });
    this.cameras.main.fadeOut(400, 23, 21, 43);
    this.time.delayedCall(450, () => {
      this.game.events.emit(QUIZ_EVENTS.COMPLETE, result);
    });
  }

  emitProgress() {
    this.game.events.emit(QUIZ_EVENTS.PROGRESS, {
      current: Math.min(this.currentIndex + 1, this.questions.length),
      total: this.questions.length,
      score: this.score,
      answered: this.answeredCount,
    });
  }
}
