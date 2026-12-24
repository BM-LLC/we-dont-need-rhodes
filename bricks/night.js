// Brick: night — darkens the whole picture evenly (one pass over the finished frame, so tiles that stream in are dark
// from their first frame), night sky with stars, dark fog. Anything whose material has userData.glow is drawn bright on top.
import * as THREE from 'three';
const DIM = new THREE.Color(0.13, 0.15, 0.26);
export function createNight({ scene, fog }) {
  let on = false, sweepT = 0;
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
  // the darkening pass: one quad over the frame, multiplied in. DIM in display terms (the frame is already sRGB).
  const OV = [0.13, 0.15, 0.26].map(v => Math.pow(v, 1 / 2.2));
  const ovMat = new THREE.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `void main(){ gl_FragColor = vec4(${OV.map(v => v.toFixed(4)).join(', ')}, 1.0); }`,
    blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthTest: false, depthWrite: false });
  const ovScene = new THREE.Scene(), ovCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const ovMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ovMat); ovMesh.frustumCulled = false; ovScene.add(ovMesh);
  const GLOW = 1, lifted = new Map(); // glow objects move to their own layer, drawn after the darkening
  const isGlow = m => Array.isArray(m) ? m.length > 0 && m.every(x => x && x.userData.glow) : !!(m && m.userData.glow);
  function sweep() {
    scene.traverse(o => { if (!o.material) return; const g = isGlow(o.material), was = lifted.has(o);
      if (g && !was) { lifted.set(o, o.layers.mask); o.layers.set(GLOW); } else if (!g && was) { o.layers.mask = lifted.get(o); lifted.delete(o); } });
  }
  function unlift() { for (const [o, mask] of lifted) o.layers.mask = mask; lifted.clear(); }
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
        { const t = new THREE.Color(0x141b30), d = t.getRGB(new THREE.Color(), THREE.SRGBColorSpace); fog.color.setRGB(Math.min(1, d.r / OV[0]), Math.min(1, d.g / OV[1]), Math.min(1, d.b / OV[2]), THREE.SRGBColorSpace); } fog.near = 2500; fog.far = 30000; sweep();
      } else {
        if (day) { col.array.set(day.col); fog.color.copy(day.fog[0]); fog.near = day.fog[1]; fog.far = day.fog[2]; }
        unlift();
      }
      col.needsUpdate = true; stars.visible = moon.visible = on;
      if (hemi) hemi.intensity = on ? 0.35 : 1.6; if (sun) sun.intensity = on ? 0.25 : 2.2;
    },
    update(dt, cam) {
      if (!on) return;
      stars.position.copy(cam.position); moon.position.set(cam.position.x - 38000, cam.position.y + 30000, cam.position.z - 52000);
      const now = performance.now(); if (now - sweepT > 700) { sweepT = now; sweep(); } // only for glowing things that appear; new map tiles are darkened by the pass
    },
    // draw a night frame: the scene (minus glow), the darkening, then the glowing things on top
    render(renderer, cam) {
      const ac = renderer.autoClear, mask = cam.layers.mask;
      cam.layers.set(0); renderer.render(scene, cam);
      renderer.autoClear = false; renderer.render(ovScene, ovCam);
      cam.layers.set(GLOW); renderer.render(scene, cam);
      cam.layers.mask = mask; renderer.autoClear = ac;
    },
  };
}
