// Kampung Cup — ball.js
// One job: the ball itself. It rolls, slows, bounces off the touchlines, and
// climbs on a shot so a rising shot reads at speed. A goal is scored when it
// crosses a goal line inside the mouth.

import { PITCH, PHYSICS } from './config.js';

export function createBall() {
  return {
    x: PITCH.centerX, y: PITCH.centerY,
    vx: 0, vy: 0,
    z: 0, vz: 0,          // z is height off the grass; a shot rises
    spin: 0, trail: [],   // recent positions, drawn as a motion trail
    lastTouch: null,      // team key that last kicked it
  };
}

export function resetBall(ball, x, y) {
  ball.x = x; ball.y = y;
  ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0;
  ball.trail.length = 0;
}

// A kick in a direction: pass travels flat and fast, a shot rises.
export function kickBall(ball, angle, speed, rise, teamKey) {
  ball.vx = Math.cos(angle) * speed;
  ball.vy = Math.sin(angle) * speed;
  ball.vz = rise;
  ball.lastTouch = teamKey;
}

export function updateBall(ball, dt) {
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 14) ball.trail.shift();

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= Math.pow(PHYSICS.ballFriction, dt * 60);
  ball.vy *= Math.pow(PHYSICS.ballFriction, dt * 60);
  if (Math.hypot(ball.vx, ball.vy) < PHYSICS.ballStop) {
    ball.vx = 0; ball.vy = 0;
  }

  // Height: gravity pulls a rising shot back to the grass.
  if (ball.z > 0 || ball.vz > 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 420 * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.02;

  // Touchlines and the back of the pitch: the ball bounces, street rules.
  // The goal mouths stay open: crossing the line there is a goal, not a bounce.
  const inMouth = Math.abs(ball.y - PITCH.centerY) < PITCH.goalHalf;
  if (ball.x < PITCH.left + PHYSICS.ballRadius && !inMouth) {
    ball.x = PITCH.left + PHYSICS.ballRadius; ball.vx = Math.abs(ball.vx) * 0.7;
  }
  if (ball.x > PITCH.right - PHYSICS.ballRadius && !inMouth) {
    ball.x = PITCH.right - PHYSICS.ballRadius; ball.vx = -Math.abs(ball.vx) * 0.7;
  }
  if (ball.y < PITCH.top + PHYSICS.ballRadius) {
    ball.y = PITCH.top + PHYSICS.ballRadius; ball.vy = Math.abs(ball.vy) * 0.7;
  }
  if (ball.y > PITCH.bottom - PHYSICS.ballRadius) {
    ball.y = PITCH.bottom - PHYSICS.ballRadius; ball.vy = -Math.abs(ball.vy) * 0.7;
  }
}

// Which goal, if any, the ball has just crossed into. Returns 'home',
// 'away' or null. Home defends the left goal, away defends the right.
export function crossedGoalLine(ball) {
  const inMouth = Math.abs(ball.y - PITCH.centerY) < PITCH.goalHalf - 4;
  if (!inMouth) return null;
  if (ball.x < PITCH.left - 6) return 'home';   // into the left net: away scores
  if (ball.x > PITCH.right + 6) return 'away';  // into the right net: home scores
  return null;
}
