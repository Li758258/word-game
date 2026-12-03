// Vowel Thief — the game itself: no DOM here, only rules and numbers.
// A run deals words one at a time. Each word arrives with its vowels stolen
// and blanked; the player types the missing vowels left to right. Fill every
// blank and the word is checked at once: right, and the score grows with the
// seconds left and the streak; wrong, and a heart is lost and the blanks
// empty for another try. The clock running out costs a heart too. Three
// hearts gone ends the run; in the Daily Heist, solving all ten words wins it.
import {
  DAILY_WORD_COUNT,
  HEARTS,
  HINT_COST,
  SCORE_BASE,
  STREAK_BONUS_CAP,
  STREAK_BONUS_PER_WORD,
  TIME_BONUS_PER_SECOND,
  WORD_TIME_MIN,
  WORD_TIME_START,
  WORD_TIME_STEP,
} from './config.js';
import { createRandom, dailySeed, shuffle } from './random.js';
import { WORDS, vowelPositions } from './words.js';

/** Seconds a feedback line stays on screen before the next word is dealt. */
export const FEEDBACK_SECONDS = 1.4;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function wordTimeFor(wordsSolved) {
  return Math.max(WORD_TIME_MIN, WORD_TIME_START - Math.floor(wordsSolved / WORD_TIME_STEP));
}

export function createGame(onEvent = () => {}) {
  const state = {
    screen: SCREEN_TITLE,
    mode: 'endless',
    dailyLabel: '',
    score: 0,
    streak: 0,
    bestStreak: 0,
    hearts: HEARTS,
    wordsSolved: 0,
    wordIndex: 0,
    wordTime: WORD_TIME_START,
    timeLeft: WORD_TIME_START,
    word: null,
    blanks: [],
    filled: [],
    feedback: null,
    phase: 'idle',
    phaseLeft: 0,
    pending: null,
    won: false,
    overReason: '',
    bestEndless: 0,
    bestDaily: 0,
    dailyScore: 0,
  };

  let deck = [];
  let rng = createRandom(1);

  function dealDeck(mode, seed) {
    rng = createRandom(seed);
    deck = shuffle(WORDS, rng);
    if (mode === 'daily') deck = deck.slice(0, DAILY_WORD_COUNT);
  }

  function dealWord() {
    if (deck.length === 0) dealDeck(state.mode, Math.floor(rng() * 4294967296));
    const entry = deck.shift();
    state.word = entry;
    state.blanks = vowelPositions(entry.word);
    state.filled = state.blanks.map(() => null);
    state.wordIndex += 1;
    state.wordTime = wordTimeFor(state.wordsSolved);
    state.timeLeft = state.wordTime;
    state.phase = 'idle';
    state.pending = null;
  }

  function startRun(mode, options = {}) {
    state.mode = mode;
    state.screen = SCREEN_PLAY;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.hearts = HEARTS;
    state.wordsSolved = 0;
    state.wordIndex = 0;
    state.feedback = null;
    state.phase = 'idle';
    state.won = false;
    state.overReason = '';
    state.dailyLabel = options.dailyLabel ?? '';
    const seed = options.seed ?? (mode === 'daily' ? dailySeed() : Math.floor(Math.random() * 4294967296));
    dealDeck(mode, seed);
    dealWord();
    onEvent('start');
  }

  function endRun(reason, won = false) {
    state.screen = SCREEN_OVER;
    state.won = won;
    state.overReason = reason;
    state.phase = 'idle';
    if (state.mode === 'daily') state.dailyScore = state.score;
    onEvent(won ? 'win' : 'over');
  }

  function loseHeart(reason) {
    state.hearts -= 1;
    state.streak = 0;
    onEvent('lose-heart');
    if (state.hearts <= 0) endRun(reason, false);
  }

  function showFeedback(text, kind, pending, delay = FEEDBACK_SECONDS) {
    state.feedback = { text, kind };
    state.phase = 'feedback';
    state.phaseLeft = delay;
    state.pending = pending;
  }

  function checkWord() {
    const guess = state.word.word
      .split('')
      .map((ch, i) => (state.blanks.includes(i) ? state.filled[state.blanks.indexOf(i)] : ch))
      .join('');
    if (guess === state.word.word) {
      const secondsLeft = Math.ceil(state.timeLeft);
      const streakBonus = Math.min(state.streak * STREAK_BONUS_PER_WORD, STREAK_BONUS_CAP);
      const points = SCORE_BASE + secondsLeft * TIME_BONUS_PER_SECOND + streakBonus;
      state.score += points;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.wordsSolved += 1;
      onEvent('correct');
      if (state.mode === 'daily' && state.wordsSolved >= DAILY_WORD_COUNT) {
        showFeedback(`Heist complete! +${points}`, 'good', 'over-win', FEEDBACK_SECONDS);
        return;
      }
      const bonus = streakBonus > 0 ? ` (+${streakBonus} streak)` : '';
      showFeedback(`Solved! +${points}${bonus}`, 'good', 'next');
    } else {
      onEvent('wrong');
      loseHeart('wrong');
      if (state.screen === SCREEN_OVER) return;
      showFeedback(`Not quite — that spells ${guess}. One heart lost.`, 'bad', 'retry');
    }
  }

  function typeVowel(vowel) {
    if (state.screen !== SCREEN_PLAY || state.phase !== 'idle') return false;
    if (state.feedback && state.feedback.kind === 'hint') state.feedback = null;
    const next = state.filled.indexOf(null);
    if (next === -1) return false;
    state.filled[next] = vowel;
    onEvent('type');
    if (!state.filled.includes(null)) checkWord();
    return true;
  }

  function backspace() {
    if (state.screen !== SCREEN_PLAY || state.phase !== 'idle') return false;
    if (state.feedback && state.feedback.kind === 'hint') state.feedback = null;
    let last = -1;
    for (let i = state.filled.length - 1; i >= 0; i -= 1) {
      if (state.filled[i] !== null) {
        last = i;
        break;
      }
    }
    if (last === -1) return false;
    state.filled[last] = null;
    onEvent('type');
    return true;
  }

  function hint() {
    if (state.screen !== SCREEN_PLAY || state.phase !== 'idle') return false;
    const next = state.filled.indexOf(null);
    if (next === -1) return false;
    state.filled[next] = state.word.word[state.blanks[next]];
    state.score = Math.max(0, state.score - HINT_COST);
    onEvent('hint');
    state.feedback = { text: `Hint: −${HINT_COST} points`, kind: 'hint' };
    if (!state.filled.includes(null)) checkWord();
    return true;
  }

  function tick(dt) {
    if (state.screen !== SCREEN_PLAY) return;
    if (state.phase === 'feedback') {
      state.phaseLeft -= dt;
      if (state.phaseLeft > 0) return;
      state.feedback = null;
      state.phase = 'idle';
      if (state.pending === 'next') dealWord();
      else if (state.pending === 'retry') {
        state.filled = state.blanks.map(() => null);
        state.timeLeft = state.wordTime;
      } else if (state.pending === 'over-win') endRun('complete', true);
      state.pending = null;
      return;
    }
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      onEvent('timeout');
      const word = state.word.word;
      loseHeart('time');
      if (state.screen === SCREEN_OVER) return;
      showFeedback(`Time! The word was ${word}. One heart lost.`, 'bad', 'next');
    }
  }

  function toTitle() {
    state.screen = SCREEN_TITLE;
    state.feedback = null;
    state.phase = 'idle';
    state.pending = null;
  }

  return {
    state,
    startRun,
    typeVowel,
    backspace,
    hint,
    tick,
    toTitle,
  };
}
