// Brick: flight — fixed-wing physics (lift, drag, thrust, stall, ground roll) and hover physics (heli, drone).
import * as THREE from 'three';
const G = 9.81, RHO = 1.225, D2R = Math.PI / 180, TURN_HELP = 1.2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fwd = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3(), F = new THREE.Vector3(),
  tmp = new THREE.Vector3(), WUP = new THREE.Vector3(0, 1, 0), om = new THREE.Vector3(), dq = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ');

export class WingFlight {
  constructor(p) { this.p = p; this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.quat = new THREE.Quaternion(); this.rate = new THREE.Vector3(); }
  reset(s) {
    const p = this.p; this.pos.set(s.x, s.y + (s.ground ? p.gear : 0), s.z);
    this.heading = s.hdg * D2R; this.pitch = 0; this.onGround = !!s.ground; this.crashed = null; this.throttle = s.ground ? 0 : 0.7;
    eu.set(0, -this.heading, 0); this.quat.setFromEuler(eu);
    const sp = s.ground ? 0 : (s.speed || p.vref * 1.6);
    this.vel.set(Math.sin(this.heading) * sp, 0, -Math.cos(this.heading) * sp); this.rate.set(0, 0, 0);
    this.alpha = 0; this.stall = false; this.flaps = false; this.gearDown = true;
  }
  axes() { fwd.set(0, 0, -1).applyQuaternion(this.quat); up.set(0, 1, 0).applyQuaternion(this.quat); right.set(1, 0, 0).applyQuaternion(this.quat); }
  get bank() { this.axes(); return Math.asin(clamp(-right.y, -1, 1)); }
  get pitchAngle() { this.axes(); return Math.asin(clamp(fwd.y, -1, 1)); }
  get hdg() { this.axes(); return (Math.atan2(fwd.x, -fwd.z) / D2R + 360) % 360; }
  step(dt, c, terrain) {
    if (this.crashed) return;
    const p = this.p, v = this.vel; this.axes();
    this.throttle += clamp(c.throttle - this.throttle, -dt * 0.7, dt * 0.7);
    this.flaps = c.flaps;
    const V = v.length(), vf = v.dot(fwd), vu = v.dot(up), vr = v.dot(right);
    const alpha = V > 2 ? Math.atan2(-vu, vf) : 0, beta = V > 2 ? Math.atan2(vr, vf) : 0;
    const flap = c.flaps ? 1 : 0, aS = p.aStall;
    let cl = p.cl0 + p.cla * alpha + flap * p.flapCl;
    const clS = p.cl0 + p.cla * aS + flap * p.flapCl;
    if (alpha > aS) cl = clS * Math.max(0.35, 1 - (alpha - aS) * 2.5);
    if (alpha < -aS) cl = -clS * 0.8 * Math.max(0.35, 1 - (-alpha - aS) * 2.5);
    this.alpha = alpha; this.stall = alpha > aS && V > 5;
    this.gearDown = p.retract ? c.gear !== false : true;
    const qd = 0.5 * RHO * V * V, cd = p.cd0 + flap * p.flapCd + (p.retract && this.gearDown ? p.gearCd : 0) + p.k * cl * cl + (this.stall ? 0.15 : 0);
    F.set(0, -p.mass * G, 0);
    if (V > 0.5) {
      tmp.copy(v).divideScalar(V);
      const lift = tmp.clone().crossVectors(right, tmp).normalize().multiplyScalar(qd * p.S * cl);
      F.add(lift).addScaledVector(tmp, -qd * p.S * cd).addScaledVector(right, -qd * p.S * 1.6 * beta);
      this.liftUp = lift.y;
    } else this.liftUp = 0;
    const bst = c.boost ? 2.2 : 1; this.boost = !!c.boost;
    F.addScaledVector(fwd, p.tmax * bst * Math.max(this.throttle, c.boost ? 1 : 0) * Math.max(0, 1 - V / (p.vmaxT * (c.boost ? 1.8 : 1))));
    const eff = clamp(V / p.vref, 0, 1.3);
    const gh = terrain.height(this.pos.x, this.pos.z), wat = terrain.water(this.pos.x, this.pos.z);
    if (this.onGround) return this.groundStep(dt, c, F, V, eff, gh, wat, terrain);
    // rotation in the air: commanded rates plus weathervane stability
    const tp = (c.pitch * p.pitchRate - 3.5 * (alpha - 0.03)) * eff;
    let tr = c.roll * p.rollRate * Math.min(1, eff);
    if (c.assist && Math.abs(c.roll) < 0.05) tr = -1.2 * this.bank * eff;
    const ty = -(2.0 * beta + c.yaw * p.yawRate * 2.4) * Math.max(eff, 0.35); // stronger rudder, still bites when slow
    const k = Math.min(1, dt * 14);
    this.rate.x += (tp - this.rate.x) * k; this.rate.y += (ty - this.rate.y) * k; this.rate.z += (tr - this.rate.z) * k;
    om.set(this.rate.x, this.rate.y, -this.rate.z); const w = om.length();
    if (w > 1e-6) { dq.setFromAxisAngle(om.divideScalar(w), w * dt); this.quat.multiply(dq).normalize(); }
    if (c.assist && V > p.vref * 0.6 && !this.stall) {
      const bk = clamp(this.bank, -1.05, 1.05), tb = Math.tan(bk), turn = TURN_HELP * G * tb / Math.max(V, p.vref) * dt;
      if (Math.abs(turn) > 1e-7) { dq.setFromAxisAngle(WUP, -turn); this.quat.premultiply(dq).normalize(); v.applyQuaternion(dq); }
      F.y += p.mass * G * (1 / Math.cos(bk) - 1) * 0.9 * Math.min(1, eff);
      const yv = this.rate.y * 0.35 * dt; /* rudder: carry most of the nose swing into the flight path, so it turns instead of skidding */
      if (Math.abs(yv) > 1e-7) { dq.setFromAxisAngle(up, yv); v.applyQuaternion(dq); }
    }
    v.addScaledVector(F, dt / p.mass); this.pos.addScaledVector(v, dt);
    const g2 = terrain.height(this.pos.x, this.pos.z);
    if (this.pos.y - p.gear <= g2) {
      const bank = Math.abs(this.bank), pa = this.pitchAngle;
      if (wat && !p.floats) this.crashed = 'Splashdown';
      else if (!this.gearDown) this.crashed = 'Belly landing — gear was up';
      else if (v.y < -p.maxSink) this.crashed = 'Hard landing';
      else if (bank > 0.45 || pa < -0.12 || pa > 0.35) this.crashed = 'Crashed';
      if (this.crashed) { this.pos.y = g2 + p.gear; return; }
      this.onGround = true; this.pos.y = g2 + p.gear; v.y = 0;
      this.heading = this.hdg * D2R; this.pitch = Math.max(0, pa);
    }
  }
  groundStep(dt, c, F, V, eff, gh, wat, terrain) {
    const p = this.p, v = this.vel;
    if (wat && V > 1 && !p.floats) { this.crashed = 'Splashdown'; return; }
    // nose: pull to rotate, otherwise settles back on the wheels
    const lift = this.liftUp;
    this.pitch += (c.pitch > 0.05 ? c.pitch * 0.35 * eff : -0.25) * dt;
    this.pitch = clamp(this.pitch, 0, 0.21);
    const steer = (c.roll + c.yaw * 1.6) * 0.8 * (V < 12 ? 1 : 12 / V);
    this.heading += steer * dt * Math.min(1, V / 2 + 0.2);
    eu.set(this.pitch, -this.heading, 0); this.quat.setFromEuler(eu); this.axes();
    const hx = Math.sin(this.heading), hz = -Math.cos(this.heading);
    let along = v.x * hx + v.z * hz;
    const fa = F.x * hx + F.z * hz;
    let a = fa / p.mass;
    const fric = (wat ? (c.brake ? 2.0 : 0.6) : c.brake ? 4.5 : 0.25) * Math.max(0, 1 - lift / (p.mass * G));
    if (Math.abs(along) > 0.05) a -= Math.sign(along) * fric; else if (Math.abs(a) < fric) { a = 0; along = 0; }
    along = Math.max(0, along + a * dt);
    let vy = 0;
    if (F.y > 0 && this.pitch > 0.02) vy = F.y / p.mass * dt;     // lift beats weight: off we go
    v.set(hx * along, vy, hz * along);
    this.pos.addScaledVector(v, dt);
    const g2 = Math.max(0, gh);
    if (vy > 0) { this.onGround = false; this.rate.set(0, 0, 0); this.pos.y = Math.max(this.pos.y, g2 + p.gear + 0.05); }
    else this.pos.y = terrain.height(this.pos.x, this.pos.z) + p.gear;
  }
  get speed() { return this.vel.length(); }
}

