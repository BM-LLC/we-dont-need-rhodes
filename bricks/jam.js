// Brick: jam — "Washington Bridge": an arcade joke. You're in westbound I-195 traffic on the
// Washington Bridge over the Seekonk River, and it never ends.
// Layout checked against public sources (Dec 2026):
//  - Both directions share the eastbound span (RIDOT bridge 020001): 6 lanes, 3 each way, 10/10/11 ft,
//    a precast median barrier, 40 mph, trucks in the right lane only (RIDOT, Apr 2024).
//    Weathering-steel plate girders (10 lines), 14 spans, 13 piers of 3 concrete columns; columns B and C
//    stand on a stone-faced pier wall, column A on its own drilled shaft. Light poles on the south railing,
//    a construction fence on the north railing (RIDOT inspection report, Apr 2025).
//  - The old 1968 westbound span is gone (demolition finished Dec 2025). The new westbound span is at the
//    foundation stage: temporary access trestle, 10 ft drilled-shaft casings, 4 in-water piers on 3 shafts
//    each, deck barges with cranes; no steel yet (Coast Guard notice PN217-2025, RI Current Jun/Aug 2026,
//    RIDOT fall 2026). Opening planned fall 2028.
//  - South: the 1930 stone-arch bridge, now the George Redman Linear Park (bike lane, stamped-concrete
//    path, granite spires, benches, overlooks). North: the Crook Point bascule bridge, stuck raised.
//  - Road lines from Overture/OSM: westbound and eastbound lines, linear park, old westbound alignment.
import * as THREE from 'three';
// median line of the shared span (average of the OSM westbound and eastbound lines), east -> west
const ROUTE = [[41.81765, -71.3790], [41.81826, -71.3806], [41.81880, -71.3825], [41.81894, -71.3835], [41.81899, -71.3844],
  [41.819045, -71.3871], [41.81910, -71.3898], [41.81906, -71.3915], [41.81892, -71.3926], [41.81880, -71.3933],
  [41.81862, -71.3947], [41.81835, -71.3960], [41.81795, -71.3975]];
// offsets are metres to the right of travel (right = north when heading west)
const LANES = [2.1, 5.15, 8.35], EB_LANES = [-2.1, -5.15, -8.35], EDGE = 12.75; // 10, 10, 11 ft lanes; ~84 ft deck
const PARK_N = -13.5, PARK_S = -25.5, PARK_C = -19.5; // linear park ~19 m south of the median (OSM)
const NEW_C = 25, TRESTLE_C = 39;                     // new westbound span on the old alignment (~24 m north, OSM)
const BRIDGE_E = -71.3831, BRIDGE_W = -71.38975, SPANS = 14; // bridge ends (OSM outline), 14 spans (RIDOT)
const CROOK_POINT = [41.82376, -71.38500]; // Crook Point Bascule Bridge (Overture/OSM footprint centre)
const WL = 0; // water level
// Seekonk River outline around the bridge (Overture/OSM water polygon, simplified ~5 m), [lat, lon]
const RIVER = [[41.82666,-71.37944],[41.82429,-71.38125],[41.8237,-71.38187],[41.82348,-71.38298],[41.82347,-71.38367],[41.82338,-71.38381],[41.82325,-71.38386],[41.82302,-71.38375],[41.82245,-71.38313],[41.82211,-71.3829],[41.8216,-71.38277],[41.82122,-71.38282],[41.82066,-71.38351],[41.82071,-71.38402],[41.82062,-71.3844],[41.82022,-71.385],[41.81985,-71.38516],[41.81935,-71.38525],[41.81911,-71.38576],[41.81876,-71.38588],[41.81843,-71.38573],[41.8183,-71.38491],[41.81832,-71.38557],[41.81806,-71.38577],[41.81809,-71.38603],[41.81789,-71.38616],[41.81773,-71.38614],[41.8177,-71.38649],[41.81748,-71.38645],[41.81615,-71.38733],[41.81583,-71.38806],[41.81576,-71.38863],[41.81583,-71.38873],[41.81564,-71.38966],[41.81549,-71.38974],[41.81545,-71.39099],[41.81546,-71.3911],[41.81568,-71.39117],[41.8158,-71.39132],[41.81579,-71.39176],[41.8156,-71.39183],[41.81506,-71.39153],[41.8147,-71.39149],[41.81436,-71.39155],[41.81412,-71.39141],[41.81351,-71.39141],[41.81316,-71.39158],[41.81247,-71.39219],[41.81227,-71.39225],[41.81208,-71.39213],[41.81204,-71.39217],[41.812,-71.396],[41.81746,-71.396],[41.81771,-71.39491],[41.81768,-71.39409],[41.81759,-71.39409],[41.81757,-71.3937],[41.81767,-71.39369],[41.81767,-71.39265],[41.81777,-71.39267],[41.81786,-71.39253],[41.81786,-71.39234],[41.81777,-71.39185],[41.81751,-71.39171],[41.81728,-71.39079],[41.81674,-71.39026],[41.8166,-71.38953],[41.81682,-71.38847],[41.81712,-71.38822],[41.81788,-71.38802],[41.81794,-71.38804],[41.81797,-71.38834],[41.81852,-71.38846],[41.81856,-71.38855],[41.81895,-71.38868],[41.81956,-71.38866],[41.81995,-71.38886],[41.82007,-71.38859],[41.82022,-71.38854],[41.82118,-71.38876],[41.82132,-71.3889],[41.82225,-71.38852],[41.82295,-71.38796],[41.82357,-71.38762],[41.82386,-71.38729],[41.82404,-71.38665],[41.82436,-71.38619],[41.82453,-71.38629],[41.82452,-71.38599],[41.8247,-71.38588],[41.82476,-71.38545],[41.8251,-71.38449],[41.82588,-71.3831],[41.82605,-71.38299],[41.8262,-71.38256],[41.82635,-71.38171],[41.82698,-71.38103],[41.827,-71.3787],[41.82661,-71.37931],[41.82666,-71.37944]];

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
GEO.ring = new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 1, true).toNonIndexed();
GEO.pyr = new THREE.ConeGeometry(0.7, 1, 4).toNonIndexed();

