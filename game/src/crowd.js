// Kampung Cup — crowd.js
// One job: the crowd around the pitch. Rows of neighbours who sway, wave
// and jump out of their seats when the ball crosses the line.

import { CROWD, PITCH } from './config.js';
import { makeRng, pick, range } from './rng.js';

export function createCrowd(seed) {
  const rng = makeRng(seed);
  const fans = [];
  const width = PITCH.right - PITCH.left;
  for (let row = 0; row < CROWD.rowsTop; row++) {
    for (let i = 0; i < Math.floor(width / CROWD.gap); i++) {
      fans.push(makeFan(rng, PITCH.left + i * CROWD.gap + 6, 26 + row * 26, row));
    }
  }
  for (let row = 0; row < CROWD.rowsBottom; row++) {
    for (let i = 0; i < Math.floor(width / CROWD.gap); i++) {
      fans.push(makeFan(rng, PITCH.left + i * CROWD.gap + 6, 646 + row * 24, row));
    }
  }
  return { fans, excitement: 0.25, time: 0 };
}

function makeFan(rng, x, y, row) {
  return {
    x, y, baseY: y,
    color: pick(rng, CROWD.colors),
    phase: rng() * Math.PI * 2,
    jump: range(rng, 6, 16),
    size: range(rng, 5, 8),
  };
}

// A goal sends the crowd wild; it settles back to a murmur afterwards.
export function exciteCrowd(crowd) {
  crowd.excitement = 1;
}

export function updateCrowd(crowd, dt) {
  crowd.time += dt;
  crowd.excitement = Math.max(0.25, crowd.excitement - dt * 0.25);
}

export function drawCrowd(ctx, crowd) {
  const t = crowd.time;
  for (const fan of crowd.fans) {
    const bounce = Math.sin(t * 3 + fan.phase) * 2 * crowd.excitement;
    const jump = crowd.excitement > 0.8
      ? -Math.abs(Math.sin(t * 7 + fan.phase)) * fan.jump * crowd.excitement
      : 0;
    const y = fan.baseY + bounce + jump;
    // Head and shoulders, one neighbour per dot.
    ctx.fillStyle = fan.color;
    ctx.beginPath();
    ctx.arc(fan.x, y, fan.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(fan.x - fan.size, y + fan.size - 1, fan.size * 2, fan.size + 2);
  }
}
