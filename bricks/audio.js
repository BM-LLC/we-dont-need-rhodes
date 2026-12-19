// Brick: audio — synthesized engine sounds; set up to play on iPhone with the silent switch on.
let ctx = null, unlockEl = null;

function silentWavUrl() {
  const n = 4410, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
// call from a tap
export const audioCtx = () => ctx;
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
function noiseBuf() {
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b;
}
export function createEngine(type) {
  if (!ctx) return { set() {}, stop() {} };
  try { return makeEngine(type); } catch (e) { return { set() {}, stop() {} }; }
}
function makeEngine(type) {
  const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
  const nodes = [], noise = ctx.createBufferSource(); noise.buffer = noiseBuf(); noise.loop = true; nodes.push(noise);
  const nf = ctx.createBiquadFilter(), ng = ctx.createGain(); noise.connect(nf).connect(ng).connect(out);
  const wind = ctx.createBufferSource(); wind.buffer = noise.buffer; wind.loop = true; nodes.push(wind);
  const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 500; const wg = ctx.createGain(); wg.gain.value = 0;
  wind.connect(wf).connect(wg).connect(out);
  const osc = [], lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.connect(out);
  const og = ctx.createGain(); og.connect(lp);
  const mk = (t, m, g) => { const o = ctx.createOscillator(); o.type = t; const gg = ctx.createGain(); gg.gain.value = g; o.connect(gg).connect(og); osc.push([o, m]); nodes.push(o); };
  let am = null;
  if (type === 'prop') { mk('sawtooth', 1, 0.5); mk('sawtooth', 2.01, 0.25); mk('square', 0.5, 0.2); nf.type = 'lowpass'; nf.frequency.value = 700; ng.gain.value = 0.15; lp.frequency.value = 900; }
  if (type === 'jet') { mk('sine', 40, 0.06); nf.type = 'bandpass'; nf.Q.value = 0.6; ng.gain.value = 0.9; lp.frequency.value = 6000; }
  if (type === 'heli') { mk('sawtooth', 1, 0.15); nf.type = 'lowpass'; nf.frequency.value = 400; ng.gain.value = 0.8; lp.frequency.value = 500;
    am = ctx.createOscillator(); am.type = 'sine'; const amg = ctx.createGain(); amg.gain.value = 0.5; am.connect(amg).connect(ng.gain); nodes.push(am); }
  if (type === 'drone') { mk('sawtooth', 1, 0.3); mk('sawtooth', 1.013, 0.3); mk('sawtooth', 2.02, 0.12); nf.type = 'highpass'; nf.frequency.value = 2000; ng.gain.value = 0.05; lp.frequency.value = 2500; }
  nodes.forEach(n => n.start());
  return {
    set(rpm, speed, vol = 1) {
      const t = ctx.currentTime;
      const base = { prop: 22 + 48 * rpm, jet: 1, heli: 18 + 4 * rpm, drone: 160 + 140 * rpm }[type];
      for (const [o, m] of osc) o.frequency.setTargetAtTime(type === 'jet' ? 1800 + 3500 * rpm : base * m, t, 0.08);
      if (type === 'jet') nf.frequency.setTargetAtTime(500 + 2500 * rpm, t, 0.1);
      if (am) am.frequency.setTargetAtTime(base, t, 0.1);
      wg.gain.setTargetAtTime(Math.min(0.5, speed * speed / 20000), t, 0.2);
      out.gain.setTargetAtTime(vol * (0.12 + 0.18 * rpm), t, 0.1);
    },
    stop() { out.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); out.disconnect(); }, 300); },
  };
}
