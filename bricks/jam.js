// Brick: jam — "Washington Bridge": an arcade joke. You're in westbound I-195 traffic on the
// Washington Bridge over the Seekonk River (real route from the map data). It never ends.
// Scenery follows the real layout: traffic squeezed onto one span, the north span torn down and
// being rebuilt with cranes on barges, the old stone-arch bridge (now a linear park) to the south,
// and the Crook Point railroad bascule bridge stuck open to the north.
import * as THREE from 'three';
const ROUTE = [[41.8173, -71.3780], [41.8182, -71.3802], [41.8189, -71.3830], [41.8190, -71.3871], [41.8188, -71.3926], [41.8179, -71.3975]];
const LANES = [-3.7, 0, 3.7], CLOSED = 2; // offsets to the right of travel; right = north when heading west
const CROOK_POINT = [41.82376, -71.38500]; // Crook Point Bascule Bridge (Overture/OSM footprint centre)

// ---- tiny geometry builder: many parts -> one mesh with vertex colours (keeps draw calls low on phones)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const GEO = { box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12).toNonIndexed(), cyl6: new THREE.CylinderGeometry(0.5, 0.5, 1, 6).toNonIndexed(), cone: new THREE.CylinderGeometry(0.06, 0.5, 1, 10).toNonIndexed() };
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, color, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
    const P = g.attributes.position, N = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(_m), v = new THREE.Vector3();
    _c.set(color);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  box(c, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) { return this.add(GEO.box, c, x, y, z, sx, sy, sz, ry, rx, rz); }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere();
    return new THREE.Mesh(g, mat);
  }
}
const BODY = new THREE.MeshLambertMaterial({ vertexColors: true });
const LIGHT = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const BRAKE = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const DIM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, color: 0x9a9a9a });

