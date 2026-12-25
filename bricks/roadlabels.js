// Brick: roadlabels — clean map-style names that fade in when you're low: street names in small white
// caps laid along the road, route shields (I-95, US 6, RI 7) and water names in soft blue italics.
// Route shields, water names and landmark names stay on at every height (smaller reach when low, fainter when high).
// Names and routes come from the map data (Overture/OSM); the look is our own.
import * as THREE from 'three';

const FONT = 'Saira, "Saira Condensed", "Helvetica Neue", Arial, sans-serif';
function halo(x, text, cx, cy, fill, stroke, lw) { x.lineJoin = 'round'; x.strokeStyle = stroke; x.lineWidth = lw; x.strokeText(text, cx, cy); x.fillStyle = fill; x.fillText(text, cx, cy); }
function canvasFor(kind, s) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  if (kind === 'shield') { // route shield
    const [net, num] = s.split(' '), w = Math.max(76, 34 + num.length * 30), h = 76; c.width = w + 8; c.height = h + 8;
    x.translate(4, 4); x.textAlign = 'center'; x.textBaseline = 'middle';
    const rr = (r) => { x.beginPath(); if (x.roundRect) x.roundRect(0, 0, w, h, r); else x.rect(0, 0, w, h); };
    if (net === 'I') { rr(14); x.fillStyle = '#1d4fa8'; x.fill(); x.fillStyle = '#c8242c'; x.fillRect(4, 4, w - 8, 18); x.strokeStyle = '#fff'; x.lineWidth = 4; rr(14); x.stroke();
      x.fillStyle = '#fff'; x.font = `800 14px ${FONT}`; x.fillText('INTERSTATE', w / 2, 14); x.font = `800 40px ${FONT}`; x.fillText(num, w / 2, 50); }
    else { rr(net === 'US' ? 22 : 12); x.fillStyle = '#fbfbf8'; x.fill(); x.strokeStyle = '#1b1b1b'; x.lineWidth = 4; rr(net === 'US' ? 22 : 12); x.stroke();
      x.fillStyle = '#1b1b1b'; x.font = `800 16px ${FONT}`; x.fillText(net, w / 2, 17); x.font = `800 38px ${FONT}`; x.fillText(num, w / 2, 50); }
    return c;
  }
  if (kind === 'lm') { // landmark: gold star + warm white name, quiet halo
    const fs = 30, f = `700 ${fs}px ${FONT}`; x.font = f; const t = '\u2605 ' + s.toUpperCase(), w = x.measureText(t).width + t.length * 2;
    c.width = Math.ceil(w) + 24; c.height = fs + 22; x.font = f; x.textBaseline = 'middle'; x.textAlign = 'left';
    let px = 12; for (const ch of t) { halo(x, ch, px, c.height / 2, ch === '\u2605' ? '#ffcf5a' : '#fff4dc', 'rgba(10,14,20,0.75)', 6); px += x.measureText(ch).width + 2; }
    return c;
  }
  const water = kind === 'water', oldSt = kind === 'roadold', fs = water ? 40 : 34, f = water ? `italic 600 ${fs}px ${FONT}` : `700 ${fs}px ${FONT}`;
  x.font = f; const sp = water ? 2 : 3, chars = [...s]; let tw = 0; for (const ch of chars) tw += x.measureText(ch).width + sp;
  c.width = Math.ceil(tw) + 24; c.height = fs + 22; x.font = f; x.textBaseline = 'middle'; x.textAlign = 'left';
  let px = 12; for (const ch of chars) { // letter-spaced caps with a soft dark halo, like a map app
    halo(x, ch, px, c.height / 2, water ? '#bfe6ff' : oldSt ? '#ffd23f' : '#ffffff', oldSt ? 'rgba(20,12,0,0.9)' : 'rgba(10,14,20,0.78)', water ? 6 : oldSt ? 8 : 7); px += x.measureText(ch).width + sp; } // old-photo street names in amber, apart from the photos
  return c;
}

// Old photo years: which road names may show. Interstates and expressways only from a photo year when the whole road was open
// (leave off when unsure); other numbered routes and big streets from 1962 (older numbering not checked).
const FWY = { 'I 95': 1972, 'I 195': 1981, 'I 295': 1981, 'I 395': 1988, 'I 495': 1988, 'US 6': 1972, 'RI 146': 1981, 'RI 10': 1988, 'RI 4': 1997,
  'RI 37': 1981, 'RI 24': 1972, 'MA 24': 1972, 'RI 78': 1981, 'RI 99': 1997, 'MA 140': 1988, 'MA 18': 1981, 'MA 79': 1981, 'CT 2': 1988, 'RI 403': 9999 };
