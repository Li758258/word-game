// Vowel Thief — boot and the one loop. The game moves between three screens:
// title, play and game over. The clock ticks in the loop; everything else is
// event-driven (a key, a tap, a button).
//
// ?seed=N fixes the word order. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot. ?auto=play solves words on its own;
// ?auto=miss keeps guessing wrong, so a test can reach game over. ?fast=N
// speeds the clock (and the feedback pauses) N times.
import { BEST_DAILY_KEY, BEST_ENDLESS_KEY } from './config.js';
import { createGame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { createInput } from './input.js';
import { buildVowelButtons, createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';
import { dailyLabel } from './random.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;
/** How often the autopilot types, in milliseconds. */
const AUTO_MS = 320;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : undefined;
const auto = params.get('auto');
const fast = Math.max(1, Number.parseInt(params.get('fast') ?? '1', 10) || 1);

const game = createGame((event) => {
  if (event === 'correct') sound.play('correct');
  else if (event === 'wrong') sound.play('wrong');
  else if (event === 'timeout') sound.play('timeout');
  else if (event === 'hint') sound.play('hint');
  else if (event === 'type') sound.play('type');
  else if (event === 'win') sound.play('win');
  else if (event === 'over') sound.play('over');
});
const renderer = createRenderer();
const sound = createSound();
const { state } = game;

// The vowel buttons belong to the page, not to the running loop: the
// screenshot scenes stage a game without starting it, and the play shot
// must still show the buttons a player taps.
buildVowelButtons((vowel) => game.typeVowel(vowel));

window.__game = game;
window.__gameState = state.screen;

function readBest(key) {
  try {
    return Number.parseInt(window.localStorage.getItem(key) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit.
  }
}

state.bestEndless = readBest(BEST_ENDLESS_KEY);
state.bestDaily = readBest(BEST_DAILY_KEY);
state.dailyLabel = dailyLabel();

let savedRun = false;

function startMode(mode) {
  renderer.resetTiles();
  savedRun = false;
  game.startRun(mode, { seed, dailyLabel: state.dailyLabel });
  renderer.announce(
    mode === 'daily'
      ? 'Daily Heist. Ten words. Three hearts. Good luck.'
      : 'Endless mode. Three hearts. Good luck.',
  );
}

function runShot(name) {
  stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  document.getElementById('hint-btn').addEventListener('click', () => game.hint());
  document.getElementById('clear-btn').addEventListener('click', () => game.backspace());
  document.getElementById('mute-btn').addEventListener('click', () => {
    const muted = sound.toggleMute();
    document.getElementById('mute-btn').textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
  });
  document.getElementById('btn-endless').addEventListener('click', () => startMode('endless'));
  document.getElementById('btn-daily').addEventListener('click', () => startMode('daily'));
  document.getElementById('btn-again').addEventListener('click', () => startMode(state.mode));
  document.getElementById('btn-menu').addEventListener('click', () => {
    game.toTitle();
    renderer.resetTiles();
  });

  createInput({
    onVowel: (vowel) => game.typeVowel(vowel),
    onBackspace: () => game.backspace(),
    onHint: () => game.hint(),
    onMute: () => {
      const muted = sound.toggleMute();
      document.getElementById('mute-btn').textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    },
    onConfirm: () => {
      if (state.screen === SCREEN_TITLE) startMode('endless');
      else if (state.screen === SCREEN_OVER) startMode(state.mode);
    },
    onMode: (mode) => {
      if (state.screen === SCREEN_TITLE) startMode(mode);
    },
  });

  let last = performance.now();
  let lastAuto = 0;

  function autopilot(now) {
    if (!auto || state.screen !== SCREEN_PLAY || state.phase !== 'idle') return;
    if (now - lastAuto < AUTO_MS) return;
    lastAuto = now;
    const next = state.filled.indexOf(null);
    if (next === -1) return;
    const wanted = state.word.word[state.blanks[next]];
    if (auto === 'miss') {
      const wrong = ['A', 'E', 'I', 'O', 'U'].find((v) => v !== wanted);
      game.typeVowel(wrong);
    } else {
      game.typeVowel(wanted);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME) * fast;
    last = now;
    autopilot(now);
    game.tick(dt);
    if (state.screen === SCREEN_OVER && !savedRun) {
      savedRun = true;
      const key = state.mode === 'daily' ? BEST_DAILY_KEY : BEST_ENDLESS_KEY;
      if (state.score > readBest(key)) saveBest(key, state.score);
      if (state.mode === 'daily') state.bestDaily = readBest(BEST_DAILY_KEY);
      else state.bestEndless = readBest(BEST_ENDLESS_KEY);
      renderer.announce(`Game over. Score ${state.score}.`);
    }
    window.__gameState = state.screen;
    renderer.draw(state);
  }

  // An autopilot run starts itself: there is no one at the keyboard.
  if (auto) startMode('endless');

  renderer.announce('Vowel Thief. Press Enter or tap a mode to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
