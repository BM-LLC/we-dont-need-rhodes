// Brick: buildings — every mapped building, loaded in 10 km pages and built in 2.5 km cells near you.
// Near cells get everything (windows, pitched roofs); farther cells only the bigger buildings.
import * as THREE from 'three';
const CELL = 2500;

// three facade styles, each a repeating 2 x 2 window tile (7 m wide, 6.4 m tall)
function facadeTexture(style) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  if (style === 'glass') {
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#9fb4c8'); gr.addColorStop(1, '#5b6f86');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, 128, 18);
    g.fillStyle = '#e6e8ea'; for (let i = 0; i <= 4; i++) g.fillRect(i * 32 - 2, 0, 4, 128); for (let j = 0; j <= 2; j++) g.fillRect(0, j * 64 - 3, 128, 6);
  } else if (style === 'brick') {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < 128; y += 4) g.fillRect(0, y, 128, 1);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = '#e8e4da'; g.fillRect(16 + i * 64, 8 + j * 64, 32, 42);
      g.fillStyle = '#34404c'; g.fillRect(19 + i * 64, 11 + j * 64, 26, 36);
      g.fillStyle = '#6d7d8c'; g.fillRect(19 + i * 64, 11 + j * 64, 26, 7); g.fillStyle = '#e8e4da'; g.fillRect(31 + i * 64, 11 + j * 64, 2, 36);
    }
  } else { // house siding
    g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < 128; y += 6) g.fillRect(0, y, 128, 1.5);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = '#f6f6f2'; g.fillRect(18 + i * 64, 14 + j * 64, 28, 34);
      g.fillStyle = '#3a4652'; g.fillRect(21 + i * 64, 17 + j * 64, 22, 28);
      g.fillStyle = '#f6f6f2'; g.fillRect(21 + i * 64, 30 + j * 64, 22, 2);
      g.fillStyle = '#2e3a2e'; g.fillRect(12 + i * 64, 14 + j * 64, 5, 34); g.fillRect(47 + i * 64, 14 + j * 64, 5, 34);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// night: same window grid, walls dark, about half the windows lit warm
