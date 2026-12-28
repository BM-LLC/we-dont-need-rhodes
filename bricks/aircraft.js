// Brick: aircraft — flight numbers and original 3D models for each vehicle.
// Models are built here from smooth lathed bodies and real airfoil-shaped wings, painted with our own made-up
// liveries (no real airline or maker marks) and shiny paint/glass that reflects a soft sky.
import * as THREE from 'three';

export const VEHICLES = {
  prop: { name: 'Prop', kind: 'wing', sound: 'prop', mass: 1000, S: 16.2, cl0: 0.25, cla: 5.0, aStall: 0.27, flapCl: 0.45,
    cd0: 0.032, flapCd: 0.025, k: 0.06, tmax: 4200, vmaxT: 88, vref: 32, pitchRate: 1.1, rollRate: 1.7, yawRate: 0.6,
    gear: 1.28, maxSink: 4.5, cam: [16, 4.5] },
  jet: { name: 'Jet', kind: 'wing', sound: 'jet', mass: 8000, S: 30, cl0: 0.12, cla: 5.5, aStall: 0.26, flapCl: 0.6,
    cd0: 0.022, flapCd: 0.05, k: 0.05, tmax: 34000, vmaxT: 420, vref: 75, pitchRate: 0.85, rollRate: 1.5, yawRate: 0.4, retract: true, gearCd: 0.02,
    gear: 1.75, maxSink: 4.0, cam: [30, 7] },
  seaplane: { name: 'Seaplane', kind: 'wing', sound: 'prop', floats: true, mass: 1150, S: 16.2, cl0: 0.25, cla: 5.0, aStall: 0.27, flapCl: 0.45,
    cd0: 0.042, flapCd: 0.025, k: 0.06, tmax: 4600, vmaxT: 85, vref: 32, pitchRate: 1.1, rollRate: 1.6, yawRate: 0.6,
    gear: 1.95, maxSink: 4.0, cam: [16, 4.5] },
  stunt: { name: 'Stunt', kind: 'wing', sound: 'prop', mass: 750, S: 9.2, cl0: 0.02, cla: 5.2, aStall: 0.3, flapCl: 0.3,
    cd0: 0.028, flapCd: 0.03, k: 0.08, tmax: 6500, vmaxT: 115, vref: 30, pitchRate: 1.9, rollRate: 4.5, yawRate: 1.0,
    gear: 1.15, maxSink: 4.5, cam: [12, 3.5] },
  heli: { name: 'Heli', kind: 'hover', sound: 'heli', vmax: 70, tilt: 0.38, tiltRate: 4.2, climb: 9, yawRate: 1.3, accel: 4, settle: 0.6, coord: true,
    gear: 1.1, maxSink: 3.5, cam: [20, 5] },
  drone: { name: 'Drone', kind: 'hover', sound: 'drone', vmax: 20, tilt: 0.6, tiltRate: 8, climb: 6, yawRate: 2.2, accel: 3, brakes: true,
    gear: 0.12, maxSink: 5, cam: [3.2, 1.1] },
};

// ---------- shared look: a soft sky to reflect, so paint and glass read as real surfaces
let ENV = null;
function env() {
  if (ENV) return ENV;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#3f6fb0'); g.addColorStop(0.42, '#a9c9e8'); g.addColorStop(0.5, '#eef4f7'); g.addColorStop(0.53, '#8d9488'); g.addColorStop(1, '#3d4636');
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  const s = x.createRadialGradient(70, 34, 0, 70, 34, 26); s.addColorStop(0, 'rgba(255,250,235,1)'); s.addColorStop(1, 'rgba(255,250,235,0)');
  x.fillStyle = s; x.fillRect(30, 0, 80, 70);
  x.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(Math.random() * 256, 20 + Math.random() * 30, 14 + Math.random() * 20, 3 + Math.random() * 3, 0, 0, 7); x.fill(); }
  ENV = new THREE.CanvasTexture(c); ENV.mapping = THREE.EquirectangularReflectionMapping; ENV.colorSpace = THREE.SRGBColorSpace;
  return ENV;
}
const std = (o) => new THREE.MeshStandardMaterial({ envMap: env(), envMapIntensity: 0.9, side: THREE.DoubleSide, ...o });
const paint = (color, r = 0.32) => std({ color, roughness: r, metalness: 0.15 });
const MAT = () => ({
  glass: std({ color: 0x0b131c, roughness: 0.04, metalness: 0.85, envMapIntensity: 1.3 }),
  metal: std({ color: 0xb9bec4, roughness: 0.28, metalness: 1 }),
  dark: std({ color: 0x24282d, roughness: 0.55, metalness: 0.3 }),
  rubber: std({ color: 0x141516, roughness: 0.92, metalness: 0 }),
  prop: std({ color: 0x1b1c1e, roughness: 0.45, metalness: 0.2 }),
  red: Object.assign(new THREE.MeshBasicMaterial({ color: 0xff2a2a }), { userData: { glow: true } }), green: Object.assign(new THREE.MeshBasicMaterial({ color: 0x2aff6a }), { userData: { glow: true } }), white: Object.assign(new THREE.MeshBasicMaterial({ color: 0xffffff }), { userData: { glow: true } }),
});

