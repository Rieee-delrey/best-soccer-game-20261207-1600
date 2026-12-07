// Kampung Cup — scenes.js
// One job: the four fixed match moments the screenshots are taken from.
// Each scene is a real game state (teams, ball, score, clock) built from a
// seed, so a screenshot is a render of the game's own code, not a mock-up.

import { PITCH, TEAMS } from './config.js';
import { makeRng, range } from './rng.js';
import { createTeams, allPlayers } from './players.js';
import { createBall } from './ball.js';
import { createMatch } from './match.js';
import { createCrowd } from './crowd.js';

function baseState(seed) {
  return {
    teams: createTeams(),
    ball: createBall(),
    match: createMatch(),
    crowd: createCrowd(seed),
    time: 1.7,
    scene: null,
    hint: null,
  };
}

// Scatter every player near their role spot so the pitch reads as a match
// in progress, not a kickoff line-up.
function scatter(game, rng, spread) {
  for (const p of allPlayers(game.teams)) {
    p.x = p.homeX + range(rng, -spread, spread);
    p.y = p.homeY + range(rng, -spread * 0.7, spread * 0.7);
    p.x = Math.max(PITCH.left + 20, Math.min(PITCH.right - 20, p.x));
    p.y = Math.max(PITCH.top + 20, Math.min(PITCH.bottom - 20, p.y));
  }
}

function place(game, teamKey, number, x, y, face) {
  const p = game.teams[teamKey].find((q) => q.number === number);
  p.x = x; p.y = y;
  if (face !== undefined) p.face = face;
  return p;
}

function setScore(game, home, away, clockSeconds, phase) {
  game.match.scoreHome = home;
  game.match.scoreAway = away;
  game.match.clock = clockSeconds;
  game.match.phase = phase;
  game.match.phaseTime = 0;
}

export function buildScene(name, seed) {
  const rng = makeRng(seed);
  const game = baseState(seed);
  game.scene = name;

  if (name === 'cover') {
    // Late in the final: 2-1, nineteen seconds left, Merah breaking into
    // the box. The pass is travelling, the crowd is on its feet.
    setScore(game, 2, 1, 19, 'play');
    scatter(game, rng, 90);
    const passer = place(game, 'home', 4, 880, 300, -0.3);
    passer.hasBall = false;
    const striker = place(game, 'home', 5, 1060, 330, -0.1);
    place(game, 'away', 2, 1010, 260, Math.PI);
    place(game, 'away', 3, 1030, 430, Math.PI);
    place(game, 'away', 1, 1160, 360, Math.PI);
    place(game, 'home', 2, 700, 470, 0);
    place(game, 'home', 3, 760, 200, 0);
    game.ball.x = 960; game.ball.y = 318;
    game.ball.vx = 520; game.ball.vy = -40;
    game.ball.lastTouch = 'home';
    for (let i = 0; i < 12; i++) {
      game.ball.trail.push({ x: 960 - i * 26, y: 318 + i * 2, z: 0 });
    }
    game.crowd.excitement = 0.75;
    game.hint = 'SHOOT!  C — IN RANGE';
    const controlled = game.teams.home.find((p) => p.number === 4);
    controlled.controlled = true;
    controlled.stamina = 62;
    striker.stamina = 81;
    void passer;
  } else if (name === 'play') {
    // Mid-match, 1-1, the ball in midfield with Merah's striker turning.
    setScore(game, 1, 1, 134, 'play');
    scatter(game, rng, 110);
    const striker = place(game, 'home', 5, 640, 350, 0.4);
    striker.hasBall = true;
    striker.controlled = true;
    striker.stamina = 74;
    game.ball.x = 660; game.ball.y = 362;
    place(game, 'away', 4, 700, 390, Math.PI);
    place(game, 'away', 5, 600, 300, Math.PI);
    game.crowd.excitement = 0.4;
  } else if (name === 'goal') {
    // The ball has just crossed the line: 3-1, the crowd jumping, the
    // scorer celebrating in front of the net.
    setScore(game, 3, 1, 61, 'goal');
    game.match.scorer = 'home';
    game.match.scorerName = 'KAMPUNG MERAH';
    scatter(game, rng, 100);
    const scorer = place(game, 'home', 5, 1120, 330, 0);
    scorer.celebrate = 1;
    place(game, 'home', 4, 1020, 420, 0.3);
    place(game, 'away', 1, 1180, 430, Math.PI);
    place(game, 'away', 2, 1080, 260, Math.PI);
    game.ball.x = 1216; game.ball.y = 352;
    game.ball.vx = 0; game.ball.vy = 0;
    game.ball.lastTouch = 'home';
    game.crowd.excitement = 1;
  } else if (name === 'end') {
    // The final whistle: 3-2, full time, Merah lift the Kampung Cup.
    setScore(game, 3, 2, 0, 'fulltime');
    scatter(game, rng, 80);
    const scorer = place(game, 'home', 5, 640, 300, -Math.PI / 2);
    scorer.celebrate = 1;
    place(game, 'home', 4, 590, 380, -Math.PI / 2);
    place(game, 'home', 2, 700, 380, -Math.PI / 2);
    game.ball.x = 640; game.ball.y = 440;
    game.crowd.excitement = 0.9;
  } else {
    // Unknown shot name: fall back to a plain mid-match frame.
    setScore(game, 0, 0, 280, 'play');
    scatter(game, rng, 100);
    game.ball.x = PITCH.centerX; game.ball.y = PITCH.centerY;
  }
  return game;
}

export { TEAMS };
