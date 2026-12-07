// Kampung Cup — config.js
// One job: every number that tunes the game lives here, so the pitch, the
// teams, the clock and the physics can be balanced without touching logic.

export const VIEW = { width: 1280, height: 720 };

// The pitch sits between the two stands. Goals open on the left and right.
export const PITCH = {
  left: 70, right: 1210, top: 108, bottom: 612,
  goalHalf: 78,          // half the height of a goal mouth
  goalDepth: 26,         // how far the net sticks out past the line
  centerX: 640, centerY: 360,
};

export const MATCH = {
  lengthSeconds: 300,    // a full match is five minutes
  kickoffPause: 1.2,     // seconds the whistle holds after a goal
  goalFlash: 2.6,        // seconds the GOOOL banner stays up
};

export const PHYSICS = {
  ballFriction: 0.985,   // per tick at 60 ticks a second
  ballStop: 6,           // below this speed the ball is dead
  ballRadius: 9,
  playerRadius: 15,
  maxRunSpeed: 235,      // pixels a second, fresh legs
  sprintBoost: 1.45,     // sprint multiplier while stamina lasts
  tiredSpeed: 0.62,      // speed factor when stamina is spent
  passSpeed: 520,
  shotSpeed: 760,
  shotRise: 150,         // how high a shot climbs (its z arc)
  tackleRange: 26,
  stealChance: 0.55,     // a clean tackle wins the ball this often
};

export const STAMINA = {
  max: 100,
  sprintDrain: 26,       // per second of sprinting
  jogDrain: 3,           // per second of running
  recover: 11,           // per second while walking or standing
  tiredBelow: 25,        // under this the player is gassed
};

// The two kampung sides. Original names, original kits.
export const TEAMS = {
  home: {
    key: 'home', name: 'KAMPUNG MERAH', short: 'MERAH',
    shirt: '#d92626', shorts: '#ffffff', socks: '#d92626',
    number: '#ffffff', attackRight: true,
  },
  away: {
    key: 'away', name: 'KAMPUNG BIRU', short: 'BIRU',
    shirt: '#1f6fd6', shorts: '#101820', socks: '#1f6fd6',
    number: '#ffffff', attackRight: false,
  },
};

// Shirt numbers and home-spot roles for a 5-a-side side:
// 1 goalkeeper, 2 and 3 defenders, 4 midfielder, 5 striker.
export const ROLES = [
  { role: 'GK', number: 1, homeX: 0.06, homeY: 0.50 },
  { role: 'DF', number: 2, homeX: 0.24, homeY: 0.26 },
  { role: 'DF', number: 3, homeX: 0.24, homeY: 0.74 },
  { role: 'MF', number: 4, homeX: 0.46, homeY: 0.50 },
  { role: 'FW', number: 5, homeX: 0.68, homeY: 0.50 },
];

export const CROWD = {
  rowsTop: 3, rowsBottom: 3, gap: 15,
  colors: ['#ffd166', '#ef476f', '#06d6a0', '#f8f9fa', '#ff9f1c', '#8ecae6', '#ffb703'],
};