export class HoverFlight {
  constructor(p) { this.p = p; this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.quat = new THREE.Quaternion(); }
  reset(s) {
    this.pos.set(s.x, s.y + (s.ground ? this.p.gear : 0), s.z); this.vel.set(0, 0, 0);
    this.heading = s.hdg * D2R; this.tp = 0; this.tr = 0; this.yr = 0; this.onGround = !!s.ground; this.crashed = null; this.throttle = 0; this.stall = false;
    this.flaps = false; this.update();
  }
  update() { eu.set(this.tp, -this.heading, -this.tr); this.quat.setFromEuler(eu); }
  get bank() { return this.tr; } get pitchAngle() { return this.tp; }
  get hdg() { return ((this.heading / D2R) % 360 + 360) % 360; }
  get speed() { return this.vel.length(); }
  step(dt, c, terrain) {
    if (this.crashed) return;
    const p = this.p, v = this.vel;
    const k = Math.min(1, dt * p.tiltRate);
    this.yr += (c.yaw * p.yawRate * 1.6 - this.yr) * Math.min(1, dt * 10);
    const spd = Math.hypot(v.x, v.z), carve = p.coord ? Math.min(1, spd / 25) : 0;
    const bankT = c.side * p.tilt + (p.coord ? clamp(this.yr * spd * 0.012, -0.5, 0.5) : 0);
    this.tp += (-c.fwd * p.tilt - this.tp) * k; this.tr += (bankT - this.tr) * k;
    this.heading += this.yr * dt;
    if (carve) { const a = this.yr * dt * carve, ca = Math.cos(a), sa = Math.sin(a), vx = v.x; v.x = vx * ca - v.z * sa; v.z = vx * sa + v.z * ca; }
    const hx = Math.sin(this.heading), hz = -Math.cos(this.heading);
    const vmax = p.vmax * (c.boost ? 2.5 : 1), drag = G * Math.tan(p.tilt) / vmax; this.boost = !!c.boost;
    const af = G * Math.tan(-this.tp), as = G * Math.tan(this.tr);
    const as2 = p.coord ? G * Math.tan(c.side * p.tilt) : as;
    const acc = p.accel * (c.boost ? 1.8 : 1), ax = ((af * hx - as2 * hz) - drag * v.x) * acc, az = ((af * hz + as2 * hx) - drag * v.z) * acc;
    v.x += ax * dt; v.z += az * dt;
    if ((p.brakes || p.settle) && Math.abs(c.fwd) < 0.05 && Math.abs(c.side) < 0.05) { const f = Math.exp(-dt * (p.brakes ? 3 : p.settle)); v.x *= f; v.z *= f; }
    const agl0 = this.pos.y - p.gear - terrain.height(this.pos.x, this.pos.z);
    const vyT = Math.max(c.climb * p.climb, c.climb < 0 ? -(0.6 + agl0 * 0.5) : -99);   // eases you down near the ground
    v.y += (vyT - v.y) * Math.min(1, dt * 4);
    this.throttle = clamp(0.55 + c.climb * 0.4 + Math.hypot(this.tp, this.tr), 0, 1);
    const gh = terrain.height(this.pos.x, this.pos.z), wat = terrain.water(this.pos.x, this.pos.z);
    if (this.onGround) { v.x *= Math.exp(-dt * 6); v.z *= Math.exp(-dt * 6); if (v.y < 0) v.y = 0; this.tp *= 0.8; this.tr *= 0.8; }
    this.pos.addScaledVector(v, dt);
    if (this.pos.y - p.gear <= gh) {
      if (!this.onGround) {
        if (wat) this.crashed = 'Splashdown';
        else if (v.y < -p.maxSink || Math.hypot(v.x, v.z) > Math.max(6, p.vmax * 0.25)) this.crashed = 'Crashed';
      }
      this.pos.y = gh + p.gear; if (v.y < 0) v.y = 0; this.onGround = !this.crashed;
    } else if (this.pos.y - p.gear > gh + 0.3) this.onGround = false;
    this.update();
  }
}
