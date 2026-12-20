// Brick: critter — what happens after an aircraft crash. You poof into a gull flying low over the map
// (top-down view). Touch down on land and you're on foot (with a car you can swap to); touch down
// on water, or drive into it, and you're in a small motorboat. Original low-poly models drawn here.
import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BOX = new THREE.BoxGeometry(1, 1, 1);
const mat = c => new THREE.MeshLambertMaterial({ color: c });
function part(g, c, x, y, z, sx, sy, sz, parent) { const m = new THREE.Mesh(BOX, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); (parent || g).add(m); return m; }

// models face -z (forward); y up
function gull() {
  const g = new THREE.Group(), s = new THREE.Group(); s.scale.setScalar(3); g.add(s); // cartoon-sized so it reads from above
  part(s, 0xf4f4f2, 0, 0, 0, 0.32, 0.28, 0.9); part(s, 0xf4f4f2, 0, 0.08, -0.5, 0.24, 0.24, 0.26); part(s, 0xf2b624, 0, 0.05, -0.72, 0.07, 0.06, 0.2);
  part(s, 0x2a2a2a, 0, 0.0, 0.5, 0.26, 0.06, 0.22);
  const wl = new THREE.Group(), wr = new THREE.Group(); wl.position.set(-0.15, 0.08, 0); wr.position.set(0.15, 0.08, 0); s.add(wl, wr);
  part(wl, 0xc9ced3, -0.45, 0, 0, 0.9, 0.04, 0.42); part(wl, 0x2a2a2a, -0.98, 0, 0.05, 0.2, 0.04, 0.3);
  part(wr, 0xc9ced3, 0.45, 0, 0, 0.9, 0.04, 0.42); part(wr, 0x2a2a2a, 0.98, 0, 0.05, 0.2, 0.04, 0.3);
  g.userData.wings = [wl, wr]; return g;
}
function person() {
  const g = new THREE.Group();
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.13, 0.9, 0); legR.position.set(0.13, 0.9, 0); g.add(legL, legR);
  part(legL, 0x2b3550, 0, -0.45, 0, 0.18, 0.9, 0.2); part(legR, 0x2b3550, 0, -0.45, 0, 0.18, 0.9, 0.2);
  part(legL, 0xeeeeee, 0, -0.88, -0.05, 0.2, 0.1, 0.3); part(legR, 0xeeeeee, 0, -0.88, -0.05, 0.2, 0.1, 0.3);
  part(g, 0xff3d6e, 0, 1.22, 0, 0.5, 0.62, 0.28); part(g, 0xe0b48f, 0, 1.68, 0, 0.26, 0.28, 0.26); part(g, 0x2a1c14, 0, 1.84, 0.02, 0.28, 0.1, 0.28);
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-0.32, 1.48, 0); armR.position.set(0.32, 1.48, 0); g.add(armL, armR);
  part(armL, 0xff3d6e, 0, -0.3, 0, 0.13, 0.6, 0.14); part(armR, 0xff3d6e, 0, -0.3, 0, 0.13, 0.6, 0.14);
  g.userData.limbs = [legL, legR, armL, armR]; return g;
}
function car() {
  const g = new THREE.Group(), c = 0xff3d6e;
  part(g, c, 0, 0.62, 0, 1.8, 0.62, 4.4); part(g, 0x1d2a38, 0, 1.2, 0.15, 1.6, 0.5, 2.2); part(g, c, 0, 1.47, 0.15, 1.56, 0.06, 1.6);
  for (const x of [-0.82, 0.82]) for (const z of [-1.4, 1.4]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 12), mat(0x1a1b1e)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); g.add(w); }
  for (const x of [-0.6, 0.6]) { part(g, 0xfff4d6, x, 0.75, -2.21, 0.38, 0.16, 0.04); part(g, 0xff2318, x, 0.8, 2.21, 0.4, 0.18, 0.04); }
  return g;
}
function boat() {
  const g = new THREE.Group();
  part(g, 0xf4f4f2, 0, 0.35, 0.4, 2.2, 0.7, 4.4); const bow = part(g, 0xf4f4f2, 0, 0.35, -2.3, 1.56, 0.7, 1.56); bow.rotation.y = Math.PI / 4;
  part(g, 0x1f6fb2, 0, 0.12, 0.2, 2.24, 0.2, 5.2); part(g, 0x2a2c30, 0, 0.72, 0.8, 1.8, 0.06, 3.2);
  part(g, 0x1d2a38, 0, 1.05, -0.4, 1.6, 0.55, 0.08); part(g, 0x2a2c30, 0, 0.75, 2.75, 0.5, 0.9, 0.5);
  return g;
}

