// Vowel Thief — every tuning number in one place.
// The thief steals vowels; the player puts them back. A word is shown with its
// vowels blanked, a category hints at it, and the clock ticks down.

/** The five vowels the player can type or tap. */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** Hearts in one run: a wrong full guess or a timed-out word costs one. */
export const HEARTS = 3;

/** Seconds on the clock for the first word of a run. */
export const WORD_TIME_START = 20;
/** The clock shrinks as words are solved, one second per WORD_TIME_STEP words. */
export const WORD_TIME_STEP = 5;
/** The fastest the clock ever gets. */
export const WORD_TIME_MIN = 12;

/** Points for solving a word, before bonuses. */
export const SCORE_BASE = 100;
/** Extra points per whole second left on the clock when a word is solved. */
export const TIME_BONUS_PER_SECOND = 10;
/** Extra points per word of the current streak, capped by STREAK_BONUS_CAP. */
export const STREAK_BONUS_PER_WORD = 10;
export const STREAK_BONUS_CAP = 100;

/** Points a hint costs. A hint reveals the next missing vowel. */
export const HINT_COST = 25;

/** Words in one Daily Heist run. */
export const DAILY_WORD_COUNT = 10;

/** A word must carry at least this many vowels to be worth stealing. */
export const MIN_VOWELS = 2;

/** Where best scores are kept between visits (this browser only). */
export const BEST_ENDLESS_KEY = 'vowel-thief.best-endless';
export const BEST_DAILY_KEY = 'vowel-thief.best-daily';

export const PALETTE = {
  backdrop: '#171226',
  panel: '#221a38',
  panelEdge: '#3a2d5e',
  gold: '#f2c94c',
  goldDim: '#c9a227',
  ink: '#f4efe6',
  muted: '#a99ec4',
  tile: '#2c2347',
  tileEdge: '#4a3d73',
  blank: '#171226',
  correct: '#4caf7d',
  wrong: '#e5534b',
  heart: '#ff5d73',
  timer: '#f2c94c',
  timerLow: '#e5534b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
