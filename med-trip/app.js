import { days, trip, together, span, heroFor, flightsFor, tourEnd } from "./trip/plan.js?v=21";
import { phrases, sheets, quizzes } from "./trip/data.js?v=21";
import { clock, dateShort, dayName, gapText } from "./bricks/time.js";
import { countdown, stopAll, bigText } from "./bricks/countdown.js";
import { track } from "./bricks/schedule.js";
import { runQuiz, best, totals } from "./bricks/quiz.js?v=21";
import { unlock, say, playClip } from "./bricks/sound.js?v=21";
import { clipId } from "./bricks/clips.js?v=21";
import { lockTouch } from "./bricks/touch.js?v=5";
import { plan, hm } from "./bricks/freetime.js?v=21";
import { explore } from "./trip/explore.js?v=21";
import { langs, local, dayTalk } from "./trip/talk.js?v=21";
import { spots, daySpots, mapsUrl } from "./trip/spots.js?v=21";
import { kind, pool } from "./trip/kind.js?v=21";
import { tourInfo } from "./trip/tours.js?v=21";
import { bubble, stopBubble, mix } from "./bricks/bubble.js?v=21";

const $ = s => document.querySelector(s);
const LT = trip.localTz;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const t = d => clock(d, LT);
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

function startDay() {
  const now = Date.now();
  if (now < new Date("2026-12-27T00:00:00+01:00")) return "dec26";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: LT }).format(new Date());
  return (days.find(d => d.date === today) || days[days.length - 1]).id;
}

const hot = window.claude?.hot;
const S = { who: get("trip-who") || "davey", day: startDay(), tab: "today", mode: get("trip-mode") || "tour", cat: "Basics" };

function boot(saved) {
  Object.assign(S, saved || {});
  lockTouch();
  document.addEventListener("pointerdown", unlock, { once: true });
  hot?.snapshot?.(() => ({ ...S }));
  renderShell();
  render();
}

function renderShell() {
  $("#who").innerHTML = trip.people.map(p => `<button data-who="${p.id}" class="${p.id === S.who ? "on" : ""}">${esc(p.name)}</button>`).join("");
  $("#who").onclick = e => { const b = e.target.closest("button"); if (!b) return; S.who = b.dataset.who; put("trip-who", S.who); renderShell(); render(); };
  document.querySelectorAll("#tabs button").forEach(b => {
    b.classList.toggle("on", b.dataset.tab === S.tab);
    b.onclick = () => { S.tab = b.dataset.tab; renderShell(); render(); scrollTo(0, 0); };
  });
  $("#help").onclick = () => { S.tab = "help"; renderShell(); render(); };
}

function render() {
  stopAll();
  stopBubble();
  $("#days").hidden = S.tab !== "today";
  if (S.tab === "today") { renderDays(); renderDay(); }
  if (S.tab === "trip") renderTrip();
  if (S.tab === "quiz") renderQuizList();
  if (S.tab === "help") renderHelp();
  tickClocks();
}

let daysBuilt = false;
function pickDay(id) {
  if (!id || (id === S.day && S.tab === "today")) return;
  S.day = id;
  if (S.tab !== "today") { S.tab = "today"; renderShell(); scrollTo(0, 0); }
  render();
}
function renderDays() {
  const el = $("#days");
  if (!daysBuilt) {
    el.innerHTML = days.map(d => `<button data-day="${d.id}"><b>${d.short}</b><span>${esc(d.place)}</span></button>`).join("");
    // A tap is a press and release that barely moves; a swipe just scrolls.
    let down = null;
    el.addEventListener("pointerdown", e => { down = { x: e.clientX, y: e.clientY, b: e.target.closest("button"), t: Date.now() }; });
    el.addEventListener("pointerup", e => {
      const d = down; down = null;
      if (!d || !d.b || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      lastTap = Date.now(); pickDay(d.b.dataset.day);
    });
    el.addEventListener("pointercancel", () => { down = null; });
    el.addEventListener("click", e => { if (Date.now() - lastTap < 600) return; pickDay(e.target.closest("button")?.dataset.day); });
    daysBuilt = true;
  }
  el.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.day === S.day));
  const on = el.querySelector(".on");
  if (on) el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
}
let lastTap = 0;

