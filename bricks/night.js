// Brick: night — dims every day material, night sky with stars, dark fog. Anything with userData.glow stays bright.
import * as THREE from 'three';
const DIM = new THREE.Color(0.13, 0.15, 0.26);
export function createNight({ scene, fog }) {
  let on = false, sweepT = 0; const dimmed = new Set();
  const stars = (() => { const n = 1400, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = Math.random(), v = Math.random() * 0.92 + 0.06, th = 2 * Math.PI * u, ph = Math.acos(1 - v), r = 70000;
      p[i * 3] = r * Math.sin(ph) * Math.cos(th); p[i * 3 + 1] = r * Math.cos(ph); p[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false }); m.userData.glow = true;
    const s = new THREE.Points(g, m); s.visible = false; s.renderOrder = -1; scene.add(s); return s; })();
  const moon = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 20, 64, 64, 64);
    r.addColorStop(0, '#fffbe8'); r.addColorStop(0.42, '#f3efd8'); r.addColorStop(0.5, 'rgba(200,210,255,.25)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, fog: false, depthWrite: false, transparent: true }); m.userData.glow = true;
    const s = new THREE.Sprite(m); s.scale.setScalar(5200); s.visible = false; scene.add(s); return s; })();
  function dimOne(m) {
    if (!m || m.userData.glow || dimmed.has(m) || !m.color) return;
    m.userData.dayColor = m.color.clone(); m.color.multiply(DIM); dimmed.add(m);
  }
  function sweep() { scene.traverse(o => { if (o === stars || o === moon) return; const m = o.material; if (Array.isArray(m)) m.forEach(dimOne); else dimOne(m); }); }
  let day = null;
  return {
    get on() { return on; },
    // dome: the sky sphere (vertex colours), lights: { hemi, sun }
    set(v, { dome, hemi, sun }) {
      if (v === on) return; on = v;
      const col = dome.geometry.attributes.color;
      if (on) {
        day = { col: col.array.slice(), fog: [fog.color.clone(), fog.near, fog.far] };
        const P = dome.geometry.attributes.position, c = new THREE.Color(), lo = new THREE.Color(0x1b2440), hi = new THREE.Color(0x03040c);
        for (let i = 0; i < P.count; i++) { const t = Math.max(0, P.getY(i) / 80000); c.copy(lo).lerp(hi, Math.min(1, Math.pow(t, 0.6) * 1.3)); col.array.set([c.r, c.g, c.b], i * 3); }
        fog.color.set(0x141b30); fog.near = 2500; fog.far = 30000; sweep();
      } else {
        if (day) { col.array.set(day.col); fog.color.copy(day.fog[0]); fog.near = day.fog[1]; fog.far = day.fog[2]; }
        for (const m of dimmed) if (m.userData.dayColor) { m.color.copy(m.userData.dayColor); delete m.userData.dayColor; }
        dimmed.clear();
      }
      col.needsUpdate = true; stars.visible = moon.visible = on;
      if (hemi) hemi.intensity = on ? 0.35 : 1.6; if (sun) sun.intensity = on ? 0.25 : 2.2;
    },
    update(dt, cam) {
      if (!on) return;
      stars.position.copy(cam.position); moon.position.set(cam.position.x - 38000, cam.position.y + 30000, cam.position.z - 52000);
      const now = performance.now(); if (now - sweepT > 700) { sweepT = now; sweep(); } // new tiles and buildings stream in all the time
    },
  };
}
