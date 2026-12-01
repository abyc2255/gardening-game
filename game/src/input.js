// Input: mouse and keyboard for the garden canvas.
//
// Clicking a bed applies the tool in hand — plant the selected seed, water
// with the can, or harvest / clear aphids with the hand. Clicking the well
// refills the can for free. Keys 1/2/3 switch tools, Space ends the day.

import { bedAt, wellAt } from './render.js';

export function bindInput(canvas, actions) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    actions.onCursor(p.x, p.y, true);
  });
  canvas.addEventListener('mouseleave', () => {
    actions.onCursor(-100, -100, false);
  });
  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    if (wellAt(p.x, p.y)) {
      actions.onWell();
      return;
    }
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) actions.onBed(bed, p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.key === '1') actions.onTool('seed');
    else if (event.key === '2') actions.onTool('water');
    else if (event.key === '3') actions.onTool('hand');
    else if (event.key === ' ') {
      event.preventDefault();
      actions.onEndDay();
    }
  });
}
