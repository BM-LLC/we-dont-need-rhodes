// Offline brick: caches the app on first visit so it works with no Wi-Fi.
const C = "medtrip-v15";
const FILES = ["./", "index.html", "app.js?v=15", "manifest.json", "icon-192.png", "icon-180.png", "cal/davey.ics", "cal/sarah-brenda.ics",
  "trip/data.js?v=15", "trip/plan.js?v=15", "img/barcelona.jpg", "img/sete.jpg", "img/rome.jpg", "img/florence.jpg", "img/marseille.jpg", "img/monte-carlo.jpg",
  "bricks/time.js", "bricks/freetime.js?v=15", "trip/explore.js?v=15", "trip/talk.js?v=15", "trip/spots.js?v=15", "trip/kind.js?v=15", "bricks/bubble.js?v=15", "bricks/countdown.js", "bricks/schedule.js", "bricks/quiz.js?v=5", "bricks/ics.js", "bricks/sound.js?v=5", "bricks/touch.js?v=5"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
