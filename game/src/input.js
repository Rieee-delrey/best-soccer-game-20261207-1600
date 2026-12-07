// Kampung Cup — input.js
// One job: read the keyboard and the mouse and hand the game clean intents:
// which way to run, whether to pass, shoot or sprint, and where clicked.

const MOVE_KEYS = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    moveX: 0, moveY: 0,
    passPressed: false, shootPressed: false,
    sprint: false, paused: false,
    clickX: null, clickY: null, clicked: false,
    anyKey: false,
  };

  function refreshMove() {
    let x = 0, y = 0;
    for (const code of keys) {
      const dir = MOVE_KEYS[code];
      if (dir) { x += dir[0]; y += dir[1]; }
    }
    const len = Math.hypot(x, y) || 1;
    state.moveX = x / len; state.moveY = y / len;
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    state.anyKey = true;
    if (e.code === 'KeyX' || e.code === 'Space') state.passPressed = true;
    if (e.code === 'KeyC') state.shootPressed = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') state.sprint = true;
    if (e.code === 'KeyP') state.paused = !state.paused;
    refreshMove();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') state.sprint = false;
    refreshMove();
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    state.clickX = (e.clientX - rect.left) * scaleX;
    state.clickY = (e.clientY - rect.top) * scaleY;
    state.clicked = true;
    state.anyKey = true;
  });
  window.addEventListener('blur', () => {
    keys.clear();
    state.sprint = false;
    refreshMove();
  });
  return state;
}

// Called once a tick after the game has read the edge-triggered intents,
// so a single key press never fires twice.
export function consumeInput(state) {
  state.passPressed = false;
  state.shootPressed = false;
  state.clicked = false;
}
