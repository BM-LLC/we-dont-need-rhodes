// Brick: aircraft — flight numbers and simple original 3D models for each vehicle.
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
  heli: { name: 'Heli', kind: 'hover', sound: 'heli', vmax: 70, tilt: 0.38, tiltRate: 2.6, climb: 9, yawRate: 1.1, accel: 1.1, coord: true,
    gear: 1.1, maxSink: 3.5, cam: [20, 5] },
  drone: { name: 'Drone', kind: 'hover', sound: 'drone', vmax: 20, tilt: 0.6, tiltRate: 8, climb: 6, yawRate: 2.2, accel: 3, brakes: true,
    gear: 0.12, maxSink: 5, cam: [3.2, 1.1] },
};

const lam = c => new THREE.MeshLambertMaterial({ color: c });
function part(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const C = (r1, r2, h, s = 14) => new THREE.CylinderGeometry(r1, r2, h, s);

export function buildModel(key) {
  const g = new THREE.Group(), spin = [], gear = [];
  const white = lam(0xf2f2ee), red = lam(0xc8302c), dark = lam(0x22262c), glass = lam(0x2d3d52), grey = lam(0x8d939a), gold = lam(0xd9a63a);
  const wheel = (x, y, z, r = 0.28) => { const w = part(C(r, r, 0.2, 12), dark, x, y, z, g); w.rotation.z = Math.PI / 2; gear.push(w); return w; };
  if (key === 'prop' || key === 'seaplane') {
    part(B(1.15, 1.3, 4.4), white, 0, 0, -0.4, g);
    part(B(0.7, 0.8, 3.4), white, 0, 0.15, 3.2, g);
    part(B(1.12, 0.55, 1.6), glass, 0, 0.6, -1.0, g);
    part(B(1.0, 1.0, 0.8), red, 0, -0.05, -2.9, g);
    const sp = part(new THREE.ConeGeometry(0.22, 0.4, 10), grey, 0, -0.05, -3.45, g); sp.rotation.x = -Math.PI / 2;
    const prop = part(B(1.9, 0.14, 0.05), dark, 0, -0.05, -3.35, g); spin.push([prop, 'z']);
    part(B(11, 0.13, 1.5), white, 0, 0.78, -0.7, g);
    part(B(11, 0.135, 0.3), red, 0, 0.78, -1.3, g);
    for (const s of [-1, 1]) { const st = part(B(0.08, 1.6, 0.12), grey, s * 1.9, 0.0, -0.6, g); st.rotation.z = s * -0.75; }
    part(B(3.4, 0.08, 0.9), white, 0, 0.2, 4.6, g);
    part(B(0.08, 1.4, 1.1), red, 0, 0.9, 4.65, g);
    if (key === 'prop') {
      for (const s of [-1, 1]) { const l = part(B(0.08, 0.9, 0.1), grey, s * 0.9, -0.85, -0.2, g); l.rotation.z = s * 0.5; wheel(s * 1.25, -1.0, -0.2); }
      part(B(0.08, 0.7, 0.08), grey, 0, -0.85, -2.3, g); wheel(0, -1.0, -2.3, 0.22);
    } else {
      for (const s of [-1, 1]) {
        const f = part(C(0.32, 0.32, 5.6, 12), white, s * 1.3, -1.6, -0.6, g); f.rotation.x = Math.PI / 2;
        const n = part(new THREE.ConeGeometry(0.32, 0.8, 12), red, s * 1.3, -1.6, -3.8, g); n.rotation.x = -Math.PI / 2;
        for (const z of [-1.6, 0.6]) part(B(0.08, 1.0, 0.08), grey, s * 1.1, -1.0, z, g);
      }
    }
  } else if (key === 'stunt') {
    const yel = lam(0xf2c230);
    part(B(0.9, 1.0, 3.6), yel, 0, 0, -0.3, g); part(B(0.55, 0.65, 2.4), yel, 0, 0.1, 2.6, g);
    part(B(0.85, 0.45, 1.1), glass, 0, 0.6, -0.2, g);
    part(B(0.95, 0.95, 0.7), red, 0, -0.05, -2.3, g);
    const prop = part(B(1.8, 0.14, 0.05), dark, 0, -0.05, -2.72, g); spin.push([prop, 'z']);
    part(B(7.5, 0.12, 1.4), yel, 0, -0.35, -0.6, g); part(B(7.5, 0.125, 0.25), red, 0, -0.35, -1.2, g);
    part(B(2.8, 0.08, 0.8), yel, 0, 0.15, 3.6, g); part(B(0.08, 1.2, 0.9), red, 0, 0.75, 3.65, g);
    for (const s of [-1, 1]) { const l = part(B(0.08, 0.8, 0.1), grey, s * 0.6, -0.7, -1.0, g); l.rotation.z = s * 0.4; wheel(s * 0.95, -0.95, -1.0, 0.25); }
    wheel(0, -0.5, 3.6, 0.12);
  } else if (key === 'jet') {
    const f = part(C(0.95, 0.95, 12.5, 18), white, 0, 0, 0, g); f.rotation.x = Math.PI / 2;
    const n = part(new THREE.ConeGeometry(0.95, 2.6, 18), white, 0, 0, -7.55, g); n.rotation.x = -Math.PI / 2;
    const t = part(new THREE.ConeGeometry(0.95, 2.2, 18), white, 0, 0.15, 7.35, g); t.rotation.x = Math.PI / 2;
    part(B(1.3, 0.45, 1.4), glass, 0, 0.55, -6.0, g);
    part(B(1.95, 0.15, 10), lam(0x1d4f8a), 0, -0.15, 0, g);
    const wingShape = new THREE.Shape([new THREE.Vector2(0.8, -1.2), new THREE.Vector2(7.2, 2.6), new THREE.Vector2(7.2, 3.7), new THREE.Vector2(0.8, 2.4)]);
    for (const s of [-1, 1]) {
      const w = part(new THREE.ExtrudeGeometry(wingShape, { depth: 0.18, bevelEnabled: false }), white, 0, -0.5, 0, g);
      w.rotation.x = Math.PI / 2; w.scale.x = s;
      const e = part(C(0.55, 0.5, 2.8), grey, s * 1.45, 0.45, 4.5, g); e.rotation.x = Math.PI / 2;
    }
    const finShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(2.6, 0), new THREE.Vector2(3.8, 3.2), new THREE.Vector2(2.6, 3.2)]);
    const fin = part(new THREE.ExtrudeGeometry(finShape, { depth: 0.16, bevelEnabled: false }), lam(0x1d4f8a), -0.08, 0.6, 5.2, g); fin.rotation.y = -Math.PI / 2;
    part(B(5.2, 0.12, 1.2), white, 0, 3.8, 8.7, g);
    for (const s of [-1, 1]) wheel(s * 1.7, -1.5, 0.8, 0.35);
    part(B(0.12, 1.0, 0.12), grey, 0, -1.1, -4.6, g); wheel(0, -1.5, -4.6, 0.28);
  } else if (key === 'heli') {
    const body = part(new THREE.SphereGeometry(1.4, 18, 12), lam(0x2a5f9e), 0, 0.3, -0.5, g); body.scale.set(1, 1, 1.5);
    part(new THREE.SphereGeometry(1.25, 16, 10), glass, 0, 0.45, -1.7, g).scale.set(0.95, 0.85, 0.8);
    const boom = part(C(0.3, 0.18, 6.2, 10), lam(0x2a5f9e), 0, 0.6, 4.0, g); boom.rotation.x = Math.PI / 2;
    part(B(0.1, 1.5, 0.8), lam(0x2a5f9e), 0, 1.2, 7.0, g);
    part(B(2.0, 0.08, 0.5), lam(0x2a5f9e), 0, 0.6, 6.3, g);
    part(C(0.15, 0.15, 0.7, 8), grey, 0, 1.95, -0.4, g);
    const rotor = new THREE.Group(); rotor.position.set(0, 2.35, -0.4); g.add(rotor);
    part(B(10.5, 0.05, 0.32), dark, 0, 0, 0, rotor); part(B(0.32, 0.05, 10.5), dark, 0, 0, 0, rotor); spin.push([rotor, 'y']);
    const tr = new THREE.Group(); tr.position.set(0.18, 1.4, 7.1); g.add(tr);
    part(B(0.04, 1.6, 0.18), dark, 0, 0, 0, tr); spin.push([tr, 'x']);
    for (const s of [-1, 1]) { part(B(0.1, 0.1, 3.2), grey, s * 0.9, -0.95, -0.5, g); part(B(0.08, 0.8, 0.08), grey, s * 0.8, -0.6, -1.2, g); part(B(0.08, 0.8, 0.08), grey, s * 0.8, -0.6, 0.3, g); }
  } else { // drone
    part(B(0.24, 0.07, 0.3), lam(0x2a2d33), 0, 0, 0, g);
    part(B(0.1, 0.05, 0.06), gold, 0, 0.02, -0.17, g);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const arm = part(B(0.03, 0.02, 0.34), grey, x * 0.11, 0, z * 0.11, g); arm.rotation.y = Math.atan2(x, z);
      part(C(0.02, 0.02, 0.05, 8), dark, x * 0.22, 0.03, z * 0.22, g);
      const p = part(B(0.22, 0.005, 0.025), lam(0xdedede), x * 0.22, 0.06, z * 0.22, g); spin.push([p, 'y']);
    }
    part(B(0.02, 0.1, 0.02), grey, -0.08, -0.07, 0, g); part(B(0.02, 0.1, 0.02), grey, 0.08, -0.07, 0, g);
    part(B(0.2, 0.015, 0.02), grey, 0, -0.12, 0, g);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return { group: g, spin, gear };
}