// ---- vehicles (front is -z). Each kind returns body + lamp builders and its length
const GLASS = 0x1d2a38, TIRE = 0x1a1b1e, TRIM = 0x2a2c30, CHROME = 0xb8bcc2, HEAD = 0xfff4d6, TAIL = 0xff2318, PLATE = 0xf2f0e6;
function wheels(b, xs, zs, r = 0.34, w = 0.26) {
  for (const x of xs) for (const z of zs) { b.add(GEO.cyl, TIRE, x, r, z, r * 2, w, r * 2, 0, 0, Math.PI / 2); b.add(GEO.cyl, CHROME, x + Math.sign(x) * 0.13, r, z, r * 1.1, 0.02, r * 1.1, 0, 0, Math.PI / 2); }
}
function lightsFor(l, w, y, front, rear, wide) {
  for (const s of [-1, 1]) {
    l.box(HEAD, s * (w / 2 - 0.25), y, front - 0.01, 0.38, 0.16, 0.04);
    l.box(TAIL, s * (w / 2 - 0.2), y + 0.05, rear + 0.01, wide ? 0.25 : 0.4, 0.18, 0.04);
  }
}
const KINDS = {
  sedan(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 0.62, 0, 1.8, 0.62, 4.5).box(col, 0, 0.98, 1.95, 1.74, 0.12, 0.6).box(col, 0, 0.98, -1.75, 1.74, 0.1, 1.0)
     .box(GLASS, 0, 1.22, 0.15, 1.6, 0.5, 2.3).box(col, 0, 1.49, 0.15, 1.56, 0.06, 1.7)
     .box(TRIM, 0, 0.42, -2.27, 1.82, 0.22, 0.08).box(TRIM, 0, 0.42, 2.27, 1.82, 0.22, 0.08).box(PLATE, 0, 0.58, 2.3, 0.5, 0.12, 0.02)
     .box(col, -0.95, 1.1, -0.8, 0.12, 0.08, 0.18).box(col, 0.95, 1.1, -0.8, 0.12, 0.08, 0.18);
    wheels(b, [-0.82, 0.82], [-1.4, 1.45]); lightsFor(l, 1.8, 0.78, -2.25, 2.25); return { b, l, len: 4.5 }; },
  suv(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 0.8, 0, 1.95, 0.9, 4.8).box(GLASS, 0, 1.55, 0.35, 1.84, 0.62, 3.2).box(col, 0, 1.9, 0.35, 1.86, 0.08, 3.3)
     .box(TRIM, 0, 0.45, -2.42, 1.98, 0.28, 0.1).box(TRIM, 0, 0.45, 2.42, 1.98, 0.28, 0.1).box(PLATE, 0, 0.75, 2.42, 0.5, 0.12, 0.02)
     .box(0x333333, 0, 2.0, 0.4, 1.4, 0.05, 2.4);
    wheels(b, [-0.86, 0.86], [-1.5, 1.55], 0.4); lightsFor(l, 1.95, 1.0, -2.4, 2.4, true); return { b, l, len: 4.8 }; },
  pickup(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 0.85, -0.8, 2.0, 0.85, 3.2).box(GLASS, 0, 1.6, -0.55, 1.88, 0.62, 1.7).box(col, 0, 1.94, -0.55, 1.9, 0.08, 1.75)
     .box(col, 0, 0.6, 1.75, 2.0, 0.35, 2.1).box(col, -0.96, 1.0, 1.75, 0.08, 0.5, 2.1).box(col, 0.96, 1.0, 1.75, 0.08, 0.5, 2.1).box(col, 0, 1.0, 2.78, 2.0, 0.5, 0.08)
     .box(CHROME, 0, 0.55, -2.45, 2.0, 0.3, 0.12).box(TRIM, 0, 0.45, 2.85, 2.0, 0.2, 0.1);
    wheels(b, [-0.88, 0.88], [-1.6, 1.85], 0.42); lightsFor(l, 2.0, 1.05, -2.42, 2.84, true); return { b, l, len: 5.6 }; },
  boxtruck(col) { const b = new Builder(), l = new Builder();
    b.box(0xeeeeee, 0, 1.25, -2.6, 2.3, 1.7, 2.0).box(GLASS, 0, 1.9, -3.25, 2.1, 0.7, 0.7).box(TRIM, 0, 0.55, -3.65, 2.3, 0.35, 0.15)
     .box(col, 0, 2.15, 1.1, 2.5, 2.9, 5.6).box(0x9a9a9a, 0, 0.5, 1.1, 2.4, 0.2, 5.6).box(0x555555, 0, 2.15, 3.92, 2.4, 2.7, 0.04);
    wheels(b, [-1.0, 1.0], [-2.6, 2.4, 3.3], 0.48, 0.35); lightsFor(l, 2.5, 0.9, -3.72, 3.93, true); return { b, l, len: 7.9 }; },
  semi(col) { const b = new Builder(), l = new Builder(), trailer = [0xe8e8e8, 0xd8d8d8, 0x9aa6b2, 0xf0f0f0][(Math.random() * 4) | 0];
    b.box(col, 0, 1.55, -6.6, 2.5, 2.1, 2.4).box(col, 0, 1.1, -8.2, 2.4, 1.2, 1.3).box(GLASS, 0, 2.25, -7.6, 2.3, 0.75, 0.6).box(col, 0, 3.0, -6.2, 2.4, 0.9, 1.6)
     .box(CHROME, 0, 0.75, -8.9, 2.4, 0.9, 0.12).add(GEO.cyl, CHROME, -1.2, 3.0, -5.6, 0.18, 2.6, 0.18).add(GEO.cyl, CHROME, 1.2, 3.0, -5.6, 0.18, 2.6, 0.18)
     .box(trailer, 0, 2.35, 1.6, 2.6, 2.9, 13.6).box(0x3a3a3a, 0, 0.75, 1.6, 2.3, 0.25, 13.6).box(0x555555, 0, 2.35, 8.42, 2.5, 2.7, 0.04)
     .box(TIRE, 0, 0.7, -4.4, 2.0, 0.5, 2.6);
    wheels(b, [-1.05, 1.05], [-7.9, -5.0, -3.8, 6.0, 7.3], 0.5, 0.4); lightsFor(l, 2.6, 0.95, -8.97, 8.43, true);
    for (let z = -4; z <= 7; z += 2.75) for (const s of [-1, 1]) l.box(0xff8a1a, s * 1.31, 3.7, z, 0.04, 0.08, 0.12); // side marker lamps
    return { b, l, len: 17.5 }; },
  bus(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 1.75, 0, 2.55, 2.7, 12).box(GLASS, 0, 2.15, -0.3, 2.58, 0.95, 10.6).box(GLASS, 0, 2.0, -6.02, 2.3, 1.6, 0.04).box(0xdddddd, 0, 3.15, 0, 2.3, 0.15, 10)
     .box(TRIM, 0, 0.5, -6.05, 2.55, 0.35, 0.12);
    wheels(b, [-1.05, 1.05], [-4.0, 3.8], 0.5, 0.35); lightsFor(l, 2.55, 0.85, -6.03, 6.02, true);
    l.box(0xffb000, 0, 2.95, -6.04, 1.6, 0.25, 0.03); return { b, l, len: 12 }; },
};
const PAINT = [0xd8d8d8, 0x1c1c1e, 0x9a1f22, 0x1f3f8c, 0xf4f4f4, 0x5a5f66, 0x2f5f3c, 0xb39248, 0x7c7f86, 0x3b2f2a, 0x6b8fb3, 0xc4c7cc];
const pickKind = () => { const r = Math.random(); return r < 0.42 ? 'sedan' : r < 0.68 ? 'suv' : r < 0.8 ? 'pickup' : r < 0.89 ? 'boxtruck' : r < 0.97 ? 'semi' : 'bus'; };
function vehicle(kind, col) {
  const k = KINDS[kind](col ?? (kind === 'bus' ? 0xf0f0f0 : PAINT[(Math.random() * PAINT.length) | 0]));
  const g = new THREE.Group(), lm = k.l.mesh(DIM); g.add(k.b.mesh(BODY), lm); g.userData.lights = lm; return { g, len: k.len };
}

