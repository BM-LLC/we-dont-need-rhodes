// RI Flight — main app: wires the bricks together.
import * as THREE from 'three';
import { makeGeo } from './bricks/geo.js';
import { createTerrain } from './bricks/terrain.js';
import { createWorld } from './bricks/world.js';
import { VEHICLES, buildModel } from './bricks/aircraft.js';
import { WingFlight, HoverFlight } from './bricks/flight.js';
import { createControls } from './bricks/controls.js';
import { unlockAudio, createEngine, setEngineVolume, honk as hornSound } from './bricks/audio.js';
import { createMusic } from './bricks/music.js';
import { createMultiplayer } from './bricks/multiplayer.js';
import { createBuildings } from './bricks/buildings.js';
import { createTrees } from './bricks/trees.js';
import { createJam } from './bricks/jam.js';
import { createFX } from './bricks/fx.js';
import { createGoogle3D } from './bricks/google3d.js';
import { openNetRoom, newCode } from './bricks/netroom.js';
import { GOOGLE_3D_KEY } from './config.js';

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
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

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
const trees = await createTrees({ scene: mapRoot, terrain, geo, url: 'data/trees.png' });
const jam = createJam({ scene, geo, world, terrain }); window.__jam = jam; // test hook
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
let pick = { v: VEHICLES[store.v] || store.v === 'jam' ? store.v : 'prop', s: store.s || 'bay', sens: store.sens || 'normal' };
function chips(el, items, key, onPick, cls = 'chip') {
  el.innerHTML = items.map(([id, label]) => `<button class="${cls}" data-id="${id}">${label}</button>`).join('');
  const mark = () => el.querySelectorAll('.' + cls).forEach(b => b.classList.toggle('on', b.dataset.id === pick[key]));
  el.onclick = e => { const b = e.target.closest('.' + cls); if (!b) return; pick[key] = b.dataset.id; mark(); onPick && onPick(); };
  mark();
}
const ICON = { prop: 'M2 12h20M12 12V6M8 6h8M9 16h6M12 12v4', jet: 'M2 13l9-1 6-7h2l-3 7 6 1-6 1 3 6h-2l-6-6-9-1z', seaplane: 'M2 11h20M12 11V6M5 17q7 3 14 0M7 14v3M17 14v3',
  stunt: 'M3 12h18M12 7v10M6 7h12M6 17h12', heli: 'M3 5h18M12 5v3M6 11a6 4 0 0012 0 6 4 0 00-12 0M18 11h4M8 17h8', drone: 'M4 4l16 16M20 4L4 20M2 4h4M18 4h4M2 20h4M18 20h4M10 10h4v4h-4z',
  jam: 'M2 16h20M4 16q8-10 16 0M8 12v4M16 12v4M5 20h3M16 20h3' };
const tileOf = (k, n) => `<svg viewBox="0 0 24 24"><path d="${ICON[k] || ICON.prop}"/></svg><small>${n.toUpperCase()}</small>`;
chips($('pickV'), [...Object.entries(VEHICLES).map(([k, v]) => [k, tileOf(k, v.name === 'Seaplane' ? 'Float' : v.name)]), ['jam', tileOf('jam', 'Bridge')]], 'v', null, 'tile');
$('moreBtn').onclick = () => { $('more').hidden = !$('more').hidden; $('moreBtn').classList.toggle('on', !$('more').hidden); };
chips($('pickS'), SPAWNS.map(s => [s.id, s.label]), 's');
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
$('optG3d').checked = (siteKey || gkey) ? store.g3d !== false : false;
if (!gkey) gkey = siteKey;
let g3d = null, g3dOn = false;
function setGoogle(on) {
  g3dOn = on && !!g3d && !g3d.failed;
  mapRoot.visible = !g3dOn; if (g3d) g3d.visible = g3dOn;
  $('gattr').hidden = !g3dOn;
}
async function startGoogle() {
  if (!$('optG3d').checked || !gkey || pick.v === 'jam') { setGoogle(false); return; } // the bridge mode uses its own detailed scenery
  if (g3d && !g3d.failed && g3d.key === gkey) { setGoogle(true); return; }
  if (g3d) { g3d.dispose(); g3d = null; }
  try {
    const me = await createGoogle3D({ scene, renderer, camera: cam, geo, key: gkey,
      onAttrib: t => { $('gattrTxt').textContent = t.replace(/^\s*Google\s*[;,·]?\s*/i, ''); },
      onError: t => { setGoogle(false); gNote('Google 3D off: ' + t, 15000); } });
    me.key = gkey; g3d = me; setGoogle(true);
  } catch (e) { setGoogle(false); gNote('Google 3D did not load, using the free map'); }
}
let gNoteT = 0; function gNote(t, ms = 6000) { $('gnote').textContent = t; $('gnote').hidden = false; clearTimeout(gNoteT); gNoteT = setTimeout(() => { $('gnote').hidden = true; }, ms); }
$('loading').hidden = true; $('menu').hidden = false;

