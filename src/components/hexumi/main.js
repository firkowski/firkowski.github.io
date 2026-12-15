import { gait } from './gait.js';
import { renderer } from './raster.js';

function init() {
  const root = document.querySelector('.hex-viewer');
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const button = root.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const walk = gait();
  const draw = renderer(canvas, document.querySelector('#hex-cad').textContent.trim());
  let playing = !reduced.matches;
  let visible = false;
  let phase = 0.22;
  let last = null;
  let request;

  function paint() {
    draw(walk, phase);
  }
  function frame(time) {
    if (!playing || !visible || document.hidden) return;
    if (last === null) last = time;
    if (time - last >= 30) {
      phase = (phase + Math.min(time - last, 90) / (1000 * walk.period)) % 1;
      last = time;
      paint();
    }
    request = requestAnimationFrame(frame);
  }
  function update() {
    button.textContent = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', button.textContent + ' HEXUMI walking');
    cancelAnimationFrame(request);
    last = null;
    if (playing && visible && !document.hidden) request = requestAnimationFrame(frame);
  }
  button.addEventListener('click', () => {
    playing = !playing;
    update();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      playing = false;
      update();
    }
  });
  document.addEventListener('visibilitychange', update);
  new ResizeObserver(() => {
    if (visible) paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      paint();
      root.classList.add('ready');
    }
    update();
  }).observe(canvas);
  update();
}
init();
