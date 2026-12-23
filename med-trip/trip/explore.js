// Must-see spots and getting-to-town notes per port day.
// travel = one-way minutes from the ship (rough), stay = minutes to enjoy it.
// back = minutes before sailing to be back on board (our own safety margin, not a Viking rule).
// Hours are for these dates where a source showed them; "check hours" where not confirmed.
export const explore = {
  dec28: {
    back: 60,
    dock: "Port cruise bus to the foot of La Rambla: about 5 min, every 20 min.",
    idea: "La Rambla, Boqueria, Gothic Quarter, then Sagrada Família if time allows.",
    spots: [
      { name: "Columbus Monument & La Rambla", travel: 20, stay: 45, how: "Cruise bus", note: "Outdoors" },
      { name: "La Boqueria market", travel: 30, stay: 45, how: "Bus + walk", note: "Likely open Mon, check hours" },
      { name: "Gothic Quarter & Cathedral", travel: 35, stay: 75, how: "Bus + walk", note: "Cathedral 9:30 to 6:30", open: "2026-12-28T09:30:00+01:00", close: "2026-12-28T18:30:00+01:00" },
      { name: "Sagrada Família", travel: 45, stay: 90, how: "Bus + metro or taxi", note: "9 to 6, book a timed ticket", open: "2026-12-28T09:00:00+01:00", close: "2026-12-28T18:00:00+01:00" }
    ],
    skip: "Picasso Museum is closed Mondays."
  },
  dec29: {
    back: 60,
    dock: "The quays are walkable to the centre. Ask on board about a shuttle.",
    idea: "Market breakfast, the Canal Royal, then a taxi up Mont Saint-Clair.",
    spots: [
      { name: "Canal Royal & old port", travel: 10, stay: 60, how: "Walk", note: "Outdoors" },
      { name: "Les Halles market", travel: 15, stay: 45, how: "Walk", note: "Daily 7 to 3", close: "2026-12-29T15:00:00+01:00" },
      { name: "Musée Paul Valéry & sea cemetery", travel: 25, stay: 75, how: "Taxi or uphill walk", note: "10 to 6, open Tue", open: "2026-12-29T10:00:00+01:00", close: "2026-12-29T18:00:00+01:00" },
      { name: "Mont Saint-Clair view", travel: 20, stay: 60, how: "Taxi up", note: "Outdoors" }
    ]
  },
  dec30: {
    back: 60,
    dock: "Free shuttle to Joliette, then bus 10 to 15 min or a 25 min walk to the Vieux-Port.",
    idea: "Vieux-Port, MuCEM and Fort Saint-Jean, then bus 60 up to Notre-Dame de la Garde.",
    spots: [
      { name: "Vieux-Port", travel: 40, stay: 45, how: "Shuttle + bus", note: "Outdoors" },
      { name: "MuCEM & Fort Saint-Jean", travel: 35, stay: 90, how: "Shuttle + walk", note: "10 to 6, open Wed", open: "2026-12-30T10:00:00+01:00", close: "2026-12-30T18:00:00+01:00" },
      { name: "Notre-Dame de la Garde", travel: 60, stay: 75, how: "Shuttle + bus 60", note: "7 to 6", close: "2026-12-30T18:00:00+01:00" },
      { name: "Château d'If", travel: 50, stay: 150, how: "Boat from Vieux-Port", note: "10 to 5, check boat times and weather", open: "2026-12-30T10:00:00+01:00", close: "2026-12-30T17:00:00+01:00" }
    ]
  },
  dec31: {
    back: 90,
    dock: "Tender to the village. Train to Monaco about 17 min, to Nice about 10 min.",
    idea: "Cocteau chapel, train to Monaco for the 11:55 guard change, then Nice old town.",
    spots: [
      { name: "Villefranche old town & harbour", travel: 5, stay: 60, how: "Walk from tender", note: "Outdoors" },
      { name: "Cocteau's chapel", travel: 5, stay: 30, how: "Walk", note: "9:30 to 12:30, 2 to 6, check NYE", open: "2026-12-31T09:30:00+01:00", close: "2026-12-31T18:00:00+01:00" },
      { name: "Monaco: palace guard change", travel: 40, stay: 60, how: "Train", note: "Daily 11:55 AM", at: "2026-12-31T11:55:00+01:00" },
      { name: "Monaco Oceanographic Museum", travel: 45, stay: 90, how: "Train + walk", note: "10 to 6 on Dec 31", open: "2026-12-31T10:00:00+01:00", close: "2026-12-31T17:30:00+01:00" },
      { name: "Nice old town & Promenade", travel: 30, stay: 150, how: "Train", note: "Outdoors" }
    ],
    skip: "The palace apartments are closed for winter. Trains may run less on New Year's Eve."
  },
  jan1: {
    back: 0, overnight: true,
    dock: "Port shuttle to town, then taxi or bus to the station. Allow 45 to 60 min to the train.",
    idea: "Holiday: Pisa is the best bet today. Save Florence for Jan 2.",
    spots: [
      { name: "Livorno town centre", travel: 15, stay: 60, how: "Port shuttle", note: "Holiday, many shops closed" },
      { name: "Leaning Tower & Square of Miracles", travel: 90, stay: 150, how: "Train 15 min + walk", note: "Jan 1: check hours" },
      { name: "Florence: Ponte Vecchio & Signoria", travel: 135, stay: 180, how: "Train about 75 min", note: "Most museums closed Jan 1" }
    ]
  },
  jan2: {
    back: 90,
    dock: "Port shuttle to town, then taxi or bus to the station. Allow 45 to 60 min to the train.",
    idea: "Early train to Florence: David, the Uffizi, the Duomo. Be on a train back by 3 PM.",
    spots: [
      { name: "Florence: Uffizi, David & Duomo", travel: 135, stay: 240, how: "Train about 75 min", note: "Uffizi 8:15 to 6:30, book tickets", open: "2027-01-02T08:15:00+01:00", close: "2027-01-02T18:30:00+01:00" },
      { name: "Leaning Tower & Square of Miracles", travel: 90, stay: 150, how: "Train 15 min + walk", note: "Check hours" },
      { name: "Livorno town centre", travel: 15, stay: 60, how: "Port shuttle", note: "Check hours" }
    ]
  },
  jan3: { none: "No free time today: off the ship and to the airport." }
};