const tip = (text) => `<button class="tip" data-tip="${esc(text)}" aria-label="What is this?">?</button>`;

function renderDay() {
  const d = days.find(x => x.id === S.day);
  const h = heroFor(d, S.who);
  const me = trip.people.find(p => p.id === S.who);
  const tour = d.tours && d.tours[S.who];
  const win = together(d);
  const fl = flightsFor(d, S.who);
  const ph = d.phrases && phrases[d.phrases];
  const sp = span(d);
  const cards = [];

  if (tour) {
    const ti = tourInfo[tour.name];
    cards.push(`<section class="card">
    <h2>Your tour ${tip("Your own tour today. Tap it for details. Times are local.")}</h2>
    <button class="tourbtn${S.tourOpen ? " open" : ""}" id="tourbtn" aria-expanded="${!!S.tourOpen}"><span class="big">${esc(tour.name)}</span>${ti ? `<span class="chev" aria-hidden="true"></span>` : ""}</button>
    <p class="row"><span>${t(tour.at)} to ${t(tourEnd(tour))}</span><span class="pill" id="tourcd"></span></p>
    ${ti ? `<div class="tourinfo"${S.tourOpen ? "" : " hidden"}><p class="how">${esc(ti.how)}</p><ul class="dots">${ti.see.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="sub">${esc(ti.tip)}</p></div>` : ""}
  </section>`);
  }

  if (d.tours && Object.keys(d.tours).length) {
    const others = trip.people.filter(p => p.id !== S.who && d.tours[p.id]).map(p => `${esc(p.name)}: ${t(d.tours[p.id].at)}`).join(" · ");
    cards.push(`<section class="card">
      <h2>Together ${tip("Times when nobody has a tour. Off the ship about 30 minutes after arrival, back before it sails.")}</h2>
      ${sp ? timeline(d, sp) : ""}
      <ul class="win">${win.map(w => `<li><b>${t(w.start)} to ${t(w.end)}</b></li>`).join("") || "<li>Dinner on board</li>"}</ul>
      ${others ? `<p class="sub">${others}</p>` : ""}
    </section>`);
  } else if (d.port) {
    cards.push(`<section class="card"><h2>Together</h2><p class="big">Free day, all together</p></section>`);
  } else if (d.together) {
    cards.push(`<section class="card"><h2>Together</h2><p>${esc(d.together)}</p></section>`);
  }

  if (fl.length) cards.push(`<section class="card">
    <h2>Flights ${tip("Departure and arrival times are local to each airport.")}</h2>
    ${fl.map(f => `<div class="fl"><div><b>${esc(f.from)}</b><span>${clockAt(f.dep)}</span></div><div class="arrow"></div><div><b>${esc(f.to)}</b><span>${clockAt(f.arr)}</span></div></div><p class="sub">${esc(f.flight)}</p>`).join("")}
  </section>`);

  if (d.events) cards.push(`<section class="card"><h2>Today</h2><ul class="win">${d.events.map(e => `<li><b>${clockAt(e.at)}</b> ${esc(e.label)}</li>`).join("")}</ul></section>`);

  const tk = talkCard(d);
  if (tk) cards.push(tk);
  const ls = spotsCard(d);
  if (ls) cards.push(ls);

  const ex = explore[d.id];
  if (ex) cards.push(freeCard(d, ex, tour));
  if (d.sheet && !ex?.spots) cards.push(`<section class="card"><h2>Don't miss</h2><ul class="dots">${sheets[d.sheet].map(s => `<li>${esc(s)}</li>`).join("")}</ul><p class="sub">Money: euro</p></section>`);

  cards.push(`<section class="card"><h2>Back home</h2><div class="clocks">${trip.homeClocks.map(c => `<div><span>${esc(c.label)}</span><b data-tz="${c.tz}"></b></div>`).join("")}<div><span>Here</span><b data-tz="${d.kind === "fly" && d.id === "dec26" ? "America/New_York" : LT}"></b></div></div></section>`);

  if (d.quiz) {
    const b = best(d.quiz);
    cards.push(`<section class="card"><h2>Trivia</h2><button class="go" data-quiz="${d.quiz}">${esc(quizzes[d.quiz].title)} quiz${b ? ` · best ${b.got}/${b.of}` : ""}</button></section>`);
  }

  $("#main").innerHTML = `
    <section class="hero${d.photo ? " has-photo" : ""}">
      ${d.photo ? `<div class="pic" data-stamp="${esc(d.short.toUpperCase().replace(" ", "\n"))}\n${esc(d.country.toUpperCase())}"><img src="${esc(d.photo.src)}" alt="${esc(d.photo.alt)}" width="1600" height="893" decoding="async"><span class="by">Art by ${esc(d.photo.by)}</span></div>` : seaArt()}
      <div class="heroin">
        <p class="where">${esc(d.dow)} ${esc(d.short)} · ${esc(d.country)}</p>
        <h1>${esc(d.place)}</h1>
        <p class="lab">${esc(h.label)} ${d.port && !d.port.overnight ? tip("Aim to be back on board 30 minutes early.") : ""}</p>
        <div class="cd" id="herocd">0:00:00</div>
        <p class="at">${clockAt(h.at)}${d.port ? " local time" : ""}</p>
      </div>
    </section>
    <div class="kind" id="kind" role="button" aria-label="Next kind words"><p data-line></p></div>
    ${d.nye ? `<section class="nye"><p>New Year on the Riviera</p><div class="cd" id="nyecd"></div></section>` : ""}
    <div class="grid">${cards.join("")}</div>`;

  countdown(h.at, c => { const el = $("#herocd"); if (el) el.textContent = c.done ? "Done!" : bigText(c); });
  if (d.nye) countdown(d.nye, c => { const el = $("#nyecd"); if (el) el.textContent = c.done ? "Bonne année!" : bigText(c); });
  if (tour) countdown(tour.at, c => { const el = $("#tourcd"); if (el) el.textContent = c.ms > 0 ? `in ${gapText(c.ms)}` : (Date.now() < tourEnd(tour) ? "On now" : "Done"); });
  bubble($("#kind"), mix(kind[d.id] || [], pool));
  bindCommon();
}

function clockAt(iso) {
  const off = iso.slice(-6);
  const tz = off === "+01:00" ? LT : off === "-05:00" ? "America/New_York" : off === "-08:00" ? "America/Los_Angeles" : LT;
  return clock(iso, tz);
}

function timeline(d, sp) {
  const rows = trip.people.map(p => {
    const tr = d.tours[p.id];
    const bar = tr ? track(sp, { start: tr.at, end: tourEnd(tr) }) : null;
    return `<div class="tl"><span>${esc(p.name)}</span><div class="bar">${bar ? `<i style="left:${bar.left}%;width:${bar.width}%"></i>` : ""}</div></div>`;
  }).join("");
  return `<div class="tlw">${rows}<div class="tl ends"><span></span><div><em>${t(sp.start)}</em><em>${t(sp.end)}</em></div></div></div>`;
}

function seaArt() {
  return `<svg class="art waves" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 22 Q50 10 100 22 T200 22 T300 22 T400 22 V70 H0Z" fill="#1d7fb8"/>
    <path d="M0 40 Q50 28 100 40 T200 40 T300 40 T400 40 V70 H0Z" fill="#0b4f7a"/>
  </svg>
  <svg class="art boat" viewBox="0 0 400 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <circle cx="330" cy="72" r="34" fill="#ffd23f"/>
    <g fill="#fff"><path d="M70 72 h120 l-14 16 h-94z"/><rect x="96" y="58" width="70" height="14" rx="3"/><rect x="110" y="46" width="40" height="12" rx="3"/><rect x="138" y="34" width="8" height="12" fill="#ff6b4a"/></g>
    <g fill="#0b4f7a"><circle cx="108" cy="65" r="2"/><circle cx="120" cy="65" r="2"/><circle cx="132" cy="65" r="2"/><circle cx="144" cy="65" r="2"/><circle cx="156" cy="65" r="2"/></g>
  </svg>`;
}

function spotsCard(d) {
  const key = daySpots[d.id]; if (!key) return "";
  const list = spots[key].map(sp => {
    const note = typeof sp.note === "string" ? sp.note : (sp.note[d.id] || "Check hours");
    return `<li><div><b>${esc(sp.name)}</b><span>${esc(sp.get)}</span><span>${esc(sp.where)} · ${esc(note)}</span></div><a class="map" href="${mapsUrl(sp)}" target="_blank" rel="noopener">Map</a></li>`;
  }).join("");
  return `<section class="card"><h2>Local spots ${tip("Where locals eat and drink. Hours are as the places publish them; holiday hours can change, so check before you go.")}</h2><ul class="spots local">${list}</ul></section>`;
}

function talkCard(d) {
  const dt = dayTalk[d.id]; if (!dt) return "";
  const L = langs[dt[0]], loc = local[dt[1]];
  const cats = [...Object.keys(L.cats), "Local"];
  const cat = cats.includes(S.cat) ? S.cat : "Basics";
  const rows = cat === "Local" ? loc.words.map(([w, m, v]) => [w, m, v]) : L.cats[cat].map(([w, m]) => [w, m, L.lang]);
  const help = `Tap a phrase to hear it. Before you fly, download ${L.name} in Google Translate or Apple's Translate app so it works with no signal.`;
  return `<section class="card">
    <h2>Say it ${tip(help)}</h2>
    <div class="chips" id="cats">${cats.map(c => `<button data-cat="${c}" class="${c === cat ? "on" : ""}">${c === "Local" ? esc(loc.title) : c}</button>`).join("")}</div>
    <div class="say">${rows.map(([w, m, v]) => `<button data-say="${esc(w)}" data-lang="${v}"><b>${esc(w)}</b><span>${esc(m)}</span></button>`).join("")}</div>
    <a class="go ghost2" href="https://translate.google.com/?sl=en&amp;tl=${L.tl}&amp;op=translate" target="_blank" rel="noopener">Translate anything</a>
    <p class="sub">Emergency in Europe: 112</p>
  </section>`;
}

function spotLine(sp) {
  return `<li><b>${esc(sp.name)}</b><span>${esc(sp.how)} · ${hm(sp.travel)} each way · ${esc(sp.note)}</span></li>`;
}
function freeCard(d, ex, tour) {
  const tipText = "Ideas for your own time. Times include getting there and back. Aim to be back on board well before the ship sails. Holiday hours can change, so check before you go.";
  if (ex.none) return `<section class="card"><h2>Free time</h2><p>${esc(ex.none)}</p></section>`;
  const sp = span(d);
  const start = sp.start;
  const end = ex.overnight ? new Date(d.date + "T21:00:00+01:00") : addMinutes(d.port.sails, -ex.back);
  const mode = tour ? S.mode : "own";
  const toggle = tour ? `<div class="seg" id="mode"><button data-mode="tour" class="${mode === "tour" ? "on" : ""}">With tour</button><button data-mode="own" class="${mode === "own" ? "on" : ""}">On our own</button></div>` : "";
  let body;
  if (mode === "tour") {
    const wins = plan({ span: { start, end }, busy: [{ start: tour.at, end: tourEnd(tour) }], spots: ex.spots });
    body = wins.map(w => `<div class="fw"><p class="fwh"><b>${t(w.start)} to ${t(w.end)}</b><span class="pill">${hm(w.mins)} free</span></p>${w.fits.length ? `<ul class="spots">${w.fits.slice(0, 3).map(spotLine).join("")}</ul>` : `<p class="sub">A short break. Stay close to the ship.</p>`}</div>`).join("") || `<p class="sub">Your tour fills the time ashore.</p>`;
  } else {
    const mins = Math.round((end - start) / 60000);
    const fits = plan({ span: { start, end }, spots: ex.spots })[0]?.fits || [];
    body = `<div class="fw"><p class="fwh"><b>${t(start)} to ${t(end)}</b><span class="pill">${hm(mins)} free</span></p><p class="idea">${esc(ex.idea)}</p><ul class="spots">${fits.map(spotLine).join("")}</ul></div>`;
  }
  const backLine = ex.overnight ? "Ship stays overnight." : `Back on board by ${t(end)}.`;
  return `<section class="card"><h2>Free time ${tip(tipText)}</h2>${toggle}${body}
    <p class="sub">${backLine} ${esc(ex.dock)}${ex.skip ? " " + esc(ex.skip) : ""} Money: euro.</p></section>`;
}
const addMinutes = (d, m) => new Date(new Date(d).getTime() + m * 60000);

function renderTrip() {
  const me = trip.people.find(p => p.id === S.who);
  const file = S.who === "davey" ? "cal/davey.ics" : "cal/sarah-brenda.ics";
  const href = new URL(file, location.href).href;
  $("#main").innerHTML = `
    <section class="band"><h1>The whole trip</h1>
      <a class="go cal" href="${href}" target="_blank" rel="noopener">Add to calendar</a>
      <p class="sub light">${esc(me.name)}: tours, sailings, flights, with alerts ${tip("Opens a calendar file. On iPhone tap Add All.")}</p>
    </section>
    <ol class="list">${days.map(d => {
      const tr = d.tours && d.tours[S.who];
      const p = d.port;
      const line = p ? (p.arrive ? `${t(p.arrive)} to ${p.overnight ? "overnight" : t(p.sails)}` : `Sails ${t(p.sails)}`) : (flightsFor(d, S.who).length ? flightsFor(d, S.who).map(f => `${esc(f.from)} ${clockAt(f.dep)}`) : (d.events || []).map(e => `${esc(e.label)} ${clockAt(e.at)}`)).join(" · ");
      return `<li><button data-open="${d.id}"><span class="dt">${d.dow}<b>${d.short.split(" ")[1]}</b></span><span class="tx"><b>${esc(d.place)}</b><span>${line}</span>${tr ? `<span class="tr">${esc(tr.name)} ${t(tr.at)}</span>` : ""}</span></button></li>`;
    }).join("")}</ol>`;
  $("#main").querySelectorAll("[data-open]").forEach(b => b.onclick = () => { S.day = b.dataset.open; S.tab = "today"; renderShell(); render(); scrollTo(0, 0); });
  bindCommon();
}

function renderQuizList() {
  const ids = Object.keys(quizzes);
  const tot = totals(ids);
  $("#main").innerHTML = `
    <section class="band"><h1>Trivia</h1><p class="score">${tot.got}<small>/${ids.reduce((n, i) => n + quizzes[i].qs.length, 0)}</small></p><button class="go ghost" id="share">Share score</button><p class="sub light" id="sharemsg"></p></section>
    <div class="grid">${ids.map(id => { const b = best(id); return `<button class="card qcard" data-quiz="${id}"><b>${esc(quizzes[id].title)}</b><span>${b ? `${b.got}/${b.of}` : "Play"}</span></button>`; }).join("")}</div>`;
  $("#share").onclick = async () => {
    const msg = `I've got ${tot.got} trivia points on our Med Trip! Can you beat me?`;
    try { if (navigator.share) { await navigator.share({ text: msg }); return; } } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(msg); $("#sharemsg").textContent = "Copied. Paste it in your group text."; } catch { $("#sharemsg").textContent = msg; }
  };
  bindCommon();
}

