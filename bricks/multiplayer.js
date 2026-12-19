// Brick: multiplayer — everyone with the page open shares their aircraft through the page's live room.
import * as THREE from 'three';
export function createMultiplayer({ scene, buildModel, vehicles, onCount }) {
  let room = null, last = 0;
  const others = new Map(); // peer -> { v, model, pos, quat, tPos, tQuat, tag }
  const tagBox = document.getElementById('tags');
  function attach(r) {
    room = r;
    room.onPeers(ch => {
      for (const p of ch.left) drop(p.peer);
      for (const p of [...ch.joined, ...ch.updated]) if (!p.sameTab) upsert(p);
      onCount(ch.peers.filter(p => p.kind === 'viewer').length);
    }, () => { if (room === r) room = null; for (const k of [...others.keys()]) drop(k); });
  }
  (async () => { // the Claude page has a live room; elsewhere use Host/Join (netroom brick)
    let r = null; try { r = await window.claude?.use?.('room'); } catch (e) { r = null; }
    if (r) attach(r);
  })();
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
  function upsert(p) {
    const s = p.presence || {};
    if (!s.f || !Array.isArray(s.p) || !vehicles[s.v]) { drop(p.peer); return; }
    let o = others.get(p.peer);
    if (!o || o.v !== s.v) {
      drop(p.peer);
      const m = buildModel(s.v); scene.add(m.group);
      const tag = document.createElement('div'); tag.className = 'tag'; tagBox.appendChild(tag);
      o = { v: s.v, model: m, pos: new THREE.Vector3(num(s.p[0]), num(s.p[1]), num(s.p[2])), quat: new THREE.Quaternion(), tPos: new THREE.Vector3(), tQuat: new THREE.Quaternion(), tag };
      others.set(p.peer, o);
    }
    o.tPos.set(num(s.p[0]), num(s.p[1]), num(s.p[2]));
    if (Array.isArray(s.q)) o.tQuat.set(num(s.q[0]), num(s.q[1]), num(s.q[2]), num(s.q[3]) || 1).normalize();
    o.tag.textContent = String(s.n || 'Pilot').slice(0, 16);
    for (const w of o.model.gear) w.visible = s.g !== false;
  }
  function drop(peer) { const o = others.get(peer); if (!o) return; scene.remove(o.model.group); o.tag.remove(); others.delete(peer); }
  const v = new THREE.Vector3();
  return {
    send(state) { if (!room) return; const t = performance.now(); if (t - last < 90) return; last = t;
      const r = x => Math.round(x * 10) / 10; room.presence({ f: 1, n: state.n, v: state.v, g: state.g, p: state.p.map(r), q: state.q.map(x => Math.round(x * 1e4) / 1e4) }).catch(() => {}); },
    idle() { if (room) room.presence({ f: 0 }).catch(() => {}); },
    update(dt, cam, w, h) {
      for (const o of others.values()) {
        o.pos.lerp(o.tPos, 1 - Math.exp(-dt * 8)); o.quat.slerp(o.tQuat, 1 - Math.exp(-dt * 8));
        o.model.group.position.copy(o.pos); o.model.group.quaternion.copy(o.quat);
        for (const [m, ax] of o.model.spin) m.rotation[ax] += 60 * dt;
        const d = cam.position.distanceTo(o.pos); v.copy(o.pos).project(cam);
        const show = d < 3000 && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
        o.tag.style.display = show ? 'block' : 'none';
        if (show) o.tag.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h - 14}px) translate(-50%,-100%)`;
      }
    },
    others: () => [...others.values()],
    attach, detach() { const r = room; room = null; for (const k of [...others.keys()]) drop(k); return r; },
  };
}
