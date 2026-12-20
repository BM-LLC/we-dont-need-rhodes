// Brick: music — original 80s synth-rock flight songs, played live with Web Audio.
// All songs here are written for this game: gated drums, synth bass, power chords, pads and a lead.
import { audioCtx } from './audio.js?v=12200105';

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const LEVEL = 0.5; // keeps the music a little under the engine at matching slider settings
const deg = (key, d) => { const o = Math.floor(d / 7), i = ((d % 7) + 7) % 7; return key + o * 12 + MINOR[i]; };
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

// prog: [semitones from key, 'm' or ''] per bar; melodies: [step 0-63, scale degree, length in 16ths]
export const SONGS = [
  { name: 'Narragansett Afterburner', bpm: 138, key: 52, prog: [[0, 'm'], [-4, ''], [-2, ''], [-5, 'm']],
    verse: [[0, 4, 2], [2, 4, 2], [4, 2, 4], [8, 0, 4], [12, 2, 4], [16, 2, 2], [18, 4, 2], [20, 5, 4], [24, 4, 4], [28, 2, 4],
      [32, 1, 2], [34, 3, 2], [36, 4, 4], [40, 5, 2], [42, 4, 2], [44, 3, 4], [48, 1, 8], [56, -1, 4], [60, 1, 4]],
    chorus: [[0, 7, 4], [4, 9, 2], [6, 7, 2], [8, 6, 4], [12, 4, 4], [16, 5, 4], [20, 7, 2], [22, 9, 2], [24, 11, 6], [30, 9, 2],
      [32, 8, 4], [36, 10, 4], [40, 11, 4], [44, 10, 2], [46, 8, 2], [48, 8, 6], [54, 7, 2], [56, 6, 4], [60, 4, 4]] },
  { name: 'Bay Breeze Overdrive', bpm: 124, key: 57, prog: [[0, 'm'], [-4, ''], [3, ''], [-2, '']],
    verse: [[0, 0, 2], [3, 2, 1], [4, 4, 4], [10, 2, 2], [12, 0, 4], [16, -2, 2], [19, 0, 1], [20, 2, 4], [26, 0, 2], [28, -2, 4],
      [32, 0, 2], [35, 2, 1], [36, 4, 4], [42, 6, 2], [44, 4, 4], [48, 3, 6], [54, 2, 2], [56, 1, 8]],
    chorus: [[0, 4, 6], [6, 2, 2], [8, 4, 4], [12, 7, 4], [16, 5, 6], [22, 4, 2], [24, 2, 4], [28, 0, 4],
      [32, 2, 4], [36, 4, 4], [40, 6, 2], [42, 7, 2], [44, 9, 4], [48, 8, 6], [54, 7, 2], [56, 6, 8]] },
  { name: 'Ocean State Intercept', bpm: 150, key: 50, prog: [[0, 'm'], [-4, ''], [-2, ''], [-5, 'M']],
    verse: [[0, 0, 4], [4, 2, 2], [6, 4, 2], [8, 2, 4], [12, 0, 4], [16, -2, 4], [20, 0, 2], [22, 2, 2], [24, 0, 4], [28, -2, 4],
      [32, -1, 4], [36, 1, 2], [38, 2, 2], [40, 4, 6], [46, 2, 2], [48, 1, 8], [56, -3, 4], [60, 1, 4]],
    chorus: [[0, 7, 2], [2, 7, 2], [4, 9, 4], [8, 11, 4], [12, 9, 4], [16, 8, 2], [18, 9, 2], [20, 10, 6], [26, 9, 2], [28, 8, 4],
      [32, 6, 4], [36, 8, 4], [40, 9, 4], [44, 13, 4], [48, 11, 8], [56, 8, 4], [60, 11, 4]] },
];
// each part is one pass through the 4-bar progression
const FORM = ['intro', 'verse', 'verse', 'chorus', 'chorus', 'break', 'verse', 'chorus', 'chorus', 'outro'];

