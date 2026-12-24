// Brick: audio — synthesized engine sounds; set up to play on iPhone with the silent switch on.
let ctx = null, unlockEl = null, engBus = null, engVol = 0.45;
// engine volume, 0..1 (the music has its own volume)
export function setEngineVolume(v) { engVol = v; if (engBus) engBus.gain.setTargetAtTime(v, ctx.currentTime, 0.05); }

function silentWavUrl() {
  const n = 4410, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
// call from a tap
export const audioCtx = () => ctx;
// pause all sound while the app is in the background, pick up cleanly when it comes back
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  try { (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); } catch (e) {}
  if (!document.hidden && unlockEl) { const p = unlockEl.play(); if (p && p.catch) p.catch(() => {}); }
});
addEventListener('pagehide', () => { try { ctx && ctx.suspend(); } catch (e) {} });
// a car horn: two detuned reedy tones a third apart, slightly overdriven
export function honk() {
  if (!ctx) return;
  try {
    const t = ctx.currentTime, out = ctx.createGain(), ws = ctx.createWaveShaper(), bp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter();
    const k = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; k[i] = Math.tanh(2.5 * x); } ws.curve = k;
    bp.type = 'peaking'; bp.frequency.value = 520; bp.Q.value = 1.2; bp.gain.value = 8; lp.type = 'lowpass'; lp.frequency.value = 2600;
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.22, t + 0.015); out.gain.setValueAtTime(0.22, t + 0.42); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    out.connect(engBus || ctx.destination);
    for (const [f, d] of [[349, -6], [349, 6], [440, -5], [440, 5]]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; const g = ctx.createGain(); g.gain.value = 0.25; o.connect(g).connect(ws); o.start(t); o.stop(t + 0.55); }
    ws.connect(bp).connect(lp).connect(out);
  } catch (e) {}
}
// gull drop: a little falling whistle ('drop'), then a wet splat when it lands ('splat')
export function plop(kind = 'drop', vol = 1) {
  if (!ctx) return;
  try {
    const t = ctx.currentTime, out = ctx.createGain(); out.connect(engBus || ctx.destination);
    if (kind === 'drop') {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(380, t + 0.5);
      out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.12 * vol, t + 0.03); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(out); o.start(t); o.stop(t + 0.6);
    } else {
      const n = ctx.sampleRate * 0.25, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(); src.buffer = b; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.2);
      out.gain.value = 0.5 * vol; src.connect(lp).connect(out); src.start(t);
    }
  } catch (e) {}
}
// quahog mode: a big gurgling roar, ground thuds, building crashes and a water jet
export function kaijuSfx(kind = 'thud', vol = 1) {
  if (!ctx) return;
  try {
    const t = ctx.currentTime, out = ctx.createGain(); out.connect(engBus || ctx.destination);
    const noise = (dur, f0, f1, g, type = 'lowpass') => { const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gg = ctx.createGain(); src.buffer = b; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      gg.gain.value = g * vol; src.connect(f).connect(gg).connect(out); src.start(t); };
    if (kind === 'roar') { // two growling saws sliding down, a gurgle under them
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(400, t + 2.2); lp.connect(out);
      const wob = ctx.createOscillator(), wg = ctx.createGain(); wob.frequency.value = 9; wg.gain.value = 14; wob.connect(wg);
      for (const [f0, f1] of [[150, 70], [223, 104], [98, 52]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1 * 1.3, t + 0.5); o.frequency.exponentialRampToValueAtTime(f1, t + 2.3); wg.connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * vol, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); o.connect(g).connect(lp); o.start(t); o.stop(t + 2.5); }
      wob.start(t); wob.stop(t + 2.5); noise(2.2, 600, 120, 0.25);
    } else if (kind === 'thud') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.5);
      g.gain.setValueAtTime(0.7 * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g).connect(out); o.start(t); o.stop(t + 0.65); noise(0.4, 400, 60, 0.6);
    } else if (kind === 'crash') { noise(1.6, 2400, 150, 0.5); noise(0.5, 6000, 1500, 0.18, 'bandpass');
    } else if (kind === 'spray') { noise(1.9, 3500, 1400, 0.3, 'bandpass'); }
  } catch (e) {}
}
// call from a tap; returns at once and never blocks the game
export function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try {
    if (!unlockEl) { unlockEl = document.createElement('audio'); unlockEl.src = silentWavUrl(); unlockEl.loop = true; unlockEl.setAttribute('playsinline', ''); unlockEl.setAttribute('x-webkit-airplay', 'deny'); }
    const p = unlockEl.play(); if (p && p.catch) p.catch(() => {});
  } catch (e) {}
  try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); const r = ctx.resume(); if (r && r.catch) r.catch(() => {}); } catch (e) { ctx = null; }
  return ctx;
}
// ---- sound loops, built once per engine type (smooth pitch: we only change playback speed)
const R = () => ctx.sampleRate;
function buf(sec, fill) { const n = Math.round(R() * sec), b = ctx.createBuffer(1, n, R()); fill(b.getChannelData(0), R()); return b; }
function pink(d) { let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1;
  b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
  d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + w * .5362) * .11; } }
