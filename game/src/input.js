// Vowel Thief — keyboard and touch. One set of actions, two ways to reach
// them: type A E I O U on the keyboard (Backspace undoes, H hints, M mutes),
// or tap the big on-screen buttons. Enter or Space starts from the title and
// plays again from the game-over screen; 1 and 2 pick a mode on the title.
import { VOWELS } from './config.js';

export function createInput(handlers) {
  function onKey(event) {
    if (event.repeat) return;
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key) && key.length === 1) {
      handlers.onVowel(key);
    } else if (event.key === 'Backspace') {
      handlers.onBackspace();
      event.preventDefault();
    } else if (key === 'H') {
      handlers.onHint();
    } else if (key === 'M') {
      handlers.onMute();
    } else if (key === 'ENTER' || key === ' ') {
      handlers.onConfirm();
      event.preventDefault();
    } else if (key === '1') {
      handlers.onMode('endless');
    } else if (key === '2') {
      handlers.onMode('daily');
    }
  }

  document.addEventListener('keydown', onKey);
}
