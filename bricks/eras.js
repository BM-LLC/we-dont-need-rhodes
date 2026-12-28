// Brick: eras — lost places that show up as neon pins in the years they were open.
// Each spot checked against Overture address points (Dec 2026); dates from mmone.org, RI Rocks (RIHS), Wikipedia and Art in Ruins.
import * as THREE from 'three';
export const LOST = [
  { n: "Lupo's", at: '377 Westminster St', from: 1975.68, to: 1988.57, ll: [41.82140, -71.41495], h: 150, up: 1.15 }, // up: label lifted clear of The Living Room across the street,
  { n: "Lupo's", at: 'Peerless Bldg, Westminster & Union', from: 1993.52, to: 2003.93, ll: [41.82296, -71.41286], h: 120 },
  { n: "Lupo's", at: 'The Strand, 79 Washington St', from: 2003.95, to: 2017.5, ll: [41.82350, -71.41442], h: 120 },
  { n: 'The Living Room', at: '380 Westminster St', from: 1975.0, to: 1982.15, ll: [41.82119, -71.41468], h: 95 },
  { n: 'The Living Room', at: '273 Promenade St', from: 1982.25, to: 1990.75, ll: [41.82905, -71.42100], h: 110 },
  { n: 'The Living Room', at: '23 Rathbone St', from: 1994.1, to: 2008.78, ll: [41.82965, -71.42850], h: 110 },
  // Statewide lost places (Dec 24 2026): positions from two sources each, then lined up on the RIGIS photo of a year they stood
  { n: 'McCoy Stadium', at: 'Pawtucket', from: 1942.5, to: 2025.2, ll: [41.87316, -71.37004], h: 120 },
  { n: 'Apex', at: 'Pyramid store, Pawtucket', from: 1969.5, to: 2025.2, ll: [41.87511, -71.38274], h: 120 },
  { n: 'Warwick Musical Theatre', at: 'The Tent, Route 2', from: 1955.5, to: 2002.4, ll: [41.68200, -71.49819], h: 120 },
  { n: 'Crescent Park', at: 'Riverside', from: 1886.0, to: 1979.0, ll: [41.75666, -71.35945], h: 120 },
  { n: 'Narragansett Brewery', at: 'Cranston', from: 1890.0, to: 1998.8, ll: [41.80264, -71.44229], h: 120 },
  { n: 'The Outlet', at: 'Weybosset St', from: 1891.0, to: 1986.8, ll: [41.82311, -71.41081], h: 120 },
  { n: "Shepard's", at: 'Westminster St', from: 1903.0, to: 1974.9, ll: [41.82303, -71.41344], h: 120 },
  { n: 'Before the Mall', at: 'Rail lines & parking', from: 1900.0, to: 1996.5, ll: [41.82794, -71.41646], h: 120, yl: 'until 1996' },
  { n: 'Union Station Tracks', at: 'The Chinese Wall', from: 1898.0, to: 1986.5, ll: [41.82570, -71.41330], h: 120 },
  { n: "World's Widest Bridge", at: 'River covered over', from: 1904.0, to: 1984.9, ll: [41.82420, -71.40790], h: 120, yl: 'until the 80s' },
  { n: 'Old 195', at: 'Over the Providence River', from: 1964.0, to: 2011.0, ll: [41.82035, -71.40570], h: 120 },
  { n: 'RI Auditorium', at: 'North Main St', from: 1926.1, to: 1989.0, ll: [41.85048, -71.40143], h: 120 },
  { n: 'Leroy Theatre', at: 'Pawtucket', from: 1923.4, to: 1997.7, ll: [41.87992, -71.38700], h: 120 },
  { n: 'Ann & Hope', at: 'Cumberland mill', from: 1953.0, to: 2020.65, ll: [41.91245, -71.39812], h: 120 },
  { n: 'Midland Mall', at: 'Warwick', from: 1967.75, to: 1984.99, ll: [41.71970, -71.48120], h: 120 },
  { n: 'Rhode Island Mall', at: 'Warwick', from: 1985.0, to: 2015.85, ll: [41.71970, -71.48120], h: 120 },
  { n: 'Enchanted Forest', at: 'Hope Valley', from: 1972.46, to: 2005.0, ll: [41.49895, -71.72465], h: 120 },
  { n: 'Old Sakonnet Bridge', at: 'Portsmouth–Tiverton', from: 1956.0, to: 2012.73, ll: [41.63850, -71.21362], h: 120 },
  { n: 'Big Blue Bug', at: 'New England Pest Control, I-95', from: 1980.85, to: 9999, ll: [41.80700, -71.40588], h: 90 }, // put up late 1980 (Wikipedia; 44th birthday news 2024)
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
    beam.material.userData.glow = true; beam.scale.y = L.h; beam.position.y = L.h / 2; g.add(beam); // glow: stays bright in night mode
    const yrs = L.yl ? L.yl : L.to > 3000 ? `since ${Math.floor(L.from)}` : `${Math.floor(L.from)}–${String(Math.floor(L.to)).slice(2)}`;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(L.n, L.at + ' · ' + yrs), depthTest: false, sizeAttenuation: false }));
    s.material.userData.glow = true; s.scale.set(0.3, 0.094, 1); s.center.set(0.5, -(L.up || 0)); s.position.y = L.h + 4; s.renderOrder = 20; g.add(s);
    g.position.set(c.x, gy, c.z); group.add(g); return { L, g, s, x: c.x, z: c.z };
  });
  let year = null, shown = true, sight = null, last = [];
  return {
    show(v) { shown = !!v; group.visible = year != null && shown; },
    group, list: LOST,
    open(y) { return y == null ? [] : LOST.filter(L => y >= L.from && y <= L.to); },
    setYear(y) { year = y; for (const p of pins) p.g.children[0].visible = true; group.visible = y != null && shown; for (const p of pins) p.g.visible = y != null && y >= p.L.from && y <= p.L.to; },
    setScale(k) { for (const p of pins) p.s.scale.set(0.3 * k, 0.094 * k, 1); }, // smaller labels in the round sight
    // sight: null, or { h: metres the screen is tall, k: label scale, hdg: degrees } in the high sight, where labels must not pile up
    setSight(v) { sight = v; },
    update(pos) { if (year == null) return;
      if (!sight) { for (const p of pins) { const d = Math.hypot(p.x - pos.x, p.z - pos.z); p.s.visible = d < 9000; } return; }
      const r = sight.hdg * Math.PI / 180, c = Math.cos(r), s2 = Math.sin(r), D = sight.d || sight.h, W = 0.3 * sight.k * D * 1.05, H = 0.094 * sight.k * D * 1.15, kept = [];
      const on = pins.filter(p => p.g.visible).map(p => [Math.hypot(p.x - pos.x, p.z - pos.z), p]).sort((a, b) => a[0] - b[0]);
      for (const [d, p] of on) { // nearest to the cross wins; a label that would cover a nearer one hides
        let ok = d < 0.44 * Math.min(sight.h, sight.w || sight.h) - H * (1 + (p.L.up || 0)); // label wholly inside the round sight
        if (ok) for (const q of kept) { const dx = p.x - q.x, dz = p.z - q.z, du = dx * c + dz * s2, dv = dx * s2 - dz * c + ((p.L.up || 0) - (q.L.up || 0)) * H; if (Math.abs(du) < W && Math.abs(dv) < H) { ok = false; break; } }
        p.s.visible = ok; p.g.children[0].visible = ok; if (ok) kept.push(p); }
      last = kept.map(p => [p.x, p.z, W, H * (2 + 2 * (p.L.up || 0)), 0]); // generous: covers the label above the pin and the pin itself
    },
    boxes() { return sight ? last : []; }, // label boxes in the sight, so road names keep clear of them
  };
}
