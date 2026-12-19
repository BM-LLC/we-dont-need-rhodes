// Brick: geo — lat/lon <-> world metres (x east, z south, y up) on the baked map.
export function makeGeo(meta) {
  const Z2 = 256 * 2 ** meta.z;
  const [ox, oy] = meta.originPx, [fw, fh] = meta.fullSize, mpp = meta.mpp;
  const px = lon => (lon + 180) / 360 * Z2 - ox;
  const py = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Z2 - oy; };
  const geo = {
    mpp, fw, fh, width: fw * mpp, depth: fh * mpp,
    toWorld(lat, lon) { return { x: (px(lon) - fw / 2) * mpp, z: (py(lat) - fh / 2) * mpp }; },
    toLatLon(x, z) {
      const X = x / mpp + fw / 2 + ox, Y = z / mpp + fh / 2 + oy;
      const lon = X / Z2 * 360 - 180, n = Math.PI - 2 * Math.PI * Y / Z2;
      return { lat: 180 / Math.PI * Math.atan(Math.sinh(n)), lon };
    },
    // unit vector for a true heading in degrees
    dir(hdg) { const r = hdg * Math.PI / 180; return { x: Math.sin(r), z: -Math.cos(r) }; },
    // fraction across the map (0..1) for minimaps
    frac(x, z) { return { u: x / (fw * mpp) + 0.5, v: z / (fh * mpp) + 0.5 }; },
  };
  return geo;
}
