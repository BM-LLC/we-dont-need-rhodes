// Brick: critter — what happens after an aircraft crash. You poof into a gull flying low over the map
// (top-down view). It can poop on things, sit down on land, and touch down on water to become a small
// motorboat. Original low-poly models drawn here.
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
function boat() {
  const g = new THREE.Group();
  part(g, 0xf4f4f2, 0, 0.35, 0.4, 2.2, 0.7, 4.4); const bow = part(g, 0xf4f4f2, 0, 0.35, -2.3, 1.56, 0.7, 1.56); bow.rotation.y = Math.PI / 4;
  part(g, 0x1f6fb2, 0, 0.12, 0.2, 2.24, 0.2, 5.2); part(g, 0x2a2c30, 0, 0.72, 0.8, 1.8, 0.06, 3.2);
  part(g, 0x1d2a38, 0, 1.05, -0.4, 1.6, 0.55, 0.08); part(g, 0x2a2c30, 0, 0.75, 2.75, 0.5, 0.9, 0.5);
  return g;
}

function splatTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f7f7f2'; x.beginPath(); x.arc(64, 64, 30, 0, 7); x.fill();
  for (let i = 0; i < 14; i++) { const a = Math.random() * 7, r = 28 + Math.random() * 26, s = 5 + Math.random() * 9; x.beginPath(); x.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, s, 0, 7); x.fill(); }
  x.fillStyle = '#d9d6c6'; x.beginPath(); x.arc(58, 60, 12, 0, 7); x.fill(); x.fillStyle = '#5f5a4c'; x.beginPath(); x.arc(70, 70, 6, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createCritter({ scene, terrain, blds, sound }) {
  const roof = (x, y, z) => !!(blds && blds.hit && blds.hit(x, y, z)); // drop hit a building: splat on the roof
  const models = { bird: gull(), boat: boat() };
  for (const m of Object.values(models)) { m.visible = false; scene.add(m); }
  const st = { mode: null, pos: new THREE.Vector3(), hdg: 0, speed: 0, agl: 0, target: 0, t: 0 };
  const ground = (x, z) => terrain.height(x, z);
  const wet = (x, z) => terrain.water(x, z);
  const surf = (x, z) => (wet(x, z) ? Math.max(0, ground(x, z)) : ground(x, z));
  let onMode = () => {};
  function set(mode) { st.mode = mode; for (const [k, m] of Object.entries(models)) m.visible = k === mode; onMode(mode); }
  // droppings: fall with the gull's speed, leave a splat where they land (newest 40 kept, fade after a while)
  const dropGeo = new THREE.SphereGeometry(0.35, 8, 6), dropMat = new THREE.MeshLambertMaterial({ color: 0xf4f4ee });
  const splatGeo = new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), splatMap = splatTex();
  const drops = [], splats = [];
  function stepDrops(dt) {
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]; d.v.y -= 9.8 * dt; d.m.position.addScaledVector(d.v, dt); d.m.scale.y = 1 + Math.min(1.5, -d.v.y * 0.05);
      const P = d.m.position, onRoof = roof(P.x, P.y, P.z), s = onRoof ? P.y : surf(P.x, P.z);
      if (onRoof || P.y <= s + 0.05 || d.t++ > 2000) {
        scene.remove(d.m); drops.splice(i, 1);
        const sp = new THREE.Mesh(splatGeo, new THREE.MeshBasicMaterial({ map: splatMap, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        sp.position.set(P.x, s + 0.08, P.z); sp.rotation.y = Math.random() * 7; sp.scale.setScalar(0.8 + Math.random() * 0.5); sp.renderOrder = 2; scene.add(sp);
        splats.push({ m: sp, age: 0 }); if (splats.length > 40) { const o = splats.shift(); scene.remove(o.m); o.m.material.dispose(); }
        if (sound) sound('splat', Math.max(0.25, 1 - Math.hypot(P.x - st.pos.x, P.z - st.pos.z) / 120));
      }
    }
    for (let i = splats.length - 1; i >= 0; i--) { const o = splats[i]; o.age += dt; if (o.age > 45) { o.m.material.opacity = Math.max(0, 1 - (o.age - 45) / 5); if (o.age > 50) { scene.remove(o.m); o.m.material.dispose(); splats.splice(i, 1); } } }
  }
  function clearDrops() { for (const d of drops) scene.remove(d.m); for (const o of splats) { scene.remove(o.m); o.m.material.dispose(); } drops.length = 0; splats.length = 0; }
  function fwd() { return { x: Math.sin(st.hdg), z: -Math.cos(st.hdg) }; }
  return {
    get active() { return !!st.mode; }, get splats() { return splats.length; }, get mode() { return st.mode; }, pos: st.pos, get hdg() { return st.hdg; }, get speed() { return st.speed; },
    onMode(f) { onMode = f; },
    start(pos, hdgDeg) { st.pos.copy(pos); st.hdg = hdgDeg * Math.PI / 180; st.speed = 14; st.target = 25; st.agl = Math.max(6, Math.min(40, pos.y - surf(pos.x, pos.z))); set('bird'); },
    stop() { st.mode = null; for (const m of Object.values(models)) m.visible = false; clearDrops(); },
    // the gull lets one go
    poop() {
      if (st.mode !== 'bird') return false;
      const F = fwd(), m = new THREE.Mesh(dropGeo, dropMat); m.position.set(st.pos.x - F.x * 1.4, st.pos.y - 0.3, st.pos.z - F.z * 1.4); scene.add(m);
      drops.push({ m, v: new THREE.Vector3(F.x * st.speed * 0.9, -1, F.z * st.speed * 0.9), t: 0 }); if (sound) sound('drop', 1); return true;
    },
    step(dt, c) {
      st.t += dt; stepDrops(dt); const turn = clamp((c.side || 0) + (c.yaw || 0), -1, 1), f = c.fwd || 0, boost = !!c.boost;
      const m = models[st.mode]; let nx, nz; const F = fwd();
      if (st.mode === 'bird') { // low glide: a gull's-eye view of the map
        const sitting = st.agl < 0.8 && st.target < 1; // perched on the ground: waddle slowly, push up to fly again
        const want = sitting ? Math.max(0, f) * 2.5 : 14 + Math.max(0, f) * 14 - Math.max(0, -f) * 7 + (boost ? 12 : 0);
        st.speed += (want - st.speed) * Math.min(1, dt * 2);
        st.hdg += turn * 1.5 * dt;
        st.target = clamp(st.target + (c.climb || 0) * 14 * dt, 0, 40);
        st.agl += (st.target - st.agl) * Math.min(1, dt * 2.5);
        st.pos.x += F.x * st.speed * dt; st.pos.z += F.z * st.speed * dt;
        const s = surf(st.pos.x, st.pos.z); st.pos.y = s + st.agl + 0.6;
        const flap = sitting ? -0.15 : Math.sin(st.t * (st.agl < 3 ? 14 : 7)) * 0.55; m.userData.wings[0].rotation.z = flap; m.userData.wings[1].rotation.z = -flap;
        m.position.copy(st.pos); m.rotation.set(0, -st.hdg, -turn * 0.5, 'YXZ');
        if (sitting) { st.pos.y = s + 0.6; if (wet(st.pos.x, st.pos.z)) { st.speed = 0; st.pos.y = s; set('boat'); } } // touch down on water: boat
        return;
      }
      // boat
      const top = boost ? 42 : 28;
      if (f > 0.05) st.speed += f * 10 * dt; else if (f < -0.05) st.speed += f * (st.speed > 0 ? 14 : 4) * dt;
      else st.speed *= Math.exp(-dt * 0.6);
      st.speed = clamp(st.speed, -4, top);
      st.hdg += turn * 1.4 * clamp(st.speed / 5, -1, 1) * dt;
      nx = st.pos.x + F.x * st.speed * dt; nz = st.pos.z + F.z * st.speed * dt;
      if (!wet(nx, nz)) { st.speed = 8; st.agl = 2; st.target = 8; set('bird'); return; } // ran aground: back up as the gull
      st.pos.x = nx; st.pos.z = nz; st.pos.y = surf(nx, nz) + Math.sin(st.t * 2.1) * 0.12;
      m.position.copy(st.pos); m.rotation.set(Math.min(0.12, st.speed * 0.006) + Math.sin(st.t * 1.7) * 0.03, -st.hdg, -turn * 0.08 * Math.min(1, st.speed / 8), 'YXZ');
    },
    // camera: top-down for the bird, close chase for the boat
    camera(cam, dt, init) {
      const F = fwd(), p = st.pos, tv = new THREE.Vector3(), lk = new THREE.Vector3();
      if (st.mode === 'bird') { tv.set(p.x - F.x * 26, p.y + 52, p.z - F.z * 26); lk.set(p.x + F.x * 30, p.y - 4, p.z + F.z * 30); }
      else { tv.set(p.x - F.x * 10, p.y + 3.8, p.z - F.z * 10); lk.set(p.x + F.x * 2, p.y + 1, p.z + F.z * 2); }
      if (init) cam.position.copy(tv); else cam.position.lerp(tv, 1 - Math.exp(-dt * 5));
      const gh = ground(cam.position.x, cam.position.z) + 0.6; if (cam.position.y < gh) cam.position.y = gh;
      cam.lookAt(lk);
    },
  };
}
