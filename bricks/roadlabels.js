// Brick: roadlabels — clean map-style names that fade in when you're low: street names in small white
// caps laid along the road, route shields (I-95, US 6, RI 7) and water names in soft blue italics.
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
  const water = kind === 'water', fs = water ? 40 : 34, f = water ? `italic 600 ${fs}px ${FONT}` : `700 ${fs}px ${FONT}`;
  x.font = f; const sp = water ? 2 : 3, chars = [...s]; let tw = 0; for (const ch of chars) tw += x.measureText(ch).width + sp;
  c.width = Math.ceil(tw) + 24; c.height = fs + 22; x.font = f; x.textBaseline = 'middle'; x.textAlign = 'left';
  let px = 12; for (const ch of chars) { // letter-spaced caps with a soft dark halo, like a map app
    halo(x, ch, px, c.height / 2, water ? '#bfe6ff' : '#ffffff', 'rgba(10,14,20,0.78)', water ? 6 : 7); px += x.measureText(ch).width + sp; }
  return c;
}

export function createRoadLabels({ scene, data, terrain, camera }) {
  const T = data.t, A = data.a, Wt = data.w || [], CELL = 1500, grid = new Map(), wgrid = new Map();
  const put = (g, a, x, z) => { const k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; if (!g.has(k)) g.set(k, []); g.get(k).push(a); };
  for (const a of A) put(grid, a, a[1], a[2]);
  for (const a of Wt) put(wgrid, a, a[1], a[2]);
  const tex = new Map();
  function texFor(kind, i) {
    const key = kind + i; if (tex.has(key)) return tex.get(key);
    const c = canvasFor(kind, T[i]), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.userData = { aspect: c.width / c.height }; tex.set(key, t); return t;
  }
  const pool = [];
  for (let i = 0; i < 30; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, opacity: 0 }));
    m.renderOrder = 10; m.visible = false; scene.add(m); pool.push(m);
  }
  let fade = 0, wfade = 0, tAcc = 1, list = [];
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3();
  function gather(g, pos, R) { const out = [], cx = Math.floor(pos.x / CELL), cz = Math.floor(pos.z / CELL), n = Math.ceil(R / CELL);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const a of g.get(`${cx + i},${cz + j}`) || []) { const d = Math.hypot(a[1] - pos.x, a[2] - pos.z); if (d < R) out.push([d, a]); }
    return out.sort((p, q) => p[0] - q[0]); }
  return {
    dbg() { return { fade, wfade, n: list.length, vis: pool.filter(m => m.visible).length }; },
    // pos: craft position; agl: metres above the ground
    update(dt, pos, agl, on = true) {
      const want = on && agl < 380 ? Math.min(1, (380 - agl) / 160) : 0, wwant = on && agl < 2500 ? Math.min(1, (2500 - agl) / 800) : 0;
      fade += (want - fade) * Math.min(1, dt * 3); wfade += (wwant - wfade) * Math.min(1, dt * 3);
      if ((tAcc += dt) > 0.3) {
        tAcc = 0; list = [];
        if (fade > 0.01) for (const [d, a] of gather(grid, pos, 1500).slice(0, 22)) list.push([a[5] ? 'shield' : 'road', d, a]);
        if (wfade > 0.01) { const R = 2000 + agl * 3; for (const [d, a] of gather(wgrid, pos, R)) { if (a[3] === 2 && d > 1800) continue; if (list.length >= pool.length) break; list.push(['water', d, a, R]); } }
      }
      pool.forEach((m, k) => {
        const e = list[k]; if (!e) { m.visible = false; return; }
        const [kind, d, a, R] = e, t = texFor(kind, a[0]), f = kind === 'water' ? wfade : fade;
        if (f < 0.01) { m.visible = false; return; }
        if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; }
        const gy = terrain ? Math.max(0, terrain.height(a[1], a[2])) : 0; m.position.set(a[1], gy + (kind === 'water' ? 3 : 6), a[2]);
        const h = kind === 'road' ? 0.04 : 0.05; m.scale.set(h * t.userData.aspect, h, 1);
        let rot = 0;
        if (kind === 'road' && camera) { // lay the name along the road as seen on screen, never upside down
          const r = a[4] * Math.PI / 180, dx = Math.sin(r) * 30, dz = -Math.cos(r) * 30;
          v0.set(a[1] - dx, gy, a[2] - dz).project(camera); v1.set(a[1] + dx, gy, a[2] + dz).project(camera);
          rot = Math.atan2(v1.y - v0.y, (v1.x - v0.x) * camera.aspect); if (rot > Math.PI / 2) rot -= Math.PI; if (rot < -Math.PI / 2) rot += Math.PI;
        }
        m.material.rotation = rot;
        const edge = kind === 'water' ? Math.max(0, Math.min(1, (R - d) / 600)) : Math.max(0, Math.min(1, (1500 - d) / 400));
        m.material.opacity = f * edge; m.visible = true;
      });
    },
  };
}
