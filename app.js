// RI Flight — main app: wires the bricks together.
import * as THREE from 'three';
import { makeGeo } from './bricks/geo.js?v=12310005';
import { createTerrain } from './bricks/terrain.js?v=12310005';
import { createWorld, LANDMARKS } from './bricks/world.js?v=12310005';
import { VEHICLES, buildModel } from './bricks/aircraft.js?v=12310005';
import { WingFlight, HoverFlight } from './bricks/flight.js?v=12310005';
import { createControls } from './bricks/controls.js?v=12310005';
import { unlockAudio, createEngine, setEngineVolume, honk as hornSound, plop, kaijuSfx } from './bricks/audio.js?v=12310005';
import { createMusic } from './bricks/music.js?v=12310005';
import { createMultiplayer } from './bricks/multiplayer.js?v=12310005';
import { createBuildings } from './bricks/buildings.js?v=12310005';
import { createTrees } from './bricks/trees.js?v=12310005';
import { createJam } from './bricks/jam.js?v=12310005';
import { createCritter } from './bricks/critter.js?v=12310005';
import { createKaiju } from './bricks/kaiju.js?v=12310005';
import { notePlay } from './bricks/plays.js?v=12310005';
import { createGeocoder } from './bricks/geocode.js?v=12310005';
import { createRoadLabels } from './bricks/roadlabels.js?v=12310005';
import { createFX } from './bricks/fx.js?v=12310005';
import { createOldMap, YEARS } from './bricks/oldmap.js?v=12310005';
import { createEraPins } from './bricks/eras.js?v=12310005';
import { createNight } from './bricks/night.js?v=12310005';
import { createWaterFire, WATERFIRE_AT } from './bricks/waterfire.js?v=12310005';
import { createRockyPoint, ROCKY_AT } from './bricks/rockypoint.js?v=12310005';
import { createBlizzard } from './bricks/blizzard.js?v=12310005';
import { createGoogle3D } from './bricks/google3d.js?v=12310005';
import { openNetRoom, newCode } from './bricks/netroom.js?v=12310005';
import { GOOGLE_3D_KEY } from './config.js?v=12310005';

const $ = id => document.getElementById(id);
window.__started = true;
const showErr = t => { const m = $('loadmsg'); if (m && !$('loading').hidden) m.textContent = 'Error: ' + t; };
addEventListener('error', e => showErr(e.message));
addEventListener('unhandledrejection', e => showErr((e.reason && e.reason.message) || String(e.reason)));
const say = t => { $('loadmsg').textContent = t; };
// the anchor logo's ring of 13 stars
document.querySelectorAll('.logo .stars').forEach(g => { g.innerHTML = Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 13, x = 50 + 47 * Math.cos(a), y = 52 + 47 * Math.sin(a);
  return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(3.4)" d="M0-1 .29-.4.95-.31.47.15.59.81 0 .5-.59.81-.47.15-.95-.31-.29-.4z"/>`; }).join(''); });
let store = {}; try { store = JSON.parse(localStorage.getItem('riflight') || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem('riflight', JSON.stringify(store)); } catch (e) {} };

// ---------- touch rules: no zoom, no selection, no page scroll
for (const ev of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest('.card')) e.preventDefault(); }, { passive: false });