function smoothLoop(d, fade) { // crossfade the end into the start so loops never click
  const n = Math.min(fade, d.length >> 2); for (let i = 0; i < n; i++) { const t = i / n; d[i] = d[i] * t + d[d.length - n + i] * (1 - t); } }
function normalize(d, peak = 0.9) { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < d.length; i++) d[i] *= peak / m; }
const cache = {};
function loopFor(kind) {
  if (cache[kind]) return cache[kind];
  let b;
  if (kind === 'pink') b = buf(3, d => { pink(d); smoothLoop(d, 4000); normalize(d); });
  if (kind === 'piston') b = buf(1, (d, sr) => { // flat-four at idle-ish: 40 firing pulses a second, uneven like a real engine
    const fires = 40, per = sr / fires;
    for (let k = 0; k < fires; k++) { const a = 0.75 + Math.random() * 0.35, f = 95 + Math.random() * 20, o = Math.round(k * per);
      for (let i = 0; i < per * 1.6; i++) { const j = (o + i) % d.length, t = i / sr; d[j] += a * Math.exp(-t * 55) * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2.1 * t)); } }
    for (let i = 0; i < d.length; i++) d[i] += 0.25 * Math.sin(2 * Math.PI * 80 * i / sr) + 0.12 * Math.sin(2 * Math.PI * 160 * i / sr); // propeller hum
    let y = 0; for (let i = 0; i < d.length; i++) { y += (d[i] - y) * 0.18; d[i] = y; } // soften the edges
    normalize(d); });
  if (kind === 'rotor') b = buf(1, (d, sr) => { // two-blade rotor: 10 deep blade thumps a second
    const slaps = 10, per = sr / slaps;
    for (let k = 0; k < slaps; k++) { const o = Math.round(k * per), a = 0.85 + Math.random() * 0.2;
      for (let i = 0; i < per; i++) { const t = i / sr, e = Math.exp(-t * 28); d[(o + i) % d.length] += a * e * (Math.sin(2 * Math.PI * 48 * t) * 0.9 + (Math.random() * 2 - 1) * 0.35 * Math.exp(-t * 60)); } }
    let y = 0; for (let i = 0; i < d.length; i++) { y += (d[i] - y) * 0.12; d[i] = y; }
    normalize(d); });
  cache[kind] = b; return b;
}
export function createEngine(type) {
  if (!ctx) return { set() {}, stop() {} };
  try { return makeEngine(type); } catch (e) { return { set() {}, stop() {} }; }
}
function makeEngine(type) {
  const t0 = ctx.currentTime, nodes = [];
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2;
  if (!engBus) { engBus = ctx.createGain(); engBus.gain.value = engVol; engBus.connect(ctx.destination); }
  const out = ctx.createGain(); out.gain.value = 0; out.connect(comp).connect(engBus);
  const src = (kind, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = loopFor(kind); s.loop = true; s.playbackRate.value = rate;
    s.loopStart = 0; nodes.push(s); return s; };
  const chain = (a, ...fx) => { let n = a; for (const f of fx) { n.connect(f); n = f; } return n; };
  const filt = (type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
  // wind past the airframe, grows with speed
  const wind = src('pink', 0.9), wf = filt('bandpass', 400, 0.5), wg = gain(0); chain(wind, wf, wg).connect(out);
  const L = {}; // the layers each engine moves with throttle
  if (type === 'prop') {
    L.eng = src('piston'); L.ef = filt('lowpass', 900, 0.8); L.eg = gain(0.8); chain(L.eng, L.ef, L.eg).connect(out);
    L.air = src('pink', 1.1); L.af = filt('lowpass', 300); L.ag = gain(0.25); chain(L.air, L.af, L.ag).connect(out);
  }
  if (type === 'jet') {
    L.roar = src('pink', 0.7); L.rf = filt('lowpass', 500, 0.5); L.rg = gain(0.9); chain(L.roar, L.rf, L.rg).connect(out);
    L.hiss = src('pink', 1.3); L.hf = filt('bandpass', 2500, 0.8); L.hg = gain(0.1); chain(L.hiss, L.hf, L.hg).connect(out);
    L.whine = ctx.createOscillator(); L.whine.type = 'sine'; L.wf = filt('lowpass', 4000); L.wg2 = gain(0.02); chain(L.whine, L.wf, L.wg2).connect(out); nodes.push(L.whine);
  }
  if (type === 'heli') {
    L.rot = src('rotor'); L.rf = filt('lowpass', 700); L.rg = gain(1); chain(L.rot, L.rf, L.rg).connect(out);
    L.turb = src('pink', 1.2); L.tf = filt('bandpass', 1800, 1.2); L.tg = gain(0.08); chain(L.turb, L.tf, L.tg).connect(out);
  }
  if (type === 'drone') {
    L.m = [0, 1.012, 0.988, 1.021].map(k => { const o = ctx.createOscillator(); o.type = 'triangle'; nodes.push(o); o._k = k; const g = gain(0.12); chain(o, g); return [o, g]; });
    L.mf = filt('lowpass', 2200, 0.6); L.m.forEach(([, g]) => g.connect(L.mf)); L.mf.connect(out);
    L.wash = src('pink', 1.4); L.pf = filt('bandpass', 1200, 0.7); L.pg = gain(0.18); chain(L.wash, L.pf, L.pg).connect(out);
  }
  nodes.forEach(n => n.start(t0));
  const T = (p, v, k = 0.12) => p.setTargetAtTime(v, ctx.currentTime, k);
  return {
    set(rpm, speed, vol = 1) {
      rpm = Math.max(0, Math.min(1, rpm || 0)); speed = speed || 0;
      if (type === 'prop') { T(L.eng.playbackRate, 0.55 + 1.05 * rpm); T(L.ef.frequency, 600 + 1400 * rpm); T(L.eg.gain, 0.55 + 0.45 * rpm); T(L.ag.gain, 0.1 + 0.3 * rpm); }
      if (type === 'jet') { T(L.rf.frequency, 350 + 1300 * rpm, 0.3); T(L.rg.gain, 0.5 + 0.6 * rpm, 0.3); T(L.hf.frequency, 1500 + 2500 * rpm, 0.4); T(L.hg.gain, 0.04 + 0.16 * rpm, 0.3);
        T(L.whine.frequency, 900 + 2200 * rpm, 0.6); T(L.wg2.gain, 0.012 + 0.02 * rpm, 0.4); }
      if (type === 'heli') { T(L.rot.playbackRate, 0.92 + 0.14 * rpm, 0.3); T(L.rf.frequency, 500 + 500 * rpm); T(L.tg.gain, 0.05 + 0.06 * rpm); }
      if (type === 'drone') { const f = 170 + 230 * rpm; L.m.forEach(([o]) => T(o.frequency, f * (o._k || 1), 0.06)); T(L.mf.frequency, 1600 + 1800 * rpm); T(L.pg.gain, 0.08 + 0.2 * rpm); }
      T(wf.frequency, 300 + Math.min(1200, speed * 6), 0.3); T(wg.gain, Math.min(0.35, speed * speed / 25000), 0.3);
      T(out.gain, vol * (0.18 + 0.12 * rpm), 0.15);
    },
    stop() { T(out.gain, 0, 0.06); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); try { out.disconnect(); comp.disconnect(); } catch (e) {} }, 400); },
  };
}