// ---------- shape helpers
const V2 = THREE.Vector2, V3 = THREE.Vector3;
// smooth body of revolution along Z (nose at -Z). prof: [[z, r], ...] nose to tail
function lathe(prof, { seg = 28, n = 36, sx = 1, sy = 1, lift = null } = {}) {
  const curve = new THREE.SplineCurve(prof.map(([z, r]) => new V2(Math.max(r, 0.002), z)));
  const g = new THREE.LatheGeometry(curve.getSpacedPoints(n - 1), seg);
  g.rotateX(Math.PI / 2); g.scale(sx, sy, 1);
  if (lift) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + lift(p.getZ(i))); }
  g.computeVertexNormals(); return g;
}
// airfoil loop (NACA 4-digit style), x 0..1 from leading edge
function foil(t, m = 0.02, n = 10) {
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos(i / n * Math.PI)) / 2;
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    const p = 0.4, yc = x < p ? m / (p * p) * (2 * p * x - x * x) : m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x);
    up.push([x, yc + yt]); lo.push([x, yc - yt]);
  }
  return [...up.reverse(), ...lo.slice(1)];
}
// lifting surface: span along +X (negative span = left side), chord along +Z from the leading edge
function surface({ span, root, tip, sweep = 0, t = 0.12, camber = 0.02, dihedral = 0, st = 5 }) {
  const F = foil(t, camber), M = F.length, pos = [], idx = [];
  for (let j = 0; j < st; j++) {
    const s = j / (st - 1), X = s * span, ch = root + (tip - root) * s, zl = s * sweep, yo = Math.abs(X) * Math.tan(dihedral);
    const tipRound = j === st - 1 ? 0.6 : 1; // squash the very tip a touch
    for (const [fx, fy] of F) pos.push(X, yo + fy * ch * tipRound, zl + fx * ch);
  }
  for (let j = 0; j < st - 1; j++) for (let i = 0; i < M - 1; i++) { const a = j * M + i, b = a + M; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const cap = (j) => { const o = j * M; for (let i = 1; i < M / 2; i++) { idx.push(o + i, o + i + 1, o + M - 1 - i); idx.push(o + i, o + M - 1 - i, o + M - i); } };
  cap(0); cap(st - 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const fin = (o) => { const g = surface({ camber: 0, ...o }); g.rotateZ(Math.PI / 2); return g; };   // vertical surface: span goes up
function put(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
// a round rod from a to b
function rod(a, b, r, mat, parent, r2 = r) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, L, 8), mat);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); parent.add(m); return m;
}
function wheel(x, y, z, r, w, M, parent, list) {
  const t = put(new THREE.CylinderGeometry(r, r, w, 18), M.rubber, x, y, z, parent); t.rotation.z = Math.PI / 2;
  const h = put(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w * 1.08, 12), M.metal, x, y, z, parent); h.rotation.z = Math.PI / 2;
  list.push(t, h); return t;
}
const light = (mat, x, y, z, parent, r = 0.06) => put(new THREE.SphereGeometry(r, 8, 6), mat, x, y, z, parent);

