// Brick: oldmap — historical aerial photos from RIGIS / URI EDC, streamed as Web Mercator tiles and draped on the terrain.
// Rhode Island only (outside RI the normal ground shows, greyed for black-and-white years).
import * as THREE from 'three';
const BASE = 'https://maps.edc.uri.edu/arcgis/rest/services/Atlas_imageryBaseMapsEarthCover/';
// [menu label, service, year as a decimal (for what was open), black and white?]
export const YEARS = [
  ['Today', null, 2026.9, false],
  ['2004', '2003_04_RIDOT', 2004.3, false],
  ['1997', '1997_RIDOT', 1997.3, true],
  ['1988', '1988_RISPP', 1988.3, true],
  ['1981', '1981_RISPP', 1981.3, true],
  ['1972', '1972_RISPP', 1972.4, true],
  ['1962', '1962_RISPP', 1962.4, true],
  ['1952', '1951_52_RISPP', 1952.0, true],
  ['1939', '1939_RISPP', 1939.4, true],
];
const COVER = [-71.93, 41.12, -71.08, 42.07]; // W S E N of the RIGIS photos
const t2lon = (x, z) => x / 2 ** z * 360 - 180;
const t2lat = (y, z) => { const n = Math.PI * (1 - 2 * y / 2 ** z); return 180 / Math.PI * Math.atan(Math.sinh(n)); };
const lon2t = (lon, z) => (lon + 180) / 360 * 2 ** z;
const lat2t = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };

export function createOldMap({ scene, geo, terrain, sea, cover = COVER, levels = null, tune = false }) {
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const loader = new THREE.TextureLoader(); loader.setCrossOrigin('anonymous');
  const live = new Map(); let flat = false, boomGray = false, svc = null, gray = 0, tAcc = 9, fails = 0, oks = 0, onFail = null;
  const grayU = { value: 0 }, snowU = { value: 0 }, patched = new WeakSet();
  const seaCol = sea && sea.material.color.clone();
  // levels: [zoom, tiles each side of you, lift above ground (m), mesh segments, only below this height (m)]
  const LV = levels || [[12, 3, 0.6, 16, 1e9], [13, 2, 0.9, 12, 25000], [14, 2, 1.2, 12, 9500], [16, 2, 1.8, 8, 700]];
  function patchTerrain() { // grey the normal ground for black-and-white years
    const m = terrain.mesh; if (!m) return;
    m.traverse(o => { const mat = o.material; if (!mat || patched.has(mat)) return; patched.add(mat);
      mat.onBeforeCompile = sh => { sh.uniforms.uGray = grayU; sh.uniforms.uSnow = snowU; sh.fragmentShader = 'uniform float uGray; uniform float uSnow;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.299,.587,.114))), uGray);\n { float l = dot(diffuseColor.rgb, vec3(.299,.587,.114)); float wet = step(diffuseColor.r + 0.06, diffuseColor.b); diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(.9,.92,.95) * (0.82 + 0.25 * l), uSnow * (1.0 - wet)); }'); };
      mat.needsUpdate = true; });
  }
  function tileMesh(z, x, y, lift, seg) {
    const lonW = t2lon(x, z), lonE = t2lon(x + 1, z), latN = t2lat(y, z), latS = t2lat(y + 1, z);
    const a = geo.toWorld(latN, lonW), b = geo.toWorld(latS, lonE);
    const g = new THREE.PlaneGeometry(1, 1, seg, seg), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { // plane is -0.5..0.5 in x/y; map onto the tile, heights from the terrain
      const u = P.getX(i) + 0.5, v = 0.5 - P.getY(i), wx = a.x + (b.x - a.x) * u, wz = a.z + (b.z - a.z) * v;
      P.setXYZ(i, wx, Math.max(terrain.height(wx, wz), 0) + lift, wz);
    }
    g.computeBoundingSphere();
    const mat = new THREE.MeshBasicMaterial({ transparent: !tune, depthWrite: !tune, depthTest: !flat, fog: true }); /* today's photos: drawn after the ground but write no depth, so roads, runways, trees and buildings still show on top */
    mat.onBeforeCompile = sh => { sh.uniforms.uGray = grayU; sh.fragmentShader = 'uniform float uGray;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.299,.587,.114))), uGray);' + (tune ? '\n { float l = dot(diffuseColor.rgb, vec3(.299,.587,.114)); diffuseColor.rgb = clamp(mix(vec3(l), diffuseColor.rgb, 1.1) * 1.08 - 0.04, 0.0, 1.0); }' : '')); };
    const m = new THREE.Mesh(g, mat); m.visible = false; m.renderOrder = z;
    const key = svc;
    let tries = 0; const url = svc.startsWith('http') ? svc.replace('{z}', z).replace('{y}', y).replace('{x}', x) : BASE + svc + '/MapServer/tile/' + z + '/' + y + '/' + x;
    const get = () => loader.load(url, t => {
      if (key !== svc || !m.parent) { t.dispose(); return; }
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; mat.map = t; mat.needsUpdate = true; m.visible = true; oks++;
    }, undefined, () => { if (key === svc && m.parent && ++tries < 3) { setTimeout(get, 1500 * tries); return; } // a dropped tile tries again instead of leaving a grey patch
      fails++; if (fails >= 6 && !oks && onFail) { onFail(); onFail = null; } });
    get();
    return m;
  }
  function drop(k) { const m = live.get(k); live.delete(k); group.remove(m); m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }
  return {
    group,
    get on() { return !!svc; },
    set(service, bw, failCb) { // service null = today
      for (const k of [...live.keys()]) drop(k);
      svc = service; group.visible = !!svc; fails = 0; oks = 0; onFail = failCb || null; tAcc = 9;
      patchTerrain(); gray = svc && bw ? 1 : 0; grayU.value = gray || (boomGray && svc) ? 1 : 0;
      if (sea && seaCol) sea.material.color.copy(gray ? new THREE.Color(0x7c8487) : seaCol);
    },
    setBoomGray(v) { boomGray = !!v; grayU.value = gray || (boomGray && svc) ? 1 : 0; }, // color photo years look black and white in Boomer Vision
    setFlat(v) { flat = !!v; for (const m of live.values()) m.material.depthTest = !flat; }, // high sight: photos lie over the ground, finer zoom on top
    setSnow(v) { patchTerrain(); snowU.value = v ? 1 : 0; }, // Blizzard of '78: snow on the ground (not on water)
    update(dt, pos, agl) {
      if (!svc || (tAcc += dt) < 0.4) return; tAcc = 0;
      const { lat, lon } = geo.toLatLon(pos.x, pos.z), want = new Set();
      for (const [z, r, lift, seg, maxAgl] of LV) {
        if (agl > maxAgl) continue;
        const cx = Math.floor(lon2t(lon, z)), cy = Math.floor(lat2t(lat, z));
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          const x = cx + dx, y = cy + dy;
          if (t2lon(x + 1, z) < cover[0] || t2lon(x, z) > cover[2] || t2lat(y, z) < cover[1] || t2lat(y + 1, z) > cover[3]) continue;
          const k = z + '/' + x + '/' + y; want.add(k);
          if (!live.has(k)) { const m = tileMesh(z, x, y, lift, seg); live.set(k, m); group.add(m); }
        }
      }
      for (const k of [...live.keys()]) if (!want.has(k)) drop(k);
    },
  };
}
