// Brick: geocode — turn a typed address or place into a spot on our map.
// Tries free OpenStreetMap search first (Nominatim, then Photon), limited to the map's area; if the page can't
// reach them, falls back to our own data: town names, landmarks, airports and street names baked into the map.
export function createGeocoder({ meta, geo, towns = [], places = [], streets = null }) {
  const W = meta.west, E = meta.east, S = meta.south, N = meta.north;
  const inside = (la, lo) => la >= S && la <= N && lo >= W && lo <= E;
  const norm = s => (' ' + String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ') + ' ')
    .replace(/ street /g, ' st ').replace(/ avenue /g, ' ave ').replace(/ road /g, ' rd ').replace(/ drive /g, ' dr ').replace(/ boulevard /g, ' blvd ')
    .replace(/ lane /g, ' ln ').replace(/ place /g, ' pl ').replace(/ court /g, ' ct ').replace(/ parkway /g, ' pkwy ').replace(/ highway /g, ' hwy ')
    .replace(/ north /g, ' n ').replace(/ south /g, ' s ').replace(/ east /g, ' e ').replace(/ west /g, ' w ')
    .replace(/ (rhode island|ri|massachusetts|ma|connecticut|ct|usa|us) /g, ' ').replace(/ +/g, ' ');
  // town centroids from their outlines (world coords)
  const T = towns.map(t => { // area-weighted centre of the town's biggest piece
    let best = null;
    for (const ring of t.r || []) { let A = 0, cx = 0, cz = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [x1, z1] = ring[j], [x2, z2] = ring[i], c = x1 * z2 - x2 * z1; A += c; cx += (x1 + x2) * c; cz += (z1 + z2) * c; }
      if (A && (!best || Math.abs(A) > Math.abs(best.A))) best = { A, x: cx / (3 * A), z: cz / (3 * A) }; }
    return { name: t.n, st: t.s, key: norm(t.n), x: best ? best.x : 0, z: best ? best.z : 0 }; });
  const P = places.map(p => ({ ...p, key: norm(p.name) }));
  // street name -> anchor points
  const ST = new Map();
  if (streets) streets.a.forEach(a => { if (a[5]) return; const k = norm(streets.t[a[0]]); if (!ST.has(k)) ST.set(k, { name: streets.t[a[0]], pts: [] }); ST.get(k).pts.push([a[1], a[2]]); });
  const shortOf = d => d.split(',').slice(0, 3).map(s => s.trim()).filter(s => !/^\d{5}$/.test(s) && !/County$/.test(s)).slice(0, 2).join(', ');

  async function online(q) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
    try {
      const u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=us&bounded=1'
        + `&viewbox=${W},${N},${E},${S}&q=` + encodeURIComponent(q);
      const r = await fetch(u, { signal: ctl.signal, headers: { 'Accept-Language': 'en' } });
      if (r.ok) { const j = await r.json(); for (const h of j) { const la = +h.lat, lo = +h.lon; if (inside(la, lo)) return { lat: la, lon: lo, label: shortOf(h.display_name), src: 'osm' }; } return { none: true }; }
    } catch (e) {} finally { clearTimeout(to); }
    const ctl2 = new AbortController(), to2 = setTimeout(() => ctl2.abort(), 6000);
    try {
      const r = await fetch(`https://photon.komoot.io/api/?limit=5&bbox=${W},${S},${E},${N}&q=` + encodeURIComponent(q), { signal: ctl2.signal });
      if (r.ok) { const j = await r.json(); for (const f of j.features || []) { const [lo, la] = f.geometry.coordinates, p = f.properties || {};
        if (inside(la, lo)) return { lat: la, lon: lo, label: [p.housenumber ? p.housenumber + ' ' + (p.street || '') : p.name || p.street, p.city || p.county].filter(Boolean).join(', '), src: 'osm' }; }
        return { none: true }; }
    } catch (e) {} finally { clearTimeout(to2); }
    return null; // couldn't reach either service
  }

  function local(q) {
    const k = norm(q);
    const town = T.filter(t => k.includes(t.key)).sort((a, b) => b.key.length - a.key.length)[0];
    const place = P.filter(p => k.includes(p.key)).sort((a, b) => b.key.length - a.key.length)[0]
      || P.filter(p => k.length > 5 && p.key.includes(k)).sort((a, b) => a.key.length - b.key.length)[0];
    if (place && (!town || place.key.length >= town.key.length)) return { lat: place.lat, lon: place.lon, label: place.name, src: 'map' };
    let best = null;
    for (const [sk, s] of ST) { if (sk.length < 5 || !k.includes(sk)) continue; if (!best || sk.length > best.sk.length) best = { sk, s }; }
    if (best) {
      let pts = best.s.pts;
      if (town) pts = pts.slice().sort((a, b) => Math.hypot(a[0] - town.x, a[1] - town.z) - Math.hypot(b[0] - town.x, b[1] - town.z));
      const [x, z] = pts[0], ll = geo.toLatLon(x, z);
      const oneSpot = pts.every(p => Math.hypot(p[0] - x, p[1] - z) < 3000); // with no town given, only a street that exists in one place
      if (town ? Math.hypot(x - town.x, z - town.z) < 8000 : oneSpot) return { lat: ll.lat, lon: ll.lon, label: best.s.name.replace(/\b\w+/g, w => w[0] + w.slice(1).toLowerCase()) + (town ? ', ' + town.name : ''), src: 'map', approx: true };
    }
    if (town) { const ll = geo.toLatLon(town.x, town.z); return { lat: ll.lat, lon: ll.lon, label: town.name, src: 'map', approx: true }; }
    return null;
  }

  return {
    inside,
    async find(q) {
      q = String(q || '').trim(); if (q.length < 2) return null;
      const m = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/); // "41.82, -71.41"
      if (m) { const la = +m[1], lo = +m[2]; return inside(la, lo) ? { lat: la, lon: lo, label: `${la.toFixed(4)}, ${lo.toFixed(4)}`, src: 'gps' } : { outside: true }; }
      const on = await online(q);
      if (on && !on.none) return on;
      const lo = local(q); if (lo) return lo;
      return on && on.none ? { none: true } : null;
    },
    local,
  };
}