export function createCritter({ scene, terrain, blds }) {
  const models = { bird: gull(), walk: person(), drive: car(), boat: boat() };
  for (const m of Object.values(models)) { m.visible = false; scene.add(m); }
  const st = { mode: null, pos: new THREE.Vector3(), hdg: 0, speed: 0, agl: 0, target: 0, t: 0, carAt: null };
  const ground = (x, z) => terrain.height(x, z);
  const wet = (x, z) => terrain.water(x, z);
  const surf = (x, z) => (wet(x, z) ? Math.max(0, ground(x, z)) : ground(x, z));
  const blocked = (x, z) => blds && blds.hit && blds.hit(x, ground(x, z) + 1, z);
  const parkedCar = car(); parkedCar.visible = false; scene.add(parkedCar);
  let onMode = () => {};
  function set(mode) {
    st.mode = mode; for (const [k, m] of Object.entries(models)) m.visible = k === mode;
    if (mode === 'walk' && st.carAt) parkedCar.visible = true;
    if (mode !== 'walk') parkedCar.visible = false;
    onMode(mode);
  }
  function fwd() { return { x: Math.sin(st.hdg), z: -Math.cos(st.hdg) }; }
  return {
    get active() { return !!st.mode; }, get mode() { return st.mode; }, pos: st.pos, get hdg() { return st.hdg; }, get speed() { return st.speed; },
    onMode(f) { onMode = f; },
    start(pos, hdgDeg) { st.pos.copy(pos); st.hdg = hdgDeg * Math.PI / 180; st.speed = 14; st.target = 25; st.agl = Math.max(6, Math.min(40, pos.y - surf(pos.x, pos.z))); st.carAt = null; set('bird'); },
    stop() { st.mode = null; for (const m of Object.values(models)) m.visible = false; parkedCar.visible = false; },
    // walk <-> car swap (on land only). Leaving the car parks it where it stands.
    toggleCar() {
      if (st.mode === 'walk') {
        if (st.carAt && Math.hypot(st.carAt.x - st.pos.x, st.carAt.z - st.pos.z) > 12) { st.pos.set(st.carAt.x, st.pos.y, st.carAt.z); st.hdg = st.carAt.h; } // hop back in at the parked car
        st.speed = 0; st.carAt = null; set('drive');
      } else if (st.mode === 'drive') {
        st.carAt = { x: st.pos.x, z: st.pos.z, h: st.hdg }; parkedCar.position.copy(st.pos); parkedCar.rotation.y = -st.hdg;
        const r = { x: Math.cos(st.hdg), z: Math.sin(st.hdg) }; st.pos.x -= r.x * 1.8; st.pos.z -= r.z * 1.8; st.speed = 0; set('walk'); // step out on the left
      }
    },
    step(dt, c) {
      st.t += dt; const turn = clamp((c.side || 0) + (c.yaw || 0), -1, 1), f = c.fwd || 0, boost = !!c.boost;
      const m = models[st.mode]; let nx, nz; const F = fwd();
      if (st.mode === 'bird') { // low glide: a gull's-eye view of the map
        st.speed += ((14 + Math.max(0, f) * 14 - Math.max(0, -f) * 7 + (boost ? 12 : 0)) - st.speed) * Math.min(1, dt * 2);
        st.hdg += turn * 1.5 * dt;
        st.target = clamp(st.target + (c.climb || 0) * 14 * dt, 0, 40);
        st.agl += (st.target - st.agl) * Math.min(1, dt * 2.5);
        st.pos.x += F.x * st.speed * dt; st.pos.z += F.z * st.speed * dt;
        const s = surf(st.pos.x, st.pos.z); st.pos.y = s + st.agl + 0.6;
        const flap = Math.sin(st.t * (st.agl < 3 ? 14 : 7)) * 0.55; m.userData.wings[0].rotation.z = flap; m.userData.wings[1].rotation.z = -flap;
        m.position.copy(st.pos); m.rotation.set(0, -st.hdg, -turn * 0.5, 'YXZ');
        if (st.agl < 0.8 && st.target < 1) { // touchdown
          st.speed = 0; st.pos.y = s; if (wet(st.pos.x, st.pos.z)) set('boat'); else set('walk');
        }
        return;
      }
      if (st.mode === 'walk') {
        st.speed = f > 0 ? f * (boost ? 6 : 2.4) : f * 1.2; st.hdg += turn * 2.2 * dt;
        nx = st.pos.x + F.x * st.speed * dt; nz = st.pos.z + F.z * st.speed * dt;
        if (!wet(nx, nz) && !blocked(nx, nz)) { st.pos.x = nx; st.pos.z = nz; } else st.speed = 0;
        st.pos.y = ground(st.pos.x, st.pos.z);
        const sw = Math.sin(st.t * (boost ? 11 : 7)) * Math.min(1, Math.abs(st.speed)) * 0.7, L = m.userData.limbs;
        L[0].rotation.x = sw; L[1].rotation.x = -sw; L[2].rotation.x = -sw; L[3].rotation.x = sw;
        m.position.copy(st.pos); m.rotation.y = -st.hdg; return;
      }
      // car and boat
      const boatMode = st.mode === 'boat', top = boatMode ? (boost ? 42 : 28) : (boost ? 42 : 28);
      if (f > 0.05) st.speed += f * (boatMode ? 10 : 7) * dt; else if (f < -0.05) st.speed += f * (st.speed > 0 ? 14 : 4) * dt;
      else st.speed *= Math.exp(-dt * (boatMode ? 0.6 : 0.35));
      st.speed = clamp(st.speed, boatMode ? -4 : -7, top);
      st.hdg += turn * (boatMode ? 1.4 : 0.9) * clamp(st.speed / 5, -1, 1) * dt;
      nx = st.pos.x + F.x * st.speed * dt; nz = st.pos.z + F.z * st.speed * dt;
      if (boatMode) {
        if (!wet(nx, nz)) { st.pos.x = nx; st.pos.z = nz; st.pos.y = ground(nx, nz); st.speed = 0; set('walk'); return; } // ran aground: hop out onto the shore
        st.pos.x = nx; st.pos.z = nz; st.pos.y = surf(nx, nz) + Math.sin(st.t * 2.1) * 0.12;
        m.position.copy(st.pos); m.rotation.set(Math.min(0.12, st.speed * 0.006) + Math.sin(st.t * 1.7) * 0.03, -st.hdg, -turn * 0.08 * Math.min(1, st.speed / 8), 'YXZ'); return;
      }
      if (blocked(nx, nz)) { st.speed = 0; } else { st.pos.x = nx; st.pos.z = nz; }
      if (wet(st.pos.x, st.pos.z)) { st.pos.y = surf(st.pos.x, st.pos.z); set('boat'); return; } // drove into the water: now it's a boat
      st.pos.y = ground(st.pos.x, st.pos.z);
      const ahead = ground(st.pos.x + F.x * 2, st.pos.z + F.z * 2), behind = ground(st.pos.x - F.x * 2, st.pos.z - F.z * 2);
      m.position.copy(st.pos); m.rotation.set(Math.atan2(ahead - behind, 4), -st.hdg, 0, 'YXZ');
    },
    // camera: top-down for the bird, close chase for the rest
    camera(cam, dt, init) {
      const F = fwd(), p = st.pos, tv = new THREE.Vector3(), lk = new THREE.Vector3();
      if (st.mode === 'bird') { tv.set(p.x - F.x * 26, p.y + 52, p.z - F.z * 26); lk.set(p.x + F.x * 30, p.y - 4, p.z + F.z * 30); }
      else { const [d, h] = st.mode === 'walk' ? [5, 2.2] : st.mode === 'drive' ? [9, 3.4] : [10, 3.8];
        tv.set(p.x - F.x * d, p.y + h, p.z - F.z * d); lk.set(p.x + F.x * 2, p.y + (st.mode === 'walk' ? 1.4 : 1), p.z + F.z * 2); }
      if (init) cam.position.copy(tv); else cam.position.lerp(tv, 1 - Math.exp(-dt * 5));
      const gh = ground(cam.position.x, cam.position.z) + 0.6; if (cam.position.y < gh) cam.position.y = gh;
      cam.lookAt(lk);
    },
  };
}