// ---------- controls
let view = 0;
const ctl = createControls({ left: $('zl'), right: $('zr'), knobL: $('kl'), knobR: $('kr'), baseL: $('bl'), baseR: $('br'), onButton });
ctl.st.sens = pick.sens;
function onButton(b) {
  if (b === 'flaps') { ctl.st.flaps = !ctl.st.flaps; $('bFlaps').classList.toggle('on', ctl.st.flaps); }
  if (b === 'gear') { ctl.st.gear = !ctl.st.gear; $('bGear').classList.toggle('on', ctl.st.gear); }
  if (b === 'view') { view = (view + 1) % 2; document.body.classList.toggle('cockpit', view === 1); }
  if (b === 'menu') openMenu();
}
$('bFlaps').onclick = () => onButton('flaps'); $('bGear').onclick = () => onButton('gear'); $('bView').onclick = () => onButton('view'); $('bMenu').onclick = () => onButton('menu');
for (const [id, key] of [['bBoost', 'boost']]) {
  $(id).addEventListener('pointerdown', () => { ctl.st[key] = true; $(id).classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(ev, () => { ctl.st[key] = false; $(id).classList.remove('on'); });
}
$('bHonk').onclick = () => { jam.honk(); hornSound(); };
$('bBrake').addEventListener('pointerdown', () => { ctl.st.brake = true; $('bBrake').classList.add('on'); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bBrake').addEventListener(ev, () => { ctl.st.brake = false; $('bBrake').classList.remove('on'); });
$('turnOk').onclick = () => document.body.classList.add('noturn');
$('mini').onclick = () => $('mini').classList.toggle('big');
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
  const s = SPAWNS.find(q => q.id === id) || SPAWNS[0];
  if (s.air) {
    const c = geo.toWorld(s.air[0], s.air[1]), gh = terrain.height(c.x, c.z);
    const alt = p.kind === 'wing' ? (id === 'city' ? 380 : 460) : (p.sound === 'drone' ? 45 : 150);
    return { x: c.x, z: c.z, y: gh + alt, hdg: s.air[2], ground: false, speed: p.kind === 'wing' ? p.vref * 1.7 : 0 };
  }
  const [ap, end] = id.split('-'); return world.runwaySpawn(ap, end);
}
let jamOn = false, hintT = 0;
// stick labels show for a few seconds at the start, then fade away
function showHints() { for (const id of ['hl', 'hr']) { $(id).style.transition = 'none'; $(id).style.opacity = 1; } clearTimeout(hintT); hintT = setTimeout(() => { for (const id of ['hl', 'hr']) { $(id).style.transition = 'opacity 1s'; $(id).style.opacity = 0; } }, 5000); }
function start() {
  if (pick.v === 'jam') {
    if (model) { scene.remove(model.group); model = null; } if (engine) engine.set(0, 0, 0);
    jamOn = true; jam.start(); mood(true); fx.rearm(); ctl.st.mode = 'car'; document.body.dataset.kind = 'car'; phys = null;
    $('hl').textContent = ''; $('hr').textContent = ''; showHints(); camInit = true; $('crash').hidden = true; running = true; return;
  }
  jamOn = false; jam.stop(); mood(false);
  const p = VEHICLES[pick.v];
  if (model) scene.remove(model.group);
  model = buildModel(pick.v); scene.add(model.group);
  veh = p; phys = p.kind === 'wing' ? new WingFlight(p) : new HoverFlight(p);
  phys.reset(spawnFor(pick.s, p));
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
function openMenu() { setGoogle(false); running = false; jamOn = false; jam.stop(); mood(false); if (engine) engine.set(0, 0, 0); mp.idle(); $('crash').hidden = true; $('menu').hidden = false; }

// ---------- camera
let camInit = true; const tv = new THREE.Vector3(), lk = new THREE.Vector3(), fw = new THREE.Vector3(), cq = new THREE.Quaternion();
const COCKPIT = { prop: [0, 0.55, -0.9], seaplane: [0, 0.55, -0.9], stunt: [0, 0.75, -0.3], jet: [0, 0.6, -5.9], heli: [0, 0.5, -1.6], drone: [0, 0, -0.2] };
const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.08, 0, 0));
function updateCamera(dt) {
  const P = phys.pos;
  model.group.visible = view === 0 && !phys.crashed;
  if (view === 1) { const o = COCKPIT[pick.v]; cam.position.set(o[0], o[1], o[2]).applyQuaternion(phys.quat).add(P); cq.copy(phys.quat).multiply(tilt); cam.quaternion.copy(cq); return; }
  const [d, h] = veh.cam, hr = phys.hdg * Math.PI / 180;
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
  $('near').textContent = lm ? `★ ${lm.lm.name}` : `${n.ap.id || n.ap.name} ${(n.dist / 1852).toFixed(1)} nm · ${String(Math.round(n.brg)).padStart(3, '0')}°`;
  const out = Math.abs(phys.pos.x) > geo.width / 2 - 2500 || Math.abs(phys.pos.z) > geo.depth / 2 - 2500;
  $('warn').textContent = phys.stall ? 'STALL' : (veh.retract && !ctl.st.gear && ft - 3.28 * (terrain.height(phys.pos.x, phys.pos.z)) < 600 && vs < 0) ? 'GEAR UP' : out ? 'Edge of map — turn back' : '';
  if (view === 1) attitude();
  const W = $('mini').width, H = $('mini').height, big = $('mini').classList.contains('big'); mctx.drawImage(miniImg, 0, 0, W, H);
  if (big) { mctx.fillStyle = '#ffd34d'; for (const L of world.landmarks) { const f = geo.frac(L.x, L.z); mctx.fillRect(f.u * W - 1.5, f.v * H - 1.5, 3, 3); } }
  mctx.fillStyle = '#4de0ff'; for (const o of mp.others()) { const f = geo.frac(o.pos.x, o.pos.z); mctx.beginPath(); mctx.arc(f.u * W, f.v * H, 4, 0, 7); mctx.fill(); }
  const f = geo.frac(phys.pos.x, phys.pos.z), a = phys.hdg * Math.PI / 180;
  mctx.save(); mctx.translate(f.u * W, f.v * H); mctx.rotate(a); mctx.fillStyle = '#ff3d6e'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 1.5;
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
  } else if (running && phys) {
    const c = ctl.read(dt); acc += dt;
    while (acc >= STEP) { phys.step(STEP, c, terrain); acc -= STEP; }
    model.group.position.copy(phys.pos); model.group.quaternion.copy(phys.quat);
    for (const w of model.gear) w.visible = phys.gearDown !== false;
    const spinRate = veh.kind === 'wing' ? 20 + phys.throttle * 120 : 40;
    for (const [m, ax] of model.spin) m.rotation[ax] += spinRate * dt;
    if (!phys.crashed && blds.hit && blds.hit(phys.pos.x, phys.pos.y, phys.pos.z)) phys.crashed = 'Hit a building';
    if (phys.crashed && !phys.boomed) { phys.boomed = true; fx.explode(phys.pos, pick.v === 'drone' ? 0.25 : pick.v === 'jet' ? 1.6 : 1); engine.set(0, 0, 0); setTimeout(() => { if (phys && phys.crashed) fx.jumpScare(); }, 600); setTimeout(() => { if (phys && phys.crashed) { $('crashMsg').textContent = phys.crashed; $('crash').hidden = false; } }, 2300); } // crash: boom, then the scare
    if (!phys.crashed) engine.set(phys.throttle, phys.speed);
    updateCamera(dt);
    const agl = phys.pos.y - terrain.height(phys.pos.x, phys.pos.z);
    if (g3dOn) g3d.update(dt, cam.position); else { blds.update(dt, cam.position, agl); trees.update(cam.position, agl); }
    const fov = phys.boost ? 74 : 62; if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
    mp.send({ n: store.name || 'Pilot', v: pick.v, p: [phys.pos.x, phys.pos.y, phys.pos.z], q: [phys.quat.x, phys.quat.y, phys.quat.z, phys.quat.w], g: phys.gearDown !== false });
    if ((hudT += dt) > 0.1) { hudT = 0; hud(); }
  } else {
    const t = performance.now() / 1000 * 0.03, c = geo.toWorld(41.62, -71.37);
    cam.position.set(c.x + Math.cos(t) * 26000, 7000, c.z + Math.sin(t) * 26000); cam.lookAt(c.x, 0, c.z);
  }
  fx.watch(dt, false, false); fx.update(dt); // watch() only animates a crash scare now
  mp.update(dt, cam, innerWidth, innerHeight);
  scene.userData.dome.position.copy(cam.position);
  sea.position.x = cam.position.x; sea.position.z = cam.position.z;
  if (window.__camHook) window.__camHook(cam); // test hook (screenshots)
  renderer.render(scene, cam);
}
frame();