// livery painted onto a lathed body. Texture u = around the body (0 bottom, .25 right side, .5 top, .75 left), v = nose to tail
function livery({ base, belly, stripe, accent, windows = [], screen = null, reg = '', regV = 0.8, regH = 0.3, asp = 0.5 }) {
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const r = document.createElement('canvas'); r.width = 64; r.height = 64; const rx = r.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  if (belly) { x.fillStyle = belly; x.fillRect(0, 0, W * 0.13, H); x.fillRect(W * 0.87, 0, W * 0.13, H); }
  if (stripe) for (const u of [0.25, 0.75]) { x.fillStyle = stripe; x.fillRect(W * (u - 0.035), H * 0.1, W * 0.04, H * 0.86); if (accent) { x.fillStyle = accent; x.fillRect(W * (u + (u < 0.5 ? 0.012 : -0.022)), H * 0.12, W * 0.012, H * 0.84); } }
  // panel lines
  x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 1; for (let v = 0.12; v < 1; v += 0.11) { x.beginPath(); x.moveTo(0, v * H); x.lineTo(W, v * H); x.stroke(); }
  rx.fillStyle = '#6e6e6e'; rx.fillRect(0, 0, 64, 64);
  const glassAt = (u0, u1, v0, v1, round) => { for (const [a, b] of [[u0, u1], [1 - u1, 1 - u0]]) {
    x.fillStyle = '#0d1621'; x.beginPath(); if (x.roundRect) x.roundRect(a * W, v0 * H, (b - a) * W, (v1 - v0) * H, round); else x.rect(a * W, v0 * H, (b - a) * W, (v1 - v0) * H); x.fill();
    rx.fillStyle = '#101010'; rx.fillRect(a * 64, v0 * 64, Math.max(1, (b - a) * 64), Math.max(1, (v1 - v0) * 64)); } };
  for (const w of windows) glassAt(w[0], w[1], w[2], w[3], w[4] ?? 6);
  if (screen) { x.fillStyle = '#0d1621'; x.fillRect(screen[0] * W, screen[2] * H, (screen[1] - screen[0]) * W, (screen[3] - screen[2]) * H); rx.fillStyle = '#101010'; rx.fillRect(screen[0] * 64, screen[2] * 64, (screen[1] - screen[0]) * 64, (screen[3] - screen[2]) * 64); }
  if (reg) for (const right of [true, false]) { // tail number, reads right way round on both sides (body is longer than it is round: asp squeezes it)
    const u = right ? 0.25 + regH * 0.25 : 0.75 - regH * 0.25;
    x.save(); if (right) x.setTransform(0, -asp, -1, 0, u * W, regV * H); else x.setTransform(0, asp, 1, 0, u * W, regV * H);
    x.fillStyle = '#1b2430'; x.font = '700 30px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(reg, 0, 0); x.restore(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.flipY = false;
  const rough = new THREE.CanvasTexture(r); rough.flipY = false;
  return std({ map, roughnessMap: rough, roughness: 0.75, metalness: 0.12 });
}

// ---------- the models
export function buildModel(key) {
  const g = new THREE.Group(), spin = [], gear = [], M = MAT();
  const tag = 'N401' + 'WD';
  if (key === 'prop' || key === 'seaplane') {
    const sea = key === 'seaplane';
    const col = sea ? { base: '#f6f6f2', stripe: '#127a8a', accent: '#f0b13a', belly: '#e9eef0' } : { base: '#f7f6f1', stripe: '#b8252b', accent: '#1d3f7a', belly: '#eceeef' };
    const skin = livery({ ...col, windows: [[0.29, 0.37, 0.2, 0.39, 8], [0.29, 0.355, 0.41, 0.5, 8]], screen: [0.4, 0.6, 0.15, 0.24], reg: tag, regV: 0.78, regH: 0.3, asp: 0.55 });
    // fuselage: round cowl, deep cabin, tail cone sweeping up to the fin
    put(lathe([[-3.3, 0.36], [-3.1, 0.55], [-2.6, 0.62], [-1.7, 0.66], [-0.6, 0.66], [0.4, 0.6], [1.6, 0.45], [2.8, 0.3], [3.9, 0.17], [4.45, 0.1]],
      { sx: 0.88, sy: 1.12, lift: z => 0.05 + Math.max(0, z) * 0.085 }), skin, 0, 0, 0, g);
    put(lathe([[-3.85, 0.0], [-3.72, 0.1], [-3.55, 0.18], [-3.34, 0.25]], { seg: 20, n: 8 }), paint(sea ? 0x127a8a : 0xb8252b, 0.25), 0, 0.03, 0, g);
    const prop = new THREE.Group(); prop.position.set(0, 0.03, -3.5); g.add(prop); spin.push([prop, 'z']);
    for (const s of [1, -1]) { const b = put(surface({ span: s * 0.92, root: 0.17, tip: 0.09, t: 0.14, camber: 0, st: 4 }), M.prop, 0, 0, -0.06, prop); b.rotation.x = s * 0.28; }
    // high wing with tapered tips, struts, lights
    for (const s of [-1, 1]) {
      put(surface({ span: s * 5.55, root: 1.62, tip: 1.1, sweep: 0.12, t: 0.14, dihedral: 0.03 }), paint(0xf7f6f1, 0.3), s * 0.45, 0.8, -1.55, g);
      rod([s * 0.5, -0.38, -0.95], [s * 2.6, 0.86, -1.05], 0.045, M.metal, g, 0.03);
      light(s < 0 ? M.red : M.green, s * 6.02, 0.98, -0.85, g);
    }
    put(new THREE.BoxGeometry(0.9, 0.08, 1.55), paint(0xf7f6f1, 0.3), 0, 0.84, -0.8, g);
    // tail: stabilizer, fin with a swept dorsal fillet, beacon
    for (const s of [-1, 1]) put(surface({ span: s * 1.75, root: 0.95, tip: 0.62, sweep: 0.28, t: 0.1, camber: 0 }), paint(0xf7f6f1, 0.3), s * 0.1, 0.42, 3.55, g);
    put(fin({ span: 1.45, root: 1.45, tip: 0.72, sweep: 0.78, t: 0.1 }), paint(col.stripe === '#b8252b' ? 0xb8252b : 0x127a8a, 0.3), 0, 0.42, 3.25, g);
    light(M.red, 0, 1.92, 4.45, g, 0.05);
    rod([0, 0.86, 0.3], [0, 1.28, 0.55], 0.012, M.dark, g); // antenna
    rod([0.25, -0.5, -2.4], [0.3, -0.62, -1.7], 0.04, M.metal, g); // exhaust
    if (!sea) {
      for (const s of [-1, 1]) {
        rod([s * 0.42, -0.55, -0.4], [s * 1.2, -0.98, -0.3], 0.05, M.metal, g, 0.04);
        wheel(s * 1.25, -1.0, -0.3, 0.28, 0.17, M, g, gear);
        const pant = put(lathe([[-0.55, 0.02], [-0.35, 0.2], [0, 0.24], [0.3, 0.2], [0.55, 0.03]], { seg: 16, n: 12, sx: 0.55, sy: 1.05 }), paint(0xf7f6f1, 0.3), s * 1.25, -0.95, -0.3, g); gear.push(pant);
      }
      rod([0, -0.55, -2.55], [0, -1.05, -2.5], 0.045, M.metal, g); wheel(0, -1.06, -2.5, 0.22, 0.13, M, g, gear);
    } else {
      for (const s of [-1, 1]) {
        put(lathe([[-3.6, 0.03], [-3.3, 0.22], [-2.4, 0.34], [-0.6, 0.36], [0.4, 0.33], [1.6, 0.22], [2.6, 0.06]], { seg: 20, n: 20, sx: 0.85, sy: 1.0 }), paint(0xf4f4ef, 0.3), s * 1.3, -1.6, -0.5, g);
        put(new THREE.BoxGeometry(0.03, 0.08, 4.8), paint(0x127a8a, 0.3), s * (1.3 + 0.3), -1.62, -0.8, g);
        for (const z of [-1.7, 0.5]) { rod([s * 0.4, -0.55, z], [s * 1.25, -1.3, z], 0.04, M.metal, g); rod([s * 1.3, -1.3, z], [s * 1.3, -0.62, z * 0.5], 0.03, M.metal, g); }
      }
    }
  } else if (key === 'stunt') {
    const skin = livery({ base: '#f4c430', stripe: '#c8202e', accent: '#141414', belly: '#c8202e', screen: [0.44, 0.56, 0.2, 0.27], reg: 'N76RI', regV: 0.75, regH: 0.2, asp: 0.6 });
    put(lathe([[-2.45, 0.34], [-2.25, 0.5], [-1.6, 0.56], [-0.6, 0.54], [0.4, 0.46], [1.6, 0.3], [2.8, 0.16], [3.45, 0.08]], { sx: 0.92, sy: 1.05, lift: z => Math.max(0, z) * 0.06 }), skin, 0, 0, 0, g);
    put(lathe([[-1.15, 0.03], [-0.9, 0.3], [-0.3, 0.42], [0.35, 0.36], [0.9, 0.05]], { seg: 22, n: 14, sx: 0.78, sy: 0.9 }), M.glass, 0, 0.45, -0.25, g); // bubble canopy
    put(lathe([[-2.95, 0.0], [-2.8, 0.12], [-2.62, 0.2], [-2.46, 0.24]], { seg: 20, n: 8 }), paint(0xc8202e, 0.22), 0, -0.02, 0, g);
    const prop = new THREE.Group(); prop.position.set(0, -0.02, -2.68); g.add(prop); spin.push([prop, 'z']);
    for (const a of [0, 1, 2]) { const b = put(surface({ span: 0.9, root: 0.15, tip: 0.08, t: 0.14, camber: 0, st: 4 }), M.prop, 0, 0, -0.05, prop); b.rotation.z = a * Math.PI * 2 / 3; b.rotation.x = 0.25; }
    for (const s of [-1, 1]) {
      put(surface({ span: s * 3.7, root: 1.55, tip: 0.85, sweep: 0.35, t: 0.15, camber: 0, dihedral: 0.01 }), paint(0xf4c430, 0.28), s * 0.35, -0.36, -1.3, g);
      put(surface({ span: s * 1.3, root: 0.3, tip: 0.18, sweep: 0.2, t: 0.12, camber: 0, st: 3 }), paint(0xc8202e, 0.28), s * 2.3, -0.335, -0.05, g); // red aileron tips
      light(s < 0 ? M.red : M.green, s * 4.06, -0.3, -0.9, g, 0.05);
      put(surface({ span: s * 1.45, root: 0.85, tip: 0.5, sweep: 0.35, t: 0.1, camber: 0 }), paint(0xc8202e, 0.28), s * 0.05, 0.1, 2.75, g);
      rod([s * 0.3, -0.45, -1.05], [s * 0.92, -0.92, -1.0], 0.045, M.metal, g, 0.035);
      wheel(s * 0.95, -0.95, -1.0, 0.25, 0.13, M, g, gear);
      gear.push(put(lathe([[-0.45, 0.02], [-0.25, 0.18], [0, 0.21], [0.3, 0.16], [0.5, 0.02]], { seg: 14, n: 10, sx: 0.55, sy: 1.0 }), paint(0xc8202e, 0.28), s * 0.95, -0.9, -1.0, g));
    }
    put(fin({ span: 1.25, root: 1.25, tip: 0.85, sweep: 0.45, t: 0.1 }), paint(0xc8202e, 0.28), 0, 0.2, 2.45, g);
    rod([0, -0.1, 3.2], [0, -0.42, 3.4], 0.025, M.metal, g); wheel(0, -0.5, 3.42, 0.1, 0.06, M, g, gear);
  } else if (key === 'jet') {
    const skin = livery({ base: '#f5f6f7', belly: '#1d2f55', stripe: '#1d2f55', accent: '#d4a640',
      windows: Array.from({ length: 7 }, (_, i) => [0.31, 0.355, 0.24 + i * 0.055, 0.268 + i * 0.055, 7]), screen: [0.4, 0.6, 0.05, 0.09], reg: 'N195RI', regV: 0.8, regH: 0.3, asp: 0.36 });
    put(lathe([[-8.95, 0.02], [-8.7, 0.32], [-8.1, 0.62], [-7.1, 0.86], [-5.9, 0.98], [-4, 1.02], [3.4, 1.0], [5.4, 0.86], [7.0, 0.56], [8.2, 0.26], [8.7, 0.1]],
      { seg: 32, n: 48, lift: z => Math.max(0, z - 3) * 0.1 }), skin, 0, 0, 0, g);
    for (const s of [-1, 1]) {
      put(surface({ span: s * 7.1, root: 3.4, tip: 1.15, sweep: 3.35, t: 0.11, camber: 0.015, dihedral: 0.05, st: 6 }), paint(0xe9ecef, 0.3), s * 0.75, -0.62, -1.5, g);
      const wl = put(fin({ span: 1.2, root: 1.1, tip: 0.5, sweep: 0.9, t: 0.08 }), paint(0x1d2f55, 0.3), s * 7.8, -0.25, 1.82, g); wl.rotation.z = -s * 0.25; // winglets
      light(s < 0 ? M.red : M.green, s * 7.85, -0.22, 2.0, g, 0.07);
      // rear engines on short pylons
      put(lathe([[-1.5, 0.5], [-1.2, 0.58], [0, 0.6], [1.0, 0.52], [1.5, 0.38]], { seg: 24, n: 16 }), paint(0xdfe3e7, 0.25), s * 1.62, 0.5, 4.7, g);
      put(new THREE.CircleGeometry(0.47, 20), M.dark, s * 1.62, 0.5, 3.21, g).rotation.y = Math.PI;
      put(lathe([[1.45, 0.36], [1.8, 0.2], [2.0, 0.05]], { seg: 16, n: 6 }), M.metal, s * 1.62, 0.5, 4.7, g);
      put(surface({ span: s * 0.75, root: 1.4, tip: 1.2, sweep: 0.15, t: 0.12, camber: 0, st: 3 }), paint(0xe9ecef, 0.3), s * 0.85, 0.48, 4.1, g);
      put(surface({ span: s * 2.75, root: 1.4, tip: 0.75, sweep: 1.1, t: 0.09, camber: 0 }), paint(0xe9ecef, 0.3), 0, 4.1, 8.25, g); // T-tail
      gear.push(rod([s * 1.7, -0.85, 0.8], [s * 1.7, -1.5, 0.8], 0.07, M.metal, g));
      wheel(s * 1.7, -1.5, 0.8, 0.35, 0.24, M, g, gear);
    }
    put(fin({ span: 3.3, root: 3.1, tip: 1.6, sweep: 2.1, t: 0.1, st: 5 }), paint(0x1d2f55, 0.28), 0, 0.85, 5.3, g);
    put(new THREE.SphereGeometry(0.2, 10, 8), M.metal, 0, 4.15, 9.1, g);
    light(M.white, 0, 4.25, 9.3, g, 0.06); light(M.red, 0, 1.08, 0, g, 0.07); light(M.red, 0, -1.04, 0.5, g, 0.07);
    gear.push(rod([0, -0.9, -5.8], [0, -1.57, -5.8], 0.06, M.metal, g));
    wheel(0, -1.57, -5.8, 0.28, 0.2, M, g, gear);
  } else if (key === 'heli') {
    const skin = livery({ base: '#1f3f78', belly: '#e8ebee', stripe: '#e8ebee', accent: '#d4a640',
      windows: [[0.24, 0.44, 0.0, 0.33, 10], [0.29, 0.39, 0.36, 0.5, 8]], screen: [0.4, 0.6, 0.0, 0.3], reg: 'N401HX', regV: 0.75, regH: 0.0, asp: 1 });
    put(lathe([[-2.55, 0.12], [-2.25, 0.7], [-1.6, 1.08], [-0.6, 1.16], [0.4, 1.06], [1.2, 0.74], [1.8, 0.44], [2.2, 0.3]], { sx: 0.82, sy: 1.0 }), skin, 0, 0.3, 0, g);
    put(lathe([[-0.8, 0.05], [-0.5, 0.42], [0.4, 0.46], [1.2, 0.3], [1.6, 0.06]], { seg: 20, n: 14, sx: 0.85, sy: 0.6 }), paint(0x1f3f78, 0.3), 0, 1.3, 0.4, g); // engine fairing
    put(lathe([[1.8, 0.34], [3.5, 0.26], [5.5, 0.19], [7.1, 0.13]], { seg: 16, n: 12 }), paint(0x1f3f78, 0.3), 0, 0.68, 0, g); // tail boom
    for (const s of [-1, 1]) put(surface({ span: s * 0.95, root: 0.5, tip: 0.38, sweep: 0.1, t: 0.12, camber: 0, st: 3 }), paint(0xe8ebee, 0.3), 0, 0.62, 5.5, g);
    put(fin({ span: 1.25, root: 0.9, tip: 0.55, sweep: 0.55, t: 0.12 }), paint(0x1f3f78, 0.3), 0, 0.68, 6.45, g);
    put(fin({ span: -0.55, root: 0.6, tip: 0.4, sweep: -0.2, t: 0.12, st: 3 }), paint(0x1f3f78, 0.3), 0, 0.68, 6.65, g);
    put(new THREE.CylinderGeometry(0.11, 0.14, 0.55, 10), M.metal, 0, 1.75, -0.15, g);
    const rotor = new THREE.Group(); rotor.position.set(0, 2.05, -0.15); g.add(rotor); spin.push([rotor, 'y']);
    put(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), M.metal, 0, 0, 0, rotor);
    for (const s of [-1, 1]) { const b = put(surface({ span: s * 5.2, root: 0.32, tip: 0.26, t: 0.1, camber: 0.01, dihedral: -0.012, st: 4 }), M.dark, 0, 0, -0.16, rotor); b.rotation.x = s * 0.06; }
    const tr = new THREE.Group(); tr.position.set(0.24, 1.45, 6.85); g.add(tr); spin.push([tr, 'x']);
    for (const s of [-1, 1]) { const b = put(fin({ span: s * 0.78, root: 0.16, tip: 0.12, t: 0.1, st: 3 }), M.dark, 0, 0, -0.08, tr); b.rotation.y = Math.PI / 2; }
    for (const s of [-1, 1]) {
      rod([s * 0.95, -0.95, -1.9], [s * 0.95, -0.95, 1.4], 0.05, M.metal, g);
      rod([s * 0.95, -0.95, -1.9], [s * 0.95, -0.72, -2.3], 0.05, M.metal, g);
      for (const z of [-1.2, 0.7]) rod([s * 0.95, -0.95, z], [s * 0.5, -0.55, z], 0.045, M.metal, g);
      light(s < 0 ? M.red : M.green, s * 0.8, 0.95, 0.4, g, 0.05);
    }
    light(M.red, 0, 1.95, 6.9, g, 0.05);
  } else { // drone
    const shell = std({ color: 0x3a3e44, roughness: 0.4, metalness: 0.25 });
    put(lathe([[-0.17, 0.02], [-0.12, 0.07], [0.02, 0.085], [0.13, 0.065], [0.17, 0.02]], { seg: 20, n: 12, sx: 1.25, sy: 0.45 }), shell, 0, 0.01, 0, g);
    put(new THREE.BoxGeometry(0.06, 0.02, 0.012), M.glass, 0, 0.02, -0.17, g);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      rod([x * 0.06, 0, z * 0.05], [x * 0.21, 0.01, z * 0.21], 0.01, shell, g, 0.008);
      put(new THREE.CylinderGeometry(0.02, 0.022, 0.035, 12), M.metal, x * 0.22, 0.03, z * 0.22, g);
      const p = new THREE.Group(); p.position.set(x * 0.22, 0.052, z * 0.22); g.add(p); spin.push([p, 'y']);
      for (const s of [-1, 1]) { const b = put(new THREE.BoxGeometry(0.11, 0.003, 0.018), std({ color: 0xd9dbde, roughness: 0.5 }), s * 0.055, 0, 0, p); b.rotation.x = s * 0.2; }
      light(z < 0 ? (x < 0 ? M.red : M.green) : M.white, x * 0.22, 0.0, z * 0.22 + z * 0.02, g, 0.006);
    }
    put(new THREE.SphereGeometry(0.022, 12, 10), M.dark, 0, -0.035, -0.13, g);
    put(new THREE.CircleGeometry(0.01, 12), M.glass, 0, -0.035, -0.152, g).rotation.y = Math.PI;
    for (const s of [-1, 1]) rod([s * 0.06, -0.01, 0], [s * 0.08, -0.12, 0], 0.005, M.dark, g);
    rod([-0.1, -0.12, 0], [0.1, -0.12, 0], 0.005, M.dark, g);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return { group: g, spin, gear };
}
