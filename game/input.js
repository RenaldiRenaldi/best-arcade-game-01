// Event handlers write the input state synchronously; simulation consumes edges once.
import { WIDTH, HEIGHT } from './config.js';
export function createInput(canvas) {
  const held = new Set(), pressed = new Set();
  const pointer = { x: 900, y: 360, down: false, inside: false };
  const blocked = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'];
  function clear() { held.clear(); pressed.clear(); pointer.down = false; }
  window.addEventListener('keydown', event => {
    if (blocked.includes(event.code)) event.preventDefault();
    if (!held.has(event.code)) pressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  function position(event) {
    const box = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - box.left) / box.width * WIDTH;
    pointer.y = (event.clientY - box.top) / box.height * HEIGHT;
    pointer.inside = true;
  }
  canvas.addEventListener('pointermove', position);
  canvas.addEventListener('pointerdown', event => {
    position(event); canvas.focus();
    if (event.button === 2) pressed.add('Dash');
    else { pointer.down = true; pressed.add('Click'); }
  });
  window.addEventListener('pointerup', () => pointer.down = false);
  window.addEventListener('pointercancel', clear);
  canvas.addEventListener('pointerleave', () => pointer.inside = false);
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  return {
    pointer, held, pressed, clear,
    down(...codes) { return codes.some(code => held.has(code)); },
    take(...codes) { let found = false; for (const code of codes) if (pressed.delete(code)) found = true; return found; },
    endFrame() { pressed.clear(); },
  };
}
