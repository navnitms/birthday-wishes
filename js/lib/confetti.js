// Paper confetti physics: small rectangles that fall, sway and spin.
export const CONFETTI_COLORS = ['#fbf7ef', '#b5523b', '#d9a441', '#9aa77f', '#d8a39a'];

const between = (rand, lo, hi) => lo + rand() * (hi - lo);

export function makePieces(count, width, rand = Math.random) {
  return Array.from({ length: count }, () => ({
    x: rand() * width,
    y: between(rand, -120, -1),
    w: between(rand, 6, 10),
    h: between(rand, 10, 16),
    vx: between(rand, -20, 20),
    vy: between(rand, 60, 140),
    rot: rand() * Math.PI * 2,
    vr: between(rand, -3, 3),
    phase: rand() * Math.PI * 2,
    color: CONFETTI_COLORS[Math.floor(rand() * CONFETTI_COLORS.length)],
  }));
}

export function stepPieces(pieces, dt, height) {
  for (const p of pieces) {
    p.phase += dt * 3;
    p.x += (p.vx + Math.sin(p.phase) * 30) * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }
  return pieces.filter((p) => p.y < height + 20);
}