function openQuiz(id) {
  S.tab = "quiz"; renderShell(); stopAll(); $("#days").hidden = true;
  $("#main").innerHTML = `<section class="band"><h1>${esc(quizzes[id].title)}</h1></section><section class="card quiz" id="q"></section><button class="go ghost back" id="qback">All quizzes</button>`;
  $("#qback").onclick = () => render();
  runQuiz($("#q"), id, quizzes[id]);
  scrollTo(0, 0);
}

function renderHelp() {
  const help = [
    ["Who", "Pick Davey or Sarah & Brenda at the top. Your tours change with it."],
    ["Days", "Swipe the dates to see any day of the trip."],
    ["Countdown", "The big clock counts down to the ship sailing (or your flight). Aim to be back on board 30 minutes early."],
    ["Kind words", "The bubble under the picture changes on its own. Tap or swipe for the next one."],
    ["Together", "The blue bars are each person's tour. The times listed are when all three of you are free."],
    ["Times", "Every time is local to where you are. Back home shows Eastern and Pacific time."],
    ["Free time", "Ideas for each port, timed around your tour. Switch to On our own to plan a day without the tour. Times include getting there and back. Check hours on holidays."],
    ["Say it", "Pick a topic, then tap a phrase to hear it. The last tab has local words and slang."],
    ["Local spots", "Cafés, bakeries, markets and bars locals love, near where you will be. Tap Map for directions."],
    ["Translate", "Before you fly, download Spanish, French and Italian in Google Translate (Settings, Offline translation) or Apple Translate (Settings, Translate, Downloaded languages). Then it works with no signal."],
    ["Calendar", "On the Trip tab, tap Add to calendar, then Add All. Your phone will remind you before tours, sailings and flights."],
    ["Trivia", "One quiz per port. Your best score stays on your phone. Tap Share score to brag in the group text."],
    ["Home screen", "In Safari tap Share, then Add to Home Screen. It opens full screen and works without Wi-Fi."],
    ["Changes", "Viking can change times. The ship's daily program always wins."]
  ];
  $("#main").innerHTML = `<section class="band"><h1>Help</h1></section><div class="grid">${help.map(([h, p]) => `<section class="card"><h2>${h}</h2><p>${p}</p></section>`).join("")}</div><p class="foot">Made with love by Barrington Music</p>`;
}

