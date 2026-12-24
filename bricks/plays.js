// Brick: plays — tells Will's own site that someone started a game (one small note per play).
// Sends only the mode, where they started (never an address) and phone/tablet/computer. No names.
const URL = 'https://www.barringtonmusicri.com/wp-json/wdnr/v1/play';
let last = 0;
export function notePlay(mode, start) {
  if (Date.now() - last < 120000) return; last = Date.now(); // one note per couple of minutes is plenty
  const coarse = matchMedia('(pointer: coarse)').matches, small = Math.min(screen.width, screen.height) < 600;
  const body = JSON.stringify({ m: mode, s: start, d: coarse ? (small ? 'phone' : 'tablet') : 'computer' });
  try { fetch(URL, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body }).catch(() => {}); } catch (e) {}
}
