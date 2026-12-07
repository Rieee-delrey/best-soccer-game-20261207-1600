// Kampung Cup — main.js
// One job: wire the game together. It owns the loop, the state machine
// (title, play, goal, full time), who you control, passing and shooting,
// and the screenshot scenes (?shot=cover|play|goal|end).

import { VIEW, PITCH, PHYSICS, TEAMS } from './config.js';
import { createInput, consumeInput } from './input.js';
import { createBall, updateBall, kickBall } from './ball.js';
import {
  createTeams, allPlayers, teamOf, closestTo, carrierOf,
  updateControlled, updateAI,
} from './players.js';
import { createMatch, startMatch, updateMatch, clockText } from './match.js';
import { createCrowd, exciteCrowd, updateCrowd } from './crowd.js';
import { drawGame } from './render.js';
import { buildScene } from './scenes.js';
import {
  unlockAudio, playKick, playWhistle, playCheer, playClick,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 7);

const input = createInput(canvas);

let game;
if (shotName) {
  // Screenshot mode: one fixed match moment, rendered once.
  game = buildScene(shotName, shotSeed);
  game.input = input;
  drawGame(ctx, game);
} else {
  game = newLiveGame();
  requestAnimationFrame(tick);
}

function newLiveGame() {
  const teams = createTeams();
  const striker = teams.home.find((p) => p.role === 'FW');
  striker.hasBall = true;
  striker.controlled = true;
  return {
    teams,
    ball: createBall(),
    match: createMatch(),
    crowd: createCrowd(20261207),
    time: 0,
    scene: null,
    hint: null,
    input,
  };
}

let last = performance.now();

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  updateCrowd(game.crowd, dt);
  updateLive(game, dt);
  drawGame(ctx, game);
  consumeInput(input);
  requestAnimationFrame(tick);
}

function updateLive(game, dt) {
  const m = game.match;
  if (m.phase === 'title') {
    if (input.anyKey || input.clicked) {
      unlockAudio();
      playWhistle(false);
      startMatch(m);
      input.anyKey = false;
    }
    return;
  }
  if (m.phase === 'fulltime') {
    if (input.anyKey) {
      const fresh = newLiveGame();
      game.teams = fresh.teams;
      game.ball = fresh.ball;
      game.match = fresh.match;
      game.crowd = fresh.crowd;
      input.anyKey = false;
    }
    return;
  }

  updateMatch(m, game.teams, game.ball, dt, (scorerTeam, scorerName) => {
    exciteCrowd(game.crowd);
    playCheer();
    playWhistle(true);
    const scorers = teamOf(game.teams, scorerTeam);
    const hero = closestTo(scorers, game.ball.x, game.ball.y);
    if (hero) hero.celebrate = 1;
    void scorerName;
  });
  if (m.phase !== 'play') return;

  const players = allPlayers(game.teams);
  const carrier = carrierOf(players, game.ball);

  // Ball: free ball rolls; a carried ball stays at its carrier's feet.
  if (!carrier) updateBall(game.ball, dt);

  // Who you control: the carrier when Merah have it, else the nearest
  // Merah shirt to the ball, so you are always the presser or the playmaker.
  let controlled = players.find((p) => p.controlled);
  const want = carrier && carrier.team === 'home'
    ? carrier
    : closestTo(game.teams.home.filter((p) => p.role !== 'GK'), game.ball.x, game.ball.y);
  if (want && want !== controlled) {
    if (controlled) controlled.controlled = false;
    want.controlled = true;
    controlled = want;
  }

  // Passing, shooting and the mouse, for the player you control.
  if (controlled && controlled.hasBall) {
    if (input.passPressed) doPass(game, controlled);
    else if (input.shootPressed) doShoot(game, controlled);
    else if (input.clicked) doClick(game, controlled);
  }

  // Move everyone.
  for (const p of players) {
    if (p.controlled) updateControlled(p, input, game.ball, dt);
    else updateAI(p, game.teams, game.ball, carrierOf(players, game.ball), dt);
  }

  // AI shots and tackles, flagged by updateAI.
  for (const p of players) {
    if (p.wantShoot && p.hasBall) {
      p.wantShoot = false;
      doShoot(game, p);
    }
    if (p.wantSteal) {
      p.wantSteal = false;
      const c = carrierOf(players, game.ball);
      if (c && c.team !== p.team && Math.hypot(p.x - c.x, p.y - c.y) < PHYSICS.tackleRange + 6) {
        c.hasBall = false;
        p.hasBall = true;
        game.ball.x = p.x; game.ball.y = p.y;
      }
    }
  }

  // Trapping: a loose ball that reaches a player's feet is theirs.
  if (!carrierOf(players, game.ball) && Math.hypot(game.ball.vx, game.ball.vy) < 320) {
    const near = closestTo(players, game.ball.x, game.ball.y);
    if (near && Math.hypot(near.x - game.ball.x, near.y - game.ball.y) < 24) {
      near.hasBall = true;
      game.ball.vx = 0; game.ball.vy = 0; game.ball.z = 0;
      game.ball.x = near.x; game.ball.y = near.y;
    }
  }

  // Hint: in shooting range, say so.
  const goalX = PITCH.right;
  if (controlled && controlled.hasBall) {
    const d = Math.hypot(goalX - controlled.x, PITCH.centerY - controlled.y);
    game.hint = d < 260 ? 'SHOOT!  C — IN RANGE' : null;
  } else {
    game.hint = null;
  }
}

