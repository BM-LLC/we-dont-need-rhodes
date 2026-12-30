// Google Photorealistic 3D Tiles brick (GitHub Pages copy only).
// The key lives only in the player's own browser; nothing here stores or sends it anywhere but Google.
import * as THREE from 'three';

const GEOID = -29;        // sea level sits ~29 m below the WGS84 ellipsoid around Rhode Island
const RECENTER = 1500;    // re-anchor the tiles every 1.5 km so float precision stays good

export async function createGoogle3D({ scene, renderer, camera, geo, key, hd = true, onAttrib, onError, onReady, water }) {
  const [{ TilesRenderer }, { GLTFExtensionsPlugin, UnloadTilesPlugin }, { GoogleCloudAuthPlugin }, { DRACOLoader }] = await Promise.all([
    import('3d-tiles-renderer/three'),
    import('3d-tiles-renderer/three/plugins'),
    import('3d-tiles-renderer/core/plugins'),
    import('three/addons/loaders/DRACOLoader.js'),
  ]);

  const tiles = new TilesRenderer();
  // send the full page address to Google so a key restricted to this game's path is accepted
  const REF = { referrerPolicy: 'no-referrer-when-downgrade' };
  tiles.fetchOptions = { ...REF };
  tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: key, autoRefreshToken: true }));
  const draco = new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
  tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader: draco }));
  tiles.registerPlugin(new UnloadTilesPlugin());
  // Sharp tiles near you, softer far away. Phones get a little less detail and memory than laptops.
  const phone = matchMedia('(pointer: coarse)').matches;
  const setHD = on => { tiles.errorTarget = on ? (phone ? 7 : 5) : (phone ? 12 : 8); }; // HD: lower error = sharper tiles sooner
  setHD(hd);
  tiles.lruCache.minSize = 600; tiles.lruCache.maxSize = phone ? 1600 : 2600;
  tiles.downloadQueue.maxJobsPerOrigin = 8;
  tiles.lruCache.maxBytesSize = (phone ? 0.4 : 0.7) * 2 ** 30;

  // holder turns the tiles' local frame (X west, Z north) into ours (X east, Z south)
  const holder = new THREE.Group(); holder.rotation.y = Math.PI; holder.add(tiles.group); scene.add(holder);
  tiles.setCamera(camera); tiles.setResolutionFromRenderer(camera, renderer);

  let anchor = null, failed = false, ready = false;
  // ask Google once why it said no, so the game can show the real reason
  async function explain() {
    try {
      const r = await fetch('https://tile.googleapis.com/v1/3dtiles/root.json?key=' + encodeURIComponent(key), REF);
      if (r.ok) return 'Google answered OK on retry; try again';
      let msg = ''; try { const j = await r.json(); msg = (j.error && (j.error.message || j.error.status)) || ''; } catch (e) {}
      return `Google ${r.status}: ${msg || r.statusText || 'refused'}`.slice(0, 220);
    } catch (e) { return 'Could not reach Google (' + (e.message || 'network') + ')'; }
  }
  const m = new THREE.Matrix4();
  function recenter(x, z) {
    const { lat, lon } = geo.toLatLon(x, z);
    tiles.ellipsoid.getObjectFrame(lat * Math.PI / 180, lon * Math.PI / 180, GEOID, 0, 0, 0, m, 2 /* OBJECT_FRAME */);
    m.invert().decompose(tiles.group.position, tiles.group.quaternion, tiles.group.scale);
    // our map is Web Mercator, so match its local scale: compare 0.01 deg of longitude both ways
    const R = Math.PI / 180, e = tiles.ellipsoid;
    const p0 = e.getCartographicToPosition(lat * R, lon * R, GEOID, new THREE.Vector3());
    const p1 = e.getCartographicToPosition(lat * R, (lon + 0.01) * R, GEOID, new THREE.Vector3());
    const s = Math.abs(geo.toWorld(lat, lon + 0.01).x - geo.toWorld(lat, lon).x) / p0.distanceTo(p1);
    holder.scale.set(s, 1, s);
    holder.position.set(x, 0, z); holder.updateMatrixWorld(true);
    anchor = { x, z };
  }

  tiles.addEventListener('load-error', e => {
    const url = String(e.url || '');
    if (!ready && !failed && (url.includes('root.json') || !anchor)) { failed = true; explain().then(t => onError && onError(t)); }
  });
  tiles.addEventListener('load-root-tileset', () => { ready = true; onReady && onReady(); });
  // Colour fix: some of Google's photos have dull, blue-cast patches over land (a shadowed source photo).
  // Warm those back to the green around them. Only spots that are blue over green leaves, in a photo that is blue all around, are touched:
  // the bay (water map), bright pools and roofs, grey roads and ordinary shade stay as they are.
  const tint = { uOn: { value: 1 }, uWater: { value: water ? water.tex : null }, uWmap: { value: water ? water.map : new THREE.Vector4() } };
  const FIX_V = 'varying vec2 vGW;\n', FIX_F = `
    { vec3 s = pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2));
      float l = dot(s, vec3(.299, .587, .114)), ex = s.b - max(s.r, s.g);
      float wet = ${water ? 'texture2D(uWater, vGW * uWmap.xz + uWmap.yw).r' : '0.0'};
      vec3 av = pow(max(texture2D(map, vMapUv, 4.0).rgb, 0.0), vec3(1.0 / 2.2)); // the photo's colour around this spot
      float e = smoothstep(.05, .10, ex) * smoothstep(.05, .075, s.g - s.r) * smoothstep(.06, .09, av.b - max(av.r, av.g)) * smoothstep(.035, .065, av.g - av.r) * (1.0 - smoothstep(.5, .65, l)) * (1.0 - smoothstep(.25, .6, wet)) * uOn;
      s = mix(s, clamp(l * vec3(.9, 1.08, .74), 0.0, 1.0), e);
      diffuseColor.rgb = pow(s, vec3(2.2)); }`;
  function patch(mat) {
    if (!mat || mat.userData.gfix) return; mat.userData.gfix = true;
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, tint);
      sh.vertexShader = FIX_V + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGW = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = 'uniform float uOn; uniform sampler2D uWater; uniform vec4 uWmap; ' + FIX_V + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + FIX_F); };
    mat.customProgramCacheKey = () => 'gfix'; mat.needsUpdate = true;
  }
  tiles.addEventListener('load-model', e => { if (e.scene) e.scene.traverse(o => { if (o.isMesh) patch(o.material); }); });

  function retryFailed() { // the library's own resetFailedTiles trips on tiles not yet set up, so do it by hand
    try { const bad = []; tiles.traverse(t => { const st = t && t.internal; if (st && st.loadingState === -1) bad.push(t); }, null, false);
      for (const t of bad) { tiles.lruCache.remove(t); t.internal.loadingState = 0; } tiles.stats.failed = 0; } catch (e) {} // out of the cache, so the next update asks Google again
  }
  let at = 0, last = '', rt = 0, rWait = 3; // rt/rWait: retry tiles that failed to load (a dropped tile otherwise stays a blurry, off-colour patch)
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3(); ray.firstHitOnly = true; ray.far = 8000;
  return {
    tiles, setHD, set colorFix(v) { tint.uOn.value = v ? 1 : 0; },
    // height of Google's visible surface at (x, z), or null if nothing is loaded there yet
    groundAt(x, z) { if (failed || !holder.visible || !anchor) return null; from.set(x, 4000, z); ray.set(from, down); const h = ray.intersectObject(tiles.group, true); return h.length ? h[0].point.y : null; },
    get failed() { return failed; },
    set visible(v) { holder.visible = v; },
    update(dt, focus) {
      if (failed) return;
      if (!anchor || Math.hypot(focus.x - anchor.x, focus.z - anchor.z) > RECENTER) recenter(focus.x, focus.z);
      camera.updateMatrixWorld();
      tiles.setResolutionFromRenderer(camera, renderer);
      tiles.update();
      if (ready && (rt += dt) > rWait) { rt = 0; if (tiles.stats.failed > 0) { retryFailed(); rWait = Math.min(30, rWait * 1.5); } else rWait = 3; }
      if ((at += dt) > 1 && onAttrib) {
        at = 0;
        const txt = tiles.getAttributions().filter(a => a.type === 'string').map(a => a.value).join(' ');
        if (txt !== last) { last = txt; onAttrib(txt); }
      }
    },
    dispose() { scene.remove(holder); tiles.dispose(); draco.dispose(); },
  };
}
