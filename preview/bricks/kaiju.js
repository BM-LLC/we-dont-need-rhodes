// Brick: kaiju — Quahog mode. You are a giant quahog (the Bay's own hard-shell clam) that rises out of the
// Providence River by India Point and stomps through the city. Buildings around downtown are rebuilt here as
// simple blocks from the same map data, so they can topple and crumble. Original monster, drawn here.
import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BRICK = [0xa8543e, 0x8c4a38, 0xbe966e, 0xaaa69c, 0xd6c8ac, 0x7a4032], TOWER = [0xd6dce4, 0xb0bac6, 0xc8baa0, 0xe6e6e2], HOUSE = [0xe8e4dc, 0xd9d2c0, 0xc9d3d8, 0xe6d6c0, 0xb9c4b0, 0xf0efe8];

function shellTex(rimTop) { // grey-tan growth rings, darker toward the hinge, a purple edge at the rim
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const x = c.getContext('2d');
  for (let y = 0; y < 512; y++) {
    const v = rimTop ? y / 511 : 1 - y / 511; // 0 at the rim .. 1 at the top of the shell
    const ring = 0.5 + 0.5 * Math.sin(v * 95 + Math.sin(v * 13) * 2), base = 150 + v * -40 + ring * 34;
    x.fillStyle = `rgb(${base + 12},${base + 6},${base - 6})`; x.fillRect(0, y, 64, 1);
    if (v < 0.05) { x.fillStyle = `rgba(92,40,120,${1 - v / 0.05})`; x.fillRect(0, y, 64, 1); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ridged(geo, k = 0.02) { // concentric ridges like a real shell
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const lat = Math.asin(clamp(v.y, -1, 1)); v.multiplyScalar(1 + k * Math.sin(lat * 46)); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo;
}

function quahog() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const SX = 21, SY = 9, SZ = 18, LEG = 24;
  body.position.y = LEG + 6;
  const outTop = new THREE.MeshStandardMaterial({ map: shellTex(false), roughness: 0.7, metalness: 0.05 });
  const outBot = new THREE.MeshStandardMaterial({ map: shellTex(true), roughness: 0.7, metalness: 0.05 });
  const inner = new THREE.MeshStandardMaterial({ color: 0xf2e8f4, roughness: 0.35, side: THREE.BackSide });
  const flesh = new THREE.MeshStandardMaterial({ color: 0xe48b72, roughness: 0.55 });
  const mantle = new THREE.MeshStandardMaterial({ color: 0xb84a5c, roughness: 0.6, side: THREE.DoubleSide });
  const toothM = new THREE.MeshStandardMaterial({ color: 0xfbfaf2, roughness: 0.4 });
  // bottom shell
  const bot = new THREE.Mesh(ridged(new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), outBot); bot.scale.set(SX, SY, SZ); body.add(bot);
  const botIn = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), inner); botIn.scale.set(SX * 0.96, SY * 0.9, SZ * 0.96); body.add(botIn);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mantle); mouth.rotation.x = -Math.PI / 2; mouth.scale.set(SX * 0.9, SZ * 0.9, 1); mouth.position.y = 0.5; body.add(mouth);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), flesh); tongue.scale.set(SX * 0.55, 3, SZ * 0.6); tongue.position.set(0, 1, -2); body.add(tongue);
  // top shell hinges at the back
  const lid = new THREE.Group(); lid.position.set(0, 0.6, SZ); body.add(lid);
  const top = new THREE.Mesh(ridged(new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2)), outTop); top.scale.set(SX, SY, SZ); top.position.z = -SZ; lid.add(top);
  const topIn = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), inner); topIn.scale.set(SX * 0.96, SY * 0.9, SZ * 0.96); topIn.position.z = -SZ; lid.add(topIn);
  // jagged teeth on the front half of each rim (it's a monster, after all)
  const tooth = new THREE.ConeGeometry(1.3, 4.2, 6);
  for (let i = 0; i < 13; i++) {
    const a = Math.PI + (i / 12) * Math.PI, x = Math.cos(a) * SX * 0.9, z = Math.sin(a) * SZ * 0.9;
    const t1 = new THREE.Mesh(tooth, toothM); t1.position.set(x, 1.6, z); body.add(t1);
    const t2 = new THREE.Mesh(tooth, toothM); t2.position.set(x, -1.6, z - SZ); t2.rotation.x = Math.PI; lid.add(t2);
  }
  // googly eyes on stalks, riding on the lid
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }), black = new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.1 });
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 7, SY * 0.8, -SZ * 1.35); lid.add(e);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 9, 10), flesh); st.position.y = 4.5; e.add(st);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(3.4, 20, 14), white); ball.position.y = 10; e.add(ball);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(1.6, 14, 10), black); pup.position.set(0, 10.4, -2.6); e.add(pup);
    eyes.push(e);
  }
  // two big clam-foot legs
  const legs = [];
  for (const s of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(s * 9, LEG, 2); g.add(L);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 3.4, LEG, 14), flesh); thigh.position.y = -LEG / 2; L.add(thigh);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), flesh); foot.scale.set(5.5, 2.6, 8); foot.position.set(0, -LEG, -2.5); L.add(foot);
    legs.push(L);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return { g, body, lid, legs, eyes, LEG };
}

