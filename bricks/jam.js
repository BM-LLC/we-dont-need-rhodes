// Brick: jam — "Washington Bridge": an arcade joke. You're in westbound I-195 traffic on the
// Washington Bridge (real route from the map data). It never ends.
import * as THREE from 'three';
const ROUTE = [[41.8173, -71.3780], [41.8182, -71.3802], [41.8189, -71.3830], [41.8190, -71.3871], [41.8188, -71.3926], [41.8179, -71.3975]];
const LANES = [-3.7, 0, 3.7], CLOSED = 2;
const lam = c => new THREE.MeshLambertMaterial({ color: c });
function carMesh(color) {
  const g = new THREE.Group(), body = lam(color), dark = lam(0x22262c), glass = lam(0x2d3d52);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 4.4), body); b.position.y = 0.7; g.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 2.2), glass); c.position.set(0, 1.35, 0.2); g.add(c);
  for (const [x, z] of [[-0.85, -1.4], [0.85, -1.4], [-0.85, 1.4], [0.85, 1.4]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 10), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); g.add(w); }
  const tl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); tl.position.set(0, 0.85, 2.21); g.add(tl);
  return g;
}
export function createJam({ scene, geo, world }) {
  const P = ROUTE.map(([la, lo]) => geo.toWorld(la, lo)), S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  const L = S[S.length - 1];
  function at(s, off) { // point on the route, s metres along, off metres to the right
    s = Math.max(0, Math.min(L - 0.01, s)); let i = 1; while (S[i] < s) i++;
    const t = (s - S[i - 1]) / (S[i] - S[i - 1]), a = P[i - 1], b = P[i], dx = (b.x - a.x) / (S[i] - S[i - 1]), dz = (b.z - a.z) / (S[i] - S[i - 1]);
    const x = a.x + (b.x - a.x) * t - dz * off, z = a.z + (b.z - a.z) * t + dx * off;
    return { x, z, y: world.roadY(x, z) + 0.05, h: Math.atan2(dx, -dz) };
  }
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const COLORS = [0xd0d0d0, 0x202020, 0x8a1c1c, 0x1c3f8a, 0xf2f2f2, 0x5a5f66, 0x3c6e3c, 0xc0a040, 0x7a7a80];
  const cars = [];
  for (const [li, off] of LANES.entries()) {
    if (li === CLOSED) continue;
    for (let s = 20; s < L - 20; s += 7.5 + Math.random() * 3) { const m = carMesh(COLORS[(Math.random() * COLORS.length) | 0]); group.add(m); cars.push({ m, lane: li, s, v: 0 }); }
  }
  // construction: barrels on the closed lane, barriers, a crane over the bridge
  const orange = lam(0xff7a1a), white = lam(0xf4f4f0), conc = lam(0xb8b6ae), yel = lam(0xf2c230);
  for (let s = 10; s < L; s += 9) { const q = at(s, LANES[CLOSED]); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 1.1, 10), orange); b.position.set(q.x, q.y + 0.55, q.z); group.add(b);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.15, 10), white); st.position.set(q.x, q.y + 0.7, q.z); group.add(st); }
  for (let s = 0; s < L; s += 6) { const q = at(s, LANES[CLOSED] + 2.2); const j = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.9, 6), conc); j.position.set(q.x, q.y + 0.45, q.z); j.rotation.y = -q.h; group.add(j); }
  { const q = at(L * 0.55, 14); const c = new THREE.Group(); c.add(new THREE.Mesh(new THREE.BoxGeometry(2, 40, 2), yel)); c.children[0].position.y = 20;
    const jib = new THREE.Mesh(new THREE.BoxGeometry(34, 1.4, 1.4), yel); jib.position.set(-10, 40, 0); c.add(jib); c.position.set(q.x, q.y, q.z); c.rotation.y = -q.h; group.add(c); }
  const player = { m: carMesh(0xff3d6e), lane: 1, s: 30, v: 0, laneX: LANES[1] }; group.add(player.m);
  let t = 0, stuck = 0, moved = 0, honk = 0, msgT = 0, laneLock = 0;
  const MSGS = ['Lane shift ahead', 'Merge left', 'Bridge work in progress', 'Expect delays', 'Use alternate route', 'Right lane closed', 'Still on the bridge'];
  const ui = { stuck: document.getElementById('jStuck'), moved: document.getElementById('jMoved'), msg: document.getElementById('jMsg') };
  function place(o, off) { const q = at(o.s, off); o.m.position.set(q.x, q.y, q.z); o.m.rotation.y = -q.h; }
  return {
    start() { group.visible = true; t = 0; stuck = 0; moved = 0; player.s = 30; player.lane = 1; player.laneX = LANES[1]; player.v = 0; },
    stop() { group.visible = false; },
    honk() { honk = 0.4; ui.msg.textContent = 'Honk! Nobody moved.'; msgT = 2; },
    step(dt, c) {
      t += dt; stuck += dt; msgT -= dt;
      for (const car of cars) { // stop-and-go waves
        const wave = Math.max(0, Math.sin(t * 0.35 - car.s * 0.03 + car.lane * 1.7));
        let v = wave * wave * 2.2;
        const ahead = cars.reduce((m, o) => (o.lane === car.lane && o.s > car.s && o.s - car.s < m ? o.s - car.s : m), 1e9);
        if (ahead < 6.5) v = 0;
        if (player.lane === car.lane && player.s > car.s && player.s - car.s < 6.5) v = 0;
        car.s += v * dt; if (car.s > L - 5) car.s -= L - 30; // westbound = increasing s
        place(car, LANES[car.lane]);
      }
      // player: gas/brake and lane changes (needs a gap)
      player.v += (c.gas > 0.1 ? c.gas * 2.5 : -4) * dt; player.v = Math.max(0, Math.min(3.5, player.v));
      const ahead = cars.reduce((m, o) => (o.lane === player.lane && o.s > player.s && o.s - player.s < m ? o.s - player.s : m), 1e9);
      if (ahead < 6) player.v = 0;
      player.s += player.v * dt; moved += player.v * dt;
      laneLock -= dt;
      if (laneLock <= 0 && Math.abs(c.steer) > 0.5) {
        const want = player.lane + (c.steer > 0 ? 1 : -1);
        if (want === CLOSED) { ui.msg.textContent = 'That lane is closed'; msgT = 2; laneLock = 0.6; }
        else if (want >= 0 && want < LANES.length) {
          const clear = !cars.some(o => o.lane === want && Math.abs(o.s - player.s) < 6);
          if (clear) player.lane = want; else { ui.msg.textContent = 'No room. Nobody lets you in.'; msgT = 2; }
          laneLock = 0.6;
        }
      }
      player.laneX += (LANES[player.lane] - player.laneX) * Math.min(1, dt * 3);
      if (player.s > L - 60) { const back = L - 120; player.s -= back; for (const o of cars) { o.s -= back; if (o.s < 10) o.s += L - 30; } ui.msg.textContent = 'Somehow you are back where you started'; msgT = 3; }
      place(player, player.laneX);
      if (msgT <= 0) { ui.msg.textContent = MSGS[Math.floor(t / 6) % MSGS.length]; msgT = 6; }
      ui.stuck.textContent = `${Math.floor(stuck)} min`; ui.moved.textContent = `${Math.round(moved * 3.28)} ft`;
      return player.m;
    },
    player,
  };
}
