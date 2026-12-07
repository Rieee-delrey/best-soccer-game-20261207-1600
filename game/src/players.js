// Kampung Cup — players.js
// One job: the twenty outfielders and keepers. It builds both teams, moves
// the player you control, and runs the AI: teammates spread into space and
// offer a pass, opponents press the carrier, keepers guard their line.
// Stamina lives here too: sprinting drains it, walking restores it, and a
// gassed player runs slower, so shaping a move beats chasing the ball.

import { PITCH, PHYSICS, STAMINA, TEAMS, ROLES } from './config.js';

export function createPlayer(team, role, index) {
  const spot = roleSpot(team, role);
  return {
    team: team.key, role: role.role, number: role.number,
    x: spot.x, y: spot.y, homeX: spot.x, homeY: spot.y,
    vx: 0, vy: 0, face: team.attackRight ? 0 : Math.PI,
    stamina: STAMINA.max, hasBall: false,
    controlled: false, celebrate: 0,
  };
}

function roleSpot(team, role) {
  const w = PITCH.right - PITCH.left;
  const h = PITCH.bottom - PITCH.top;
  const fx = team.attackRight ? role.homeX : 1 - role.homeX;
  return {
    x: PITCH.left + fx * w,
    y: PITCH.top + role.homeY * h,
  };
}

export function createTeams() {
  const home = ROLES.map((r) => createPlayer(TEAMS.home, r));
  const away = ROLES.map((r) => createPlayer(TEAMS.away, r));
  return { home, away };
}

export function allPlayers(teams) {
  return [...teams.home, ...teams.away];
}

export function teamOf(teams, key) {
  return key === 'home' ? teams.home : teams.away;
}

export function otherTeam(teams, key) {
  return key === 'home' ? teams.away : teams.home;
}

