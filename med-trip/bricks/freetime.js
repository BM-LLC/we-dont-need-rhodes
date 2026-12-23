// Free-time brick: given time ashore, booked blocks and spots, says what fits in each gap.
// span: {start, end}; busy: [{start, end}] (booked tours etc.);
// spots: [{ name, travel (one-way minutes), stay (minutes), how, note }]
import { freeWindows } from "./schedule.js";
export function plan({ span, busy = [], spots = [], pad = 30, min = 45 }) {
  // Leave `pad` minutes before each booked block to get back to the meeting point.
  const padded = busy.map(b => ({ start: new Date(new Date(b.start).getTime() - pad * 60000), end: b.end }));
  return freeWindows(span, padded, min).map(w => {
    const mins = Math.round((w.end - w.start) / 60000);
    const fits = spots.filter(s => {
      if (2 * s.travel + s.stay > mins) return false;
      // Opening hours: arrive (or wait for opening), stay, and still leave before closing and the window's end.
      if (s.open || s.close) {
        const arrive = Math.max(w.start.getTime() + s.travel * 60000, s.open ? new Date(s.open).getTime() : 0);
        const leave = arrive + s.stay * 60000;
        if (s.close && leave > new Date(s.close).getTime()) return false;
        if (leave + s.travel * 60000 > w.end.getTime()) return false;
      }
      if (!s.at) return true;
      // A spot with a fixed start time (e.g. a guard change) must fit around that time.
      const at = new Date(s.at).getTime(), go = w.start.getTime() + s.travel * 60000;
      return go <= at && at + (s.stay + s.travel) * 60000 <= w.end.getTime();
    });
    return { ...w, mins, fits };
  });
}
export const hm = m => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}` : `${m}m`);