function nightFacade(style) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = style === 'glass' ? '#1b2232' : '#2a2622'; g.fillRect(0, 0, 128, 128);
  const lit = ['#ffd890', '#ffe7b0', '#f6c56a', '#cfe4ff'], W = style === 'glass' ? [[4, 4, 24, 54], [36, 4, 24, 54], [68, 4, 24, 54], [100, 4, 24, 54]] : [[19, 11, 26, 36], [83, 11, 26, 36]];
  for (const jo of [0, 64]) for (const [x, y, w, h] of W) { const r = Math.random(); g.fillStyle = r < 0.5 ? lit[(r * 8) | 0] : '#11151d'; g.fillRect(x, y + jo, w, h); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const BRICK = [[168, 84, 62], [140, 74, 56], [190, 150, 110], [170, 166, 156], [214, 200, 172], [122, 64, 50]];
const TOWER = [[214, 220, 228], [176, 186, 198], [200, 186, 160], [230, 230, 226]];

export function createBuildings({ scene: parent, terrain, base = 'data/b/' }) {
  const scene = new THREE.Group(); parent.add(scene); // one group, so a mode can hide every building at once
  let index = null; const pages = new Map(), cells = new Map(), queue = [];
  const wallMats = ['glass', 'brick', 'house'].map(st => new THREE.MeshBasicMaterial({ vertexColors: true, map: facadeTexture(st), side: THREE.DoubleSide }));
  // roofs show the satellite image of their own footprint
  const roofMats = terrain.tiles.map(t => new THREE.MeshBasicMaterial({ vertexColors: true, map: t.tex, side: THREE.DoubleSide }));
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  let FAC = [], ROOF = [];
  fetch(base + 'index.json').then(r => r.json()).then(j => { index = j; FAC = j.facade.map(hex); ROOF = j.roof.map(hex); }).catch(() => {});

  function loadPage(key) {
    if (pages.has(key)) return pages.get(key);
    const p = { ready: false, cells: new Map() }; pages.set(key, p);
    const [pi, pj] = key.split('_').map(Number), bx = index.x0 + pi * index.page, bz = index.z0 + pj * index.page;
    fetch(base + key + '.json').then(r => r.json()).then(recs => {
      for (const r of recs) { // bucket by first corner
        const x = bx + r[4], z = bz + r[5], ck = Math.floor((x - index.x0) / CELL) + '_' + Math.floor((z - index.z0) / CELL);
        if (!p.cells.has(ck)) p.cells.set(ck, []);
        p.cells.get(ck).push(r);
      }
      // a 100 m grid of footprints so a crash check only looks at a handful of buildings
      p.fine = new Map();
      for (const r of recs) {
        const n = (r.length - 4) / 2, pts = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (let k = 0; k < n; k++) { const x = bx + r[4 + k * 2], z = bz + r[5 + k * 2]; pts.push(x, z); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
        const top = terrain.height(pts[0], pts[1]) + r[1] + r[2] * 0.6, f = { x0, x1, z0, z1, pts, top };
        for (let fx = Math.floor(x0 / 100); fx <= Math.floor(x1 / 100); fx++) for (let fz = Math.floor(z0 / 100); fz <= Math.floor(z1 / 100); fz++) {
          const k = fx + '_' + fz; (p.fine.get(k) || p.fine.set(k, []).get(k)).push(f); }
      }
      p.bx = bx; p.bz = bz; p.ready = true;
    }).catch(() => { p.ready = true; });
    return p;
  }

  function build(recs, bx, bz, minH) {
    const styleOf = r => (r[0] === 1 ? 2 : r[1] >= 30 ? 0 : 1);
    const cnt = [[0, 0], [0, 0], [0, 0]]; let nr = 0, ir = 0;
    for (const r of recs) { if (r[1] + r[2] < minH) continue; const n = (r.length - 4) / 2, s = styleOf(r);
      if (r[0] === 1) { cnt[s][0] += 22; cnt[s][1] += 30; nr += 8; ir += 12; } else { cnt[s][0] += n * 4; cnt[s][1] += n * 6; nr += n + 3 * 20; ir += (n - 2) * 3 + 3 * 30; } }
    if (!cnt.some(c => c[0])) return null;
    const Wb = cnt.map(([nv, ni]) => ({ p: new Float32Array(nv * 3), c: new Uint8Array(nv * 3), u: new Float32Array(nv * 2), i: new Uint32Array(ni), a: 0, ai: 0 }));
    const rp = new Float32Array(nr * 3), rc = new Uint8Array(nr * 3), ruv = new Float32Array(nr * 2), ri = new Uint32Array(ir);
    let b = 0, bi = 0;
    // which ground tile this cell's roofs sample
    const cx0 = bx, tile = terrain.tiles.findIndex(t => recs.length && bx + recs[0][4] >= t.x0 && bx + recs[0][4] < t.x1 && bz + recs[0][5] >= t.z0 && bz + recs[0][5] < t.z1);
    const T = terrain.tiles[Math.max(0, tile)];
    let W;
    const put = (x, y, z, u, v, c, l) => { const w = W, a = w.a; w.p[a * 3] = x; w.p[a * 3 + 1] = y; w.p[a * 3 + 2] = z; w.u[a * 2] = u; w.u[a * 2 + 1] = v;
      w.c[a * 3] = Math.min(255, c[0] * l); w.c[a * 3 + 1] = Math.min(255, c[1] * l); w.c[a * 3 + 2] = Math.min(255, c[2] * l); return w.a++; };
    const tri = (i, j, k) => { W.i[W.ai++] = i; W.i[W.ai++] = j; W.i[W.ai++] = k; };
    const R = (x, y, z, l) => { rp[b * 3] = x; rp[b * 3 + 1] = y; rp[b * 3 + 2] = z; const g = Math.min(255, 255 * l); rc[b * 3] = g; rc[b * 3 + 1] = g; rc[b * 3 + 2] = g;
      ruv[b * 2] = (x - T.x0) / (T.x1 - T.x0); ruv[b * 2 + 1] = 1 - (z - T.z0) / (T.z1 - T.z0); return b++; };
    const lightOf = (dx, dz) => { const l = Math.hypot(dx, dz) || 1; return 0.62 + 0.38 * Math.max(0, (dz / l) * -0.6 - (dx / l) * 0.8); };
    function wall(x1, z1, x2, z2, y0, y1, c, u0) {
      const L = Math.hypot(x2 - x1, z2 - z1), l = lightOf(x2 - x1, z2 - z1), v1 = (y1 - y0) / 6.4, uu = u0 + L / 7;
      const i = put(x1, y0, z1, u0, 0, c, l); put(x2, y0, z2, uu, 0, c, l); put(x2, y1, z2, uu, v1, c, l); put(x1, y1, z1, u0, v1, c, l);
      tri(i, i + 1, i + 2); tri(i, i + 2, i + 3); return uu;
    }
    for (const r of recs) {
      const [typ, wh, rh, pal] = r; if (wh + rh < minH) continue;
      const st = styleOf(r); W = Wb[st];
      const n = (r.length - 4) / 2, P = [];
      let gy = 1e9;
      for (let k = 0; k < n; k++) { const x = bx + r[4 + k * 2], z = bz + r[5 + k * 2]; P.push([x, z]); gy = Math.min(gy, terrain.height(x, z)); }
      const y0 = gy - 0.8, y1 = gy + wh;
      const fc = st === 0 ? TOWER[pal % 4] : st === 1 ? BRICK[(pal & 15) % 6] : (FAC[pal & 15] || [220, 220, 215]);
      let u = 0;
      for (let k = 0; k < n; k++) u = wall(P[k][0], P[k][1], P[(k + 1) % n][0], P[(k + 1) % n][1], y0, y1, fc, u);
      if (typ === 1) { // gable: ridge along the long edges (0-1 and 2-3)
        const m03 = [(P[0][0] + P[3][0]) / 2, (P[0][1] + P[3][1]) / 2], m12 = [(P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2], yr = y1 + rh;
        for (const [A, Bp, M] of [[P[1], P[2], m12], [P[3], P[0], m03]]) {
          const l = lightOf(Bp[0] - A[0], Bp[1] - A[1]);
          const i = put(A[0], y1, A[1], 0, 0.9, fc, l); put(Bp[0], y1, Bp[1], 0.6, 0.9, fc, l); put(M[0], yr, M[1], 0.3, 0.95, fc, l); tri(i, i + 1, i + 2);
        }
        const rcol = ROOF[pal >> 4] || [90, 90, 90], tint = (rcol[0] + rcol[1] + rcol[2]) / 765;
        for (const [A, Bp, s] of [[P[0], P[1], 1.0], [P[2], P[3], 0.8]]) {
          const M1 = A === P[0] ? m03 : m12, M2 = A === P[0] ? m12 : m03, l = s * (0.55 + tint * 0.6);
          const i = R(A[0], y1, A[1], l); R(Bp[0], y1, Bp[1], l); R(M2[0], yr, M2[1], l + 0.06); R(M1[0], yr, M1[1], l + 0.06);
          ri[bi++] = i; ri[bi++] = i + 1; ri[bi++] = i + 2; ri[bi++] = i; ri[bi++] = i + 2; ri[bi++] = i + 3;
        }
      } else {
        const r0 = b; for (const p of P) R(p[0], y1, p[1], 1.05);
        const tr = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []);
        for (let t = 0; t < tr.length && t < n - 2; t++) { ri[bi++] = r0 + tr[t][0]; ri[bi++] = r0 + tr[t][2]; ri[bi++] = r0 + tr[t][1]; }
        // rooftop units on bigger flat roofs (air handlers, stair towers)
        let cx = 0, cz = 0, span = 0; for (const p of P) { cx += p[0] / n; cz += p[1] / n; }
        for (const p of P) span = Math.max(span, Math.hypot(p[0] - cx, p[1] - cz));
        if (span > 14) for (let q = 0; q < 3; q++) {
          const a = (pal * 7 + q * 2.1) % 6.28, rr = span * 0.28 * (q + 1) / 3, ux = cx + Math.cos(a) * rr, uz = cz + Math.sin(a) * rr;
          const w = 2 + ((pal + q) % 3), hgt = 1.6 + (q % 2) * 1.4;
          const pts = [[ux - w, uz - w], [ux + w, uz - w], [ux + w, uz + w], [ux - w, uz + w]];
          const top = b; for (const [x, z] of pts) R(x, y1 + hgt, z, 1.15);
          ri[bi++] = top; ri[bi++] = top + 2; ri[bi++] = top + 1; ri[bi++] = top; ri[bi++] = top + 3; ri[bi++] = top + 2;
          for (let e = 0; e < 4; e++) {
            const [ax, az] = pts[e], [bx2, bz2] = pts[(e + 1) % 4], sh = e % 2 ? 0.7 : 0.85;
            const v0 = R(ax, y1, az, sh); R(bx2, y1, bz2, sh); R(bx2, y1 + hgt, bz2, sh); R(ax, y1 + hgt, az, sh);
            ri[bi++] = v0; ri[bi++] = v0 + 1; ri[bi++] = v0 + 2; ri[bi++] = v0; ri[bi++] = v0 + 2; ri[bi++] = v0 + 3;
          }
        }
      }
    }
    const g = new THREE.Group();
    Wb.forEach((w, k) => {
      if (!w.a) return;
      const gw = new THREE.BufferGeometry(); gw.setAttribute('position', new THREE.BufferAttribute(w.p.subarray(0, w.a * 3), 3));
      gw.setAttribute('color', new THREE.BufferAttribute(w.c.subarray(0, w.a * 3), 3, true)); gw.setAttribute('uv', new THREE.BufferAttribute(w.u.subarray(0, w.a * 2), 2));
      gw.setIndex(new THREE.BufferAttribute(w.i.subarray(0, w.ai), 1)); gw.computeBoundingSphere(); g.add(new THREE.Mesh(gw, wallMats[k]));
    });
    if (b) {
      const gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.BufferAttribute(rp.subarray(0, b * 3), 3));
      gr.setAttribute('color', new THREE.BufferAttribute(rc.subarray(0, b * 3), 3, true)); gr.setAttribute('uv', new THREE.BufferAttribute(ruv.subarray(0, b * 2), 2));
      gr.setIndex(new THREE.BufferAttribute(ri.subarray(0, bi), 1)); gr.computeBoundingSphere(); g.add(new THREE.Mesh(gr, roofMats[Math.max(0, tile)] || roofMats[0]));
    }
    return g;
  }

  let t = 0;
  function update(dt, pos, alt) {
    if (!index || !pos) return;
    t += dt;
    if (t > 0.4) {
      t = 0;
      const near = alt > 1500 ? 0 : 2200, far = 6500;
      const ci = Math.floor((pos.x - index.x0) / CELL), cj = Math.floor((pos.z - index.z0) / CELL), rr = Math.ceil(far / CELL);
      const want = new Map();
      for (let i = ci - rr; i <= ci + rr; i++) for (let j = cj - rr; j <= cj + rr; j++) {
        const cx = index.x0 + (i + 0.5) * CELL, cz = index.z0 + (j + 0.5) * CELL, d = Math.hypot(cx - pos.x, cz - pos.z);
        if (d > far) continue;
        const pk = Math.floor((cx - index.x0) / index.page) + '_' + Math.floor((cz - index.z0) / index.page);
        if (!index.pages[pk]) continue;
        want.set(i + '_' + j, { pk, lvl: d < near ? 0 : 1, d });
      }
      for (const [k, c] of cells) if (!want.has(k)) { if (c.obj) { scene.remove(c.obj); c.obj.traverse(o => o.geometry && o.geometry.dispose()); } cells.delete(k); }
      queue.length = 0;
      for (const [k, w] of want) { const c = cells.get(k); if (!c || c.lvl !== w.lvl) queue.push([k, w]); }
      queue.sort((x, y) => x[1].d - y[1].d);
    }
    // build at most one cell per frame
    for (let n = 0; n < queue.length; n++) {
      const [k, w] = queue[n], p = loadPage(w.pk);
      if (!p.ready) continue;
      queue.splice(n, 1);
      const old = cells.get(k); if (old && old.obj) { scene.remove(old.obj); old.obj.traverse(o => o.geometry && o.geometry.dispose()); }
      const recs = p.cells.get(k) || [];
      const obj = build(recs, p.bx, p.bz, w.lvl ? 14 : 0);
      if (obj) scene.add(obj);
      cells.set(k, { lvl: w.lvl, obj });
      break;
    }
  }
  // is this point inside a building? (used to make crashes into buildings explode)
  function hit(x, y, z) {
    if (!index) return false;
    const key = Math.floor((x - index.x0) / index.page) + '_' + Math.floor((z - index.z0) / index.page);
    if (index.pages[key] == null) return false;
    const p = loadPage(key); if (!p.ready || !p.fine) return false;
    for (const f of p.fine.get(Math.floor(x / 100) + '_' + Math.floor(z / 100)) || []) {
      if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1 || y > f.top) continue;
      let inside = false; const P = f.pts, n = P.length / 2;
      for (let i = 0, j = n - 1; i < n; j = i++) { const xi = P[i * 2], zi = P[i * 2 + 1], xj = P[j * 2], zj = P[j * 2 + 1];
        if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; }
      if (inside) return true;
    }
    return false;
  }
  const dayMaps = wallMats.map(m => m.map); let nightMaps = null;
  function setNight(on) { // lit windows; walls keep their colour tint
    if (on && !nightMaps) nightMaps = ['glass', 'brick', 'house'].map(nightFacade);
    wallMats.forEach((m, i) => { m.map = on ? nightMaps[i] : dayMaps[i]; m.userData.glow = on; if (on && m.userData.dayColor) { m.color.copy(m.userData.dayColor); delete m.userData.dayColor; } m.needsUpdate = true; });
  }
  const snowU = { value: 0 }; roofMats.forEach(m => { m.onBeforeCompile = sh => { sh.uniforms.uSnow = snowU; sh.fragmentShader = 'uniform float uSnow;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(.93,.95,.98), uSnow * .85);'); }; m.needsUpdate = true; });
  const setSnow = on => { snowU.value = on ? 1 : 0; }; // snow on every roof
  return { update, hit, setNight, setSnow, group: scene };
}