export function routeOk(name, cls, yr) { if (yr == null) return true; const f = FWY[name];
  if (/^I /.test(name) || cls === 0) return yr >= (f || 1997); return yr >= 1962; }
export function createRoadLabels({ scene, data, terrain, camera, landmarks = [] }) {
  const LM = landmarks, T = data.t, A = data.a, Wt = data.w || [], CELL = 1500, grid = new Map(), wgrid = new Map();
  const put = (g, a, x, z) => { const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; if (!g.has(k)) g.set(k, []); g.get(k).push(a); };
  for (const a of A) put(grid, a, a[1], a[2]);
  for (const a of Wt) put(wgrid, a, a[1], a[2]);
  const sgrid = new Map(); for (const a of A) if (a[5]) put(sgrid, a, a[1], a[2]); // shields on their own grid
  const lmA = LM.map((l, i) => [i, l[1], l[2]]);
  const tex = new Map();
  function texFor(kind, i) {
    const key = kind + i; if (tex.has(key)) return tex.get(key);
    const c = canvasFor(kind, kind === 'lm' ? LM[i][0] : T[i]), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.userData = { aspect: c.width / c.height }; tex.set(key, t); return t;
  }
  // old years: big plain streets only (not expressways, which may be newer), from 1962
  const NEWISH = /EXPRESSWAY|FREEWAY|HIGHWAY|CONNECTOR|BYPASS|PARKWAY|TURNPIKE|RAMP|EXIT|SERVICE/;
  const oldStreet = (a, yr) => a[3] === 2 && yr >= 1962 && !NEWISH.test(T[a[0]]);
  const pool = [];
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, opacity: 0 }));
    m.material.userData.glow = true; m.renderOrder = 30; m.visible = false; scene.add(m); pool.push(m); // glow: names stay readable in night mode
  }
  let fade = 0, wfade = 0, tAcc = 1, list = [];
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3();
  function gather(g, pos, R) { const out = [], cx = Math.floor(pos.x / CELL), cz = Math.floor(pos.z / CELL), n = Math.ceil(R / CELL);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const a of g.get(`${cx + i},${cz + j}`) || []) { const d = Math.hypot(a[1] - pos.x, a[2] - pos.z); if (d < R) out.push([d, a]); }
    return out.sort((p, q) => p[0] - q[0]); }
  let showHw = true, showLm = true; // Highways: road names + route shields. Landmarks: landmark and water names
  return {
    setShow(hw, lm) { showHw = !!hw; showLm = !!lm; tAcc = 1; },
    dbg() { return { fade, wfade, n: list.length, vis: pool.filter(m => m.visible).length, at: list.map(e => [e[0], T[e[2][0]] || '', Math.round(e[2][1]), Math.round(e[2][2])]) }; },
    // pos: craft position; agl: metres above the ground
    // era: null today, or { yr, sight: null | { h, w, hdg } } in old photo years (sight = the high round sight, metres on screen)
    update(dt, pos, agl, on = true, era = null) {
      if (era && era.sight) return boomer(dt, pos, era);
      const want = on && agl < 380 ? Math.min(1, (380 - agl) / 160) : 0, wwant = on ? 1 : 0;
      fade += (want - fade) * Math.min(1, dt * 3); wfade += (wwant - wfade) * Math.min(1, dt * 3);
      const hi = Math.min(1, Math.max(0, agl - 300) / 2500); // 0 low .. 1 high: reach grows, look gets quieter
      if ((tAcc += dt) > 0.3) {
        tAcc = 0; list = [];
        if (showHw && fade > 0.01) for (const [d, a] of gather(grid, pos, 1500).slice(0, 16)) if (!a[5] && (!era || oldStreet(a, era.yr))) list.push([era ? 'roadold' : 'road', d, a, 1500]);
        if (wfade > 0.01) {
          const Rl = 1500 + Math.min(agl, 3000) * 3, gap = 120 + agl * 0.45, keep = [];
          if (showLm && !era) for (const [d, a] of lmA.map(a => [Math.hypot(a[1] - pos.x, a[2] - pos.z), a]).filter(e => e[0] < Rl).sort((p, q) => p[0] - q[0])) {
            if (keep.length >= 7 || keep.some(k => Math.hypot(k[1] - a[1], k[2] - a[2]) < gap)) continue; keep.push(a); list.push(['lm', d, a, Rl]); }
          const Rs = 1500 + Math.min(agl, 3000) * 2.5, sgap = 500 + agl * 0.8, ss = [];
          if (showHw) for (const [d, a] of gather(sgrid, pos, Rs)) { if (ss.length >= 9) break; if (era && !routeOk(T[a[0]], a[3], era.yr)) continue;
            if (ss.some(k => (k[0] === a[0] && Math.hypot(k[1] - a[1], k[2] - a[2]) < sgap * 2.5) || Math.hypot(k[1] - a[1], k[2] - a[2]) < sgap * 0.5)) continue; ss.push(a); list.push(['shield', d, a, Rs]); }
          const Rw = Math.min(14000, 2000 + agl * 3);
          if (showLm) for (const [d, a] of gather(wgrid, pos, Rw)) { if (a[3] === 2 && d > 1800 + agl) continue; if (list.length >= pool.length) break; list.push(['water', d, a, Rw]); }
        }
      }
      draw(hi);
    },
  };
  function draw(hi, boom = false) {
      pool.forEach((m, k) => {
        const e = list[k]; if (!e) { m.visible = false; return; }
        const [kind, d, a, R] = e, rd = kind === 'road' || kind === 'roadold', t = texFor(kind, a[0]), f = rd ? fade : wfade * (1 - 0.3 * hi);
        if (f < 0.01) { m.visible = false; return; }
        if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; }
        const gy = terrain ? Math.max(0, terrain.height(a[1], a[2])) : 0; m.position.set(a[1], gy + (kind === 'water' ? 3 : kind === 'lm' ? 40 : 6), a[2]);
        const h = (rd ? (boom ? 0.03 : 0.04) : kind === 'shield' && boom ? 0.036 : kind === 'water' && boom ? 0.03 : kind === 'lm' ? 0.036 : kind === 'shield' ? 0.05 - 0.012 * hi : 0.05 - 0.01 * hi); m.scale.set(h * t.userData.aspect, h, 1);
        let rot = 0;
        if (rd && camera && !boom) { // lay the name along the road as seen on screen, never upside down
          const r = a[4] * Math.PI / 180, dx = Math.sin(r) * 30, dz = -Math.cos(r) * 30;
          v0.set(a[1] - dx, gy, a[2] - dz).project(camera); v1.set(a[1] + dx, gy, a[2] + dz).project(camera);
          rot = Math.atan2(v1.y - v0.y, (v1.x - v0.x) * camera.aspect); if (rot > Math.PI / 2) rot -= Math.PI; if (rot < -Math.PI / 2) rot += Math.PI;
        }
        m.material.rotation = rot;
        const edge = Math.max(0, Math.min(1, (R - d) / (rd ? 400 : 600)));
        m.material.opacity = f * edge; m.visible = true;
      });
  }
  // the high round sight over old photos: shields and big street names across the whole sight, never covering each other
  function boomer(dt, pos, era) {
    const S = era.sight, D = S.d || S.h, R = 0.44 * Math.min(S.h, S.w), // D: distance to the ground; a sprite of scale s covers s x D metres
      r = S.hdg * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
    fade += (1 - fade) * Math.min(1, dt * 3); wfade += (1 - wfade) * Math.min(1, dt * 3);
    if ((tAcc += dt) > 0.3) {
      tAcc = 0; list = []; const boxes = (era.avoid || []).map(b => b.slice());
      const fits = (a, w, h) => { for (const b of boxes) { const dx = a[1] - b[0], dz = a[2] - b[1], du = dx * c + dz * sn, dv = dx * sn - dz * c - (b[4] || 0);
        if (Math.abs(du) < (w + b[2]) / 2 && Math.abs(dv) < (h + b[3]) / 2) return false; } boxes.push([a[1], a[2], w, h]); return true; };
      const ar = (kind, a) => texFor(kind, a[0]).userData.aspect;
      if (showHw) { const seen = new Map(); let n = 0; // route shields first
        for (const [d, a] of gather(sgrid, pos, R)) { if (n >= 6) break; const nm = T[a[0]]; if (!routeOk(nm, a[3], era.yr)) continue;
          const p = seen.get(nm); if (p && Math.hypot(p[0] - a[1], p[1] - a[2]) < R * 0.7) continue;
          const h = 0.036 * D, w = h * ar('shield', a); if (d + w / 2 > R || !fits(a, w, h)) continue; seen.set(nm, [a[1], a[2]]); list.push(['shield', d, a, R]); n++; }
        if (era.yr >= 1962) { const named = new Set(); let m = 0; // then big street names, one of each
          for (const [d, a] of gather(grid, pos, R)) { if (m >= 4) break; if (a[5] || !oldStreet(a, era.yr) || named.has(a[0])) continue;
            const h = 0.03 * D, w = h * ar('roadold', a); if (d + w / 2 > R || !fits(a, w * 1.05, h * 1.6)) continue; named.add(a[0]); list.push(['roadold', d, a, R]); m++; } }
      }
      if (showLm) for (const [d, a] of gather(wgrid, pos, R)) { if (list.length >= pool.length) break; const h = 0.03 * D, w = h * ar('water', a); if (d + w / 2 <= R && fits(a, w, h)) list.push(['water', d, a, R]); }
    }
    draw(0, true);
  }
}
