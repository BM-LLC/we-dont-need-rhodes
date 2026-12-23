// Sound brick: short tones that play on iPhone even with the silent switch on.
// Call unlock() from the first tap; then ding(), buzz(), fanfare().
let ctx, el;
function silentWav() {
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}
export function unlock() {
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}
  try {
    if (!el) { el = new Audio(silentWav()); el.loop = true; el.setAttribute("playsinline", ""); }
    el.play().catch(() => {});
  } catch {}
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); } catch {}
}
function tone(freq, start, dur, type = "sine", vol = 0.18) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const ding = () => { unlock(); tone(880, 0, 0.25); tone(1320, 0.1, 0.35); };
export const buzz = () => { unlock(); tone(180, 0, 0.3, "square", 0.08); };
export const fanfare = () => { unlock(); [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.4, "triangle")); };
// Speak a phrase in its language, if the phone has a voice for it.
export function say(text, lang) {
  unlock();
  try { const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}
