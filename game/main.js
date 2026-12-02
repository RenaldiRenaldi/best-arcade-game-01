// Fixed-step controls, run lifecycle and an inspectable deterministic replay interface.
import { createInput } from './input.js';
import { SynthAudio } from './audio.js';
import { createWorld, startRun, stepWorld, continueLoop } from './world.js';
import { renderGame } from './render.js';
import { clearCombatText } from './feel.js';
import { WEAPONS } from './weapons.js';
import { DRAFT_LAYOUT } from './config.js';
import { SHOP_LAYOUT } from './shop.js';

const canvas = document.querySelector('#game');
const input = createInput(canvas), audio = new SynthAudio();
let world = createWorld(audio), previous = performance.now(), lag = 0, pausedReturn = 'playing', guideReturn = 'title', pendingControls = {};
const FIXED = 1 / 60;
function reset(seed) { world = createWorld(audio, seed); previous = performance.now(); lag = 0; pendingControls = {}; input.clear(); }
function movement() {
  return {
    x: (input.down('KeyD', 'ArrowRight') ? 1 : 0) - (input.down('KeyA', 'ArrowLeft') ? 1 : 0),
    y: (input.down('KeyS', 'ArrowDown') ? 1 : 0) - (input.down('KeyW', 'ArrowUp') ? 1 : 0),
  };
}
function selectAt(x, y) {
  const s=DRAFT_LAYOUT, index=Math.floor((x-s.x)/(s.width+s.gap));
  return y>=s.y && y<=s.y+s.height && index>=0 && index<3 && x<=s.x+index*(s.width+s.gap)+s.width ? index : -1;
}
function handleControls() {
  if (input.take('KeyM')) { audio.unlock(); audio.toggle(); }
  if (input.take('KeyH')) {
    if (world.mode === 'guide') world.mode = guideReturn;
    else { guideReturn = world.mode; world.mode = 'guide'; world.guideTab = 0; }
    return null;
  }
  if (world.mode === 'guide') {
    if (input.take('Escape', 'Enter')) world.mode = guideReturn;
    if (input.take('ArrowRight', 'Tab')) world.guideTab = (world.guideTab + 1) % 4;
    if (input.take('ArrowLeft')) world.guideTab = (world.guideTab + 3) % 4;
    for (let index = 0; index < 4; index++) if (input.take('Digit' + (index + 1))) world.guideTab = index;
    if (input.take('Click') && input.pointer.y >= 240 && input.pointer.y <= 277) world.guideTab = Math.max(0, Math.min(3, Math.floor((input.pointer.x - 162) / 244)));
    return null;
  }
  if (input.take('KeyR')) { reset(); startRun(world); return null; }
  if (world.mode === 'title') {
    if (input.take('Enter', 'Space', 'Click')) startRun(world);
    return null;
  }
  if (world.mode === 'over') {
    if (input.take('Enter', 'Space')) reset();
    return null;
  }
  if (world.mode === 'victory') {
    if (input.take('Enter', 'Space', 'Click')) continueLoop(world);
    if (input.take('Escape')) reset();
    return null;
  }
  if (input.take('KeyP', 'Escape')) {
    if (world.mode === 'paused') world.mode = pausedReturn;
    else { pausedReturn = world.mode; world.mode = 'paused'; }
  }
  if (world.mode === 'paused') return null;
  if (world.mode === 'draft') {
    let choice = -1, buy = -1;
    for (let i = 0; i < 5; i++) if (input.take('Digit' + (i + 4), 'Numpad' + (i + 4))) buy = i;
    if (input.take('Digit1', 'Numpad1')) choice = 0;
    if (input.take('Digit2', 'Numpad2')) choice = 1;
    if (input.take('Digit3', 'Numpad3')) choice = 2;
    if (input.take('Click')) {
      choice = selectAt(input.pointer.x, input.pointer.y);
      const s = SHOP_LAYOUT, index = Math.floor((input.pointer.x-s.x)/(s.width+s.gap));
      if (input.pointer.y >= s.y && input.pointer.y <= s.y+s.height && index >= 0 && index < 5 && input.pointer.x <= s.x+index*(s.width+s.gap)+s.width) buy = index;
    }
    return { ...(choice >= 0 ? { choice } : {}), ...(buy >= 0 ? { buy } : {}) };
  }
  for (let i = 0; i < WEAPONS.length; i++) if (input.take('Digit' + (i + 1), 'Numpad' + (i + 1)) && world.unlocked[i]) world.player.weapon = i;
  const { x, y } = movement();
  const dash = input.take('ShiftLeft', 'ShiftRight', 'Dash');
  const blast = input.take('KeyQ') || (world.nova >= 100 && input.take('Space'));
  return { x, y, dash, nova: blast, fire: input.pointer.down || input.down('Space'), aim: input.pointer };
}
function frame(now) {
  const elapsed = Math.min(0.08, Math.max(0, (now - previous) / 1000)); previous = now;
  if (!replay.manual) {
    lag = Math.min(lag + elapsed, FIXED * 5);
    const previousMode = world.mode;
    const controls = handleControls();
    if (world.mode !== previousMode && world.mode !== 'playing') clearCombatText(world);
    if (controls) {
      pendingControls = { ...controls, dash: pendingControls.dash || controls.dash, nova: pendingControls.nova || controls.nova, choice: controls.choice ?? pendingControls.choice, buy: controls.buy ?? pendingControls.buy };
      while (lag >= FIXED) {
        stepWorld(world, world.feel.slow > 0 ? FIXED * 0.35 : FIXED, pendingControls);
        pendingControls = { ...pendingControls, dash: false, nova: false, choice: undefined, buy: undefined }; lag -= FIXED;
      }
    } else { lag = 0; pendingControls = {}; }
    if (world.mode === 'playing') audio.music(elapsed, Math.min(1, world.enemies.length / 25));
    renderGame(canvas, world); input.endFrame();
  }
  requestAnimationFrame(frame);
}
// Replay controls only advance ordinary gameplay; the live renderer draws every view.
const replay = {
  manual: false,
  get world() { return world; },
  reset(seed) { reset(seed); renderGame(canvas, world); },
  start() { startRun(world); renderGame(canvas, world); },
  continue() { continueLoop(world); },
  step(controls = {}, frames = 1) {
    for (let i = 0; i < frames; i++) stepWorld(world, FIXED, controls);
    renderGame(canvas, world);
  },
  render() { renderGame(canvas, world); },
};
window.lumen = replay;
window.addEventListener('blur', () => {
  if (!replay.manual && world.mode === 'playing') { pausedReturn = 'playing'; world.mode = 'paused'; }
});
requestAnimationFrame(frame);
