// Brick: controls — DJI-style fixed twin sticks (self-centring), sensitivity curve, buttons, keyboard.
// Left stick: up/down = climb (heli/drone) or power up/down (planes), left/right = yaw/rudder.
// Right stick: up/down = forward/back (heli/drone) or nose down/up (planes), left/right = roll/bank.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SENS = { soft: { rate: 0.65, expo: 0.6 }, normal: { rate: 0.85, expo: 0.45 }, sharp: { rate: 1.0, expo: 0.2 } };

export function createControls({ left, right, knobL, knobR, baseL, baseR, onButton }) {
  const st = { lx: 0, ly: 0, rx: 0, ry: 0, throttle: 0, brake: false, boost: false, flaps: false, gear: true, invert: false, mode: 'wing', assist: true, sens: 'normal' };
  function stick(zone, base, knob, side) {
    let id = null;
    const setFrom = e => {
      const r = base.getBoundingClientRect(), R = r.width / 2, cx = r.left + R, cy = r.top + R;
      let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      const x = dx / R, y = -dy / R;
      if (side === 'L') { st.lx = x; st.ly = y; } else { st.rx = x; st.ry = y; }
    };
    zone.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; zone.setPointerCapture(id); base.classList.add('on'); setFrom(e); e.preventDefault(); });
    zone.addEventListener('pointermove', e => { if (e.pointerId === id) setFrom(e); });
    const end = e => { if (e.pointerId !== id) return; id = null; base.classList.remove('on'); knob.style.transform = 'translate(-50%,-50%)';
      if (side === 'L') { st.lx = 0; st.ly = 0; } else { st.rx = 0; st.ry = 0; } };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  }
  stick(left, baseL, knobL, 'L'); stick(right, baseR, knobR, 'R');

  const keys = new Set();
  addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (e.repeat) return; keys.add(e.code);
    if (e.code === 'KeyG') onButton('flaps'); if (e.code === 'KeyL') onButton('gear'); if (e.code === 'KeyC' || e.code === 'KeyV') onButton('view');
    if (e.code === 'Escape') onButton('menu');
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  // deadzone + expo + rate
  const curve = v => { const s = SENS[st.sens] || SENS.normal, a = Math.abs(v); if (a < 0.06) return 0; const x = (a - 0.06) / 0.94;
    return Math.sign(v) * (x * (1 - s.expo) + x * x * x * s.expo) * s.rate / SENS.sharp.rate; };

  function read(dt) {
    const kp = k('ArrowDown', 'KeyS') - k('ArrowUp', 'KeyW');      // pull back = nose up
    const kr = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA');
    const ky = k('KeyE', 'Period') - k('KeyQ', 'Comma');
    const kt = k('ShiftLeft', 'KeyR') - k('ControlLeft', 'KeyF');
    const lx = curve(st.lx), ly = st.ly, rx = curve(st.rx), ry = curve(st.ry);
    if (st.mode === 'wing') {
      st.throttle = clamp(st.throttle + (Math.abs(ly) > 0.08 ? ly : 0) * dt * 0.9 + kt * dt * 0.6, 0, 1);
      const sp = st.invert ? ry : -ry;
      return { pitch: clamp(sp + kp, -1, 1), roll: clamp(rx + kr, -1, 1), yaw: clamp(lx + ky, -1, 1),
        throttle: st.throttle, brake: st.brake || keys.has('KeyB') || keys.has('Space'), flaps: st.flaps, gear: st.gear, assist: st.assist, boost: st.boost || keys.has('KeyX') };
    }
    if (st.mode === 'car') return { gas: clamp(st.ry - kp, -1, 1), steer: clamp(st.rx + kr, -1, 1) };
    return { fwd: clamp(ry - kp, -1, 1), side: clamp(rx + kr, -1, 1), yaw: clamp(lx + ky, -1, 1), climb: clamp(curve(ly) + kt, -1, 1), boost: st.boost || keys.has('KeyX') };
  }
  return { st, read };
}