// Pass to the teammate best placed for the run: ahead in the direction you
// are moving, or toward the click, weighted toward the goal you attack.
function doPass(game, passer) {
  const mates = game.teams[passer.team].filter((p) => p !== passer && p.role !== 'GK');
  let dirX = Math.cos(passer.face), dirY = Math.sin(passer.face);
  if (game.input.clicked && game.input.clickX !== null) {
    const dx = game.input.clickX - passer.x, dy = game.input.clickY - passer.y;
    const len = Math.hypot(dx, dy) || 1;
    dirX = dx / len; dirY = dy / len;
  }
  let best = null, bestScore = -Infinity;
  for (const mate of mates) {
    const dx = mate.x - passer.x, dy = mate.y - passer.y;
    const d = Math.hypot(dx, dy) || 1;
    const align = (dx * dirX + dy * dirY) / d;
    const forward = passer.team === 'home' ? dx / d : -dx / d;
    const score = align * 2 + forward * 0.8 - d / 900;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  if (!best) return;
  passer.hasBall = false;
  const angle = Math.atan2(best.y - passer.y, best.x - passer.x);
  const dist = Math.hypot(best.x - passer.x, best.y - passer.y);
  const speed = Math.min(PHYSICS.passSpeed, 320 + dist * 0.7);
  kickBall(game.ball, angle, speed, 0, passer.team);
  game.ball.x = passer.x + Math.cos(angle) * 22;
  game.ball.y = passer.y + Math.sin(angle) * 22;
  playKick();
}

// Shoot at the goal you attack: straight at the far post with a rise, so
// the shot climbs and the keeper has to guess.
function doShoot(game, shooter) {
  const team = TEAMS[shooter.team];
  const goalX = team.attackRight ? PITCH.right : PITCH.left;
  const post = PITCH.centerY + (shooter.y > PITCH.centerY ? -52 : 52);
  const angle = Math.atan2(post - shooter.y, goalX - shooter.x);
  shooter.hasBall = false;
  kickBall(game.ball, angle, PHYSICS.shotSpeed, PHYSICS.shotRise, shooter.team);
  game.ball.x = shooter.x + Math.cos(angle) * 22;
  game.ball.y = shooter.y + Math.sin(angle) * 22;
  playKick();
}

// A click passes toward the click; a click inside the shooting third
// takes the shot on instead.
function doClick(game, player) {
  const goalX = player.team === 'home' ? PITCH.right : PITCH.left;
  const nearGoal = Math.abs(game.input.clickX - goalX) < 260
    && Math.abs(game.input.clickY - PITCH.centerY) < 160;
  if (nearGoal) doShoot(game, player);
  else doPass(game, player);
}

export { game, clockText };
