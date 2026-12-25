// Shared action state for the next renderer: keyboard, touch and standard gamepads.
export function deadzone(value, threshold = 0.18) {
  return Math.abs(value) <= threshold ? 0 : Math.sign(value) * (Math.abs(value) - threshold) / (1 - threshold);
}
export function readStandardGamepad(pad) {
  if (!pad || pad.connected === false || pad.mapping !== 'standard') return null;
  const axis = i => deadzone(pad.axes[i] || 0);
  const button = i => !!pad.buttons[i]?.pressed;
  return { moveX: axis(0), moveY: -axis(1), lookX: axis(2), lookY: axis(3),
    interact: button(0), run: button(10), pause: button(9),
    throttle: pad.buttons[7]?.value || 0, brake: pad.buttons[6]?.value || 0 };
}
export class InputController {
  constructor(target = window, readPads = () => navigator.getGamepads?.() || []) {
    this.keys = new Set(); this.pending = new Set(); this.touch = {}; this.previous = {}; this.target = target; this.readPads = readPads;
    this.down = e => { if (!e.target?.closest?.('input,textarea,select,[contenteditable=true]')) { this.keys.add(e.code); if (!e.repeat) { if(e.code==='KeyE')this.pending.add('interact'); if(e.code==='Escape')this.pending.add('pause'); } } };
    this.up = e => this.keys.delete(e.code);
    this.clear = () => { this.keys.clear(); this.pending.clear(); this.touch = {}; this.previous = {}; };
    target.addEventListener('keydown', this.down); target.addEventListener('keyup', this.up); target.addEventListener('blur', this.clear);
  }
  // Touch widgets feed normalized axes; pointerup and pointercancel must reset them.
  setTouch(actions) { for(const key of ['interact','pause']) if(actions[key]&&!this.touch[key])this.pending.add(key); Object.assign(this.touch, actions); }
  sample(driving=false) {
    const has = (...codes) => codes.some(c => this.keys.has(c));
    const state = { moveX: +has('KeyD') - +has('KeyA'),
      moveY: +has('KeyW','ArrowUp') - +has('KeyS','ArrowDown'), lookX: 0, lookY: 0,
      interact: has('KeyE'), run: has('ShiftLeft','ShiftRight'), pause: has('Escape'),
      throttle: +has('KeyW','ArrowUp'), brake: +has('KeyS','ArrowDown') };
    // Physical codes keep the same key positions on AZERTY and QWERTY.
    let pads = []; try { pads = Array.from(this.readPads()); } catch {}
    const sources = [...pads.map(readStandardGamepad).filter(Boolean), this.touch];
    for (const source of sources) for (const [key,value] of Object.entries(source)) {
      if (!(key in state)) continue;
      if (typeof state[key] === 'boolean') state[key] ||= !!value;
      else if (Number.isFinite(value) && Math.abs(value) > Math.abs(state[key])) state[key] = Math.max(-1,Math.min(1,value));
    }
    if(driving){
      const arrows=Number(has('ArrowRight'))-Number(has('ArrowLeft'));
      state.steer=arrows||state.moveX;
    }
    const length = Math.hypot(state.moveX,state.moveY);
    if (length > 1) { state.moveX /= length; state.moveY /= length; }
    for (const action of ['interact','pause']) state[action+'Pressed'] = this.pending.has(action) || state[action] && !this.previous[action];
    this.pending.clear();
    this.previous = {...state}; return state;
  }
  dispose() {
    this.target.removeEventListener('keydown',this.down); this.target.removeEventListener('keyup',this.up);
    this.target.removeEventListener('blur',this.clear); this.clear();
  }
}

