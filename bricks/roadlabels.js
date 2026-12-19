// Brick: roadlabels — see-through name tags for main roads (I-95, RI 10, Broad Street…) that fade in
// when you fly low and fade out as you climb. Names and routes come from the map data (Overture/OSM).
import * as THREE from 'three';

export function createRoadLabels({ scene, data, terrain }) {
  const T = data.t, A = data.a, CELL = 2000, grid = new Map();
  for (const a of A) { const k = `${Math.floor(a[1] / CELL)},${Math.floor(a[2] / CELL)}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(a); }
  const tex = new Map();
  function texFor(i) {
    if (tex.has(i)) return tex.get(i);
    const s = T[i], c = document.createElement('canvas'), x = c.getContext('2d'), fs = 44;
    x.font = `700 ${fs}px Saira, "Saira Condensed", Arial, sans-serif`; const w = Math.ceil(x.measureText(s).width) + 44;
    c.width = w; c.height = 72; x.font = `700 ${fs}px Saira, "Saira Condensed", Arial, sans-serif`;
    x.fillStyle = 'rgba(14,10,34,0.62)'; x.beginPath(); if (x.roundRect) x.roundRect(2, 2, w - 4, 68, 34); else x.rect(2, 2, w - 4, 68); x.fill();
    x.strokeStyle = 'rgba(77,224,255,0.7)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, 38);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { aspect: w / 72 }; tex.set(i, t); return t;
  }
  const pool = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, opacity: 0 }));
    m.renderOrder = 10; m.visible = false; scene.add(m); pool.push(m);
  }
  let fade = 0, tAcc = 1, last = [];
  return {
    dbg() { return { fade, n: last.length, vis: pool.filter(m => m.visible).length, first: last[0] && [Math.round(last[0][0]), T[last[0][1][0]]], p0: pool[0].position.toArray().map(Math.round), op: pool[0].material.opacity, w: pool[0].material.map && pool[0].material.map.image.width, sc: pool[0].scale.toArray(), par: !!pool[0].parent }; },
    // pos: camera or craft position; agl: height above the ground in metres
    update(dt, pos, agl, on = true) {
      const want = on && agl < 350 ? Math.min(1, (350 - agl) / 150) : 0;
      fade += (want - fade) * Math.min(1, dt * 3);
      if ((tAcc += dt) > 0.3 && fade > 0.01) {
        tAcc = 0; const R = 1600, cx = Math.floor(pos.x / CELL), cz = Math.floor(pos.z / CELL), near = [];
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const a of grid.get(`${cx + i},${cz + j}`) || []) {
          const d = Math.hypot(a[1] - pos.x, a[2] - pos.z); if (d < R) near.push([d, a]); }
        near.sort((p, q) => p[0] - q[0]); last = near.slice(0, pool.length);
      }
      pool.forEach((m, k) => {
        const e = last[k]; if (!e || fade < 0.01) { m.visible = false; return; }
        const [d, a] = e, t = texFor(a[0]);
        if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; }
        m.position.set(a[1], (terrain ? Math.max(0, terrain.height(a[1], a[2])) : 0) + 8, a[2]);
        const h = 0.06; m.scale.set(h * t.userData.aspect, h, 1);
        m.material.opacity = fade * Math.max(0, Math.min(1, (1600 - d) / 400)) * 0.9; m.visible = true;
      });
    },
  };
}
