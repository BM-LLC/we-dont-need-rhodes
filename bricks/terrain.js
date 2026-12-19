// Brick: terrain — heightfield from the baked height.png, flattened airfields, one textured mesh.
import * as THREE from 'three';

async function loadImageData(url) {
  const blob = await (await fetch(url)).blob();
  const img = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, img.width, img.height);
}

export async function createTerrain({ geo, meta, heightUrl, waterUrl, tileUrls, split, dec = 2 }) {
  const id = await loadImageData(heightUrl);
  const wmask = waterUrl ? await loadImageData(waterUrl) : null;
  const gw0 = id.width, gh0 = id.height, d = id.data;
  const step = meta.gridStep * dec;                 // full-res pixels between mesh vertices
  const gw = Math.floor((gw0 - 1) / dec) + 1, gh = Math.floor((gh0 - 1) / dec) + 1;
  const raw = new Float32Array(gw * gh), H = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = ((j * dec) * gw0 + i * dec) * 4;
    raw[j * gw + i] = d[k] * 256 + d[k + 1] + d[k + 2] / 256 - 32768;
  }
  const sp = step * geo.mpp;                        // metres between vertices
  const x0 = -geo.fw / 2 * geo.mpp, z0 = -geo.fh / 2 * geo.mpp;
  const zones = [], tiles = [];

  function rawAt(x, z) {
    const gx = Math.min(gw - 1.001, Math.max(0, (x - x0) / sp)), gz = Math.min(gh - 1.001, Math.max(0, (z - z0) / sp));
    const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * gw + i;
    return (raw[k] * (1 - fx) + raw[k + 1] * fx) * (1 - fz) + (raw[k + gw] * (1 - fx) + raw[k + gw + 1] * fx) * fz;
  }
  // flat pad for a runway: centre, unit dir, half length/width in metres
  function rawMean(cx, cz, dx, dz, hl) {
    let s = 0, n = 0;
    for (let t = -1; t <= 1; t += 0.25) { s += Math.max(0, rawAt(cx + dx * hl * t, cz + dz * hl * t)); n++; }
    return s / n;
  }
  // one flat pad per runway; runways of one airport share one elevation so crossing runways meet flush
  function addFlat(cx, cz, dx, dz, hl, hw, margin = 260, blend = 300, elev = null) {
    const z = { cx, cz, dx, dz, hl: hl + margin, hw: hw + margin, rl: hl + 8, rw: hw + 8, blend, elev: elev ?? rawMean(cx, cz, dx, dz, hl) };
    zones.push(z); return z.elev;
  }
  function zoneWeight(x, z) {
    let best = null, w = 0;
    for (const q of zones) {
      const rx = x - q.cx, rz = z - q.cz;
      const a = Math.abs(rx * q.dx + rz * q.dz) - q.hl, b = Math.abs(-rx * q.dz + rz * q.dx) - q.hw;
      const out = Math.max(a, b, 0);
      if (out < q.blend) { const ww = 1 - out / q.blend; if (ww > w) { w = ww; best = q; } }
    }
    return [w, best];
  }

  let mesh;
  async function build() {
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const x = x0 + i * sp, z = z0 + j * sp, k = j * gw + i;
      let h = Math.max(0, raw[k]);
      const [w, q] = zoneWeight(x, z);
      if (q) { const s = w * w * (3 - 2 * w); h = h * (1 - s) + q.elev * s; }
      H[k] = h;
    }
    // one mesh per texture tile; tiles split on a vertex line so the seams match exactly
    const ci = split[0] / step, rj = split[1] / step, group = new THREE.Group();
    const texs = await Promise.all(tileUrls.map(async u => {
      const t = new THREE.TextureLoader().load(URL.createObjectURL(await (await fetch(u)).blob()));
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    }));
    const ranges = [[0, ci], [ci, gw - 1]], rranges = [[0, rj], [rj, gh - 1]];
    for (let ti = 0; ti < 2; ti++) for (let tj = 0; tj < 2; tj++) {
      const [i0, i1] = ranges[tj], [j0, j1] = rranges[ti], nw = i1 - i0 + 1, nh = j1 - j0 + 1;
      const fx0 = i0 * step, fx1 = tj ? geo.fw : i1 * step, fy0 = j0 * step, fy1 = ti ? geo.fh : j1 * step;
      const pos = new Float32Array(nw * nh * 3), uv = new Float32Array(nw * nh * 2);
      for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) {
        const gi = i0 + i, gj = j0 + j, k = j * nw + i, h = H[gj * gw + gi];
        pos[k * 3] = x0 + gi * sp; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z0 + gj * sp;
        uv[k * 2] = (gi * step - fx0) / (fx1 - fx0); uv[k * 2 + 1] = 1 - (gj * step - fy0) / (fy1 - fy0);
      }
      const idx = new Uint32Array((nw - 1) * (nh - 1) * 6); let n = 0;
      for (let j = 0; j < nh - 1; j++) for (let i = 0; i < nw - 1; i++) {
        const a = j * nw + i, b = a + 1, c = a + nw, e = c + 1;
        idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = e;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
      const tex = texs[ti * 2 + tj];
      tiles.push({ tex, x0: (fx0 - geo.fw / 2) * geo.mpp, x1: (fx1 - geo.fw / 2) * geo.mpp, z0: (fy0 - geo.fh / 2) * geo.mpp, z1: (fy1 - geo.fh / 2) * geo.mpp });
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      group.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex })));
    }
    mesh = group;
    return mesh;
  }

  // physics height: same surface as the mesh triangles
  function height(x, z) {
    for (const q of zones) { // on a runway: exactly the runway surface
      const rx = x - q.cx, rz = z - q.cz;
      if (Math.abs(rx * q.dx + rz * q.dz) <= q.rl && Math.abs(-rx * q.dz + rz * q.dx) <= q.rw) return q.elev + 0.15;
    }
    const gx = (x - x0) / sp, gz = (z - z0) / sp;
    if (gx < 0 || gz < 0 || gx >= gw - 1 || gz >= gh - 1) return 0;
    const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, a = j * gw + i;
    if (fx + fz <= 1) return H[a] + (H[a + 1] - H[a]) * fx + (H[a + gw] - H[a]) * fz;
    const e = a + gw + 1;
    return H[e] + (H[a + gw] - H[e]) * (1 - fx) + (H[a + 1] - H[e]) * (1 - fz);
  }
  function water(x, z) {
    if (zoneWeight(x, z)[0] > 0.5) return false;
    if (!wmask) return rawAt(x, z) < 0.2;
    const i = Math.round(x / geo.mpp / meta.gridStep + (geo.fw / 2) / meta.gridStep), j = Math.round(z / geo.mpp / meta.gridStep + (geo.fh / 2) / meta.gridStep);
    if (i < 0 || j < 0 || i >= wmask.width || j >= wmask.height) return true;
    return wmask.data[(j * wmask.width + i) * 4] > 127;
  }
  return { tiles, addFlat, rawMean, build, height, water, rawAt, get mesh() { return mesh; } };
}
