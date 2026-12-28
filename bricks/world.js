// Brick: world — real runways/airports, highways and bridges, extruded buildings, and landmarks.
// All positions come from mapped data (Overture Maps / OpenStreetMap), baked by tools/bake_detail.py.
import * as THREE from 'three';

// Landmarks: [label, lat, lon, accent model or null]. Points are from building footprints / mapped places.
export const LANDMARKS = [
  ['RI State House', 41.83089, -71.41495, 'dome'],
  ['Superman Building', 41.82450, -71.41110, null],
  ['One Financial Plaza', 41.82531, -71.41011, null],
  ['Textron Tower', 41.82495, -71.40921, null],
  ['Omni Hotel', 41.82528, -71.41597, null],
  ['Waterplace Park · WaterFire', 41.82741, -71.41395, null],
  ['Providence Place', 41.82770, -71.41660, null],
  ['Amica Mutual Pavilion', 41.82362, -71.41814, null],
  ['Convention Center', 41.82444, -71.41704, null],
  ['City Hall', 41.82404, -71.41290, null],
  ['Burnside Park', 41.82547, -71.41213, null],
  ['The Arcade', 41.82396, -71.41046, null],
  ['Trinity Rep', 41.82223, -71.41646, null],
  ['PPAC', 41.82112, -71.41202, null],
  ['Old State House', 41.82914, -71.40868, null],
  ['First Baptist Church', 41.82746, -71.40828, 'steeple'],
  ['RISD Museum', 41.82613, -71.40805, null],
  ['Providence Athenaeum', 41.82575, -71.40649, null],
  ['Prospect Terrace', 41.82989, -71.40725, null],
  ['Brown · University Hall', 41.82615, -71.40385, null],
  ['Federal Hill', 41.82373, -71.42648, null],
  ['Fox Point Hurricane Barrier', 41.81560, -71.40240, null],
  ['India Point Park', 41.81736, -71.39035, null],
  ['Big Blue Bug', 41.80700, -71.40588, 'bug'],
  ['Roger Williams Park Zoo', 41.78366, -71.41405, null],
  ['Roger Williams Park', 41.77396, -71.41224, null],
  ['The Breakers', 41.46975, -71.29820, null],
  ['Marble House', 41.46208, -71.30568, null],
  ['Tennis Hall of Fame', 41.48277, -71.30828, null],
  ['Point Judith Light', 41.36110, -71.48135, 'light'],
  ['Beavertail Light', 41.44951, -71.39951, 'light'],
  ['Castle Hill Light', 41.46216, -71.36288, 'light'],
  ['Watch Hill Light', 41.30408, -71.85850, 'light'],
  ['Block Island North Light', 41.22857, -71.57718, 'light'],
  ['Block Island Southeast Light', 41.15350, -71.55222, 'light'],
  ['Goat Island Light', 41.49332, -71.32706, 'light'],
  ['Rose Island Light', 41.49515, -71.34157, 'light'],
];

const lam = c => new THREE.MeshLambertMaterial({ color: c });
const M = { marble: lam(0xefeadf), white: lam(0xf4f4f0), gold: lam(0xd4a83a), blue: lam(0x2f6fd8), steel: lam(0x8fa3a0), dark: lam(0x2c3036),
  road: new THREE.MeshBasicMaterial({ color: 0x55585c, polygonOffset: true, polygonOffsetFactor: -2 }) };
function box(w, h, d, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); return o; }
function cyl(r1, r2, h, m, y = 0, seg = 16) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.y = y + h / 2; return o; }
const ACCENT = {
  dome(top) { const g = new THREE.Group(); g.add(cyl(13, 13, 12, M.marble, top));
    const d = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.marble); d.position.y = top + 12; g.add(d);
    g.add(cyl(3, 3, 7, M.marble, top + 25), cyl(0.8, 0.8, 4, M.gold, top + 32, 8)); return g; },
  steeple(top) { const g = new THREE.Group(); g.add(box(7, 20, 7, M.white, -16, top, 0));
    const s = new THREE.Mesh(new THREE.ConeGeometry(3.6, 26, 8), M.white); s.position.set(-16, top + 33, 0); g.add(s); return g; },
  bug(top) { const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 10), M.blue); b.scale.set(1, 0.8, 2); b.position.y = top + 4; g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 8), M.blue); h.position.set(0, top + 6, -10); g.add(h);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), M.white); e.position.set(s * 1.6, top + 7.5, -12.3); g.add(e); } return g; },
  light(top) { const g = new THREE.Group(); g.add(cyl(2.2, 3.2, 16, M.white, top), cyl(2.4, 2.4, 3, M.dark, top + 16, 10));
    const c = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.5, 10), M.dark); c.position.y = top + 20.2; g.add(c); return g; },
};

