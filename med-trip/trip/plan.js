// Turns trip data into each person's day and calendar events.
import { days, trip } from "./data.js?v=21";
import { addMin } from "../bricks/time.js";
import { freeWindows } from "../bricks/schedule.js";

export const tourEnd = t => addMin(t.at, t.hours * 60);

export function span(day) {
  const p = day.port; if (!p) return null;
  const start = p.ashore ? new Date(p.ashore) : addMin(p.arrive, 30);
  const end = p.overnight ? new Date(day.date + "T20:00:00+01:00") : new Date(p.sails);
  return { start, end };
}

export function together(day) {
  const s = span(day); if (!s) return [];
  const busy = Object.values(day.tours || {}).map(t => ({ start: t.at, end: tourEnd(t) }));
  return freeWindows(s, busy, 30);
}

export const heroFor = (day, who) => (day.heroFor && day.heroFor[who]) || day.hero;
export const flightsFor = (day, who) => day.flights ? (day.flights.all || day.flights[who] || []) : [];

export function calendarEvents(who) {
  const ev = [];
  for (const d of days) {
    for (const [i, f] of flightsFor(d, who).entries())
      ev.push({ id: `${who}-${d.id}-f${i}`, title: `Flight ${f.from} to ${f.to}`, start: f.dep, end: f.arr, notes: f.flight, alarms: [180, 60] });
    if (d.id === "dec27") ev.push({ id: `${who}-dec27-rooms`, title: "Rooms open on the ship", start: "2026-12-27T14:00:00+01:00", end: "2026-12-27T14:30:00+01:00", where: "Barcelona", alarms: [] });
    const t = d.tours && d.tours[who];
    if (t) ev.push({ id: `${who}-${d.id}-tour`, title: `Tour: ${t.name}`, start: t.at, end: tourEnd(t), where: d.place, alarms: [60, 15] });
    if (d.port && !d.port.overnight) ev.push({ id: `${who}-${d.id}-sail`, title: `Ship sails from ${d.place}. Be back on board!`, start: d.port.sails, end: addMin(d.port.sails, 15), where: d.place, alarms: [120, 60] });
    if (d.nye) ev.push({ id: `${who}-nye`, title: "Happy New Year from the Riviera!", start: d.nye, end: addMin(d.nye, 30), alarms: [15] });
  }
  return ev;
}
export { days, trip };