function roadTex() { // asphalt across the whole shared deck (u = across, v = along)
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#3b3d40'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { const g = 50 + Math.random() * 25 | 0; x.fillStyle = `rgb(${g},${g},${g + 2})`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  const u = off => (off + EDGE) / (2 * EDGE) * 512;
  x.fillStyle = 'rgba(0,0,0,0.2)'; for (const o of [...LANES, ...EB_LANES]) x.fillRect(u(o) - 12, 0, 24, 512); // tyre wear
  x.fillStyle = 'rgba(230,230,225,0.12)'; for (const o of [0.45, -0.45]) x.fillRect(u(o * 2) - 14, 0, 28, 512); // old line ghosts from the restripe
  x.fillStyle = '#e2bd36'; for (const o of [0.85, -0.85]) x.fillRect(u(o) - 2, 0, 4, 512);           // yellow edge lines by the median
  x.fillStyle = '#ecece6'; for (const o of [10.05, -10.05]) x.fillRect(u(o) - 2, 0, 4, 512);          // white edge lines
  for (const o of [3.62, 6.68, -3.62, -6.68]) for (let v = 0; v < 512; v += 128) x.fillRect(u(o) - 2, v, 4, 40); // dashed lane lines
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function createJam({ scene, geo, world, terrain }) {
  const P = ROUTE.map(([la, lo]) => geo.toWorld(la, lo)), S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  const L = S[S.length - 1];
  // the real river edge (the map's own water mask is too coarse here)
  const RW = RIVER.map(([la, lo]) => geo.toWorld(la, lo));
  const inRiver = (x, z) => { let c = false; for (let i = 0, j = RW.length - 1; i < RW.length; j = i++) { const a = RW[i], b = RW[j]; if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) c = !c; } return c; };
  const wet = (x, z) => inRiver(x, z);
  const ground = (x, z) => { const g = terrain ? terrain.height(x, z) : 0; return inRiver(x, z) ? Math.min(g, WL - 2) : g; };
  function at(s, off) { // point on the route, s metres along, off metres to the right
    s = Math.max(0, Math.min(L - 0.01, s)); let i = 1; while (S[i] < s) i++;
    const t = (s - S[i - 1]) / (S[i] - S[i - 1]), a = P[i - 1], b = P[i], dx = (b.x - a.x) / (S[i] - S[i - 1]), dz = (b.z - a.z) / (S[i] - S[i - 1]);
    const x = a.x + (b.x - a.x) * t - dz * off, z = a.z + (b.z - a.z) * t + dx * off;
    return { x, z, y: world.roadY(x, z) + 0.05, h: Math.atan2(dx, -dz), dx, dz };
  }
  const wetAt = (s, off) => { const q = at(s, off); return wet(q.x, q.z); };
  const lonAt = s => { const q = at(s, 0); return geo.toLatLon(q.x, q.z).lon; };
  let sA = 0, sB = L; // east and west bridge ends (s grows westward)
  for (let s = 0; s < L; s += 1) if (lonAt(s) <= BRIDGE_E) { sA = s; break; }
  for (let s = sA; s < L; s += 1) if (lonAt(s) <= BRIDGE_W) { sB = s; break; }
  // deck height: smoothed map road heights, lifted into a gentle crest about 15 m over the river
  // (41 ft navigation clearance under the girders)
  const DY = []; for (let s = 0; s <= L + 10; s += 10) DY.push(at(s, 0).y);
  const smooth = n => { for (let k = 0; k < n; k++) for (let i = 1; i < DY.length - 1; i++) DY[i] = (DY[i - 1] + DY[i] * 2 + DY[i + 1]) / 4; };
  smooth(4);
  { const a = Math.max(0, sA - 70), b = Math.min(L, sB + 70), ia = Math.round(a / 10), ib = Math.round(b / 10), y0 = DY[ia], y1 = DY[ib];
    for (let i = ia; i <= ib; i++) { const t = (i - ia) / Math.max(1, ib - ia), base = y0 + (y1 - y0) * t, prof = base + (15.2 - (y0 + y1) / 2) * 4 * t * (1 - t); DY[i] = Math.max(DY[i], prof); } }
  smooth(3);
  const deckY = s => { const f = Math.max(0, Math.min(DY.length - 1.001, s / 10)), i = Math.floor(f); return DY[i] + (DY[i + 1] - DY[i]) * (f - i); };
  const pt = (s, off) => { const q = at(s, off); q.y = deckY(s); return q; };
  const side = q => ({ x: -q.dz, z: q.dx }); // unit vector to the right of travel
  const pitch = s => Math.atan((deckY(s + 2) - deckY(s - 2)) / 4); // positive when climbing
  const onBridge = s => s > sA - 5 && s < sB + 5;

  const group = new THREE.Group(); group.visible = false; scene.add(group);
  { const sh = new THREE.Shape(RW.map(p => new THREE.Vector2(p.x, -p.z))), g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); // flat river surface
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x467f9c })); m.position.y = WL + 0.05; group.add(m); }
  const carved = []; // map vertices inside the river, pushed under the water surface while this mode runs
  if (terrain && terrain.mesh) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of RW) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    terrain.mesh.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); if (x < x0 || x > x1 || z < z0 || z > z1 || !inRiver(x, z)) continue; carved.push([a, i, a.getY(i)]); } }); }
  const carve = on => { const set = new Set(); for (const [a, i, y] of carved) { a.setY(i, on ? Math.min(y, WL - 1.5) : y); set.add(a); } for (const a of set) a.needsUpdate = true; };
  const stat = new Builder(), glow = new Builder();
  const CONC = 0xbab7ae, CONC2 = 0xa7a49b, FRESH = 0xd3cfc6, WEATHER = 0x6b4630, STEEL = 0x3b3f44, RUST = 0x7a4a32, ORANGE = 0xff6f12,
    WHITE = 0xf5f5f0, YEL = 0xf2c230, STONE = 0x948670, STONE2 = 0x857762, GRANITE = 0xb3aca2, BLACK = 0x26282b, TIMBER = 0x6f5a40;
  const seg = (s0, s1, off, y, sx, sy, c) => { const s = (s0 + s1) / 2, q = pt(s, off); stat.box(c, q.x, y ?? q.y, q.z, sx, sy, s1 - s0 + 0.05, -q.h, pitch(s)); return q; };

  // ---- shared deck: 3 lanes each way, median barrier, railings
  { const pos = [], uv = [], idx = []; let n = 0;
    for (let s = 0; s <= L; s += 5) { const a = pt(s, -EDGE), b = pt(s, EDGE); pos.push(a.x, a.y + 0.02, a.z, b.x, b.y + 0.02, b.z); uv.push(0, s / 40, 1, s / 40); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: roadTex(), side: THREE.DoubleSide }))); }
  for (let s = 0; s < L; s += 4) for (const off of [-EDGE, EDGE]) { const q = pt(s + 2, off), px = pitch(s + 2); // concrete bridge railings
    stat.box(CONC, q.x, q.y + 0.25, q.z, 0.8, 0.5, 4.06, -q.h, px).box(CONC2, q.x, q.y + 0.78, q.z, 0.42, 0.56, 4.06, -q.h, px); }
  for (let s = 0; s < L; s += 6.1) { const q = pt(s + 3.05, 0), px = pitch(s + 3.05); // precast median barrier, 20 ft pieces
    stat.box(CONC, q.x, q.y + 0.18, q.z, 0.6, 0.36, 5.95, -q.h, px).box(CONC, q.x, q.y + 0.6, q.z, 0.26, 0.5, 5.95, -q.h, px);
    if ((s / 6.1 | 0) % 2 === 0) for (const o of [-0.16, 0.16]) { const r = pt(s + 3.05, o); glow.box(0xffd23a, r.x, r.y + 0.6, r.z, 0.03, 0.1, 0.1, -q.h); } }
  for (let s = 10; s < L; s += 33) { const q = pt(s, -EDGE), r = side(q), ry = Math.atan2(r.x, r.z); // light poles on the south railing, arms over the road
    stat.add(GEO.cyl, 0x8d949b, q.x, q.y + 6.9, q.z, 0.24, 12, 0.24).box(0x8d949b, q.x + r.x * 1.9, q.y + 12.8, q.z + r.z * 1.9, 0.14, 0.14, 3.8, ry);
    glow.box(0xffe2a8, q.x + r.x * 3.6, q.y + 12.65, q.z + r.z * 3.6, 0.9, 0.12, 0.5, ry); }
  { const pos = [], idx = []; let n = 0; // temporary chain-link fence on the north railing (next to the work site)
    const uv = [], cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'); // chain-link pattern
    cx.strokeStyle = '#b9bec2'; cx.lineWidth = 3; for (const k of [0, 32, 64]) { cx.beginPath(); cx.moveTo(k - 32, 0); cx.lineTo(k + 32, 64); cx.moveTo(k + 32, 0); cx.lineTo(k - 32, 64); cx.stroke(); }
    const ft = new THREE.CanvasTexture(cv); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.colorSpace = THREE.SRGBColorSpace;
    for (let s = Math.max(0, sA - 40); s <= Math.min(L, sB + 40); s += 5) { const q = pt(s, EDGE); pos.push(q.x, q.y + 1.06, q.z, q.x, q.y + 2.9, q.z); uv.push(s / 0.25, 0, s / 0.25, 1.84 / 0.25); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    group.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: ft, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide })));
    for (let s = Math.max(0, sA - 40); s <= Math.min(L, sB + 40); s += 3) { const q = pt(s, EDGE); stat.add(GEO.cyl6, 0x9aa0a6, q.x, q.y + 1.98, q.z, 0.06, 1.85, 0.06); }
    for (let s = Math.max(0, sA - 40); s < Math.min(L, sB + 40); s += 6) seg(s, s + 6, EDGE, pt(s + 3, EDGE).y + 2.9, 0.05, 0.05, 0x9aa0a6); }

  // ---- shared span structure: deck slab, 10 weathering-steel plate girders, 13 piers
  const pierS = []; for (let k = 1; k < SPANS; k++) pierS.push(sA + (sB - sA) * k / SPANS);
  for (let s = sA; s < sB; s += 12) { const s1 = Math.min(sB, s + 12), m = (s + s1) / 2, y = deckY(m);
    seg(s, s1, 0, y - 0.14, 2 * EDGE + 0.6, 0.26, CONC2);
    for (let i = 0; i < 10; i++) { const off = -11.7 + i * 2.6;
      seg(s, s1, off, y - 0.33, 0.42, 0.06, WEATHER); seg(s, s1, off, y - 1.15, 0.05, 1.6, WEATHER); seg(s, s1, off, y - 1.97, 0.5, 0.07, WEATHER); } }
  const wallTop = WL + 4; // top of the stone-faced pier walls (from the water line up)
  for (const s of pierS) {
    const q0 = pt(s, 0), capTop = deckY(s) - 2.05, wetHere = wetAt(s, -6);
    stat.box(CONC, q0.x, capTop - 0.65, q0.z, 2 * EDGE - 0.5, 1.3, 1.8, -q0.h);
    for (const [off, onWall] of [[8.5, false], [-1.5, true], [-9.5, true]]) { const q = pt(s, off), g = ground(q.x, q.z);
      const bot = wetHere ? (onWall ? wallTop : WL - 2) : Math.min(g, capTop - 2) - 1;
      stat.add(GEO.cyl, CONC, q.x, (bot + capTop - 1.3) / 2, q.z, 1.45, capTop - 1.3 - bot, 1.45);
      if (wetHere && !onWall) stat.add(GEO.cyl, CONC2, q.x, WL - 0.5, q.z, 2.1, 3, 2.1); } // column A on its own drilled shaft
    if (wetHere) { // stone pier wall under columns B and C, carried on south under the old arch bridge
      const c = pt(s, (PARK_S - 0.6 + 3) / 2), len = 3 - (PARK_S - 0.6);
      stat.box(STONE, c.x, (WL - 3 + wallTop) / 2, c.z, len, wallTop - WL + 3, 3.0, -q0.h).box(0x4b4f42, c.x, WL + 0.35, c.z, len + 0.08, 0.7, 3.08, -q0.h);
      for (const off of [3, PARK_S - 0.6]) { const e = pt(s, off); stat.add(GEO.cyl, STONE, e.x, (WL - 3 + wallTop) / 2, e.z, 3.0, wallTop - WL + 3, 3.0); }
      for (let r = WL + 1.2; r < wallTop; r += 0.9) stat.box(STONE2, c.x, r, c.z, len + 0.04, 0.06, 3.04, -q0.h); // masonry courses
    }
  }

  // ---- the 1930 stone-arch bridge to the south, now the George Redman Linear Park
  const parkY = s => deckY(s) - 1.0;
  const spanEnds = [sA, ...pierS, sB];
  for (let j = 0; j < spanEnds.length - 1; j++) {
    const s0 = spanEnds[j], s1 = spanEnds[j + 1], arch = wetAt(s0 + 2, PARK_C) && wetAt(s1 - 2, PARK_C) && j > 0 && j < spanEnds.length - 2, n = 12;
    const crown = parkY((s0 + s1) / 2) - 1.7;
    for (let i = 0; i < n; i++) {
      const a = s0 + i * (s1 - s0) / n, b = a + (s1 - s0) / n, s = (a + b) / 2, top = parkY(s) - 0.45, u = (i + 0.5) / n * 2 - 1;
      if (arch) { const soffit = wallTop + (crown - wallTop) * Math.sqrt(Math.max(0, 1 - u * u));
        seg(a, b, PARK_C, soffit + 0.4, PARK_N - PARK_S, 0.8, STONE2);                                   // arch barrel
        seg(a, b, PARK_S + 0.5, (soffit + top) / 2, 1.0, top - soffit, STONE);                          // south spandrel wall
        seg(a, b, PARK_N - 0.5, (soffit + top) / 2, 1.0, top - soffit, STONE);                          // north spandrel wall
        seg(a, b, PARK_S - 0.08, soffit + 0.45, 0.3, 0.9, 0xb3a58c);                                   // arch ring
      } else { const q = pt(s, PARK_C), g = Math.max(WL, ground(q.x, q.z)); seg(a, b, PARK_C, top - 0.6, PARK_N - PARK_S, 1.2, STONE2);
        if (g > top - 1.5) continue; }
    }
    if (j > 0) { const e = pt(s0, PARK_S - 0.35), top = parkY(s0); stat.box(STONE, e.x, (wallTop + top) / 2, e.z, 0.7, top - wallTop, 2.6, -e.h); } // pilaster
    if (!arch && j > 0) { const q = pt(s0, PARK_C), g = ground(q.x, q.z); if (!wetAt(s0, PARK_C) && g < parkY(s0) - 1.5) stat.box(STONE, q.x, (g + parkY(s0)) / 2, q.z, PARK_N - PARK_S, parkY(s0) - g, 2.4, -q.h); }
  }
  for (let s = sA; s < sB; s += 6) { const s1 = Math.min(sB, s + 6), y = parkY((s + s1) / 2); // park surface: path, bike lane, walkway
    seg(s, s1, -15.9, y - 0.12, 4.6, 0.24, 0xc7b496); seg(s, s1, -19.88, y - 0.12, 3.35, 0.24, 0x44474c); seg(s, s1, -23.4, y - 0.12, 3.75, 0.24, 0xd3cab6);
    for (const o of [-18.3, -21.45]) seg(s, s1, o, y + 0.005, 0.12, 0.01, 0xecece6);
    seg(s, s1, PARK_S + 0.2, y + 0.25, 0.45, 0.5, GRANITE); seg(s, s1, PARK_S + 0.2, y + 1.1, 0.07, 0.06, BLACK); seg(s, s1, PARK_N + 0.05, y + 1.1, 0.07, 0.06, BLACK); }
  for (let s = sA; s < sB; s += 1.4) { for (const [o, y0] of [[PARK_S + 0.2, 0.5], [PARK_N + 0.05, 0]]) { const q = pt(s, o), y = parkY(s); stat.box(BLACK, q.x, y + y0 + (1.1 - y0) / 2, q.z, 0.04, 1.1 - y0, 0.04); } }
  for (const s of pierS) { const q = pt(s, PARK_S + 0.2), y = parkY(s); // granite spires at the piers
    stat.box(GRANITE, q.x, y + 1.6, q.z, 0.9, 3.2, 0.9, -q.h).add(GEO.pyr, GRANITE, q.x, y + 3.6, q.z, 0.9, 0.8, 0.9, -q.h + Math.PI / 4); }
  for (const s of [sA + 6, sB - 6]) for (const o of [PARK_N + 0.8, PARK_S + 0.8]) { const q = pt(s, o), y = parkY(s); // the four stone monuments, about 15 ft
    stat.box(GRANITE, q.x, y + 2.3, q.z, 1.6, 4.6, 1.6, -q.h).box(0xa49d92, q.x, y + 4.75, q.z, 1.9, 0.3, 1.9, -q.h).box(0x6f5b2e, q.x, y + 2.6, q.z, 1.62, 0.7, 0.9, -q.h); }
  for (let s = sA + 12; s < sB; s += 24) { const q = pt(s, PARK_S + 0.9), y = parkY(s); // park lamps
    stat.add(GEO.cyl6, BLACK, q.x, y + 2.1, q.z, 0.12, 4.2, 0.12); glow.add(GEO.cyl6, 0xfff0c0, q.x, y + 4.35, q.z, 0.42, 0.5, 0.42); }
  { const sm = (sA + sB) / 2, y = parkY(sm); // central plaza: half-circle benches facing the river
    for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6, q = pt(sm + Math.cos(a) * 3.2, -16.6 + Math.sin(a) * 2.4); stat.box(FRESH, q.x, y + 0.22, q.z, 0.6, 0.45, 1.3, -q.h + a); } }
  for (const s of [pierS[4], pierS[8]]) if (s) { const q = pt(s, PARK_S - 1.4), y = parkY(s); // overlooks
    stat.box(GRANITE, q.x, y - 0.15, q.z, 2.8, 0.3, 4.2, -q.h).box(GRANITE, q.x, y + 0.3, q.z, 2.8, 0.6, 0.3, -q.h); }

  // ---- new westbound span: foundation stage (no steel yet)
  let wE = -1, wW = -1; for (let s = sA - 40; s < sB + 40; s += 2) if (wetAt(s, NEW_C)) { if (wE < 0) wE = s; wW = s; }
  if (wE < 0) { wE = sA + 60; wW = sB - 60; }
  const mid = (wE + wW) / 2, newPiers = [0, 1, 2, 3].map(i => mid + (i - 1.5) * 73); // 4 in-water piers, 240 ft spans (USCG notice)
  const shafts = [NEW_C - 7, NEW_C, NEW_C + 7];
  newPiers.forEach((s, i) => {
    const q0 = pt(s, NEW_C);
    if (i <= 1) { // east piers: steel starter casings being drilled, on a template frame
      for (const o of shafts) { const q = pt(s, o); stat.add(GEO.cyl, STEEL, q.x, WL + 0.6, q.z, 3.05, 6, 3.05).add(GEO.ring, RUST, q.x, WL + 3.55, q.z, 3.1, 0.15, 3.1); }
      for (const d of [-2.3, 2.3]) { const q = pt(s + d, NEW_C); stat.box(0x5a5e62, q.x, WL + 2.2, q.z, 19, 0.6, 0.4, -q.h); }
      for (const [d, o] of [[-2.3, NEW_C - 9.5], [2.3, NEW_C - 9.5], [-2.3, NEW_C + 9.5], [2.3, NEW_C + 9.5]]) { const q = pt(s + d, o); stat.add(GEO.cyl, STEEL, q.x, WL + 0.8, q.z, 0.6, 3.6, 0.6); }
    } else { // west piers: shafts done, concrete tie beam at the water line, column cages going up
      stat.box(FRESH, q0.x, WL + 0.8, q0.z, 19, 2.4, 3.3, -q0.h);
      shafts.forEach((o, k) => { const q = pt(s, o), H = i === 3 ? 9 : 5;
        if (i === 3 && k === 1) { stat.box(0xe0aa00, q.x, WL + 2 + 3.5, q.z, 2.6, 7, 2.6, -q.h); for (let r = 0; r < 4; r++) stat.box(0x5c4a10, q.x, WL + 2.8 + r * 1.8, q.z, 2.65, 0.12, 2.65, -q.h); }
        else { for (let b = 0; b < 10; b++) { const a = b / 10 * Math.PI * 2; stat.box(RUST, q.x + Math.cos(a) * 0.9, WL + 2 + H / 2, q.z + Math.sin(a) * 0.9, 0.05, H, 0.05); }
          for (let r = 1; r < H; r += 1.6) stat.add(GEO.ring, RUST, q.x, WL + 2 + r, q.z, 1.85, 0.05, 1.85); } });
    }
  });
  function crane(s, off, aim, up, base, barge) { // crawler crane with a lattice boom; aim = radians from travel toward the right
    const q = pt(s, off), r = side(q), f = { x: q.dx, z: q.dz }, dir = { x: f.x * Math.cos(aim) + r.x * Math.sin(aim), z: f.z * Math.cos(aim) + r.z * Math.sin(aim) };
    const ang = Math.atan2(dir.x, dir.z), len = 48;
    if (barge) stat.box(0x50555b, q.x, base - 0.9, q.z, 12, 1.8, 30, -q.h);
    stat.box(0x2a2c2f, q.x, base + 0.5, q.z, 5.5, 1.0, 7, -q.h).box(YEL, q.x, base + 2.1, q.z, 4.2, 2.2, 5.5, ang).box(GLASS, q.x - dir.x * 1.2 + Math.cos(ang) * 1.6, base + 2.5, q.z - dir.z * 1.2 - Math.sin(ang) * 1.6, 1.4, 1.2, 1.6, ang);
    for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24, along = t * len * Math.cos(up), h = base + 3.2 + t * len * Math.sin(up);
      for (const sd of [-0.9, 0.9]) stat.box(YEL, q.x + dir.x * along + Math.cos(ang) * sd, h, q.z + dir.z * along - Math.sin(ang) * sd, 0.2, 0.2, len / 24 + 0.1, ang, -up);
      if (i % 2 === 0) stat.box(YEL, q.x + dir.x * along, h, q.z + dir.z * along, 1.8, 0.12, 0.12, ang); }
    const tA = len * Math.cos(up), tH = base + 3.2 + len * Math.sin(up), tx = q.x + dir.x * tA, tz = q.z + dir.z * tA, drop = tH - WL - 6;
    stat.box(0x222222, tx, tH - drop / 2, tz, 0.05, drop, 0.05).box(0xffb000, tx, tH - drop, tz, 0.9, 1.1, 0.9);
    glow.box(0xff3b2e, tx, tH + 0.6, tz, 0.4, 0.4, 0.4);
  }
  crane(newPiers[0], NEW_C + 17, -1.35, 0.95, WL + 1.8, true);  // barge crane drilling the east pier
  { const q = pt(newPiers[0] + 34, NEW_C + 16); stat.box(0x50555b, q.x, WL + 0.9, q.z, 10, 1.8, 26, -q.h); // material barge: casings and rebar
    for (let k = 0; k < 3; k++) { const c = pt(newPiers[0] + 34 + (k - 1) * 3.2, NEW_C + 16); stat.add(GEO.cyl, STEEL, c.x, WL + 3.4, c.z, 3.05, 9, 3.05, -q.h, Math.PI / 2); }
    const t = pt(newPiers[0] + 50, NEW_C + 16); stat.box(0x1d3557, t.x, WL + 0.8, t.z, 5, 1.6, 9, -t.h).box(WHITE, t.x, WL + 2.6, t.z, 3.4, 2, 3.4, -t.h).box(GLASS, t.x, WL + 3.2, t.z, 3.5, 0.6, 3.5, -t.h); }
  // temporary access trestle from the Providence bank out to the west piers (pipe piles, steel caps, timber deck)
  const trTop = WL + 4.5, tr0 = Math.min(newPiers[1] - 10, wW), tr1 = wW + 24;
  for (let s = tr0; s <= tr1; s += 9) { const q = pt(s, TRESTLE_C);
    for (const o of [-3.6, 3.6]) { const p = pt(s, TRESTLE_C + o), g = Math.min(trTop - 1, Math.max(WL, ground(p.x, p.z))); stat.add(GEO.cyl, STEEL, p.x, (WL - 2 + trTop - 0.9) / 2, p.z, 0.76, trTop - 0.9 - WL + 2, 0.76); if (g > WL + 1) break; }
    stat.box(0x4a4e52, q.x, trTop - 0.75, q.z, 9, 0.6, 0.6, -q.h); }
  for (let s = tr0; s < tr1; s += 9) { const s1 = Math.min(tr1, s + 9);
    for (const o of [-3, -1, 1, 3]) seg(s, s1, TRESTLE_C + o, trTop - 0.3, 0.35, 0.5, 0x4a4e52);
    seg(s, s1, TRESTLE_C, trTop - 0.03, 9.4, 0.12, TIMBER);
    for (const o of [-4.6, 4.6]) seg(s, s1, TRESTLE_C + o, trTop + 1.05, 0.08, 0.08, YEL); }
  for (let s = tr0; s <= tr1; s += 3) for (const o of [-4.6, 4.6]) { const q = pt(s, TRESTLE_C + o); stat.box(YEL, q.x, trTop + 0.55, q.z, 0.08, 1.1, 0.08); }
  for (const s of newPiers.slice(2)) { const a = pt(s, TRESTLE_C - 4.8), b = pt(s, NEW_C + 8.5); // walkway from the trestle to each finished pier
    const m = pt(s, (TRESTLE_C - 4.8 + NEW_C + 8.5) / 2); stat.box(0x4a4e52, m.x, trTop - 0.3, m.z, Math.hypot(a.x - b.x, a.z - b.z), 0.3, 2.4, -m.h); }
  crane(newPiers[1] + 6, TRESTLE_C, -1.25, 1.05, trTop, false); // crane on the trestle over the next pier
  { const q = pt(tr1 - 4, TRESTLE_C + 1.5); stat.box(0xffd000, q.x, trTop + 0.6, q.z, 1.4, 1.2, 2.6, -q.h).add(GEO.cyl, 0x888888, q.x, trTop + 5, q.z, 0.15, 9, 0.15); glow.box(0xfff8e0, q.x, trTop + 9.6, q.z, 2.2, 0.8, 0.3, -q.h); }
  { const q = pt(newPiers[0] + 30, NEW_C + 20); stat.box(0xffd000, q.x, WL + 2.4, q.z, 1.4, 1.2, 2.6, -q.h).add(GEO.cyl, 0x888888, q.x, WL + 6.8, q.z, 0.15, 9, 0.15); glow.box(0xfff8e0, q.x, WL + 11.4, q.z, 2.2, 0.8, 0.3, -q.h); }
  for (let o = 14; o <= 46; o += 0.6) { const q = pt(wW + 3, o); stat.box((o * 5 | 0) % 2 ? 0x4a3a2c : 0x5a4636, q.x, WL + 0.6, q.z, 0.6, 3.6, (o * 5 | 0) % 2 ? 0.35 : 0.6, -q.h); } // sheet pile wall at the bank

  // ---- Crook Point bascule bridge, the rail bridge stuck in the raised position
  { const c = geo.toWorld(CROOK_POINT[0], CROOK_POINT[1]), gy = Math.max(0, ground(c.x, c.z)), ang = 1.25, len = 64, yaw = Math.PI * 0.08;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), DARK = 0x2f3438;
    stat.box(CONC, c.x, gy + 4, c.z, 12, 8, 14, yaw); stat.box(0x3c3f43, c.x, gy + 13, c.z, 9, 6, 9, yaw); // pier and counterweight
    for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16, h = gy + 9 + t * len * Math.sin(ang), a = t * len * Math.cos(ang);
      for (const sd of [-3.2, 3.2]) { const x = c.x + fx * a + Math.cos(yaw) * sd, z = c.z + fz * a - Math.sin(yaw) * sd;
        stat.box(DARK, x, h, z, 0.7, 0.7, len / 16 + 0.2, yaw, -ang).box(DARK, x - fx * 2.6, h + 1.0, z - fz * 2.6, 0.4, 0.4, len / 16 + 0.2, yaw, -ang); }
      if (i % 2 === 0) stat.box(DARK, c.x + fx * a, h, c.z + fz * a, 6.4, 0.35, 0.35, yaw, -ang); } }

  // ---- signs: 40 mph, trucks in the right lane, 195 West guide sign
  const regTex = lines => signTex(400, 512, '#f6f6f2', '#111', lines, true);
  const signs = [
    [sA - 30, regTex([['SPEED', 96, 120], ['LIMIT', 96, 225], ['40', 190, 370]]), 1.5, 1.9],
    [sA + 140, regTex([['TRUCKS', 78, 110], ['USE', 78, 205], ['RIGHT', 78, 300], ['LANE', 78, 395]]), 1.5, 1.9],
    [(sA + sB) / 2 + 20, regTex([['SPEED', 96, 120], ['LIMIT', 96, 225], ['40', 190, 370]]), 1.5, 1.9],
  ];
  for (const [s, tex, w, h] of signs) { if (s < 5 || s > L - 20) continue; const q = pt(s, EDGE + 0.6);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
    m.position.set(q.x, q.y + 2.6, q.z); m.rotation.y = -q.h; group.add(m); stat.box(0x777777, q.x, q.y + 1.0, q.z, 0.09, 2.0, 0.09); }
  { const s = Math.min(L - 30, sB + 45), q = pt(s, 5.2), p = pt(s, EDGE + 0.8); // cantilever guide sign over the westbound lanes
    stat.box(0x8d949b, p.x, p.y + 3.8, p.z, 0.45, 7.6, 0.45); seg(s - 0.2, s + 0.2, 6.9, p.y + 7.6, 12, 0.35, 0x8d949b);
    const tex = signTex(1024, 384, '#0b6b3a', '#ffffff', [['195 WEST', 120, 110], ['Providence', 110, 250], ['I-95', 64, 340]], true);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(q.x, q.y + 9.3, q.z); m.rotation.y = -q.h; group.add(m); }
  group.add(stat.mesh(BODY), glow.mesh(LIGHT));

  // ---- traffic both ways on the shared span; trucks keep to the right lane
  const cars = [];
  const kindFor = lane => { let k = pickKind(); if (lane !== 2) while (k === 'boxtruck' || k === 'semi' || k === 'bus') k = pickKind(); return k; };
  for (const dir of [1, -1]) for (let li = 0; li < 3; li++)
    for (let s = 20; s < L - 20;) { const v = vehicle(kindFor(li)); group.add(v.g); cars.push({ m: v.g, dir, lane: li, s: s + v.len / 2, v: 0, len: v.len }); s += v.len + (dir > 0 ? 2.2 : 3.5) + Math.random() * (dir > 0 ? 2.5 : 5); }
  let START = 30; for (let s = 0; s < L; s += 10) if (wetAt(s, 0)) { START = Math.max(30, s - 70); break; } // start just before the river
  const player = { m: vehicle('sedan', 0xff3d6e).g, dir: 1, lane: 1, s: START, v: 0, laneX: LANES[1], len: 4.5 }; group.add(player.m);
  { const i = cars.findIndex(o => o.dir > 0 && o.lane === 1 && Math.abs(o.s - START) < 9); if (i >= 0) { group.remove(cars[i].m); cars.splice(i, 1); } } // room for you
  let t = 0, stuck = 0, moved = 0, msgT = 0, laneLock = 0;
  const MSGS = ['Speed limit 40', 'Trucks: right lane only', 'Three lanes each way, one bridge', 'Still on the bridge', 'New span opens: fall 2028', 'Steel arrives: someday', 'Watch the merge'];
  const ui = { stuck: document.getElementById('jStuck'), moved: document.getElementById('jMoved'), msg: document.getElementById('jMsg') };
  const offOf = o => (o.dir > 0 ? LANES : EB_LANES)[o.lane];
  function place(o, off) { const q = pt(o.s, off); o.m.position.set(q.x, q.y + 0.03, q.z); o.m.rotation.y = -q.h + (o.dir < 0 ? Math.PI : 0); }
  const gapAhead = (dir, lane, s, len) => { let m = 1e9; for (const o of cars) if (o.dir === dir && o.lane === lane && (o.s - s) * dir > 0) { const g = Math.abs(o.s - s) - (o.len + len) / 2; if (g < m) m = g; } return m; };
  return {
    start() { group.visible = true; carve(true); if (world.roads) world.roads.visible = false; t = 0; stuck = 0; moved = 0; player.s = START; player.lane = 1; player.laneX = LANES[1]; player.v = 0; },
    stop() { group.visible = false; carve(false); if (world.roads) world.roads.visible = true; },
    honk() { ui.msg.textContent = 'Honk! Nobody moved.'; msgT = 2; },
    step(dt, c) {
      t += dt; stuck += dt; msgT -= dt;
      for (const car of cars) { // stop-and-go waves; eastbound creeps a little better
        const near = Math.abs(car.s - player.s) < 260; car.m.visible = near;
        const wave = Math.max(0, Math.sin(t * 0.35 - car.s * 0.03 * car.dir + car.lane * 1.7 + (car.dir < 0 ? 2 : 0)));
        let v = wave * wave * (car.dir > 0 ? 2.2 : 5);
        if (gapAhead(car.dir, car.lane, car.s, car.len) < 2.2) v = 0;
        if (car.dir > 0 && player.lane === car.lane && player.s > car.s && player.s - car.s - (player.len + car.len) / 2 < 2.2) v = 0;
        car.v += (v - car.v) * Math.min(1, dt * 3); if (v === 0 && car.v < 0.4) car.v = 0;
        car.s += car.v * dt * car.dir;
        if (car.dir > 0 && car.s > L - 5) car.s -= L - 30; // westbound = increasing s
        if (car.dir < 0 && car.s < 5) car.s += L - 30;
        if (near) { car.m.userData.lights.material = car.v < 0.3 ? BRAKE : DIM; place(car, offOf(car)); }
      }
      // player: gas/brake and lane changes (needs a gap)
      player.v += (c.gas > 0.1 ? c.gas * 2.5 : -4) * dt; player.v = Math.max(0, Math.min(3.5, player.v));
      if (gapAhead(1, player.lane, player.s, player.len) < 2) player.v = 0;
      player.s += player.v * dt; moved += player.v * dt;
      player.m.userData.lights.material = player.v < 0.3 ? BRAKE : DIM;
      laneLock -= dt;
      if (laneLock <= 0 && Math.abs(c.steer) > 0.5) {
        const want = player.lane + (c.steer > 0 ? 1 : -1);
        if (want < 0) { ui.msg.textContent = 'That\u2019s the median'; msgT = 2; }
        else if (want > 2) { ui.msg.textContent = 'That\u2019s the railing'; msgT = 2; }
        else { const clear = !cars.some(o => o.dir > 0 && o.lane === want && Math.abs(o.s - player.s) < (o.len + player.len) / 2 + 1.5);
          if (clear) { player.lane = want; if (want === 2) { ui.msg.textContent = 'Truck lane. Good luck.'; msgT = 2; } } else { ui.msg.textContent = 'No room. Nobody lets you in.'; msgT = 2; } }
        laneLock = 0.6;
      }
      player.laneX += (LANES[player.lane] - player.laneX) * Math.min(1, dt * 3);
      if (player.s > L - 60) { const back = player.s - START; player.s -= back; for (const o of cars) if (o.dir > 0) { o.s -= back; if (o.s < 10) o.s += L - 30; } ui.msg.textContent = 'Somehow you are back where you started'; msgT = 3; }
      place(player, player.laneX);
      if (msgT <= 0) { ui.msg.textContent = MSGS[Math.floor(t / 6) % MSGS.length]; msgT = 6; }
      ui.stuck.textContent = `${Math.floor(stuck)} min`; ui.moved.textContent = `${Math.round(moved * 3.28)} ft`;
      return player.m;
    },
    player,
    dbg() { return { sA, sB, L, carved: carved.length }; },
  };
}