// ---------- renderer and scene
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
const hdOn = () => store.hd !== false; // HD: sharper screen (up to 2x) and sharper Google tiles
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene(), sky = new THREE.Color(0xa9c9e4);
scene.fog = new THREE.Fog(sky, 7000, 45000);
const cam = new THREE.PerspectiveCamera(62, 1, 0.1, 90000);
const hemi = new THREE.HemisphereLight(0xdfefff, 0x55663f, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3dd, 2.2); sun.position.set(-0.5, 1, 0.4); scene.add(sun);
{ const g = new THREE.SphereGeometry(80000, 32, 16), col = [], p = g.attributes.position, top = new THREE.Color(0x3f7cc4), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const t = Math.max(0, p.getY(i) / 80000); c.copy(sky).lerp(top, Math.pow(t, 0.5)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -1; scene.add(dome); scene.userData.dome = dome; }
const sea = new THREE.Mesh(new THREE.PlaneGeometry(400000, 400000, 64, 64), new THREE.MeshBasicMaterial({ color: 0x4a8fb0 }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -1.5;
// everything from our own free map lives in mapRoot, so Google 3D mode can hide it in one go
const mapRoot = new THREE.Group(); scene.add(mapRoot); mapRoot.add(sea);
const fx = createFX({ scene });
// portrait gets a wider view, the chase camera further back and the picture centre raised above the sticks
const isPort = () => innerHeight > innerWidth * 1.05;
const baseFov = () => isPort() ? 78 : 62;
let view = 0; const BOOM_H = 9144, boomFov = () => { const a = innerWidth / innerHeight; return a < 1 ? 2 * Math.atan(Math.tan(21 * Math.PI / 180) / a) * 180 / Math.PI : 42; }; // Boomer Vision looks down from about 30,000 ft
const viewW = () => $('c').clientWidth || innerWidth, viewH = () => $('c').clientHeight || innerHeight; // the canvas can be taller than innerHeight on iPhone (lvh)
function camFrame() { const w = viewW(), h = viewH(); cam.aspect = w / h;
  if (isPort() && view !== 2) cam.setViewOffset(w, h, 0, h * 0.12, w, h); else cam.clearViewOffset();
  cam.fov = view === 2 ? boomFov() : baseFov(); cam.near = view === 2 ? 300 : 0.1; cam.updateProjectionMatrix(); } // far-off sight needs a far near plane to keep the photo above the ground
function resize() { renderer.setSize(viewW(), viewH(), false); camFrame(); }
addEventListener('resize', resize); if (window.visualViewport) visualViewport.addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 300));

// ---------- load map
const getJSON = async u => (await fetch(u)).json();
say('Loading map…');
const [meta, data] = await Promise.all([getJSON('data/meta.json'), getJSON('data/world.json')]);
const geo = makeGeo(meta);
const terrain = await createTerrain({ geo, meta, heightUrl: 'data/height.png', waterUrl: 'data/water.png',
  tileUrls: ['data/tex_00.jpg', 'data/tex_01.jpg', 'data/tex_10.jpg', 'data/tex_11.jpg'], split: data.texture.split, dec: 2 });
const world = createWorld({ geo, terrain, scene: mapRoot, data, buildings: null });
say('Building the map…');
mapRoot.add(await terrain.build());
world.populate();
const blds = createBuildings({ scene: mapRoot, terrain });
const today = createOldMap({ scene: mapRoot, geo, terrain, sea: null, tune: true, cover: [-71.95, 41.1, -70.8, 42.05], // sharp ground near you: today's USGS / USDA aerial photos (public domain)
  levels: [[14, 2, 0.8, 12, 9500], [15, 2, 1.2, 10, 3000], [16, 2, 1.6, 8, 900]] }); // lifted enough to clear hills between height samples
let todayOn = false, snowNow = false, todayDead = false; // todayDead: photos never loaded this visit, so stop asking
function todayTick(dt, pos, agl) { const want = !era && !g3dOn && !snowNow && !jamOn && !todayDead;
  if (want !== todayOn) { todayOn = want; today.set(want ? 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}' : null, false, () => { todayDead = true; }); }
  if (todayOn) today.update(dt, pos, agl); }
const old = createOldMap({ scene: mapRoot, geo, terrain, sea }), pins = createEraPins({ scene, geo, terrain }); // old photos + lost places
let era = null; // the YEARS row in use while flying, null = today
const night = createNight({ scene, fog: scene.fog }), wf = createWaterFire({ scene, geo, terrain }), rocky = createRockyPoint({ scene: mapRoot, geo, terrain }), bliz = createBlizzard({ scene, geo, terrain }); // night mode + WaterFire
const trees = await createTrees({ scene: mapRoot, terrain, geo, url: 'data/trees.png' });
const jam = createJam({ scene, geo, world, terrain }); window.__jam = jam; // test hook
const crit = createCritter({ scene, terrain, blds, sound: plop });
const kaiju = createKaiju({ scene, terrain, geo, fx, sound: kaijuSfx }); window.__kaiju = kaiju; window.__crit = crit; window.__scene = scene; window.__pins = pins;
// main-road name tags (fade in when low) and town-line cards
let labels = null, roadData = null, towns = null, townT = 0, townNow;
getJSON('data/roadlabels.json?v=12310005').then(d => { roadData = d; labels = createRoadLabels({ scene, data: d, terrain, camera: cam, landmarks: LANDMARKS.map(([n, la, lo]) => { const c = geo.toWorld(la, lo); return [n.split(' · ')[0], c.x, c.z]; }) }); window.__labels = labels; applyNames(); }).catch(() => {});
getJSON('data/towns.json?v=12310005').then(d => { towns = d.towns.map(t => ({ n: t.n, s: t.s, r: t.r.map(p => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { p, b: [x0, x1, z0, z1] }; }) })); }).catch(() => {});
function inPoly(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function townAt(x, z) { if (!towns) return null; for (const t of towns) for (const r of t.r) { const [x0, x1, z0, z1] = r.b; if (x >= x0 && x <= x1 && z >= z0 && z <= z1 && inPoly(r.p, x, z)) return t; } return null; }
const STATE = { RI: 'Rhode Island', MA: 'Massachusetts', CT: 'Connecticut' };
function townTick(dt, pos) {
  if ((townT += dt) < 0.5 || !towns) return; townT = 0;
  const t = townAt(pos.x, pos.z), n = t ? t.n : null; if (n === townNow) return; townNow = n; if (!t) return;
  const el = $('town'); el.innerHTML = `<small>Welcome to</small><b>${t.n}</b><small>${STATE[t.s] || ''}</small>`;
  el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
}
window.__townAt = townAt; // test hook
window.__tp = (la, lo, agl) => { if (!phys) return; const c = geo.toWorld(la, lo); phys.pos.set(c.x, terrain.height(c.x, c.z) + agl, c.z); }; // test hook
window.__crashNow = () => { if (phys && running) phys.crashed = 'Test crash'; }; // test hook
const CRIT = { bird: ['Height · Turn', 'Speed · Turn', 'Gull'], boat: ['Turn', 'Throttle · Steer', 'Boat'] };
crit.onMode(m => { document.body.dataset.crit = m; const t = CRIT[m]; $('hl').textContent = t[0]; $('hr').textContent = t[1]; $('critTag').textContent = t[2]; showHints(); });
let demoteT = 0; // Gullvision: after a crash you're a gull for 45 s, then your aircraft comes back by itself
function demoteTick(dt) { if (demoteT <= 0) return; demoteT -= dt; $('critTag').textContent = 'GULLVISION · ' + Math.max(0, Math.ceil(demoteT));
  if (demoteT <= 0) { document.body.classList.remove('demoted'); backToAir(); } }
function goCritter(at, hdg) { // after a crash: poof into a low-flying gull
  ctl.reset(); $('warn').textContent = ''; ctl.st.mode = 'hover'; document.body.dataset.kind = 'critter'; /* the plane's last warning (STALL) doesn't follow you into the gull */ if (engine) engine.set(0, 0, 0); camInit = true; crit.start(at, hdg); demoteT = 45; document.body.classList.add('demoted');
  { const el = $('town'), tw = townAt(at.x, at.z); townNow = tw ? tw.n : null; el.innerHTML = '<small>You\'ve been demoted</small><b>GULLVISION</b><small>45 seconds</small>'; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
}
function backToAir() { // hop back into your aircraft, airborne right where you are
  demoteT = 0; document.body.classList.remove('demoted');
  const p = VEHICLES[pick.v], P = crit.pos, gh = terrain.height(P.x, P.z);
  const at = { x: P.x, z: P.z, y: Math.max(gh, 0) + (p.kind === 'wing' ? 320 : 60), hdg: crit.hdg * 180 / Math.PI, ground: false, speed: p.kind === 'wing' ? p.vref * 1.7 : 0 };
  crit.stop(); start(at);
}
// golden-hour light for the bridge mode, normal daylight everywhere else
function mood(dusk) {
  const d = scene.userData.dome, col = d && d.geometry.attributes.color;
  if (col && !d.userData.day) { // keep the day sky, and make a sunset one: orange low, violet-blue high
    d.userData.day = col.array.slice(); const P = d.geometry.attributes.position, c = new THREE.Color(), lo = new THREE.Color(0xffa66b), mid = new THREE.Color(0xe98f8a), hi = new THREE.Color(0x3d4f8f);
    d.userData.dusk = new Float32Array(col.array.length);
    for (let i = 0; i < P.count; i++) { const t = Math.max(0, P.getY(i) / 80000); if (t < 0.12) c.copy(lo).lerp(mid, t / 0.12); else c.copy(mid).lerp(hi, Math.min(1, (t - 0.12) / 0.5)); d.userData.dusk.set([c.r, c.g, c.b], i * 3); }
  }
  if (col) { col.array.set(dusk ? d.userData.dusk : d.userData.day); col.needsUpdate = true; }
  if (dusk) { sun.color.set(0xffb67a); sun.intensity = 1.9; sun.position.set(-1, 0.32, 0.25); hemi.color.set(0xffd9b8); hemi.groundColor.set(0x4a3a40); hemi.intensity = 1.2;
    scene.fog.color.set(0xe8b48c); scene.fog.near = 900; scene.fog.far = 9000; }
  else { sun.color.set(0xfff3dd); sun.intensity = 2.2; sun.position.set(-0.5, 1, 0.4); hemi.color.set(0xdfefff); hemi.groundColor.set(0x55663f); hemi.intensity = 1.6;
    scene.fog.color.set(0xa9c9e4); scene.fog.near = 7000; scene.fog.far = 45000; }
}
const miniImg = new Image(); miniImg.src = URL.createObjectURL(await (await fetch('data/mini.jpg')).blob());

// ---------- start menu
const SPAWNS = [
  { id: 'bay', label: 'Over the Bay', air: [41.555, -71.392, 0] },
  { id: 'city', label: 'Providence', air: [41.8125, -71.4045, 345] },
  { id: 'PVD-05', label: 'PVD' }, { id: 'OQU-34', label: 'Quonset' }, { id: 'UUU-22', label: 'Newport' },
  { id: 'WST-25', label: 'Westerly' }, { id: 'BID-28', label: 'Block Is.' }, { id: 'SFZ-33', label: 'N. Central' },
  { id: 'EWB-23', label: 'New Bedford' },
];
let pick = { v: VEHICLES[store.v] || store.v === 'jam' || store.v === 'kaiju' ? store.v : 'prop', s: store.s || 'bay', sens: store.sens || 'normal' };
function chips(el, items, key, onPick, cls = 'chip') {
  el.innerHTML = items.map(([id, label]) => `<button class="${cls}" data-id="${id}">${label}</button>`).join('');
  const mark = () => el.querySelectorAll('.' + cls).forEach(b => b.classList.toggle('on', b.dataset.id === pick[key]));
  el.onclick = e => { const b = e.target.closest('.' + cls); if (!b) return; pick[key] = b.dataset.id; mark(); onPick && onPick(); };
  mark();
}
const ICON = { prop: 'M2 12h20M12 12V6M8 6h8M9 16h6M12 12v4', jet: 'M2 13l9-1 6-7h2l-3 7 6 1-6 1 3 6h-2l-6-6-9-1z', seaplane: 'M2 11h20M12 11V6M5 17q7 3 14 0M7 14v3M17 14v3',
  stunt: 'M3 12h18M12 7v10M6 7h12M6 17h12', heli: 'M3 5h18M12 5v3M6 11a6 4 0 0012 0 6 4 0 00-12 0M18 11h4M8 17h8', drone: 'M4 4l16 16M20 4L4 20M2 4h4M18 4h4M2 20h4M18 20h4M10 10h4v4h-4z',
  jam: 'M2 16h20M4 16q8-10 16 0M8 12v4M16 12v4M5 20h3M16 20h3', kaiju: 'M3 13q9-11 18 0q-9 5-18 0M5 13q7 2 14 0M9 7V4M15 7V4M9 17l-1 4M15 17l1 4' };
const tileOf = (k, n) => `<svg viewBox="0 0 24 24"><path d="${ICON[k] || ICON.prop}"/></svg><small>${n.toUpperCase()}</small>`;
chips($('pickV'), [...Object.entries(VEHICLES).map(([k, v]) => [k, tileOf(k, v.name === 'Seaplane' ? 'Float' : v.name)]), ['jam', tileOf('jam', 'Bridge')], ['kaiju', tileOf('kaiju', 'Quahog')]], 'v', null, 'tile');
pick.night = !!store.night; $('nightBtn').classList.toggle('on', pick.night);
pick.snow = !!store.snow; $('snowBtn').classList.toggle('on', pick.snow);
$('snowBtn').onclick = () => { pick.snow = !pick.snow; store.snow = pick.snow; save(); $('snowBtn').classList.toggle('on', pick.snow); };
$('nightBtn').onclick = () => { pick.night = !pick.night; store.night = pick.night; save(); $('nightBtn').classList.toggle('on', pick.night); fillStarts(); };
$('moreBtn').onclick = () => { $('more').hidden = !$('more').hidden; $('moreBtn').classList.toggle('on', !$('more').hidden); };
LANDMARKS.forEach(([n, la, lo], i) => SPAWNS.push({ id: 'lm' + i, label: '★ ' + n, lm: [la, lo] })); // every landmark is a starting point
// start spot: one compact dropdown (start points, airports, landmarks, last address) plus an address box
const AIRPORT_IDS = new Set(['PVD-05', 'OQU-34', 'UUU-22', 'WST-25', 'BID-28', 'SFZ-33', 'EWB-23']);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LOSTIX = L => pins.list.indexOf(L);
function fillStarts() {
  const grp = (label, list) => list.length ? `<optgroup label="${label}">${list.map(s => `<option value="${s.id}">${esc(s.label)}</option>`).join('')}</optgroup>` : '';
  const addr = store.addr ? [{ id: 'addr', label: '📍 ' + store.addr.label }] : [];
  const yr = (YEARS.find(r => r[0] === pick.y) || YEARS[0]), lost = pick.y && pick.y !== 'Today' ? pins.open(yr[2]) : [];
  const tonight = pick.night ? [{ id: 'wf', label: 'WaterFire' }] : [], rpYr = yr[2] >= 1966 && yr[2] <= 1995 || !yr[1];
  $('pickS').innerHTML = grp('Tonight', tonight) + grp(yr[0], lost.map(L => ({ id: 'era' + LOSTIX(L), label: L.n + ' · ' + L.at.split(',')[0] }))) + grp('Address', addr) + grp('Start', [...SPAWNS.filter(s => s.air), ...(rpYr ? [{ id: 'rp', label: 'Rocky Point' }] : [])]) + grp('Airports', SPAWNS.filter(s => AIRPORT_IDS.has(s.id))) + grp('Landmarks', SPAWNS.filter(s => s.lm).map(s => ({ id: s.id, label: s.label.replace(/^★ /, '') })));
  if (pick.s === 'addr' && !store.addr) pick.s = 'bay';
  if (/^era/.test(pick.s) && !lost.includes(pins.list[+pick.s.slice(3)])) pick.s = 'city';
  if (pick.s === 'wf' && !pick.night) pick.s = 'city';
  if (pick.s === 'rp' && !rpYr) pick.s = 'city';
  $('pickS').value = pick.s; if ($('pickS').value !== pick.s) { pick.s = 'bay'; $('pickS').value = 'bay'; }
}
// year: today or an old RIGIS photo year; lost places open that year become start points
$('pickY').innerHTML = YEARS.map(([l]) => `<option value="${l}">${l === 'Today' ? 'Today' : l}</option>`).join('');
pick.y = YEARS.some(r => r[0] === store.y) ? store.y : 'Today'; $('pickY').value = pick.y;
$('pickY').onchange = () => { pick.y = $('pickY').value; store.y = pick.y; save(); fillStarts(); };
fillStarts();
$('pickS').onchange = () => { pick.s = $('pickS').value; };
let geocoder = null;
async function findAddress() {
  const box = $('addr'), q = box.value.trim(); if (!q) { box.focus(); return; }
  box.blur(); box.classList.remove('bad', 'ok'); box.classList.add('busy'); $('addrGo').disabled = true;
  if (!geocoder) geocoder = createGeocoder({ meta, geo, towns: (towns || []).map(t => ({ n: t.n, s: t.s, r: t.r.map(o => o.p) })), streets: roadData,
    places: LANDMARKS.map(([n, la, lo]) => ({ name: n.split(' · ')[0], lat: la, lon: lo })) });
  let r = null; try { r = await geocoder.find(q); } catch (e) {}
  box.classList.remove('busy'); $('addrGo').disabled = false;
  if (!r || r.none || r.outside) { box.classList.add('bad'); box.value = ''; box.placeholder = r && r.outside ? 'Outside the map' : 'Not found'; return; }
  store.addr = { lat: r.lat, lon: r.lon, label: (r.approx ? '≈ ' : '') + (r.label || q).slice(0, 40) }; store.s = pick.s = 'addr'; save();
  fillStarts(); box.classList.add('ok'); box.value = ''; box.placeholder = 'Address';
}
$('addrGo').onclick = findAddress;
$('addr').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); findAddress(); } });
chips($('pickSens'), [['soft', 'Soft'], ['normal', 'Normal'], ['sharp', 'Sharp']], 'sens', () => { ctl.st.sens = pick.sens; store.sens = pick.sens; save(); });
$('optInvert').checked = !!store.invert; $('optAssist').checked = store.assist !== false;
$('callsign').value = store.name || '';
// sound: engine and music volumes, saved in this browser
const vE = store.volE ?? 45, vM = store.volM ?? 50;
$('volE').value = vE; $('volM').value = vM; setEngineVolume(vE / 100);
let songT = 0; const music = createMusic({ onSong: n => { $('song').textContent = '♪ ' + n; $('song').hidden = false; clearTimeout(songT); songT = setTimeout(() => { $('song').hidden = true; }, 4000); } });
music.setVolume(vM / 100);
$('volE').oninput = () => { store.volE = +$('volE').value; setEngineVolume(store.volE / 100); save(); };
$('volM').oninput = () => { store.volM = +$('volM').value; music.setVolume(store.volM / 100); if (store.volM > 0 && store.music !== false && running && !music.on) music.start(); save(); };
$('nextSong').onclick = () => { try { unlockAudio(); } catch (e) {} if (!music.on && (store.volM ?? 50) > 0) { store.music = true; save(); music.start(); } music.next(); markMusic(); };
const markMusic = () => $('bMusic').classList.toggle('on', music.on);
$('bMusic').onclick = () => { if (!music.on && (store.volM ?? 50) === 0) { store.volM = 50; $('volM').value = 50; music.setVolume(0.5); } store.music = music.toggle(); save(); markMusic(); };
// Google 3D: the key is kept only in this browser (localStorage), never in the game files
const GKEY = 'rhodes-gkey';
let gkey = ''; try { gkey = localStorage.getItem(GKEY) || ''; } catch (e) {}
const siteKey = (GOOGLE_3D_KEY || '').trim();
$('gkey').value = gkey; $('gkey').placeholder = siteKey ? 'Built-in key' : 'Map Tiles key';
if (store.g3dv !== 2) { store.g3d = true; store.g3dv = 2; try { save(); } catch (e) {} } // Google 3D is the main look now (one-time reset)
$('optG3d').checked = (siteKey || gkey) ? store.g3d !== false : false;
if (!gkey) gkey = siteKey;
function gWater() { // the game's water map as a texture, so Google's colour fix leaves the bay alone
  const t = new THREE.TextureLoader().load('data/water.png'), W = 801, H = 886, gs = meta.gridStep, k = geo.mpp * gs; t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
  return { tex: t, map: new THREE.Vector4(1 / (k * W), (geo.fw / 2 / gs + 0.5) / W, 1 / (k * H), (geo.fh / 2 / gs + 0.5) / H) };
}
let g3d = null, g3dOn = false, g3dShown = false, gOff = 0, gT = 0;
$('optHD').checked = hdOn();
function applyHD() { renderer.setPixelRatio(Math.min(devicePixelRatio, hdOn() ? 2 : 1.5)); resize(); if (g3d && g3d.setHD) g3d.setHD(hdOn()); }
applyHD();
$('optHD').onchange = () => { store.hd = $('optHD').checked; save(); applyHD(); };
const gTerrain = { height: (x, z) => terrain.height(x, z) + gOff, water: (x, z) => terrain.water(x, z) }; // physics ground on Google's surface
// under Google 3D, keep our own ground and sea just below Google's surface, so a spot Google hasn't loaded shows our map, not a grey hole
let under = false; const underHid = new Map();
function underlay(on) {
  if (on === under) return; under = on;
  if (on) { for (const c of mapRoot.children) if (c !== terrain.mesh && c !== sea) { underHid.set(c, c.visible); c.visible = false; } }
  else { for (const [c, v] of underHid) c.visible = v; underHid.clear(); mapRoot.position.y = 0; }
}
function setGoogle(on) {
  g3dOn = on && !!g3d && !g3d.failed;
  underlay(g3dOn && g3dShown); if (g3d) g3d.visible = g3dOn; // keep our map up until Google's tiles have had a moment to arrive
  $('gattr').hidden = !g3dOn;
}
async function startGoogle() {
  if (!$('optG3d').checked || !gkey || pick.v === 'jam' || pick.v === 'kaiju' || pick.snow || (pick.y && pick.y !== 'Today')) { setGoogle(false); return; } // the bridge mode uses its own detailed scenery
  if (g3d && !g3d.failed && g3d.key === gkey) { setGoogle(true); return; }
  if (g3d) { g3d.dispose(); g3d = null; }
  try {
    const me = await createGoogle3D({ scene, renderer, camera: cam, geo, key: gkey, hd: hdOn(), water: gWater(),
      onAttrib: t => { $('gattrTxt').textContent = t.replace(/^\s*Google\s*[;,·]?\s*/i, ''); },
      onReady: () => setTimeout(() => { g3dShown = true; if (g3dOn) setGoogle(true); }, 2500),
      onError: t => { setGoogle(false); gNote('Google 3D off: ' + t, 15000); } });
    me.key = gkey; g3d = me; window.__g3d = me; setGoogle(true); // __g3d: test hook
  } catch (e) { setGoogle(false); gNote('Google 3D did not load, using the free map'); }
}
let gNoteT = 0; function gNote(t, ms = 6000) { $('gnote').textContent = t; $('gnote').hidden = false; clearTimeout(gNoteT); gNoteT = setTimeout(() => { $('gnote').hidden = true; }, ms); }
$('loading').hidden = true; $('menu').hidden = false;

