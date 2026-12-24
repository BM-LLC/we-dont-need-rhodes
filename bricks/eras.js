// Brick: eras — lost places that show up as neon pins in the years they were open.
// Each spot checked against Overture address points (Dec 2026); dates from mmone.org, RI Rocks (RIHS), Wikipedia and Art in Ruins.
import * as THREE from 'three';
export const LOST = [
  { n: "Lupo's", at: '377 Westminster St', from: 1975.68, to: 1988.57, ll: [41.82140, -71.41495], h: 150, up: 1.15 }, // up: label lifted clear of The Living Room across the street,
  { n: "Lupo's", at: 'Peerless Bldg, Westminster & Union', from: 1993.0, to: 2003.93, ll: [41.82296, -71.41286], h: 120 },
  { n: "Lupo's", at: 'The Strand, 79 Washington St', from: 2003.94, to: 2017.5, ll: [41.82350, -71.41442], h: 120 },
  { n: 'The Living Room', at: '380 Westminster St', from: 1975.0, to: 1982.15, ll: [41.82119, -71.41468], h: 95 },
  { n: 'The Living Room', at: '273 Promenade St', from: 1982.25, to: 1990.75, ll: [41.82905, -71.42100], h: 110 },
  { n: 'The Living Room', at: '23 Rathbone St', from: 1994.1, to: 2008.78, ll: [41.82965, -71.42850], h: 110 },
];
export function labelTex(name, sub) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = 'rgba(16,6,40,.78)'; g.strokeStyle = '#ff2bd6'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(6, 6, 500, 148, 26); g.fill(); g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = '#ff2bd6'; g.shadowBlur = 14;
  g.font = '900 56px Orbitron, system-ui, sans-serif'; g.fillText(name.toUpperCase(), 256, 78, 470);
  g.shadowBlur = 0; g.fillStyle = '#22e3ff'; g.font = '600 30px Saira, system-ui, sans-serif'; g.fillText(sub, 256, 126, 470);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createEraPins({ scene, geo, terrain }) {
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const beamGeo = new THREE.CylinderGeometry(2.2, 2.2, 1, 8, 1, true);
  const pins = LOST.map(L => {
    const c = geo.toWorld(L.ll[0], L.ll[1]), gy = Math.max(terrain.height(c.x, c.z), 0), g = new THREE.Group();
    const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xff2bd6, transparent: true, opacity: 0.75, depthWrite: false }));
    beam.scale.y = L.h; beam.position.y = L.h / 2; g.add(beam);
    const yrs = `${Math.floor(L.from)}–${String(Math.floor(L.to)).slice(2)}`;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(L.n, L.at + ' · ' + yrs), depthTest: false, sizeAttenuation: false }));
    s.scale.set(0.3, 0.094, 1); s.center.set(0.5, -(L.up || 0)); s.position.y = L.h + 4; s.renderOrder = 20; g.add(s);
    g.position.set(c.x, gy, c.z); group.add(g); return { L, g, s, x: c.x, z: c.z };
  });
  let year = null, shown = true;
  return {
    show(v) { shown = !!v; group.visible = year != null && shown; },
    group, list: LOST,
    open(y) { return y == null ? [] : LOST.filter(L => y >= L.from && y <= L.to); },
    setYear(y) { year = y; group.visible = y != null && shown; for (const p of pins) p.g.visible = y != null && y >= p.L.from && y <= p.L.to; },
    setScale(k) { for (const p of pins) p.s.scale.set(0.3 * k, 0.094 * k, 1); }, // smaller labels in the round sight
    update(pos) { if (year == null) return; for (const p of pins) { const d = Math.hypot(p.x - pos.x, p.z - pos.z); p.s.visible = d < 9000; } },
  };
}