export function createMusic({ onSong } = {}) {
  let ctx = null, bus, comp, rev, revG, gate, gateG, dly, dlyG, noise, vol = 0.5, on = false;
  let song = 0, part = 0, step = 0, nextT = 0, timer = null;

  function init() {
    if (ctx) return true;
    ctx = audioCtx(); if (!ctx) return false;
    bus = ctx.createGain(); bus.gain.value = vol * LEVEL;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.15;
    bus.connect(comp).connect(ctx.destination);
    const n = ctx.sampleRate * 2; noise = ctx.createBuffer(1, n, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    rev = ctx.createConvolver(); rev.buffer = impulse(2.4, 2.5, false); revG = ctx.createGain(); revG.gain.value = 0.35; rev.connect(revG).connect(bus);
    gate = ctx.createConvolver(); gate.buffer = impulse(0.32, 0.4, true); gateG = ctx.createGain(); gateG.gain.value = 0.9; gate.connect(gateG).connect(bus);
    dly = ctx.createDelay(1); dlyG = ctx.createGain(); dlyG.gain.value = 0.28; dly.connect(dlyG).connect(dly); dlyG.connect(bus);
    return true;
  }
  // reverb impulses; the gated one stays full then stops dead, the classic 80s snare
  function impulse(sec, decay, gated) {
    const len = Math.round(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) { const t = i / len; d[i] = (Math.random() * 2 - 1) * (gated ? (t < 0.9 ? 1 - t * 0.3 : (1 - t) * 7) : Math.pow(1 - t, decay)); } }
    return b;
  }
  const g = (v, t) => { const x = ctx.createGain(); x.gain.setValueAtTime(v, t); return x; };
  const env = (p, t, a, peak, dec, sus, end) => { p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(peak, t + a); p.setTargetAtTime(sus, t + a, dec); p.setTargetAtTime(0.0001, end, 0.05); };

  function kick(t, v = 1) {
    const o = ctx.createOscillator(), a = g(0, t); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(0.95 * v, t + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(a).connect(bus); o.start(t); o.stop(t + 0.4);
  }
  function snare(t, v = 1) {
    const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.6;
    const a = g(0, t); a.gain.setValueAtTime(0.5 * v, t); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    s.connect(f).connect(a); a.connect(bus); a.connect(gate); s.start(t, Math.random()); s.stop(t + 0.25);
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
    const b = g(0, t); b.gain.setValueAtTime(0.35 * v, t); b.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(b); b.connect(bus); b.connect(gate); o.start(t); o.stop(t + 0.14);
  }
  function hat(t, open, v = 1) {
    const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7500;
    const a = g(0, t), len = open ? 0.22 : 0.045; a.gain.setValueAtTime(0.11 * v, t); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(a).connect(bus); s.start(t, Math.random()); s.stop(t + len + 0.02);
  }
  function crash(t) {
    const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 4500;
    const a = g(0, t); a.gain.setValueAtTime(0.14, t); a.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    s.connect(f).connect(a); a.connect(bus); a.connect(rev); s.start(t); s.stop(t + 1.9);
  }
  function saws(t, end, midis, detune, type = 'sawtooth') {
    const out = ctx.createGain(); out.gain.value = 1 / Math.sqrt(midis.length * detune.length);
    for (const m of midis) for (const d of detune) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = mtof(m); o.detune.value = d; o.connect(out); o.start(t); o.stop(end + 0.3); }
    return out;
  }
  function bass(t, m, dur) {
    const end = t + dur, src = saws(t, end, [m], [-7, 7]), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 6;
    f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(1300, t + 0.012); f.frequency.setTargetAtTime(330, t + 0.012, 0.07);
    const a = ctx.createGain(); env(a.gain, t, 0.005, 0.34, 0.08, 0.22, end - 0.02); src.connect(f).connect(a).connect(bus);
  }
  const drive = (() => { let c = null; return () => { if (c) return c; const n = 1024, k = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; k[i] = Math.tanh(3.2 * x); } return (c = k); }; })();
  function power(t, m, dur, muted) {
    const end = t + dur, src = saws(t, end, [m, m + 7, m + 12], [-9, 9]), ws = ctx.createWaveShaper(); ws.curve = drive(); ws.oversample = '2x';
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = muted ? 1100 : 2600; f.Q.value = 0.8;
    const a = ctx.createGain(); env(a.gain, t, 0.006, muted ? 0.16 : 0.15, muted ? 0.05 : 0.6, muted ? 0.02 : 0.1, end - 0.02);
    src.connect(ws).connect(f).connect(a); a.connect(bus); if (!muted) a.connect(rev);
  }
  function pad(t, root, minor, dur) {
    const end = t + dur, ch = [root, root + (minor ? 3 : 4), root + 7, root + 12], src = saws(t, end, ch, [-12, 0, 12]);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; const a = ctx.createGain(); env(a.gain, t, 0.35, 0.07, 0.8, 0.06, end - 0.1);
    src.connect(f).connect(a); a.connect(bus); a.connect(rev);
  }
  function lead(t, m, dur, bright) {
    const end = t + dur, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 6;
    o1.frequency.value = o2.frequency.value = mtof(m);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(mtof(m) * 0.012, t + Math.min(0.35, dur));
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    const mix = ctx.createGain(); mix.gain.value = 0.5; o1.connect(mix); o2.connect(mix);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2; f.frequency.setValueAtTime(bright ? 1800 : 1200, t); f.frequency.linearRampToValueAtTime(bright ? 4200 : 2400, t + 0.04); f.frequency.setTargetAtTime(bright ? 2800 : 1600, t + 0.04, 0.2);
    const a = ctx.createGain(); env(a.gain, t, 0.012, bright ? 0.17 : 0.12, 0.2, bright ? 0.13 : 0.09, end - 0.01);
    mix.connect(f).connect(a); a.connect(bus); a.connect(rev); a.connect(dly);
    for (const o of [o1, o2, lfo]) { o.start(t); o.stop(end + 0.2); }
  }

  // play one 16th-note step of the current song
  function play(t) {
    const S = SONGS[song], sec = FORM[part], bar = Math.floor(step / 16), s16 = step % 16, s = 60 / S.bpm / 4;
    const [off, q] = S.prog[bar], root = S.key + off, minor = q === 'm';
    dly.delayTime.value = s * 3;
    const lastBar = bar === 3, drums = sec !== 'break' && sec !== 'outro';
    if (step === 0 && (sec === 'chorus' || (sec === 'verse' && FORM[part - 1] !== 'verse'))) crash(t);
    if (drums) {
      if (s16 % 4 === 0) kick(t); if (sec === 'chorus' && s16 === 10) kick(t, 0.7);
      if (sec !== 'intro' && (s16 === 4 || s16 === 12)) snare(t);
      if (lastBar && s16 >= 12 && sec !== 'intro') snare(t, 0.45 + (s16 - 12) * 0.15);
      if (s16 % 2 === 0) hat(t, s16 % 4 === 2 && sec === 'chorus', s16 % 4 === 0 ? 0.7 : 1);
    } else if (sec === 'break' && s16 % 8 === 0) kick(t, 0.6);
    if (sec === 'outro') { if (step === 0) { power(t, root - 12, s * 32, false); pad(t, root, minor, s * 48); crash(t); } return; }
    if (s16 % 2 === 0) bass(t, root - 12 + (sec === 'chorus' && s16 % 4 === 2 ? 12 : 0), s * 1.8);
    if (sec === 'verse' && s16 % 2 === 0) power(t, root - 12, s * 1.5, true);
    if (sec === 'chorus') { if (s16 === 0 || s16 === 6 || s16 === 12) power(t, root - 12, s * (s16 === 12 ? 4 : 6) * 0.95, false); }
    if ((sec === 'chorus' || sec === 'break' || sec === 'intro') && s16 === 0) pad(t, root, minor, s * 16);
    const mel = sec === 'chorus' ? S.chorus : sec === 'verse' ? S.verse : null;
    if (mel) for (const [st, d, len] of mel) if (st === step) lead(t, deg(S.key + (sec === 'chorus' ? 12 : 12), d), s * len * 0.95, sec === 'chorus');
  }
  function advance() { if (++step >= 64) { step = 0; if (++part >= FORM.length) { part = 0; song = (song + 1) % SONGS.length; onSong && onSong(SONGS[song].name); } } }
  function tick() {
    if (nextT < ctx.currentTime - 0.05) nextT = ctx.currentTime + 0.06; // after the phone slept: skip missed notes instead of cramming them
    while (nextT < ctx.currentTime + 0.18) { try { play(nextT); } catch (e) {} nextT += 60 / SONGS[song].bpm / 4; advance(); }
  }
  function start() {
    if (!init()) return; if (timer) return; on = true;
    bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(vol * LEVEL, ctx.currentTime, 0.1);
    nextT = ctx.currentTime + 0.1; timer = setInterval(tick, 40); onSong && onSong(SONGS[song].name);
  }
  function stop() { on = false; if (timer) { clearInterval(timer); timer = null; } if (bus) bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08); }
  return {
    start, stop,
    get on() { return on; },
    toggle() { on ? stop() : start(); return on; },
    next() { song = (song + 1) % SONGS.length; part = 0; step = 0; if (on) { stop(); start(); } else onSong && onSong(SONGS[song].name); },
    setVolume(v) { vol = v; if (bus && on) bus.gain.setTargetAtTime(Math.max(0.0001, v * LEVEL), ctx.currentTime, 0.05); if (v <= 0.001 && on) stop(); },
    get song() { return SONGS[song].name; },
  };
}