export function createKaiju({ scene, terrain, geo, fx, sound = () => {}, base = 'data/b/' }) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const CENTER = geo.toWorld(41.8240, -71.4128), R = 2300;
  let SPAWN = geo.toWorld(41.8166, -71.3982); // Providence River off India Point
  const Q = quahog(), S = 1.4; Q.g.scale.setScalar(S); root.add(Q.g); // about 80 m tall

  // ---------- smashable city: one instanced block per building
  const B = []; let inst = null, rubbleMat = new THREE.Color(0x6b6560); const grid = new Map(), GC = 60;
  const blockMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  blockMat.onBeforeCompile = sh => { // windows painted from each block's own size
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vNo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vL = (position + 0.5) * sc; vNo = normal;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vNo;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (abs(vNo.y) < 0.5) {
          float u = abs(vNo.x) > 0.5 ? vL.z : vL.x; float wu = fract(u / 3.6), wv = fract((vL.y - 1.0) / 3.3);
          if (vL.y > 2.2 && wu > 0.22 && wu < 0.78 && wv > 0.28 && wv < 0.82) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.2, 0.26), 0.85);
        } else if (vNo.y > 0.5) diffuseColor.rgb *= 0.82;`);
  };
  let loaded = false;
  async function loadCity() {
    if (loaded) return; loaded = true;
    try {
      const idx = await (await fetch(base + 'index.json')).json(), keys = [];
      for (const k of Object.keys(idx.pages)) { const [pi, pj] = k.split('_').map(Number), x0 = idx.x0 + pi * idx.page, z0 = idx.z0 + pj * idx.page;
        const nx = clamp(CENTER.x, x0, x0 + idx.page), nz = clamp(CENTER.z, z0, z0 + idx.page); if (Math.hypot(nx - CENTER.x, nz - CENTER.z) < R) keys.push([k, x0, z0]); }
      for (const [k, bx, bz] of keys) {
        const recs = await (await fetch(base + k + '.json')).json();
        for (const r of recs) {
          const n = (r.length - 4) / 2; let cx = 0, cz = 0; const P = [];
          for (let i = 0; i < n; i++) { const x = bx + r[4 + i * 2], z = bz + r[5 + i * 2]; P.push([x, z]); cx += x / n; cz += z / n; }
          if (Math.hypot(cx - CENTER.x, cz - CENTER.z) > R) continue;
          let a = 0, best = 0; for (let i = 0; i < n; i++) { const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % n], L = Math.hypot(x2 - x1, z2 - z1); if (L > best) { best = L; a = Math.atan2(z2 - z1, x2 - x1); } }
          const ca = Math.cos(a), sa = Math.sin(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, gy = 1e9;
          for (const [x, z] of P) { const u = (x - cx) * ca + (z - cz) * sa, v = -(x - cx) * sa + (z - cz) * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); gy = Math.min(gy, terrain.height(x, z)); }
          const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, X = cx + um * ca - vm * sa, Z = cz + um * sa + vm * ca;
          const [typ, wh, rh, pal] = r, h = Math.max(4, wh + rh * (typ === 1 ? 0.5 : 0.2));
          const col = wh >= 30 ? TOWER[pal % 4] : typ === 1 ? HOUSE[(pal & 15) % 6] : BRICK[(pal & 15) % 6];
          B.push({ x: X, z: Z, w: Math.max(2, u1 - u0), d: Math.max(2, v1 - v0), h, a, gy, col, st: 0, t: 0, fx: 0, fz: 0, mode: 0, tilt: 0 });
        }
      }
      inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), blockMat, B.length); inst.frustumCulled = false; root.add(inst);
      const col = new THREE.Color();
      B.forEach((b, i) => { col.setHex(b.col); inst.setColorAt(i, col); const k = Math.floor(b.x / GC) + '_' + Math.floor(b.z / GC); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
      resetCity();
    } catch (e) { console.warn('quahog city', e); }
  }
  const M4 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(), pv = new THREE.Vector3(), sv = new THREE.Vector3(), off = new THREE.Vector3();
  function place(i) {
    const b = B[i]; let H = b.h + 1, tilt = 0, sink = 0, w = b.w, d = b.d;
    if (b.st === 1) { const k = clamp(b.t / 1.8, 0, 1); if (b.mode) { tilt = Math.min(1.45, k * k * 1.7); sink = k * k * H * 0.35; } else { sink = Math.pow(k, 1.4) * (H - 2.5); tilt = 0.12 * k; } }
    if (b.st === 2) { H = Math.min(3, H); w *= 1.15; d *= 1.15; }
    q1.setFromAxisAngle(up, -b.a); ax.set(b.fz, 0, -b.fx); if (ax.lengthSq() < 1e-6) ax.set(1, 0, 0); q2.setFromAxisAngle(ax.normalize(), tilt);
    off.set(0, H / 2, 0).applyQuaternion(q2); pv.set(b.x, b.gy - 1 - sink, b.z).add(off); q2.multiply(q1); sv.set(w, H, d);
    M4.compose(pv, q2, sv); inst.setMatrixAt(i, M4);
  }
  function resetCity() { if (!inst) return; const c = new THREE.Color(); B.forEach((b, i) => { b.st = 0; b.t = 0; place(i); inst.setColorAt(i, c.setHex(b.col)); }); inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true; falling.length = 0; }
  const falling = [];
  const st = { on: false, pos: new THREE.Vector3(), hdg: 0, speed: 0, rise: 0, stomp: -1, chomp: -1, spray: -1, shake: 0, walk: 0, lastStep: 0, count: 0, cash: 0, y: 0, msg: '' };
  function smashAt(x, z, r, fromX, fromZ, quiet) {
    if (!inst) return 0; let hit = 0; const top = [];
    const n = Math.ceil(r / GC) + 1, gx = Math.floor(x / GC), gz = Math.floor(z / GC);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const k of grid.get((gx + i) + '_' + (gz + j)) || []) {
      const b = B[k]; if (b.st) continue;
      if (Math.hypot(b.x - x, b.z - z) - Math.max(b.w, b.d) / 2 > r) continue;
      let dx = b.x - fromX, dz = b.z - fromZ; const L = Math.hypot(dx, dz) || 1; b.fx = dx / L; b.fz = dz / L;
      b.st = 1; b.t = 0; b.mode = b.h > 14 && Math.random() < 0.6 ? 1 : 0; falling.push(k); hit++; top.push(b);
      st.count++; st.cash += b.w * b.d * b.h * 280;
      if (hit > 90) break;
    }
    if (hit) {
      top.sort((p, q) => q.h - p.h).slice(0, quiet ? 2 : 5).forEach(b => fx.poof(new THREE.Vector3(b.x, b.gy + b.h * 0.6, b.z), clamp(b.h / 18, 0.8, 4)));
      if (!quiet) sound('crash', Math.min(1, 0.4 + hit * 0.08));
    }
    return hit;
  }
  // water jet droplets and stomp rings
  const drops = [], dropGeo = new THREE.SphereGeometry(1.6, 8, 6), dropMat = new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.8, depthWrite: false });
  const rings = [], ringGeo = new THREE.RingGeometry(0.85, 1, 48).rotateX(-Math.PI / 2);
  const fwd = () => ({ x: Math.sin(st.hdg), z: -Math.cos(st.hdg) });
  const groundAt = (x, z) => { const h = terrain.height(x, z); return terrain.water(x, z) ? Math.min(0, h) - 9 : h; };

  return {
    get active() { return st.on; }, pos: st.pos, get hdg() { return st.hdg; },
    get count() { return st.count; }, get cash() { return st.cash; }, get rising() { return st.rise < 6; }, get blocks() { return B.length; }, skipRise() { st.rise = 6; st.y = groundAt(st.pos.x, st.pos.z); Q.lid.rotation.x = 0; }, // skipRise: for tests
    async start() {
      root.visible = true; st.on = true; await loadCity(); resetCity();
      // start in the water nearest the spawn point
      if (!terrain.water(SPAWN.x, SPAWN.z)) for (let r = 20; r < 800; r += 20) { let f = false; for (let a = 0; a < 6.28; a += 0.3) { const x = SPAWN.x + Math.cos(a) * r, z = SPAWN.z + Math.sin(a) * r; if (terrain.water(x, z)) { SPAWN = { x, z }; f = true; break; } } if (f) break; }
      st.pos.set(SPAWN.x, 0, SPAWN.z); st.hdg = Math.atan2(CENTER.x - SPAWN.x, -(CENTER.z - SPAWN.z)); st.speed = 0; st.rise = 0; st.stomp = st.chomp = st.spray = -1; st.hop = 0; st.count = 0; st.cash = 0; st.y = groundAt(SPAWN.x, SPAWN.z) - 70;
      sound('roar', 1);
    },
    stop() { root.visible = false; st.on = false; for (const d of drops) root.remove(d.m); drops.length = 0; for (const r of rings) root.remove(r.m); rings.length = 0; },
    act(name) {
      if (!st.on || st.rise < 6) return;
      if (name === 'stomp' && st.stomp < 0) { st.stomp = 0; }
      if (name === 'chomp' && st.chomp < 0) { st.chomp = 0; sound('roar', 0.6); }
      if (name === 'spray' && st.spray < 0) { st.spray = 0; sound('spray', 1); }
    },
    step(dt, c) {
      if (!st.on) return;
      const F = fwd(), P = st.pos;
      // rising out of the river
      if (st.rise < 6) {
        st.rise += dt; const g = groundAt(P.x, P.z), k = clamp((st.rise - 0.5) / 4.5, 0, 1);
        st.y = g - 70 * (1 - (1 - Math.pow(1 - k, 3))); st.shake = Math.max(st.shake, 0.35);
        if (Math.random() < dt * 6 && st.rise < 5) fx.poof(new THREE.Vector3(P.x + (Math.random() - 0.5) * 50, Math.max(0, terrain.height(P.x, P.z)) + 2, P.z + (Math.random() - 0.5) * 50), 2.5);
        Q.lid.rotation.x = st.rise > 4.6 ? Math.sin((st.rise - 4.6) / 1.4 * Math.PI) * 0.7 : 0;
      } else {
        const turn = clamp((c.side || 0) + (c.yaw || 0), -1, 1), f = c.fwd || 0;
        const want = f > 0 ? f * (c.boost ? 28 : 15) : f * 6;
        st.speed += (want - st.speed) * Math.min(1, dt * 1.5); st.hdg += turn * 0.8 * dt;
        P.x += F.x * st.speed * dt; P.z += F.z * st.speed * dt;
        const g = groundAt(P.x, P.z); st.y += (g - st.y) * Math.min(1, dt * 4);
        // walking cycle; each footfall shakes the ground and flattens what's under that foot
        st.walk += dt * (0.8 + Math.abs(st.speed) * 0.09) * (Math.abs(st.speed) > 0.5 ? 1 : 0);
        const ph = Math.floor(st.walk * 2 / Math.PI);
        if (ph !== st.lastStep && Math.abs(st.speed) > 0.5) { st.lastStep = ph; const s = ph % 2 ? 1 : -1, r = { x: Math.cos(st.hdg), z: Math.sin(st.hdg) };
          const fxp = P.x + (r.x * 9 * s + F.x * 6) * S, fzp = P.z + (r.z * 9 * s + F.z * 6) * S; sound('thud', 0.45); st.shake = Math.max(st.shake, 0.25); smashAt(fxp, fzp, 16, P.x, P.z, true); }
        smashAt(P.x + F.x * 24, P.z + F.z * 24, 18, P.x, P.z, true); // bulldoze what's straight ahead
        // stomp: hop, land, shockwave
        if (st.stomp >= 0) { st.stomp += dt; const k = st.stomp;
          st.hop = k < 0.5 ? Math.sin(k / 0.5 * Math.PI / 2) * 14 : Math.max(0, 14 * (1 - (k - 0.5) / 0.15));
          if (k >= 0.65 && !st.stompHit) { st.stompHit = true; sound('thud', 1); st.shake = 1.2; smashAt(P.x, P.z, 80, P.x, P.z);
            const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); m.position.set(P.x, Math.max(0, terrain.height(P.x, P.z)) + 1.5, P.z); root.add(m); rings.push({ m, t: 0 }); }
          if (k > 1.3) { st.stomp = -1; st.stompHit = false; st.hop = 0; } }
        // chomp: open wide, snap shut on whatever is in front
        if (st.chomp >= 0) { st.chomp += dt; const k = st.chomp;
          Q.lid.rotation.x = k < 0.4 ? k / 0.4 * 0.95 : Math.max(0, 0.95 * (1 - (k - 0.4) / 0.12));
          if (k >= 0.52 && !st.chompHit) { st.chompHit = true; st.shake = 0.6; sound('thud', 0.8); smashAt(P.x + F.x * 60, P.z + F.z * 60, 50, P.x, P.z); }
          if (k > 0.9) { st.chomp = -1; st.chompHit = false; } }
        // spray: a long jet of Bay water
        if (st.spray >= 0) { st.spray += dt; const k = st.spray;
          if (st.chomp < 0) Q.lid.rotation.x = k < 0.25 ? k / 0.25 * 0.5 : k < 1.7 ? 0.5 : Math.max(0, 0.5 - (k - 1.7) * 2);
          if (k > 0.25 && k < 1.7) for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(dropGeo, dropMat); const sp = (Math.random() - 0.5) * 0.06;
            m.position.set(P.x + F.x * 30 * S, st.y + (Q.LEG + 8) * S, P.z + F.z * 30 * S); root.add(m);
            drops.push({ m, v: new THREE.Vector3((F.x + -F.z * sp) * 130, 6 + Math.random() * 4, (F.z + F.x * sp) * 130), t: 0 }); }
          if (k > 2) st.spray = -1; }
        // legs and body
        const sw = Math.sin(st.walk * 2) * Math.min(0.5, Math.abs(st.speed) * 0.03);
        Q.legs[0].rotation.x = sw; Q.legs[1].rotation.x = -sw; Q.body.position.y = Q.LEG + 6 + Math.abs(Math.cos(st.walk * 2)) * Math.min(2, Math.abs(st.speed) * 0.12);
        Q.body.rotation.z = Math.sin(st.walk * 2) * 0.03;
      }
      for (const e of Q.eyes) e.rotation.z = Math.sin(performance.now() / 300 + e.position.x) * 0.12;
      Q.g.position.set(P.x, st.y + (st.hop || 0), P.z); P.y = st.y;
      Q.g.rotation.y = -st.hdg;
      // falling buildings
      if (inst && falling.length) {
        const c = new THREE.Color();
        for (let n = falling.length - 1; n >= 0; n--) { const i = falling[n], b = B[i]; b.t += dt;
          if (b.t > 1.8) { b.st = 2; inst.setColorAt(i, c.copy(rubbleMat)); inst.instanceColor.needsUpdate = true; falling.splice(n, 1); }
          place(i); }
        inst.instanceMatrix.needsUpdate = true;
      }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t += dt; d.v.y -= 14 * dt; d.m.position.addScaledVector(d.v, dt);
        const p = d.m.position; if (Math.random() < 0.3) smashAt(p.x, p.z, 10, P.x, P.z, true);
        if (p.y < Math.max(0, terrain.height(p.x, p.z)) || d.t > 3) { root.remove(d.m); drops.splice(i, 1); } }
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; r.m.scale.setScalar(10 + r.t * 160); r.m.material.opacity = Math.max(0, 0.8 - r.t); if (r.t > 0.8) { root.remove(r.m); r.m.material.dispose(); rings.splice(i, 1); } }
      st.shake = Math.max(0, st.shake - dt * 1.6);
    },
    camera(cam, dt, init) {
      const F = fwd(), P = st.pos, tv = new THREE.Vector3(P.x - F.x * 150, st.y + 90, P.z - F.z * 150);
      if (init) cam.position.copy(tv); else cam.position.lerp(tv, 1 - Math.exp(-dt * 3));
      const gh = terrain.height(cam.position.x, cam.position.z) + 8; if (cam.position.y < gh) cam.position.y = gh;
      cam.lookAt(P.x + F.x * 70, st.y + 40, P.z + F.z * 70);
      if (st.shake > 0) { cam.position.x += (Math.random() - 0.5) * st.shake * 3; cam.position.y += (Math.random() - 0.5) * st.shake * 3; }
    },
  };
}
