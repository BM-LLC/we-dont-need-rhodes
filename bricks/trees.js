// Brick: trees — instanced trees around you, placed where the satellite image shows woods.
import * as THREE from 'three';
export async function createTrees({ scene, terrain, geo, url, max = 14000 }) {
  let mask;
  try {
    const blob = await (await fetch(url)).blob();
    const img = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); mask = g.getImageData(0, 0, img.width, img.height);
  } catch (e) { return { update() {} }; }
  const crown = new THREE.ConeGeometry(4.2, 11, 7); crown.translate(0, 9.5, 0);
  const ball = new THREE.IcosahedronGeometry(5, 0); ball.translate(0, 8, 0);
  const trunk = new THREE.CylinderGeometry(0.5, 0.6, 5, 5); trunk.translate(0, 2.5, 0);
  const paint = (geo, r, g, b) => { const n = geo.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([r, g, b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
  const merge = (a, b) => { // tiny merge for two non-indexed-or-indexed geometries
    const A = a.toNonIndexed(), Bn = b.toNonIndexed(), g = new THREE.BufferGeometry();
    for (const k of ['position', 'color']) { const x = A.attributes[k].array, y = Bn.attributes[k].array, z = new Float32Array(x.length + y.length); z.set(x); z.set(y, x.length); g.setAttribute(k, new THREE.BufferAttribute(z, 3)); }
    return g;
  };
  const pine = merge(paint(crown, 1, 1, 1), paint(trunk.clone(), 0.45, 0.32, 0.22));
  const leafy = merge(paint(ball, 1, 1, 1), paint(trunk.clone(), 0.45, 0.32, 0.22));
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const meshes = [pine, leafy].map(g => { const m = new THREE.InstancedMesh(g, mat, max / 2); m.count = 0; m.frustumCulled = false; scene.add(m); return m; });
  const W = mask.width, H = mask.height, d = mask.data, cellM = geo.width / W;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  let lastX = 1e9, lastZ = 1e9;
  const rnd = k => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
  function rebuild(cx, cz) {
    const R = 1800, i0 = Math.floor((cx - R) / cellM + W / 2), i1 = Math.floor((cx + R) / cellM + W / 2), j0 = Math.floor((cz - R) / cellM + H / 2), j1 = Math.floor((cz + R) / cellM + H / 2);
    const n = [0, 0];
    for (let j = Math.max(0, j0); j <= Math.min(H - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(W - 1, i1); i++) {
      const v = d[(j * W + i) * 4]; if (v < 50) continue;
      const per = v > 200 ? 3 : v > 140 ? 2 : 1;
      for (let k = 0; k < per; k++) {
        const key = j * W * 4 + i * 4 + k, kind = rnd(key * 3.1) < (v > 200 ? 0.45 : 0.12) ? 0 : 1;
        if (n[kind] >= max / 2) continue;
        const x = (i - W / 2 + rnd(key) ) * cellM, z = (j - H / 2 + rnd(key + 0.5)) * cellM;
        if ((x - cx) ** 2 + (z - cz) ** 2 > R * R || terrain.water(x, z)) continue;
        const sc = 0.7 + rnd(key + 0.9) * 0.7;
        p.set(x, terrain.height(x, z) - 0.3, z); q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rnd(key + 2) * 6.28); s.set(sc, sc * (0.85 + rnd(key + 3) * 0.4), sc);
        m4.compose(p, q, s); meshes[kind].setMatrixAt(n[kind], m4);
        col.setRGB(0.22 + rnd(key + 4) * 0.1, 0.36 + rnd(key + 5) * 0.14, 0.18 + rnd(key + 6) * 0.06); meshes[kind].setColorAt(n[kind], col);
        n[kind]++;
      }
    }
    meshes.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }
  return {
    update(pos, agl) {
      const show = agl < 1400; meshes.forEach(m => (m.visible = show)); if (!show) return;
      if (Math.hypot(pos.x - lastX, pos.z - lastZ) > 350) { lastX = pos.x; lastZ = pos.z; rebuild(pos.x, pos.z); }
    },
  };
}
