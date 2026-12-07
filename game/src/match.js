// Kampung Cup — match.js
// One job: the match itself. The clock, the score, kickoffs, the goal flash
// and the final whistle. A match can end: at 0:00 the whistle blows and the
// result stands.

import { MATCH, PITCH } from './config.js';
import { crossedGoalLine, resetBall } from './ball.js';
import { resetForKickoff } from './players.js';

export function createMatch() {
  return {
    phase: 'title',        // title | play | goal | fulltime
    clock: MATCH.lengthSeconds,
    scoreHome: 0, scoreAway: 0,
    scorer: null,          // team key that scored last
    scorerName: '',
    phaseTime: 0,          // seconds spent in this phase
    goalCount: 0,
  };
}

export function clockText(match) {
  const s = Math.max(0, Math.ceil(match.clock));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function startMatch(match) {
  match.phase = 'play';
  match.phaseTime = 0;
}

export function scoreGoal(match, teams, ball, concedingTeam, scorerName) {
  if (concedingTeam === 'home') match.scoreAway += 1;
  else match.scoreHome += 1;
  match.scorer = concedingTeam === 'home' ? 'away' : 'home';
  match.scorerName = scorerName;
  match.goalCount += 1;
  match.phase = 'goal';
  match.phaseTime = 0;
}

export function updateMatch(match, teams, ball, dt, onGoal) {
  if (match.phase === 'play') {
    match.clock -= dt;
    match.phaseTime += dt;
    const conceded = crossedGoalLine(ball);
    if (conceded) {
      const scorer = ball.lastTouch || (conceded === 'home' ? 'away' : 'home');
      const scorerName = scorer === 'home' ? 'KAMPUNG MERAH' : 'KAMPUNG BIRU';
      scoreGoal(match, teams, ball, conceded, scorerName);
      onGoal(match.scorer, match.scorerName);
      return;
    }
    if (match.clock <= 0) {
      match.clock = 0;
      match.phase = 'fulltime';
      match.phaseTime = 0;
    }
  } else if (match.phase === 'goal') {
    match.phaseTime += dt;
    if (match.phaseTime >= MATCH.goalFlash) {
      // Back to the centre spot: the side that conceded kicks off.
      const conceding = match.scorer === 'home' ? 'away' : 'home';
      resetForKickoff(teams, conceding);
      resetBall(ball, PITCH.centerX, PITCH.centerY);
      match.phase = 'play';
      match.phaseTime = 0;
    }
  } else if (match.phase === 'fulltime') {
    match.phaseTime += dt;
  }
}

export function resultText(match) {
  if (match.scoreHome > match.scoreAway) return 'KAMPUNG MERAH WIN THE CUP';
  if (match.scoreAway > match.scoreHome) return 'KAMPUNG BIRU WIN THE CUP';
  return 'A DRAW UNDER THE LIGHTS';
}