// The carrier is the player standing on the ball.
export function carrierOf(players, ball) {
  let best = null, bestD = 30;
  for (const p of players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// The closest player of a team to a point; used to pick who you control.
export function closestTo(players, x, y) {
  let best = null, bestD = Infinity;
  for (const p of players) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

function clampToPitch(p) {
  p.x = Math.max(PITCH.left + 12, Math.min(PITCH.right - 12, p.x));
  p.y = Math.max(PITCH.top + 12, Math.min(PITCH.bottom - 12, p.y));
}

function movePlayer(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) { p.vx = 0; p.vy = 0; return; }
  const step = Math.min(d, speed * dt);
  p.vx = (dx / d) * step / dt;
  p.vy = (dy / d) * step / dt;
  p.x += (dx / d) * step;
  p.y += (dy / d) * step;
  p.face = Math.atan2(dy, dx);
  clampToPitch(p);
}

function speedOf(p, sprinting) {
  let speed = PHYSICS.maxRunSpeed;
  if (sprinting) speed *= PHYSICS.sprintBoost;
  if (p.stamina < STAMINA.tiredBelow) speed *= PHYSICS.tiredSpeed;
  if (p.hasBall) speed *= 0.92; // dribbling is a touch slower
  return speed;
}

function spendStamina(p, sprinting, moving, dt) {
  if (sprinting && moving) p.stamina -= STAMINA.sprintDrain * dt;
  else if (moving) p.stamina -= STAMINA.jogDrain * dt;
  else p.stamina += STAMINA.recover * dt;
  p.stamina = Math.max(0, Math.min(STAMINA.max, p.stamina));
}

// --- the player you control -------------------------------------------------

export function updateControlled(p, input, ball, dt) {
  const moving = Math.hypot(input.moveX, input.moveY) > 0.1;
  const sprinting = input.sprint && p.stamina > 0;
  const speed = speedOf(p, sprinting);
  p.x += input.moveX * speed * dt;
  p.y += input.moveY * speed * dt;
  if (moving) p.face = Math.atan2(input.moveY, input.moveX);
  clampToPitch(p);
  spendStamina(p, sprinting, moving, dt);
  if (p.hasBall) {
    // The ball sticks to the carrier's feet, a step ahead.
    ball.x = p.x + Math.cos(p.face) * 20;
    ball.y = p.y + Math.sin(p.face) * 20;
    ball.vx = 0; ball.vy = 0; ball.z = 0;
  }
}

// --- the AI -----------------------------------------------------------------

function keeperTarget(p, ball, team) {
  const goalX = team.attackRight ? PITCH.left : PITCH.right;
  const toward = goalX + (team.attackRight ? 26 : -26);
  const follow = (ball.y - PITCH.centerY) * 0.42;
  return { x: toward, y: PITCH.centerY + follow };
}

function supportSpot(p, ball, team) {
  // Spread out: hold your lane, drift toward the ball's side, stay goal-side
  // of your home spot so a pass always has a runner ahead of it.
  const dir = team.attackRight ? 1 : -1;
  const x = p.homeX + dir * (ball.x - PITCH.centerX) * 0.18;
  const y = p.homeY + (ball.y - p.homeY) * 0.22;
  return { x, y };
}

function pressTarget(ball, team) {
  // Press the carrier, but from the goal side, so a beaten presser is not
  // left chasing: cut the lane to your own goal first.
  const goalX = team.attackRight ? PITCH.left : PITCH.right;
  const gx = ball.x + (goalX - ball.x) * 0.12;
  return { x: gx, y: ball.y };
}

export function updateAI(p, teams, ball, carrier, dt) {
  const team = p.team === 'home' ? TEAMS.home : TEAMS.away;
  const myTeam = teamOf(teams, p.team);
  const oppTeam = otherTeam(teams, p.team);
  const weHaveIt = carrier && carrier.team === p.team;
  const sprinting = false;
  let target;

  if (p.role === 'GK') {
    target = keeperTarget(p, ball, team);
    movePlayer(p, target.x, target.y, speedOf(p, false) * 0.8, dt);
    spendStamina(p, false, true, dt);
    return;
  }

  if (weHaveIt) {
    if (p.hasBall) {
      // The AI carrier dribbles toward the goal it attacks, then shoots.
      const goalX = team.attackRight ? PITCH.right : PITCH.left;
      const dGoal = Math.hypot(goalX - p.x, PITCH.centerY - p.y);
      movePlayer(p, goalX, PITCH.centerY + (p.y - PITCH.centerY) * 0.4,
        speedOf(p, false), dt);
      spendStamina(p, false, true, dt);
      ball.x = p.x + Math.cos(p.face) * 20;
      ball.y = p.y + Math.sin(p.face) * 20;
      ball.vx = 0; ball.vy = 0;
      if (dGoal < 190 && ball.z === 0) {
        // In range: shoot. The caller handles the kick.
        p.wantShoot = true;
      }
    } else {
      target = supportSpot(p, ball, team);
      movePlayer(p, target.x, target.y, speedOf(p, false) * 0.85, dt);
      spendStamina(p, false, true, dt);
    }
    return;
  }

  // We do not have it: the nearest two press, the rest hold shape.
  const ranked = [...myTeam].filter((q) => q.role !== 'GK')
    .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
  const pressing = ranked[0] === p || ranked[1] === p;
  if (pressing && carrier) {
    target = pressTarget(ball, team);
    movePlayer(p, target.x, target.y, speedOf(p, true) * 0.95, dt);
    spendStamina(p, true, true, dt);
    // A tackle: shoulder to shoulder with the carrier wins the ball often.
    const d = Math.hypot(p.x - carrier.x, p.y - carrier.y);
    if (d < PHYSICS.tackleRange && Math.random() < PHYSICS.stealChance * dt * 8) {
      p.wantSteal = true;
    }
  } else {
    target = supportSpot(p, ball, team);
    movePlayer(p, target.x, target.y, speedOf(p, false) * 0.7, dt);
    spendStamina(p, false, true, dt);
  }
}

// After a goal, everyone jogs back to their home spot for the kickoff.
export function resetForKickoff(teams, concedingTeam) {
  for (const p of allPlayers(teams)) {
    const team = p.team === 'home' ? TEAMS.home : TEAMS.away;
    const spot = roleSpot(team, ROLES.find((r) => r.number === p.number));
    p.x = spot.x; p.y = spot.y;
    p.homeX = spot.x; p.homeY = spot.y;
    p.hasBall = false; p.wantShoot = false; p.wantSteal = false;
    p.face = team.attackRight ? 0 : Math.PI;
    p.stamina = Math.max(p.stamina, 60);
  }
  // The conceding side takes the kickoff: its striker starts on the ball.
  const takers = teamOf(teams, concedingTeam);
  const striker = takers.find((p) => p.role === 'FW');
  striker.x = PITCH.centerX - (concedingTeam === 'home' ? 14 : -14);
  striker.y = PITCH.centerY;
  striker.hasBall = true;
}
