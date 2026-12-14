// Draws falling paper confetti on a canvas, then clears it.
import { makePieces, stepPieces } from './lib/confetti.js';

export function launchConfetti(canvas, { reducedMotion, schedule = (cb) => requestAnimationFrame(cb) }) {
  const total = reducedMotion ? 40 : 160;
  const spawnMs = reducedMotion ? 400 : 1500;
  const maxMs = reducedMotion ? 1500 : 5000;
  const fadeMs = 700; // pieces are still mid-air at the cutoff, so they fade rather than vanish

  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.width;
  const height = canvas.clientHeight || canvas.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let pieces = [];
  let spawned = 0;
  const start = performance.now();
  let last = start;

  return new Promise((resolve) => {
    function frame(now) {
      const elapsed = now - start;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const due = Math.min(total, Math.ceil((total * elapsed) / spawnMs));
      if (due > spawned) {
        pieces = pieces.concat(makePieces(due - spawned, width));
        spawned = due;
      }
      pieces = stepPieces(pieces, dt, height);

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = Math.min(1, Math.max(0, (maxMs - elapsed) / fadeMs));
      for (const p of pieces) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(Math.cos(p.phase), 1);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (elapsed >= maxMs || (spawned >= total && pieces.length === 0)) {
        ctx.clearRect(0, 0, width, height);
        resolve();
        return;
      }
      schedule(frame);
    }
    schedule(frame);
  });
}