// ---------- controls
// views: 0 chase, 1 cockpit, 2 Boomer Vision (straight down through a round sight, old-photo years only)
function setView(v) { view = v; document.body.classList.toggle('cockpit', v === 1); document.body.classList.toggle('boomer', v === 2);
  document.body.classList.toggle('boomerGray', v === 2 && !!era && !era[3]); old.setBoomGray(v === 2 && !!era && !era[3]); $('boomYr').textContent = era ? era[0] : ''; pins.setScale(v === 2 ? 0.6 : 1); if (v !== 2) pins.setSight(null); old.setFlat(v === 2); camFrame(); }
const ctl = createControls({ left: $('zl'), right: $('zr'), knobL: $('kl'), knobR: $('kr'), baseL: $('bl'), baseR: $('br'), onButton });
ctl.st.sens = pick.sens;
function onButton(b) {
  if (b === 'flaps') { ctl.st.flaps = !ctl.st.flaps; $('bFlaps').classList.toggle('on', ctl.st.flaps); }
  if (b === 'gear') { ctl.st.gear = !ctl.st.gear; $('bGear').classList.toggle('on', ctl.st.gear); }
  if (b === 'view') setView(era ? [2, 0, 1][(([2, 0, 1].indexOf(view)) + 1) % 3] : (view + 1) % 2);
  if (b === 'menu') openMenu();
}
$('bFlaps').onclick = () => onButton('flaps'); $('bGear').onclick = () => onButton('gear'); $('bView').onclick = () => onButton('view'); $('bMenu').onclick = () => onButton('menu');
for (const [id, key] of [['bBoost', 'boost']]) {
  $(id).addEventListener('pointerdown', () => { ctl.st[key] = true; $(id).classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(ev, () => { ctl.st[key] = false; $(id).classList.remove('on'); });
}
$('bHonk').onclick = () => { jam.honk(); hornSound(); };
// name switches (Highways: road names + route shields; Landmarks: landmark + water names, lost-place pins). Kept between plays.
function applyNames() {
  const hw = store.hw !== false, lm = store.lmk !== false;
  if (labels) labels.setShow(hw, lm); pins.show(lm);
  $('optHw').checked = hw; $('optLm').checked = lm; $('nHw').classList.toggle('on', hw); $('nLm').classList.toggle('on', lm);
  $('bNames').classList.toggle('on', !$('names').hidden);
}
function setNames(hw, lm) { store.hw = hw; store.lmk = lm; try { save(); } catch (e) {} applyNames(); }
$('optHw').onchange = () => setNames($('optHw').checked, store.lmk !== false);
$('optLm').onchange = () => setNames(store.hw !== false, $('optLm').checked);
$('nHw').onclick = e => { e.stopPropagation(); setNames(store.hw === false, store.lmk !== false); };
$('nLm').onclick = e => { e.stopPropagation(); setNames(store.hw !== false, store.lmk === false); };
function placeNames() { const b = $('bNames').getBoundingClientRect(), n = $('names'), w = n.offsetWidth || 220, h = n.offsetHeight || 48;
  n.style.left = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2)) + 'px'; n.style.top = Math.max(8, b.top - h - 8) + 'px'; }
