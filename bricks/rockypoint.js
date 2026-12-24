// Brick: rockypoint — Rocky Point Park, Warwick (closed 1995), back on the water: arch, Skyliner, midway rides, Shore Dinner Hall.
// Spots: Leadership RI / City of Warwick site signs (hmdb.org) for the arch, Skyliner lower station, House of Horrors, Shore Dinner Hall,
// pool and pier; the Skyliner's upper station and the midway rides are read off the RIGIS 1988 aerial photo.
// Ride names on the midway aren't known, so they're plain spinning rides. The arch's facing is our guess.
import * as THREE from 'three';
import { labelTex } from './eras.js?v=12242300';
export const ROCKY_AT = [41.68840, -71.36817];
const P = {
  arch: [41.68771, -71.36820], skyLo: [41.68840, -71.36817], skyHi: [41.68953, -71.36984],
  horrors: [41.68863, -71.36743], dinner: [41.68950, -71.36525], pool: [41.68785, -71.36930], pier: [41.68863, -71.36544],
  rides: [[41.69041, -71.36776], [41.69049, -71.36749], [41.69029, -71.36740], [41.69018, -71.36780], [41.68974, -71.36749], [41.68871, -71.36784]],
};
const glowMat = (c, o = 1) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o }); m.userData.glow = true; return m; };
export function createRockyPoint({ scene, geo, terrain }) {
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const W = ([la, lo], up = 0) => { const c = geo.toWorld(la, lo); return new THREE.Vector3(c.x, Math.max(terrain.height(c.x, c.z), 0) + up, c.z); };
  const lab = (name, sub, at, h) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(name, sub), depthTest: false, sizeAttenuation: false })); s.material.userData.glow = true;
    s.scale.set(0.19, 0.06, 1); s.center.set(0.5, 0); s.position.copy(W(at, h)); s.renderOrder = 20; group.add(s); return s; };
  const box = (w, h, d, mat, at, rotY = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.copy(W(at, h / 2)); m.rotation.y = rotY; group.add(m); return m; };
  // the arch: 60 ft tall, white, glowing at night
  { const a = W(P.arch), pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * 2 - 1; pts.push(new THREE.Vector3(t * 14, 18.3 * (1 - t * t), 0)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.7, 8), glowMat(0xf4f1ff)); m.position.copy(a); m.rotation.y = -0.87; group.add(m);
    lab('Rocky Point', 'The arch · 1966', P.arch, 24); }
  // Skyliner: two stations, four towers, a cable loop with cars
  const lo = W(P.skyLo, 6), hi = W(P.skyHi, 6), dir = hi.clone().sub(lo), side = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(2.2);
  box(8, 5, 8, new THREE.MeshLambertMaterial({ color: 0xd8463c }), P.skyLo); box(8, 5, 8, new THREE.MeshLambertMaterial({ color: 0xd8463c }), P.skyHi);
  const towerM = new THREE.MeshLambertMaterial({ color: 0x8c949c }), cable = [];
  for (let i = 0; i <= 5; i++) { const p = lo.clone().lerp(hi, i / 5); const g = Math.max(terrain.height(p.x, p.z), 0); const top = Math.max(p.y, g + 9); cable.push(new THREE.Vector3(p.x, top, p.z));
    if (i > 0 && i < 5) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, top - g, 6), towerM); t.position.set(p.x, (top + g) / 2, p.z); group.add(t); } }
  const up = new THREE.CatmullRomCurve3(cable.map(v => v.clone().add(side))), down = new THREE.CatmullRomCurve3(cable.map(v => v.clone().sub(side)).reverse());
  for (const c of [up, down]) group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(40)), new THREE.LineBasicMaterial({ color: 0x222222 })));
  const carCols = [0xff4d6d, 0x22e3ff, 0xffd36b, 0x7cff6b], cars = [];
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.6), new THREE.MeshLambertMaterial({ color: carCols[i % 4] })); group.add(m); cars.push({ m, t: i / 16 }); }
  lab('Skyliner', 'Rocky Point · gone 1995', P.skyHi, 16);
  // midway rides read off the 1988 photo: plain spinning rides
  const spinners = P.rides.map((at, i) => { const g = new THREE.Group(); g.position.copy(W(at, 0));
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 6, 8), towerM); base.position.y = 3; g.add(base);
    const top = new THREE.Group(); top.position.y = 6.5; g.add(top);
    const arms = 8, col = carCols[i % 4]; for (let k = 0; k < arms; k++) { const a = k / arms * Math.PI * 2, arm = new THREE.Mesh(new THREE.BoxGeometry(9, 0.35, 0.35), towerM); arm.position.set(Math.cos(a) * 4.5, 0, Math.sin(a) * 4.5); arm.rotation.y = -a; top.add(arm);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), glowMat(col)); seat.position.set(Math.cos(a) * 9, -1.5, Math.sin(a) * 9); top.add(seat); }
    group.add(g); return { top, s: 0.6 + (i % 3) * 0.35 }; });
  lab('Midway', 'Rides from the 1988 photo', P.rides[1], 18);
  // Shore Dinner Hall, House of Horrors, saltwater pool, pier
  box(70, 9, 34, new THREE.MeshLambertMaterial({ color: 0xe9e2d0 }), P.dinner, -0.6); lab('Shore Dinner Hall', 'Clam cakes & chowder · 1955–2014', P.dinner, 16);
  box(26, 9, 18, new THREE.MeshLambertMaterial({ color: 0x2a1d2e }), P.horrors, -0.6); lab('House of Horrors', '1963–98', P.horrors, 15);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 22), new THREE.MeshBasicMaterial({ color: 0x5fd0e8 })); m.rotation.x = -Math.PI / 2; m.rotation.z = -0.6; m.position.copy(W(P.pool, 0.4)); group.add(m); }
  { const a = W(P.pier, 1.6), m = new THREE.Mesh(new THREE.BoxGeometry(85, 0.6, 4), new THREE.MeshLambertMaterial({ color: 0x8b6b4a })); m.position.set(a.x + 42, 1.6, a.z + 6); m.rotation.y = -0.15; group.add(m); }
  let t = 0;
  return {
    group,
    set(on) { group.visible = on; },
    update(dt) {
      if (!group.visible) return; t += dt;
      for (const c of cars) { c.t = (c.t + dt * 0.012) % 1; const u = c.t * 2, curve = u < 1 ? up : down, p = curve.getPoint(u % 1); c.m.position.set(p.x, p.y - 1.6, p.z); }
      for (const s of spinners) s.top.rotation.y += dt * s.s;
    },
  };
}