// ---- text textures for signs
function signTex(w, h, bg, fg, lines, border) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); if (border) { x.strokeStyle = fg; x.lineWidth = h * 0.04; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, size, y]) => { x.font = `bold ${size}px "Saira Condensed", Arial, sans-serif`; x.fillText(t, w / 2, y); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function roadTex() { // asphalt with lane lines across the deck (u = across, v = along)
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#3b3d40'; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 2500; i++) { const g = 50 + Math.random() * 25 | 0; x.fillStyle = `rgb(${g},${g},${g + 2})`; x.fillRect(Math.random() * 256, Math.random() * 512, 2, 2); }
  const u = off => (off + 7) / 14 * 256;
  x.fillStyle = '#e9e9e2'; x.fillRect(u(-5.6) - 2, 0, 4, 512);             // left edge line
  x.fillStyle = '#e8c33a'; x.fillRect(u(5.6) - 2, 0, 4, 512);              // edge of the closed lane
  x.fillStyle = '#e9e9e2'; for (const o of [-1.85, 1.85]) for (let v = 0; v < 512; v += 128) x.fillRect(u(o) - 2, v, 4, 48); // dashed lanes
  x.fillStyle = 'rgba(0,0,0,0.18)'; for (const o of [-3.7, 0, 3.7]) x.fillRect(u(o) - 14, 0, 28, 512); // tyre wear
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function createJam({ scene, geo, world, terrain }) {
  const P = ROUTE.map(([la, lo]) => geo.toWorld(la, lo)), S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  const L = S[S.length - 1];
  const ground = (x, z) => (terrain ? terrain.height(x, z) : 0);
  const wet = (x, z) => (terrain && terrain.water ? terrain.water(x, z) : ground(x, z) < 1);
  function at(s, off) { // point on the route, s metres along, off metres to the right
    s = Math.max(0, Math.min(L - 0.01, s)); let i = 1; while (S[i] < s) i++;
    const t = (s - S[i - 1]) / (S[i] - S[i - 1]), a = P[i - 1], b = P[i], dx = (b.x - a.x) / (S[i] - S[i - 1]), dz = (b.z - a.z) / (S[i] - S[i - 1]);
    const x = a.x + (b.x - a.x) * t - dz * off, z = a.z + (b.z - a.z) * t + dx * off;
    return { x, z, y: world.roadY(x, z) + 0.05, h: Math.atan2(dx, -dz), dx, dz };
  }
  // smoothed deck height along the route (the map's road heights are coarse)
  const DY = []; for (let s = 0; s <= L + 10; s += 10) DY.push(at(s, 0).y);
  for (let k = 0; k < 4; k++) for (let i = 1; i < DY.length - 1; i++) DY[i] = (DY[i - 1] + DY[i] * 2 + DY[i + 1]) / 4;
  const deckY = s => { const f = Math.max(0, Math.min(DY.length - 1.001, s / 10)), i = Math.floor(f); return DY[i] + (DY[i + 1] - DY[i]) * (f - i); };
  const pt = (s, off) => { const q = at(s, off); q.y = deckY(s); return q; };
  const side = q => ({ x: -q.dz, z: q.dx }); // unit vector to the right of travel

  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const stat = new Builder(), glow = new Builder();
  const CONC = 0xbab7ae, CONC2 = 0xa7a49b, STEEL = 0x5b6670, RUST = 0x7a4a32, ORANGE = 0xff6f12, WHITE = 0xf5f5f0, YEL = 0xf2c230, STONE = 0x9a8a72;

  // ---- road deck with lane markings, parapets, light poles
  { const pos = [], uv = [], idx = []; let n = 0;
    for (let s = 0; s <= L; s += 5) { const a = pt(s, -7), b = pt(s, 7); pos.push(a.x, a.y + 0.02, a.z, b.x, b.y + 0.02, b.z); uv.push(0, s / 40, 1, s / 40); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: roadTex(), side: THREE.DoubleSide }))); }
  const pitch = s => Math.atan((deckY(s + 2) - deckY(s - 2)) / 4); // positive when climbing
  for (let s = 0; s < L; s += 4) for (const off of [-7.3, 7.3]) { const q = pt(s + 2, off), px = pitch(s + 2); // jersey-profile parapets
    stat.box(CONC, q.x, q.y + 0.25, q.z, 0.75, 0.5, 4.06, -q.h, px).box(CONC2, q.x, q.y + 0.75, q.z, 0.38, 0.55, 4.06, -q.h, px); }
  for (let s = 0; s < L; s += 6.2) { const q = pt(s + 3.1, 5.9); // temporary concrete barrier along the closed lane
    const px = pitch(s + 3.1); stat.box(CONC, q.x, q.y + 0.22, q.z, 0.62, 0.44, 6.05, -q.h, px).box(CONC, q.x, q.y + 0.65, q.z, 0.3, 0.45, 6.05, -q.h, px);
    if ((s / 6.2 | 0) % 2 === 0) glow.box(0xffd23a, q.x, q.y + 0.85, q.z, 0.32, 0.12, 0.1, -q.h); }
  for (let s = 18; s < L; s += 48) { const q = pt(s, -7.6), r = side(q), ry = Math.atan2(r.x, r.z); // light poles, arm over the road
    stat.add(GEO.cyl, 0x8d949b, q.x, q.y + 6, q.z, 0.22, 12, 0.22);
    stat.box(0x8d949b, q.x + r.x * 1.8, q.y + 11.9, q.z + r.z * 1.8, 0.14, 0.14, 3.6, ry);
    glow.box(0xffe2a8, q.x + r.x * 3.4, q.y + 11.75, q.z + r.z * 3.4, 0.9, 0.12, 0.5, ry); }

  // ---- bridge structure: steel girders and concrete piers wherever the deck is over the river
  const overWater = s => { const q = at(s, 0); return wet(q.x, q.z) || deckY(s) - ground(q.x, q.z) > 5; };
  for (let s = 0; s < L; s += 8) if (overWater(s)) {
    for (const off of [-5.5, -1.8, 1.8, 5.5]) { const q = pt(s + 4, off); stat.box(STEEL, q.x, q.y - 1.0, q.z, 0.5, 1.6, 8.05, -q.h); }
    const q = pt(s + 4, 0); stat.box(CONC2, q.x, q.y - 0.12, q.z, 15.2, 0.24, 8.05, -q.h);
  }
  for (let s = 20; s < L; s += 42) if (overWater(s)) {
    const top = deckY(s) - 1.9, q0 = pt(s, 0), bot = Math.min(ground(q0.x, q0.z), 0) - 2;
    stat.box(CONC, q0.x, top - 0.6, q0.z, 15.5, 1.2, 2.2, -q0.h);
    for (const off of [-4.5, 4.5]) { const q = pt(s, off); stat.box(CONC2, q.x, (top + bot) / 2, q.z, 1.7, top - bot, 1.7, -q.h); }
  }

  // ---- north span: demolished, being rebuilt (pier stubs with rebar, precast girders, cranes on barges)
  for (let s = 30; s < L; s += 42) if (overWater(s)) {
    const k = (s / 42) | 0, q0 = pt(s, 24), bot = Math.min(ground(q0.x, q0.z), 0) - 2, done = k % 3 !== 1;
    const top = done ? deckY(s) - 2.5 : deckY(s) - 8 - (k % 2) * 3;
    for (const off of [19.5, 28.5]) { const q = pt(s, off); stat.box(CONC, q.x, (top + bot) / 2, q.z, 1.9, top - bot, 1.9, -q.h);
      for (let r = 0; r < 4; r++) stat.box(RUST, q.x + (r % 2 - 0.5) * 1.1, top + 0.9, q.z + ((r >> 1) - 0.5) * 1.1, 0.07, 1.8, 0.07); }
    if (done) stat.box(CONC, q0.x, top + 0.5, q0.z, 12, 1.0, 2.4, -q0.h);
    if (done && k % 3 === 0) for (const off of [20, 23, 26, 29]) { const q = pt(s + 21, off); stat.box(0xcfccc2, q.x, top + 1.6, q.z, 1.0, 1.4, 41.5, -q.h); }
  }
  function crane(s, off, yawAdd, up) { // crawler crane with a lattice boom, sitting on a barge
    const q = pt(s, off), base = 0.2, r = side(q), ang = -q.h + yawAdd, len = 52, bx = Math.sin(ang), bz = Math.cos(ang);
    stat.box(0x50555b, q.x, base + 0.9, q.z, 12, 1.8, 26, -q.h);                              // barge
    stat.box(0x2a2c2f, q.x, base + 2.3, q.z, 5.5, 1.0, 7, -q.h);                             // tracks
    stat.box(YEL, q.x, base + 3.9, q.z, 4.2, 2.2, 5.5, ang);                                 // house
    stat.box(GLASS, q.x + r.x * 1.6, base + 4.3, q.z + r.z * 1.6, 1.4, 1.2, 1.6, ang);
    for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26, along = t * len * Math.cos(up), h = base + 5 + t * len * Math.sin(up);
      for (const sd of [-0.9, 0.9]) stat.box(YEL, q.x + bx * along + Math.cos(ang) * sd, h, q.z + bz * along - Math.sin(ang) * sd, 0.2, 0.2, len / 26 + 0.1, ang, -up);
      if (i % 2 === 0) stat.box(YEL, q.x + bx * along, h, q.z + bz * along, 1.8, 0.12, 0.12, ang); }
    const tipA = len * Math.cos(up), tipH = base + 5 + len * Math.sin(up), tx = q.x + bx * tipA, tz = q.z + bz * tipA;
    stat.box(0x222222, tx, tipH - 12, tz, 0.05, 24, 0.05); stat.box(0xffb000, tx, tipH - 24.5, tz, 0.9, 1.1, 0.9); // hook line and block
    glow.box(0xff3b2e, tx, tipH + 0.6, tz, 0.4, 0.4, 0.4);                                     // red aviation light
  }
  { const spots = []; for (let s = 60; s < L - 60; s += 30) if (overWater(s)) spots.push(s);
    if (spots.length) { crane(spots[Math.floor(spots.length * 0.3)], 46, 0.6, 0.95); crane(spots[Math.floor(spots.length * 0.75)], 52, -0.9, 1.08); } }
  for (let s = 0; s < L; s += 3.2) { if (overWater(s)) continue; const q = pt(s, 12.5); stat.box(ORANGE, q.x, q.y + 0.6, q.z, 0.06, 1.2, 3.0, -q.h); } // orange fence on land

  // ---- the old 1930 stone-arch bridge to the south, now the George Redman Linear Park
  for (let s = 0; s < L; s += 18) if (overWater(s)) {
    const q = pt(s + 9, -28), top = Math.max(ground(q.x, q.z), 0) + 7.5;
    stat.box(STONE, q.x, top, q.z, 11, 0.9, 18.05, -q.h).box(0x7f8c6a, q.x, top + 0.5, q.z, 4.5, 0.08, 18.05, -q.h);
    for (const off of [-5.6, 5.6]) { const r = pt(s + 9, -28 + off); stat.box(STONE, r.x, top + 0.85, r.z, 0.4, 0.8, 18.05, -q.h); }
    const pq = pt(s, -28); stat.box(STONE, pq.x, top / 2 - 1, pq.z, 11, top + 2, 2.6, -q.h);
    for (const t of [3, 9, 15]) { const a = pt(s + t, -28); stat.box(0x8a7a62, a.x, top - 1.3 - Math.sin(Math.PI * t / 18) * 1.6, a.z, 11, 0.6, 6.05, -q.h); }
    if ((s / 18 | 0) % 2 === 0) { const lp = pt(s + 9, -33.2); stat.add(GEO.cyl6, 0x2b2b2b, lp.x, top + 2.4, lp.z, 0.12, 3.2, 0.12); glow.add(GEO.cyl6, 0xfff0c0, lp.x, top + 4.1, lp.z, 0.4, 0.5, 0.4); }
  }

  // ---- Crook Point bascule bridge, the rail bridge stuck in the raised position
  { const c = geo.toWorld(CROOK_POINT[0], CROOK_POINT[1]), gy = Math.max(0, ground(c.x, c.z)), ang = 1.25, len = 64, yaw = Math.PI * 0.08;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), DARK = 0x2f3438;
    stat.box(CONC, c.x, gy + 4, c.z, 12, 8, 14, yaw); stat.box(0x3c3f43, c.x, gy + 13, c.z, 9, 6, 9, yaw); // pier and counterweight
    for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16, h = gy + 9 + t * len * Math.sin(ang), a = t * len * Math.cos(ang);
      for (const sd of [-3.2, 3.2]) { const x = c.x + fx * a + Math.cos(yaw) * sd, z = c.z + fz * a - Math.sin(yaw) * sd;
        stat.box(DARK, x, h, z, 0.7, 0.7, len / 16 + 0.2, yaw, -ang).box(DARK, x - fx * 2.6, h + 1.0, z - fz * 2.6, 0.4, 0.4, len / 16 + 0.2, yaw, -ang); }
      if (i % 2 === 0) stat.box(DARK, c.x + fx * a, h, c.z + fz * a, 6.4, 0.35, 0.35, yaw, -ang); } }

  // ---- work zone: drums on the closed lane, cones, flashing arrow board, signs
  for (let s = 8; s < L; s += 11) { const q = pt(s, LANES[CLOSED] + 0.4);
    for (let r = 0; r < 4; r++) stat.add(GEO.cyl, r % 2 ? WHITE : ORANGE, q.x, q.y + 0.14 + r * 0.24, q.z, 0.88 - r * 0.03, 0.24, 0.88 - r * 0.03);
    stat.add(GEO.cyl, 0x222222, q.x, q.y + 0.05, q.z, 1.1, 0.1, 1.1); }
  for (let s = 13.5; s < L; s += 11) { const q = pt(s, LANES[CLOSED] - 0.9);
    stat.add(GEO.cone, ORANGE, q.x, q.y + 0.42, q.z, 0.42, 0.72, 0.42).add(GEO.cyl, WHITE, q.x, q.y + 0.5, q.z, 0.24, 0.1, 0.24).box(0x111111, q.x, q.y + 0.03, q.z, 0.5, 0.06, 0.5); }
  const arrows = [], arrowOn = new THREE.MeshBasicMaterial({ color: 0xffb52a, fog: false }), arrowOff = new THREE.MeshBasicMaterial({ color: 0x3a2a10, fog: false });
  for (let s = 140; s < L - 40; s += 420) { const q = pt(s, LANES[CLOSED] + 0.2), r = side(q);
    stat.box(0xf0a000, q.x, q.y + 0.7, q.z, 1.8, 0.5, 3, -q.h).box(0x222222, q.x, q.y + 2.4, q.z, 0.2, 2.6, 0.2, -q.h);
    stat.box(0x111111, q.x, q.y + 3.6, q.z, 3.4, 1.8, 0.15, -q.h);
    const bulbs = new Builder(), lamp = (u, v) => bulbs.box(0xffffff, q.x - q.dx * 0.12 + r.x * u, q.y + 3.6 + v, q.z - q.dz * 0.12 + r.z * u, 0.16, 0.16, 0.05, -q.h);
    for (let u = -1.2; u <= 1.01; u += 0.3) lamp(u, 0); lamp(-0.95, 0.3); lamp(-0.95, -0.3); lamp(-0.65, 0.55); lamp(-0.65, -0.55); // arrow pointing left
    const m = bulbs.mesh(arrowOn); group.add(m); arrows.push(m); }
  const orange = (lines) => signTex(512, 512, '#ff8a1a', '#111', lines, true);
  const signs = [
    [60, -8.6, orange([['ROAD', 130, 170], ['WORK', 130, 290], ['AHEAD', 110, 400]])],
    [260, 8.6, orange([['RIGHT', 110, 170], ['LANE', 110, 280], ['CLOSED', 100, 390]])],
    [520, -8.6, orange([['EXPECT', 100, 200], ['DELAYS', 100, 330]])],
    [820, 8.6, orange([['FINES', 110, 180], ['DOUBLED', 90, 300], ['IN WORK ZONE', 56, 400]])],
  ];
  for (const [s, off, tex] of signs) { if (s > L - 20) continue; const q = pt(s, off);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
    m.position.set(q.x, q.y + 3.0, q.z); m.rotation.set(0, -q.h, Math.PI / 4, 'YXZ'); group.add(m);
    stat.box(0x777777, q.x, q.y + 1.2, q.z, 0.09, 2.4, 0.09); }
  { const s = Math.min(L - 30, 360), q = pt(s, 0); // overhead green guide sign on a gantry
    for (const off of [-8.4, 8.4]) { const p = pt(s, off); stat.box(0x8d949b, p.x, p.y + 3.6, p.z, 0.4, 7.2, 0.4); }
    stat.box(0x8d949b, q.x, q.y + 7.2, q.z, 17.2, 0.35, 0.35, -q.h);
    const tex = signTex(1024, 384, '#0b6b3a', '#ffffff', [['195 WEST', 120, 110], ['Providence', 110, 250], ['Downtown  ·  I-95', 64, 340]], true);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(q.x, q.y + 8.9, q.z); m.rotation.y = -q.h; group.add(m);
    const t2 = signTex(1024, 384, '#ff8a1a', '#111111', [['ALL LANES', 110, 130], ['SHIFT LEFT', 110, 270]], true);
    const p2 = pt(s, 5.2), m2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.9), new THREE.MeshLambertMaterial({ map: t2, side: THREE.DoubleSide })); m2.position.set(p2.x, p2.y + 8.4, p2.z); m2.rotation.y = -q.h; group.add(m2); }
  for (let s = 100; s < L; s += 300) if (overWater(s)) { const q = pt(s, 14); // light towers over the work site
    stat.box(0xffd000, q.x, q.y + 0.6, q.z, 1.4, 1.2, 2.6, -q.h).add(GEO.cyl, 0x888888, q.x, q.y + 5, q.z, 0.15, 9, 0.15);
    glow.box(0xfff8e0, q.x, q.y + 9.6, q.z, 2.2, 0.8, 0.3, -q.h); }
  group.add(stat.mesh(BODY), glow.mesh(LIGHT));

  // ---- traffic
  const cars = [];
  for (const [li] of LANES.entries()) {
    if (li === CLOSED) continue;
    for (let s = 20; s < L - 20;) { const v = vehicle(pickKind()); group.add(v.g); cars.push({ m: v.g, lane: li, s: s + v.len / 2, v: 0, len: v.len }); s += v.len + 2.2 + Math.random() * 2.5; }
  }
  let START = 30; for (let s = 0; s < L; s += 10) if (overWater(s)) { START = Math.max(30, s - 70); break; } // start just before the river
  const player = { m: vehicle('sedan', 0xff3d6e).g, lane: 1, s: START, v: 0, laneX: LANES[1], len: 4.5 }; group.add(player.m);
  { const i = cars.findIndex(o => o.lane === 1 && Math.abs(o.s - START) < 9); if (i >= 0) { group.remove(cars[i].m); cars.splice(i, 1); } } // room for you
  let t = 0, stuck = 0, moved = 0, honk = 0, msgT = 0, laneLock = 0, blink = 0;
  const MSGS = ['Lane shift ahead', 'Merge left', 'Bridge work in progress', 'Expect delays', 'Use alternate route', 'Right lane closed', 'Still on the bridge', 'New span opening: someday'];
  const ui = { stuck: document.getElementById('jStuck'), moved: document.getElementById('jMoved'), msg: document.getElementById('jMsg') };
  function place(o, off) { const q = pt(o.s, off); o.m.position.set(q.x, q.y + 0.03, q.z); o.m.rotation.y = -q.h; }
  const gapAhead = (lane, s, len) => { let m = 1e9; for (const o of cars) if (o.lane === lane && o.s > s) { const g = o.s - s - (o.len + len) / 2; if (g < m) m = g; } return m; };
  return {
    start() { group.visible = true; if (world.roads) world.roads.visible = false; t = 0; stuck = 0; moved = 0; player.s = START; player.lane = 1; player.laneX = LANES[1]; player.v = 0; },
    stop() { group.visible = false; if (world.roads) world.roads.visible = true; },
    honk() { honk = 0.4; ui.msg.textContent = 'Honk! Nobody moved.'; msgT = 2; },
    step(dt, c) {
      t += dt; stuck += dt; msgT -= dt; blink += dt;
      const on = blink % 1 < 0.6; for (const a of arrows) a.material = on ? arrowOn : arrowOff;
      for (const car of cars) { // stop-and-go waves
        const near = Math.abs(car.s - player.s) < 260; car.m.visible = near;
        const wave = Math.max(0, Math.sin(t * 0.35 - car.s * 0.03 + car.lane * 1.7));
        let v = wave * wave * 2.2;
        if (gapAhead(car.lane, car.s, car.len) < 2.2) v = 0;
        if (player.lane === car.lane && player.s > car.s && player.s - car.s - (player.len + car.len) / 2 < 2.2) v = 0;
        car.v += (v - car.v) * Math.min(1, dt * 3); if (v === 0 && car.v < 0.4) car.v = 0;
        car.s += car.v * dt; if (car.s > L - 5) car.s -= L - 30; // westbound = increasing s
        if (near) { car.m.userData.lights.material = car.v < 0.3 ? BRAKE : DIM; place(car, LANES[car.lane]); }
      }
      // player: gas/brake and lane changes (needs a gap)
      player.v += (c.gas > 0.1 ? c.gas * 2.5 : -4) * dt; player.v = Math.max(0, Math.min(3.5, player.v));
      if (gapAhead(player.lane, player.s, player.len) < 2) player.v = 0;
      player.s += player.v * dt; moved += player.v * dt;
      player.m.userData.lights.material = player.v < 0.3 ? BRAKE : DIM;
      laneLock -= dt;
      if (laneLock <= 0 && Math.abs(c.steer) > 0.5) {
        const want = player.lane + (c.steer > 0 ? 1 : -1);
        if (want === CLOSED) { ui.msg.textContent = 'That lane is closed'; msgT = 2; laneLock = 0.6; }
        else if (want >= 0 && want < LANES.length) {
          const clear = !cars.some(o => o.lane === want && Math.abs(o.s - player.s) < (o.len + player.len) / 2 + 1.5);
          if (clear) player.lane = want; else { ui.msg.textContent = 'No room. Nobody lets you in.'; msgT = 2; }
          laneLock = 0.6;
        }
      }
      player.laneX += (LANES[player.lane] - player.laneX) * Math.min(1, dt * 3);
      if (player.s > L - 60) { const back = player.s - START; player.s -= back; for (const o of cars) { o.s -= back; if (o.s < 10) o.s += L - 30; } ui.msg.textContent = 'Somehow you are back where you started'; msgT = 3; }
      place(player, player.laneX);
      if (msgT <= 0) { ui.msg.textContent = MSGS[Math.floor(t / 6) % MSGS.length]; msgT = 6; }
      ui.stuck.textContent = `${Math.floor(stuck)} min`; ui.moved.textContent = `${Math.round(moved * 3.28)} ft`;
      return player.m;
    },
    player,
  };
}