$('bNames').onclick = e => { e.stopPropagation(); const n = $('names'); n.hidden = !n.hidden; if (!n.hidden) placeNames(); applyNames(); };
addEventListener('pointerdown', e => { if (!$('names').hidden && !e.target.closest('#names,#bNames')) { $('names').hidden = true; applyNames(); } });
addEventListener('resize', () => { if (!$('names').hidden) placeNames(); });
applyNames();
for (const a of ['stomp', 'chomp', 'spray']) $('b' + a[0].toUpperCase() + a.slice(1)).onclick = () => kaiju.act(a);
addEventListener('keydown', e => { if (!kaijuOn) return; const k = { KeyJ: 'stomp', KeyK: 'chomp', KeyL: 'spray', Space: 'stomp' }[e.code]; if (k) kaiju.act(k); });
$('bPoop').onclick = () => crit.poop(); addEventListener('keydown', e => { if (e.code === 'KeyP' && crit.active) crit.poop(); }); $('bAir').onclick = () => backToAir();
$('bBrake').addEventListener('pointerdown', () => { ctl.st.brake = true; $('bBrake').classList.add('on'); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bBrake').addEventListener(ev, () => { ctl.st.brake = false; $('bBrake').classList.remove('on'); });
$('turnOk').onclick = () => document.body.classList.add('noturn');
$('mini').onclick = () => { miniZoom = miniZoom > 1 ? 1 : 4; $('mini').classList.toggle('zoom', miniZoom > 1); };
document.querySelectorAll('[data-help]').forEach(b => b.onclick = () => { $('help').hidden = !$('help').hidden; });

// ---------- multiplayer (lights up when the room is available)
const mp = createMultiplayer({ scene, buildModel, vehicles: VEHICLES, onCount: n => { $('online').textContent = n > 1 ? `${n} flying here` : ''; } });

// ---------- fly with friends here: Host shows a code, friends Join with it
let net = null, netBusy = false;
const mpStat = (t, ok = true) => { $('mpStat').textContent = t; $('mpStat').style.color = ok ? '#4de0ff' : '#ff8a8a'; };
function markNet() { $('mpHost').textContent = net && net.host ? 'Leave' : 'Host'; $('mpJoin').textContent = net && !net.host ? 'Leave' : 'Join'; }
function leaveNet() { const r = net; net = null; mp.detach(); if (r) r.close(); mpStat(''); markNet(); }
async function goNet(host) {
  if (netBusy) return; if (net) { leaveNet(); return; }
  const code = host ? newCode() : $('mpCode').value.trim().toUpperCase();
  if (!host && code.length < 5) { mpStat('Type the 5-letter code', false); return; }
  netBusy = true; mpStat(host ? 'Starting…' : 'Joining…');
  try { net = await openNetRoom({ code, host, onStatus: (t, ok) => { mpStat(t, ok); if (!ok && net && !net.host) leaveNet(), mpStat(t, false); } });
    mp.attach(net); if (host) $('mpCode').value = code; }
  catch (e) { net = null; mpStat(e.message || 'Could not connect', false); }
  netBusy = false; markNet();
}
$('mpHost').onclick = () => (net && !net.host ? leaveNet() : goNet(true));
$('mpJoin').onclick = () => (net && net.host ? leaveNet() : goNet(false));

// ---------- flying
let veh = null, phys = null, model = null, engine = null, running = false;
function spawnFor(id, p) {
  if (id === 'rp') { // Rocky Point: in from the Bay, heading for the arch
    const c = geo.toWorld(ROCKY_AT[0], ROCKY_AT[1]), wing = p.kind === 'wing', back = wing ? 1500 : p.sound === 'drone' ? 200 : 420, H = 318, d = geo.dir(H);
    return { x: c.x - d.x * back, z: c.z - d.z * back, y: (wing ? 220 : p.sound === 'drone' ? 35 : 90), hdg: H, ground: false, speed: wing ? p.vref * 1.7 : 0 };
  }
  if (id === 'wf') { // WaterFire: come up the Providence River from Crawford St toward the Waterplace basin
    const c = geo.toWorld(WATERFIRE_AT[0], WATERFIRE_AT[1]), wing = p.kind === 'wing', back = wing ? 1500 : p.sound === 'drone' ? 260 : 480, H = 313, d = geo.dir(H);
    const x = c.x - d.x * back, z = c.z - d.z * back, gh = Math.max(terrain.height(x, z), 0);
    return { x, z, y: gh + (wing ? 230 : p.sound === "drone" ? 45 : 140), hdg: H, ground: false, speed: wing ? p.vref * 1.7 : 0 };
  }
  const eraL = /^era/.test(id) ? pins.list[+id.slice(3)] : null;
  const s = SPAWNS.find(q => q.id === id) || ((id === 'addr' && store.addr) || eraL || id === 'wf' || id === 'rp' ? {} : SPAWNS[0]);
  const lm = id === 'wf' ? WATERFIRE_AT : eraL ? eraL.ll : id === 'addr' && store.addr ? [store.addr.lat, store.addr.lon] : s.lm;
  if (lm) { // start in the air a little south of the landmark or address, facing it
    const c = geo.toWorld(lm[0], lm[1]), wing = p.kind === 'wing', back = wing ? 1400 : p.sound === 'drone' ? 120 : 400;
    const x = c.x, z = c.z + back, gh = Math.max(terrain.height(x, z), terrain.height(c.x, c.z), 0);
    return { x, z, y: gh + (wing ? 260 : p.sound === 'drone' ? 40 : 90), hdg: 0, ground: false, speed: wing ? p.vref * 1.7 : 0 };
  }
  if (s.air) {
    const c = geo.toWorld(s.air[0], s.air[1]), gh = terrain.height(c.x, c.z);
    const alt = p.kind === 'wing' ? (id === 'city' ? 380 : 460) : (p.sound === 'drone' ? 45 : 150);
    return { x: c.x, z: c.z, y: gh + alt, hdg: s.air[2], ground: false, speed: p.kind === 'wing' ? p.vref * 1.7 : 0 };
  }
  const [ap, end] = id.split('-'); return world.runwaySpawn(ap, end);
}
let jamOn = false, kaijuOn = false, hintT = 0;
// stick labels show for a few seconds at the start, then fade away
function showHints() { for (const id of ['hl', 'hr']) { $(id).style.transition = 'none'; $(id).style.opacity = 1; } clearTimeout(hintT); hintT = setTimeout(() => { for (const id of ['hl', 'hr']) { $(id).style.transition = 'opacity 1s'; $(id).style.opacity = 0; } }, 5000); }
const lightsRig = () => ({ dome: scene.userData.dome, hemi, sun });
function setSnow(on) { // Blizzard of '78: snow on ground and roofs, whiteout, stuck cars
  snowNow = !!on;
  bliz.set(on, { dome: scene.userData.dome, fog: scene.fog, dark: night.on }); old.setSnow(on); blds.setSnow(on);
  const r = world.roads; if (r && !night.on) { if (on) { r.material.userData.snowDay = r.material.color.getHex(); r.material.color.set(0xc8ccd3); } else if (r.material.userData.snowDay !== undefined) { r.material.color.setHex(r.material.userData.snowDay); delete r.material.userData.snowDay; } }
}
function setNight(on) { // lit windows and orange street ribbon first, so the dimming sweep leaves them bright
  if (!on) night.set(false, lightsRig());
  blds.setNight(on); wf.set(on); const r = world.roads;
  if (r) { if (on) { r.material.userData.day = r.material.userData.day || r.material.color.getHex(); r.material.color.set(0xa8743c); r.material.userData.glow = true; }
    else if (r.material.userData.day !== undefined) { r.material.color.setHex(r.material.userData.day); r.material.userData.glow = false; } }
  if (on) night.set(true, lightsRig());
}
function setEra(row) { // old photos on/off, modern buildings and road names hidden in old years
  const had = !!era; era = row || null; if (era && !had) setView(2); else if (!era && view === 2) setView(0); else if (era) setView(view); old.set(era && era[1], era && era[3], () => gNote("Old photos didn't load", 8000)); pins.setYear(era ? era[2] : null); rocky.set(pick.v !== 'jam' && (!era || (era[2] >= 1966 && era[2] <= 1995)));
  if (era) blds.group.visible = false; if (world.roads) world.roads.visible = !era; world.setAccents(!era); /* no 3D models of today's landmarks over the flat old photos */ $('oattr').hidden = !era; if (era) $('oattr').textContent = era[0] + ' photos: RIGIS / URI EDC';
}
function start(at) { ctl.reset(); demoteT = 0; document.body.classList.remove('demoted');
  if (!at) { const sp = pick.v === 'jam' || pick.v === 'kaiju' ? null : SPAWNS.find(q => q.id === pick.s); notePlay(pick.v, pick.s === 'addr' ? 'Address' : sp ? sp.label.replace(/^★ /, '') : ''); }
  setSnow(false); setNight(false); townNow = undefined; gOff = 0; gT = 1; crit.stop(); delete document.body.dataset.crit;
  kaijuOn = false; kaiju.stop(); blds.group.visible = true; setEra(pick.v === 'jam' || pick.v === 'kaiju' ? null : YEARS.find(r => r[0] === pick.y && r[1]));
  if (pick.v === 'kaiju') { // quahog mode: rise out of the river and wreck the city
    if (model) { scene.remove(model.group); model = null; } if (engine) engine.set(0, 0, 0); jamOn = false; jam.stop(); mood(false);
    kaijuOn = true; blds.group.visible = false; kaiju.start(); if (pick.night) setNight(true); if (pick.snow) setSnow(true); ctl.st.mode = 'hover'; document.body.dataset.kind = 'kaiju'; phys = null;
    $('hl').textContent = 'Turn'; $('hr').textContent = 'Walk · Turn'; showHints(); camInit = true; $('crash').hidden = true; running = true; return;
  }
  if (pick.v === 'jam') {
    if (model) { scene.remove(model.group); model = null; } if (engine) engine.set(0, 0, 0);
    jamOn = true; jam.start(); mood(true); fx.rearm(); ctl.st.mode = 'car'; document.body.dataset.kind = 'car'; phys = null;
    $('hl').textContent = ''; $('hr').textContent = ''; showHints(); camInit = true; $('crash').hidden = true; running = true; return;
  }
  jamOn = false; jam.stop(); mood(false); if (pick.night) setNight(true); if (pick.snow) setSnow(true); if (world.roads) world.roads.visible = !era; // after jam.stop, which shows the highway ribbon again
  const p = VEHICLES[pick.v];
  if (model) scene.remove(model.group);
  model = buildModel(pick.v); scene.add(model.group);
  veh = p; phys = p.kind === 'wing' ? new WingFlight(p) : new HoverFlight(p);
  phys.reset(at && at.x !== undefined ? at : spawnFor(pick.s, p));
  Object.assign(ctl.st, { mode: p.kind, throttle: phys.throttle, flaps: false, gear: true, invert: $('optInvert').checked, assist: $('optAssist').checked });
  $('bFlaps').classList.remove('on'); $('bGear').classList.add('on');
  document.body.dataset.kind = p.kind; document.body.classList.toggle('retract', !!p.retract);
  $('hl').textContent = p.kind === 'wing' ? 'Power · Rudder' : 'Climb · Turn'; $('hr').textContent = p.kind === 'wing' ? 'Pitch · Bank' : 'Move';
  if (engine) engine.stop(); engine = createEngine(p.sound); showHints();
  camInit = true; $('crash').hidden = true; running = true; fx.rearm();
}
$('fly').onclick = () => {
  store.v = pick.v; store.s = pick.s; store.invert = $('optInvert').checked; store.assist = $('optAssist').checked;
  store.name = $('callsign').value.trim().slice(0, 16);
  gkey = $('gkey').value.trim(); try { gkey ? localStorage.setItem(GKEY, gkey) : localStorage.removeItem(GKEY); } catch (e) {}
  if (!gkey) gkey = siteKey;
  store.g3d = $('optG3d').checked; save();
  startGoogle();
  $('menu').hidden = true; $('help').hidden = true;
  try { unlockAudio(); } catch (e) {}
  if (store.music !== false && (store.volM ?? 50) > 0 && !music.on) music.start(); markMusic();
  try { start(); } catch (e) { $('menu').hidden = false; $('loading').hidden = false; say('Error: ' + e.message); return; }
  const el = document.documentElement;
  try { if (matchMedia('(pointer: coarse)').matches && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) {}
};
$('again').onclick = () => start();
$('toMenu').onclick = () => openMenu();
function openMenu() { ctl.reset(); $('names').hidden = true; setSnow(false); setNight(false); setEra(null); kaiju.stop(); kaijuOn = false; blds.group.visible = true; crit.stop(); setGoogle(false); running = false; jamOn = false; jam.stop(); mood(false); if (engine) engine.set(0, 0, 0); mp.idle(); $('crash').hidden = true; $('menu').hidden = false; }

// ---------- camera
let camInit = true; const tv = new THREE.Vector3(), lk = new THREE.Vector3(), fw = new THREE.Vector3(), cq = new THREE.Quaternion();
const COCKPIT = { prop: [0, 0.55, -0.9], seaplane: [0, 0.55, -0.9], stunt: [0, 0.75, -0.3], jet: [0, 0.6, -5.9], heli: [0, 0.5, -1.6], drone: [0, 0, -0.2] };
const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.08, 0, 0));
function updateCamera(dt) {
  const P = phys.pos;
  model.group.visible = view === 0 && !phys.crashed;
  if (view === 2) { // Boomer Vision: from the aircraft straight down, ahead at the top of the sight
    const hr2 = phys.hdg * Math.PI / 180, gy = Math.max(0, terrain.height(P.x, P.z)); cam.up.set(Math.sin(hr2), 0, -Math.cos(hr2)); cam.position.set(P.x, Math.max(gy + BOOM_H, P.y + 200), P.z); cam.lookAt(P.x, P.y - 100, P.z); cam.up.set(0, 1, 0); return; }
  if (view === 1) { const o = COCKPIT[pick.v]; cam.position.set(o[0], o[1], o[2]).applyQuaternion(phys.quat).add(P); cq.copy(phys.quat).multiply(tilt); cam.quaternion.copy(cq); return; }
  const k = isPort() ? 1.15 : 1, d = veh.cam[0] * k, h = veh.cam[1] * k, hr = phys.hdg * Math.PI / 180;
  fw.set(Math.sin(hr), 0, -Math.cos(hr));
  tv.copy(P).addScaledVector(fw, -d); tv.y += h;
  if (camInit) { cam.position.copy(tv); camInit = false; } else cam.position.lerp(tv, 1 - Math.exp(-dt * 6));
  const gh = terrain.height(cam.position.x, cam.position.z) + 0.5; if (cam.position.y < gh) cam.position.y = gh;
  lk.copy(P).addScaledVector(fw, d * 0.25); lk.y += h * 0.25; cam.lookAt(lk);
}

// ---------- HUD, instruments, minimap
const mctx = $('mini').getContext('2d'), actx = $('att').getContext('2d');
let hudT = 0;
function attitude() {
  const W = 120, R = 56; actx.clearRect(0, 0, W, W);
  actx.save(); actx.beginPath(); actx.arc(60, 60, R, 0, 7); actx.clip();
  actx.translate(60, 60); actx.rotate(-phys.bank); const py = phys.pitchAngle * 120;
  actx.fillStyle = '#3d8fd6'; actx.fillRect(-90, -180 + py, 180, 180); actx.fillStyle = '#8a5a2c'; actx.fillRect(-90, py, 180, 180);
  actx.strokeStyle = '#fff'; actx.lineWidth = 2; actx.beginPath(); actx.moveTo(-90, py); actx.lineTo(90, py); actx.stroke();
  actx.lineWidth = 1; for (const d of [-20, -10, 10, 20]) { const y = py - d * 2.1; actx.beginPath(); actx.moveTo(-14, y); actx.lineTo(14, y); actx.stroke(); }
  actx.restore();
  actx.strokeStyle = '#ffd34d'; actx.lineWidth = 3; actx.beginPath(); actx.moveTo(30, 60); actx.lineTo(50, 60); actx.lineTo(60, 68); actx.lineTo(70, 60); actx.lineTo(90, 60); actx.stroke();
  actx.strokeStyle = 'rgba(255,255,255,.6)'; actx.lineWidth = 2; actx.beginPath(); actx.arc(60, 60, R, 0, 7); actx.stroke();
}
function hud() {
  const kt = phys.speed * 1.94384, ft = (phys.pos.y - veh.gear) * 3.28084, vs = phys.vel.y * 196.85;
  $('hSpd').textContent = Math.round(kt); $('hAlt').textContent = Math.round(ft / 10) * 10; $('hVs').textContent = (vs > 0 ? '+' : '') + Math.round(vs / 50) * 50;
  $('hHdg').textContent = String(Math.round(phys.hdg) % 360).padStart(3, '0');
  $('thr').style.height = Math.round(phys.throttle * 100) + '%';
  const n = world.nearestAirport(phys.pos.x, phys.pos.z), lm = world.nearestLandmark(phys.pos.x, phys.pos.z, 1200);
  $('near').textContent = (era ? era[0] + ' · ' : '') + (lm && !era ? `★ ${lm.lm.name}` : `${n.ap.id || n.ap.name} ${(n.dist / 1852).toFixed(1)} nm · ${String(Math.round(n.brg)).padStart(3, '0')}°`);
  const out = Math.abs(phys.pos.x) > geo.width / 2 - 2500 || Math.abs(phys.pos.z) > geo.depth / 2 - 2500;
  $('warn').textContent = phys.stall ? 'STALL' : (veh.retract && !ctl.st.gear && ft - 3.28 * (terrain.height(phys.pos.x, phys.pos.z)) < 600 && vs < 0) ? 'GEAR UP' : out ? 'Edge of map — turn back' : '';
  if (view === 1) attitude();
  miniMap(phys.pos, phys.hdg);
}
let miniZoom = 1;
function miniMap(P, hdg) { // radar map; tap it for 4x zoom around you
  const W = $('mini').width, H = $('mini').height, iw = miniImg.naturalWidth || 1, ih = miniImg.naturalHeight || 1, f = geo.frac(P.x, P.z);
  const sw = iw / miniZoom, sh = ih / miniZoom, sx = miniZoom > 1 ? f.u * iw - sw / 2 : 0, sy = miniZoom > 1 ? f.v * ih - sh / 2 : 0;
  const to = q => { const g = geo.frac(q.x, q.z); return [(g.u * iw - sx) / sw * W, (g.v * ih - sy) / sh * H]; };
  mctx.fillStyle = '#0b1830'; mctx.fillRect(0, 0, W, H); mctx.drawImage(miniImg, sx, sy, sw, sh, 0, 0, W, H);
  if (miniZoom > 1) { mctx.fillStyle = '#ffd34d'; for (const L of world.landmarks) { const [x, y] = to(L); if (x > -3 && y > -3 && x < W + 3 && y < H + 3) mctx.fillRect(x - 2, y - 2, 4, 4); } }
  mctx.fillStyle = '#4de0ff'; for (const o of mp.others()) { const [x, y] = to(o.pos); mctx.beginPath(); mctx.arc(x, y, 4, 0, 7); mctx.fill(); }
  const [mx, my] = to(P), a = hdg * Math.PI / 180;
  mctx.save(); mctx.translate(mx, my); mctx.rotate(a); mctx.fillStyle = '#ff3d6e'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 1.5;
  mctx.beginPath(); mctx.moveTo(0, -8); mctx.lineTo(5, 6); mctx.lineTo(0, 3); mctx.lineTo(-5, 6); mctx.closePath(); mctx.fill(); mctx.stroke(); mctx.restore();
}

// ---------- loop
const clock = new THREE.Clock(); let acc = 0; const STEP = 1 / 120;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta());
  if (running && jamOn) {
    const car = jam.step(dt, ctl.read(dt));
    const h = car.rotation.y; tv.set(car.position.x + Math.sin(-h) * -11, car.position.y + 4.2, car.position.z - Math.cos(-h) * -11);
    if (camInit) { cam.position.copy(tv); camInit = false; } else cam.position.lerp(tv, 1 - Math.exp(-dt * 4));
    lk.copy(car.position); lk.y += 1.2; cam.lookAt(lk);
    if (g3dOn) g3d.update(dt, car.position); else { blds.update(dt, car.position, 5); trees.update(car.position, 1e4); }
    townTick(dt, car.position); todayTick(dt, car.position, 30); if (labels) labels.update(dt, car.position, 1e5, false);
  } else if (running && kaijuOn) {
    kaiju.step(dt, ctl.read(dt)); kaiju.camera(cam, dt, camInit); camInit = false;
    trees.update(cam.position, 200);
    if ((hudT += dt) > 0.1) { hudT = 0; miniMap(kaiju.pos, kaiju.hdg * 180 / Math.PI); $('kCount').textContent = kaiju.count; const m = kaiju.cash / 1e6; $('kCash').textContent = '$' + (m >= 1000 ? (m / 1000).toFixed(1) + 'B' : m.toFixed(m < 10 ? 1 : 0) + 'M'); }
    townTick(dt, kaiju.pos); todayTick(dt, kaiju.pos, 200); if (labels) labels.update(dt, kaiju.pos, 400);
  } else if (running && crit.active) {
    crit.step(dt, ctl.read(dt)); crit.camera(cam, dt, camInit); camInit = false; demoteTick(dt);
    const agl = Math.max(2, cam.position.y - terrain.height(cam.position.x, cam.position.z));
    if (g3dOn) g3d.update(dt, cam.position); else { blds.update(dt, cam.position, agl); trees.update(cam.position, era ? 1e9 : agl); }
    if ((hudT += dt) > 0.1) { hudT = 0; miniMap(crit.pos, crit.hdg * 180 / Math.PI); }
    townTick(dt, crit.pos); todayTick(dt, cam.position, agl); if (labels) labels.update(dt, crit.pos, agl, true, era ? { yr: era[2], sight: null } : null); if (era) { old.update(dt, cam.position, agl); pins.update(crit.pos); }
  } else if (running && phys) {
    const c = ctl.read(dt); acc += dt;
    if (g3dOn && g3d.groundAt && (gT += dt) > 0.2) { gT = 0; const P = phys.pos, y = g3d.groundAt(P.x, P.z); if (y !== null) { const d = y - terrain.height(P.x, P.z); if (Math.abs(d) < 80) gOff += (d - gOff) * 0.6; } }
    if (!g3dOn) gOff = 0;
    if (under) mapRoot.position.y = Math.min(gOff, 0) - 25;
    while (acc >= STEP) { phys.step(STEP, c, gOff ? gTerrain : terrain); acc -= STEP; }
    model.group.position.copy(phys.pos); model.group.quaternion.copy(phys.quat);
    for (const w of model.gear) w.visible = phys.gearDown !== false;
    const spinRate = veh.kind === 'wing' ? 20 + phys.throttle * 120 : 40;
    for (const [m, ax] of model.spin) m.rotation[ax] += spinRate * dt;
    if (!phys.crashed && blds.hit && blds.hit(phys.pos.x, phys.pos.y, phys.pos.z)) phys.crashed = 'Hit a building';
    if (phys.crashed && !phys.boomed) { phys.boomed = true; const at = phys.pos.clone(), hd = phys.hdg, me = phys; fx.poof(at, pick.v === 'drone' ? 0.4 : pick.v === 'jet' ? 1.6 : 1); engine.set(0, 0, 0); setTimeout(() => { if (phys === me && running) goCritter(at, hd); }, 900); } // crash: poof, then Gullvision
    if (!phys.crashed) engine.set(phys.throttle, phys.speed);
    updateCamera(dt);
    const agl = phys.pos.y - terrain.height(phys.pos.x, phys.pos.z);
    if (g3dOn) g3d.update(dt, cam.position); else { blds.update(dt, cam.position, agl); trees.update(cam.position, era ? 1e9 : agl); }
    if (!phys.crashed) townTick(dt, phys.pos); todayTick(dt, phys.pos, view === 2 ? 1e9 : agl); if (labels) { const hv = 2 * BOOM_H * Math.tan(cam.fov * Math.PI / 360); labels.update(dt, phys.pos, agl, !phys.crashed, era ? { yr: era[2], sight: view === 2 ? { h: hv, w: hv * cam.aspect, d: BOOM_H, hdg: phys.hdg } : null, avoid: pins.boxes() } : null); } // old years: only roads open that year
    if (era) { old.update(dt, phys.pos, view === 2 ? BOOM_H : agl); if (view === 2) { const hv = 2 * BOOM_H * Math.tan(cam.fov * Math.PI / 360); pins.setSight({ h: hv, w: hv * cam.aspect, d: BOOM_H, k: 0.6, hdg: phys.hdg }); } pins.update(phys.pos); }
    const fov = view === 2 ? boomFov() : baseFov() + (phys.boost ? 12 : 0); if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
    mp.send({ n: store.name || 'Pilot', v: pick.v, p: [phys.pos.x, phys.pos.y, phys.pos.z], q: [phys.quat.x, phys.quat.y, phys.quat.z, phys.quat.w], g: phys.gearDown !== false });
    if ((hudT += dt) > 0.1) { hudT = 0; hud(); }
  } else {
    const t = performance.now() / 1000 * 0.03, c = geo.toWorld(41.62, -71.37);
    cam.position.set(c.x + Math.cos(t) * 26000, 7000, c.z + Math.sin(t) * 26000); cam.lookAt(c.x, 0, c.z);
    if (labels) labels.update(dt, cam.position, 1e5, false);
  }
  night.update(dt, cam); wf.update(dt, cam.position); rocky.update(dt); bliz.update(dt, cam);
  fx.watch(dt, false, false); fx.update(dt); // watch() only animates a crash scare now
  mp.update(dt, cam, innerWidth, innerHeight);
  scene.userData.dome.position.copy(cam.position);
  sea.position.x = cam.position.x; sea.position.z = cam.position.z;
  if (window.__camHook) window.__camHook(cam); // test hook (screenshots)
  const fg = scene.fog, fn = fg.near, ff = fg.far; if (view === 2 && era && phys) { fg.near = 60000; fg.far = 120000; } // no haze in the high sight
  if (night.on) night.render(renderer, cam); else renderer.render(scene, cam);
  fg.near = fn; fg.far = ff;
}
frame();
