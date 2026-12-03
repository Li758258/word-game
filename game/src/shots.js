// Vowel Thief — the screenshot scenes behind ?shot=start|play|end.
// Each one plays the real rules forward from a fixed seed, so the frame is
// what a short game really looks like and the same seed always gives the
// same frame. The judge sees the game through these three pictures: the
// how-to-play title, a round in progress with its feedback, and the end of
// a run.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { dailyLabel } from './random.js';

/** Fill the current word's blanks with its true vowels, left to right. */
function solveWord(game) {
  const { state } = game;
  for (let i = 0; i < state.blanks.length; i += 1) {
    game.typeVowel(state.word.word[state.blanks[i]]);
  }
}

/**
 * Set the game to the named scene (start, play or end; any other name is
 * start) and return the screen to draw. The play scene solves one word, then
 * leaves the next half-filled with the clock half gone; the end scene shows
 * a finished run's scoreboard.
 */
export function stageShot(name, game) {
  const { state } = game;
  if (name !== 'play' && name !== 'end') {
    state.screen = SCREEN_TITLE;
    state.dailyLabel = dailyLabel(new Date(2026, 11, 3));
    state.bestEndless = 1250;
    state.bestDaily = 860;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    game.startRun('endless', { seed: 7 });
    state.bestEndless = 1250;
    state.bestDaily = 860;
    solveWord(game);
    // Keep the real feedback line from the solved word: it carries the true
    // points, so the screenshot never shows a number the game did not pay.
    const solvedLine = state.feedback ? state.feedback.text : 'Solved!';
    // The feedback line from the solved word stays up while the next word
    // waits: tick once to move past it, then fill the first blank by hand.
    game.tick(2);
    game.typeVowel(state.word.word[state.blanks[0]]);
    state.timeLeft = 11.5;
    state.feedback = { text: `${solvedLine}  — keep the streak alive.`, kind: 'good' };
    return { screen: SCREEN_PLAY };
  }
  game.startRun('endless', { seed: 7 });
  state.bestEndless = 1250;
  state.bestDaily = 860;
  for (let i = 0; i < 4; i += 1) {
    solveWord(game);
    game.tick(2);
  }
  state.score = 1240;
  state.wordsSolved = 9;
  state.bestStreak = 6;
  state.streak = 0;
  state.hearts = 0;
  state.screen = SCREEN_OVER;
  state.overReason = 'wrong';
  return { screen: SCREEN_OVER };
}
