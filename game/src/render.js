// Kampung Cup — render.js
// One job: draw the whole game on the canvas. The night pitch with its
// marked areas, both goals and nets, both teams in readable kits, the ball
// with its shadow and motion trail, the scoreboard and clock, the mechanic
// banner, the crowd, and the goal and full-time moments.

import { VIEW, PITCH, TEAMS, PHYSICS } from './config.js';
import { clockText, resultText } from './match.js';
import { drawCrowd } from './crowd.js';

const GRASS_A = '#2e7d32';
const GRASS_B = '#2a7230';
const LINE = 'rgba(255,255,255,0.9)';

export function drawGame(ctx, game) {
  drawSky(ctx, game);
  drawCrowd(ctx, game.crowd);
  drawPitch(ctx);
  drawGoals(ctx);
  drawPlayers(ctx, game);
  drawBall(ctx, game.ball);
  drawScoreboard(ctx, game);
  drawHud(ctx, game);
  if (game.match.phase === 'title') drawTitle(ctx, game);
  if (game.match.phase === 'goal') drawGoalBanner(ctx, game);
  if (game.match.phase === 'fulltime') drawFullTime(ctx, game);
  if (game.scene === 'cover') drawMechanicBanner(ctx);
}

function drawSky(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#0b1026');
  g.addColorStop(0.55, '#101a3a');
  g.addColorStop(1, '#0b1026');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Floodlights: four towers with a soft glow over the pitch.
  for (const x of [150, 470, 810, 1130]) {
    ctx.fillStyle = '#1c2745';
    ctx.fillRect(x - 4, 0, 8, 96);
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath();
    ctx.arc(x, 96, 10, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(x, 96, 4, x, 96, 150);
    glow.addColorStop(0, 'rgba(255,248,214,0.28)');
    glow.addColorStop(1, 'rgba(255,248,214,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, 96, 150, 0, Math.PI * 2);
    ctx.fill();
  }
  // A few stars and the kampung rooftops along the bottom edge.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % VIEW.width;
    const y = (i * 97) % 60 + 4;
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawPitch(ctx) {
  // Mown stripes.
  const stripeW = (PITCH.right - PITCH.left) / 12;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? GRASS_A : GRASS_B;
    ctx.fillRect(PITCH.left + i * stripeW, PITCH.top, stripeW + 1, PITCH.bottom - PITCH.top);
  }
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 3;
  // Boundary.
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.right - PITCH.left, PITCH.bottom - PITCH.top);
  // Halfway line and centre circle with the spot.
  ctx.beginPath();
  ctx.moveTo(PITCH.centerX, PITCH.top);
  ctx.lineTo(PITCH.centerX, PITCH.bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.centerX, PITCH.centerY, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = LINE;
  ctx.beginPath();
  ctx.arc(PITCH.centerX, PITCH.centerY, 4, 0, Math.PI * 2);
  ctx.fill();
  // Marked areas: penalty boxes, six-yard boxes, penalty spots and arcs.
  for (const side of [1, -1]) {
    const edge = side === 1 ? PITCH.left : PITCH.right;
    const dir = side === 1 ? 1 : -1;
    ctx.strokeRect(
      side === 1 ? edge : edge - 150, PITCH.centerY - 130, 150, 260);
    ctx.strokeRect(
      side === 1 ? edge : edge - 58, PITCH.centerY - 62, 58, 124);
    ctx.beginPath();
    ctx.arc(edge + dir * 108, PITCH.centerY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(edge + dir * 108, PITCH.centerY, 62,
      side === 1 ? -0.9 : Math.PI - 0.9, side === 1 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  }
  // Corner arcs.
  for (const [x, y, a0, a1] of [
    [PITCH.left, PITCH.top, 0, Math.PI / 2],
    [PITCH.right, PITCH.top, Math.PI / 2, Math.PI],
    [PITCH.right, PITCH.bottom, Math.PI, Math.PI * 1.5],
    [PITCH.left, PITCH.bottom, Math.PI * 1.5, Math.PI * 2],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 16, a0, a1);
    ctx.stroke();
  }
}

function drawGoals(ctx) {
  for (const side of [1, -1]) {
    const lineX = side === 1 ? PITCH.left : PITCH.right;
    const netX = lineX + (side === 1 ? -PITCH.goalDepth : PITCH.goalDepth);
    // Net: white mesh behind the line.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(Math.min(lineX, netX), PITCH.centerY - PITCH.goalHalf,
      PITCH.goalDepth, PITCH.goalHalf * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    for (let y = PITCH.centerY - PITCH.goalHalf; y <= PITCH.centerY + PITCH.goalHalf; y += 12) {
      ctx.beginPath();
      ctx.moveTo(Math.min(lineX, netX), y);
      ctx.lineTo(Math.max(lineX, netX), y);
      ctx.stroke();
    }
    // Posts and crossbar.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lineX, PITCH.centerY - PITCH.goalHalf);
    ctx.lineTo(lineX, PITCH.centerY + PITCH.goalHalf);
    ctx.stroke();
  }
}

function drawPlayers(ctx, game) {
  const players = [...game.teams.home, ...game.teams.away];
  for (const p of players) drawPlayer(ctx, p, game);
  // Ring around the player you control, and a small arrow for the carrier.
  const controlled = players.find((p) => p.controlled);
  if (controlled) {
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(controlled.x, controlled.y, PHYSICS.playerRadius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawPlayer(ctx, p, game) {
  const team = TEAMS[p.team];
  const bob = p.celebrate > 0 ? -Math.abs(Math.sin(game.time * 10)) * 8 : 0;
  const y = p.y + bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 14, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: shirt circle, head, shorts.
  ctx.fillStyle = team.shorts;
  ctx.beginPath();
  ctx.arc(p.x, y + 8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = team.shirt;
  ctx.beginPath();
  ctx.arc(p.x, y, PHYSICS.playerRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, y, PHYSICS.playerRadius, 0, Math.PI * 2);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(p.x, y - 13, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20242a';
  ctx.beginPath();
  ctx.arc(p.x, y - 15, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  // Facing tick and shirt number.
  ctx.strokeStyle = team.number;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x, y);
  ctx.lineTo(p.x + Math.cos(p.face) * 18, y + Math.sin(p.face) * 18);
  ctx.stroke();
  ctx.fillStyle = team.number;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), p.x, y + 1);
  // Stamina bar under a tired player, and under the controlled one always.
  if (p.controlled || p.stamina < 40) {
    const w = 30;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(p.x - w / 2, y + 22, w, 5);
    ctx.fillStyle = p.stamina < 25 ? '#ff5252' : p.stamina < 55 ? '#ffb300' : '#69f0ae';
    ctx.fillRect(p.x - w / 2, y + 22, (w * p.stamina) / 100, 5);
  }
}

function drawBall(ctx, ball) {
  // Motion trail: a pass that travels leaves a fading line behind it.
  if (ball.trail.length > 2) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ball.trail[0].x, ball.trail[0].y);
    for (const pt of ball.trail) ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  }
  const lift = ball.z;
  const y = ball.y - lift;
  // Shadow stays on the grass and shrinks as the ball rises.
  const shadowR = Math.max(4, PHYSICS.ballRadius - lift * 0.05);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 8, shadowR + 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // The ball: white with black patches, spinning.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ball.x, y, PHYSICS.ballRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, y, PHYSICS.ballRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(ball.x + Math.cos(ball.spin) * 4, y + Math.sin(ball.spin) * 4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x - Math.cos(ball.spin + 1.2) * 5, y - Math.sin(ball.spin + 1.2) * 5, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawScoreboard(ctx, game) {
  const m = game.match;
  const w = 560, h = 54, x = (VIEW.width - w) / 2, y = 6;
  ctx.fillStyle = 'rgba(8,12,24,0.88)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffe66d';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff6b6b';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('MERAH', x + 105, y + h / 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${m.scoreHome}  -  ${m.scoreAway}`, x + w / 2, y + h / 2 + 1);
  ctx.fillStyle = '#6db3ff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('BIRU', x + w - 105, y + h / 2);
  // Clock chip on the right of the board.
  ctx.fillStyle = '#101828';
  roundRect(ctx, x + w + 10, y, 92, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x + w + 10, y, 92, h, 10);
  ctx.stroke();
  ctx.fillStyle = m.clock <= 30 ? '#ff5252' : '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(clockText(m), x + w + 56, y + h / 2 + 1);
  // "KAMPUNG CUP — FINAL" tag on the left of the board.
  ctx.fillStyle = '#101828';
  roundRect(ctx, x - 172, y, 162, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, x - 172, y, 162, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('KAMPUNG CUP', x - 91, y + h / 2 - 9);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px sans-serif';
  ctx.fillText('NIGHT FINAL', x - 91, y + h / 2 + 11);
}

function drawHud(ctx, game) {
  const controlled = [...game.teams.home, ...game.teams.away].find((p) => p.controlled);
  // Controls card, bottom left.
  ctx.fillStyle = 'rgba(8,12,24,0.8)';
  roundRect(ctx, 12, 668, 400, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOVE  WASD / ARROWS      PASS  X / CLICK      SHOOT  C      SPRINT  SHIFT', 24, 690);
  // Stamina card, bottom right.
  if (controlled) {
    ctx.fillStyle = 'rgba(8,12,24,0.8)';
    roundRect(ctx, 868, 668, 400, 42, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`YOU  #${controlled.number}  STAMINA`, 882, 690);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(1050, 681, 180, 12);
    ctx.fillStyle = controlled.stamina < 25 ? '#ff5252' : '#69f0ae';
    ctx.fillRect(1050, 681, (180 * controlled.stamina) / 100, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(controlled.stamina)}`, 1252, 690);
    ctx.textAlign = 'left';
  }
  // Shot hint when the carrier is in range: centred just under the pitch,
  // clear of the controls card so neither text is ever covered.
  if (game.hint) {
    ctx.fillStyle = 'rgba(8,12,24,0.9)';
    roundRect(ctx, 490, 618, 300, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 490, 618, 300, 34, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.hint, 640, 636);
    ctx.textAlign = 'left';
  }
}

function drawMechanicBanner(ctx) {
  ctx.fillStyle = 'rgba(8,12,24,0.88)';
  roundRect(ctx, 330, 66, 620, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffe66d';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 330, 66, 620, 34, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('5-A-SIDE  ·  5-MINUTE MATCHES  ·  PASS / SHOOT / STAMINA', 640, 84);
  ctx.textAlign = 'left';
}

function drawGoalBanner(ctx, game) {
  const m = game.match;
  ctx.fillStyle = 'rgba(8,12,24,0.82)';
  ctx.fillRect(0, 250, VIEW.width, 150);
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GOOOL!', VIEW.width / 2, 310);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`${m.scorerName}  ${m.scoreHome} - ${m.scoreAway}`, VIEW.width / 2, 368);
  ctx.textAlign = 'left';
}

function drawFullTime(ctx, game) {
  const m = game.match;
  ctx.fillStyle = 'rgba(8,12,24,0.86)';
  ctx.fillRect(0, 230, VIEW.width, 190);
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FULL TIME', VIEW.width / 2, 290);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`MERAH ${m.scoreHome}  -  ${m.scoreAway} BIRU`, VIEW.width / 2, 350);
  ctx.fillStyle = '#a7f3c7';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(resultText(m), VIEW.width / 2, 390);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(8,12,24,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 76px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KAMPUNG CUP', VIEW.width / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('5-a-side street football under the lights', VIEW.width / 2, 310);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#c9d4e6';
  ctx.fillText('You are Kampung Merah, attacking right. Pass with X, shoot with C,', VIEW.width / 2, 380);
  ctx.fillText('sprint with Shift — but sprinting drains stamina. First whistle in 5:00.', VIEW.width / 2, 408);
  ctx.fillStyle = '#ffe66d';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO KICK OFF', VIEW.width / 2, 470);
  ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