function bindCommon() {
  const m = $("#main");
  m.querySelectorAll("[data-say]").forEach(b => b.onclick = async () => { const sec = await playClip(`audio/${clipId(b.dataset.say, b.dataset.lang)}.mp3`, b.dataset.say, b.dataset.lang); if (sec) { b.classList.add("on"); setTimeout(() => b.classList.remove("on"), sec * 1000 + 150); } });
  const tb = m.querySelector("#tourbtn");
  if (tb) tb.onclick = () => { S.tourOpen = !S.tourOpen; tb.classList.toggle("open", S.tourOpen); tb.setAttribute("aria-expanded", S.tourOpen); const ti = m.querySelector(".tourinfo"); if (ti) ti.hidden = !S.tourOpen; };
  m.querySelectorAll("#cats [data-cat]").forEach(b => b.onclick = () => { S.cat = b.dataset.cat; const y = scrollY; render(); scrollTo(0, y); });
  m.querySelectorAll("#mode [data-mode]").forEach(b => b.onclick = () => { S.mode = b.dataset.mode; put("trip-mode", S.mode); render(); });
  m.querySelectorAll("[data-quiz]").forEach(b => b.onclick = () => openQuiz(b.dataset.quiz));
  m.querySelectorAll(".tip").forEach(b => b.onclick = e => { e.stopPropagation(); showTip(b); });
}

function showTip(b) {
  const pop = $("#pop");
  pop.textContent = b.dataset.tip; pop.hidden = false;
  const r = b.getBoundingClientRect();
  pop.style.top = `${r.bottom + 8}px`;
  pop.style.left = `${Math.max(12, Math.min(innerWidth - pop.offsetWidth - 12, r.left - 120))}px`;
  setTimeout(() => document.addEventListener("pointerdown", () => { pop.hidden = true; }, { once: true }), 0);
}

let clockTimer;
function tickClocks() {
  clearInterval(clockTimer);
  const go = () => document.querySelectorAll("[data-tz]").forEach(el => { el.textContent = clock(Date.now(), el.dataset.tz); });
  go(); clockTimer = setInterval(go, 15000);
}

if ("serviceWorker" in navigator && window.top === window) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

// Start last, after every helper above is defined.
hot?.ready ? hot.ready(boot) : boot(hot?.data);