export function createWorld({ geo, terrain, scene, data, buildings }) {
  let roadMesh = null; // the statewide highway ribbon (the bridge mode hides it under its own detailed deck)
  const FT = 0.3048;
  // ---- runways and airports (flatten before the terrain mesh is built)
  const runways = data.runways.map(r => {
    const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], L = Math.hypot(dx, dz);
    return { ...r, cx: (r.a[0] + r.b[0]) / 2, cz: (r.a[1] + r.b[1]) / 2, dx: dx / L, dz: dz / L, hl: L / 2, hw: r.wid / 2 };
  });
  const apElev = {};
  for (const r of runways) { const e = terrain.rawMean(r.cx, r.cz, r.dx, r.dz, r.hl); (apElev[r.ap] ||= []).push([e, r.len]); }
  for (const r of runways) {
    const list = apElev[r.ap], el = list.reduce((s, [e, l]) => s + e * l, 0) / list.reduce((s, [, l]) => s + l, 0);
    r.elev = terrain.addFlat(r.cx, r.cz, r.dx, r.dz, r.hl, r.hw, 300, 300, el);
  }
  const airports = [];
  for (const r of runways) {
    let ap = airports.find(a => a.key === r.ap);
    if (!ap) {
      const src = data.airports.find(a => (a.id || a.name) === r.ap);
      ap = { key: r.ap, id: src?.id || null, name: src?.name || r.ap, x: r.cx, z: r.cz, rw: [] }; airports.push(ap);
    }
    ap.rw.push(r); r.apRef = ap;
  }
  for (const ap of airports) { const r = ap.rw.reduce((a, b) => (a.len > b.len ? a : b)); ap.x = r.cx; ap.z = r.cz; ap.elev = r.elev; }

  function runwayTexture(rw) {
    const W = 64, L = Math.min(2048, Math.round(rw.len / rw.wid * W / 4) * 4), c = document.createElement('canvas'); c.width = W; c.height = L;
    const g = c.getContext('2d'); g.fillStyle = '#3b3d40'; g.fillRect(0, 0, W, L); g.fillStyle = '#e8e8e8';
    g.fillRect(2, 0, 2, L); g.fillRect(W - 4, 0, 2, L);
    const s = L / rw.len; // px per metre
    for (let y = 90 * s; y < L - 90 * s; y += 60 * s) g.fillRect(W / 2 - 1, y, 2, 36 * s);
    for (const [k, end] of rw.ends.entries()) {
      g.save(); if (k === 1) { g.translate(W, L); g.rotate(Math.PI); }
      for (let i = 0; i < 8; i++) g.fillRect(6 + i * (W - 12) / 8, L - 6 * s - 45 * s, (W - 12) / 8 - 3, 45 * s);
      g.font = `bold ${Math.round(W * 0.45)}px sans-serif`; g.textAlign = 'center'; g.fillText(end, W / 2, L - 60 * s - 6); g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }

  function populate() {
    for (const r of runways) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r.wid, r.len), new THREE.MeshBasicMaterial({ map: runwayTexture(r), polygonOffset: true, polygonOffsetFactor: -4 }));
      m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.rotation.y = -r.hdg * Math.PI / 180;
      m.position.set(r.cx, r.elev + 0.15, r.cz); m.renderOrder = 20; scene.add(m);
    }
    buildRoads();
    for (const [n, la, lo, kind] of LANDMARKS) {
      const c = geo.toWorld(la, lo), y = terrain.height(c.x, c.z);
      const L = { name: n, x: c.x, z: c.z, y }; landmarks.push(L);
      if (!kind) continue;
      const top = kind === 'dome' ? 40 : kind === 'steeple' ? 10 : kind === 'bug' ? 5 : 0;
      const o = ACCENT[kind](top); o.position.set(c.x, y, c.z); scene.add(o); accents.push(o);
    }
  }
  const landmarks = [], roadGrid = new Map(), accents = []; // accents: today's 3D landmark models (hidden over old photos)
  function roadY(x, z) {
    let best = null, bd = 30 * 30;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of roadGrid.get((Math.floor(x / 50) + i) + ',' + (Math.floor(z / 50) + j)) || []) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; best = p; } }
    return best ? best[2] : terrain.height(x, z) + 0.8;
  }

  // ---- highways as ribbons draped on the ground; spans over water become bridges
  function buildRoads() {
    const W = { m: 22, t: 16, p: 11 }, pos = [], idx = [];
    const towers = [], WB = geo.toWorld(41.8190, -71.3870);
    for (const h of data.highways) {
      const pts = []; // densify to ~40 m
      for (let i = 0; i < h.p.length - 1; i++) {
        const [ax, az] = h.p[i], [bx, bz] = h.p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 40));
        for (let k = 0; k < n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
      }
      pts.push(h.p[h.p.length - 1]);
      const y = pts.map(([x, z]) => terrain.height(x, z) + 0.8), wet = pts.map(([x, z]) => terrain.water(x, z));
      // bridge decks: each run of water samples gets an arched deck
      for (let i = 0; i < pts.length; i++) {
        if (!wet[i]) continue;
        let j = i; while (j + 1 < pts.length && wet[j + 1]) j++;
        const a = Math.max(0, i - 1), b = Math.min(pts.length - 1, j + 1);
        let L = 0; for (let k = a; k < b; k++) L += Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
        const named = h.n || '';
        const wb = Math.hypot(pts[i][0] - WB.x, pts[i][1] - WB.z) < 900;
        const top = wb ? 11 : /Mount Hope/.test(named) ? 41 : /Verrazzano/.test(named) ? 41 : L > 1800 ? 65 : L > 900 ? 41 : L > 250 ? 14 : 6;
        let acc = 0;
        for (let k = a; k <= b; k++) {
          if (k > a) acc += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
          const t = L ? acc / L : 0, arch = Math.pow(Math.sin(Math.PI * t), 0.5);
          y[k] = Math.max(y[k], y[a] + (y[b] - y[a]) * t + top * arch);
        }
        const span = /Mount Hope/.test(named) ? 366 : (L > 1800 && !named) ? 488 : 0;
        if (span) { // suspension towers at mid-span ± half the main span
          let s = 0; const mid = L / 2;
          for (let k = a; k < b; k++) {
            const seg = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
            for (const want of [mid - span / 2, mid + span / 2]) if (want >= s && want < s + seg) {
              const f = (want - s) / seg; towers.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f,
                Math.atan2(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]), top + 60]);
            }
            s += seg;
          }
        }
        i = j;
      }
      for (let i = 0; i < pts.length; i += 2) { const k = Math.floor(pts[i][0] / 50) + ',' + Math.floor(pts[i][1] / 50); (roadGrid.get(k) || roadGrid.set(k, []).get(k)).push([pts[i][0], pts[i][1], y[i]]); }
      const w = W[h.c] / 2;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
        let dx = q[0] - o[0], dz = q[1] - o[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        const base = pos.length / 3;
        pos.push(p[0] - dz * w, y[i], p[1] + dx * w, p[0] + dz * w, y[i], p[1] - dx * w);
        if (i) idx.push(base - 2, base, base - 1, base - 1, base, base + 1);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, M.road); m.material.side = THREE.DoubleSide; m.renderOrder = 20; scene.add(m); roadMesh = m; // after the ground photos
    for (const [x, z, ang, h] of towers) {
      const t = new THREE.Group();
      for (const s of [-1, 1]) t.add(box(3.5, h, 3.5, M.steel, s * 12, 0, 0));
      t.add(box(28, 3, 3, M.steel, 0, h * 0.55, 0), box(28, 3, 3, M.steel, 0, h - 3, 0));
      t.position.set(x, 0, z); t.rotation.y = ang + Math.PI / 2; scene.add(t);
    }
  }

  // ---- extruded building footprints, baked colour, one mesh (typed arrays: ~48k buildings)
  function buildBuildings() {
    if (!buildings) return;
    let nv = 0, ni = 0;
    for (const b of buildings) { const n = (b.length - 1) / 2; if (n >= 3) { nv += n * 5; ni += n * 6 + (n - 2) * 3; } }
    const pos = new Float32Array(nv * 3), col = new Uint8Array(nv * 3), idx = new Uint32Array(ni);
    let v = 0, q = 0; const sx = -0.6, sz = 0.8;
    const put = (x, y, z, c0, c1, c2) => { pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; col[v * 3] = c0; col[v * 3 + 1] = c1; col[v * 3 + 2] = c2; return v++; };
    for (const b of buildings) {
      const h = b[0], n = (b.length - 1) / 2; if (n < 3) continue;
      const P = []; let gy = 1e9;
      for (let i = 0; i < n; i++) { const x = b[1 + i * 2], z = b[2 + i * 2]; P.push(new THREE.Vector2(x, z)); gy = Math.min(gy, terrain.height(x, z)); }
      const y0 = gy - 1, y1 = gy + h, tone = h > 40 ? 0.8 : 0.84 + (Math.abs(P[0].x * 7 + P[0].y * 3) % 10) / 70;
      for (let i = 0; i < n; i++) {
        const A = P[i], B = P[(i + 1) % n], l = Math.hypot(B.x - A.x, B.y - A.y) || 1;
        const lit = 0.6 + 0.4 * Math.max(0, ((B.y - A.y) / l) * sx - ((B.x - A.x) / l) * sz), c = Math.min(255, 205 * tone * lit);
        const a0 = put(A.x, y0, A.y, c, c * 0.96, c * 0.9); put(B.x, y0, B.y, c, c * 0.96, c * 0.9); put(B.x, y1, B.y, c, c * 0.96, c * 0.9); put(A.x, y1, A.y, c, c * 0.96, c * 0.9);
        idx[q++] = a0; idx[q++] = a0 + 1; idx[q++] = a0 + 2; idx[q++] = a0; idx[q++] = a0 + 2; idx[q++] = a0 + 3;
      }
      const r0 = v, rc = 150 * tone;
      for (const p of P) put(p.x, y1, p.y, rc, rc * 0.98, rc * 0.96);
      const tri = THREE.ShapeUtils.triangulateShape(P, []);
      for (let t = 0; t < tri.length && t < n - 2; t++) { idx[q++] = r0 + tri[t][0]; idx[q++] = r0 + tri[t][2]; idx[q++] = r0 + tri[t][1]; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, v * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(col.subarray(0, v * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(idx.subarray(0, q), 1)); g.computeBoundingSphere();
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  }

  function nearestAirport(x, z) {
    let best = null, bd = 1e12;
    for (const ap of airports) { const d = Math.hypot(ap.x - x, ap.z - z); if (d < bd) { bd = d; best = ap; } }
    return { ap: best, dist: bd, brg: (Math.atan2(best.x - x, -(best.z - z)) * 180 / Math.PI + 360) % 360 };
  }
  function nearestLandmark(x, z, max = 1500) {
    let best = null, bd = max;
    for (const L of landmarks) { const d = Math.hypot(L.x - x, L.z - z); if (d < bd) { bd = d; best = L; } }
    return best ? { lm: best, dist: bd } : null;
  }
  function runwaySpawn(apId, end) {
    const ap = airports.find(a => a.id === apId) || airports[0], r = ap.rw.find(q => q.ends.includes(end)) || ap.rw[0];
    const k = r.ends.indexOf(end) === 1 ? -1 : 1, hdg = (r.hdg + (k < 0 ? 180 : 0)) % 360, back = r.hl - 40;
    return { x: r.cx - r.dx * back * k, z: r.cz - r.dz * back * k, y: r.elev, hdg, ground: true };
  }
  return { populate, nearestAirport, nearestLandmark, runwaySpawn, roadY, airports, landmarks, updateLabels() {}, setAccents(v) { for (const o of accents) o.visible = v; }, get roads() { return roadMesh; } };
}
