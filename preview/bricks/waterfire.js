// Brick: waterfire — the WaterFire braziers on Providence's rivers, lit in night mode.
// 86 bowls, as in a full lighting: 8 leading to Providence Place, a ring of 22 in the Waterplace basin, then down the
// Woonasquatucket, up the Moshassuck past Steeple St and down the Providence River to the Van Leesten footbridge.
// River lines: OpenStreetMap via Overture. Ends and count: waterfire.org, Wikipedia, LocalWiki. Even spacing is ours.
import * as THREE from 'three';
export const WATERFIRE_AT = [41.82690, -71.41380]; // Waterplace basin
const PTS = [[41.827102, -71.414395], [41.827125, -71.414634], [41.827147, -71.414874], [41.82717, -71.415113], [41.827193, -71.415352], [41.827215, -71.415591], [41.827238, -71.41583], [41.827267, -71.416068], [41.8269, -71.413378], [41.826989, -71.413395], [41.827071, -71.413445], [41.827139, -71.413524], [41.827188, -71.413625], [41.827213, -71.41374], [41.827213, -71.41386], [41.827188, -71.413975], [41.827139, -71.414076], [41.827071, -71.414155], [41.826989, -71.414205], [41.8269, -71.414222], [41.826811, -71.414205], [41.826729, -71.414155], [41.826661, -71.414076], [41.826612, -71.413975], [41.826587, -71.41386], [41.826587, -71.41374], [41.826612, -71.413625], [41.826661, -71.413524], [41.826729, -71.413445], [41.826811, -71.413395], [41.826818, -71.413332], [41.826891, -71.413122], [41.826963, -71.412912], [41.82703, -71.412698], [41.82708, -71.412477], [41.82712, -71.412252], [41.827151, -71.412024], [41.827168, -71.411793], [41.827166, -71.411562], [41.827151, -71.411332], [41.827127, -71.411102], [41.827086, -71.410877], [41.827027, -71.41066], [41.826933, -71.410466], [41.826821, -71.410291], [41.826692, -71.410136], [41.826934, -71.41], [41.827055, -71.410087], [41.827177, -71.410173], [41.8273, -71.410254], [41.827424, -71.410332], [41.827549, -71.410411], [41.827673, -71.41049], [41.827797, -71.410568], [41.826461, -71.409727], [41.826282, -71.409541], [41.826108, -71.409347], [41.825936, -71.409148], [41.82577, -71.408943], [41.82559, -71.408757], [41.825397, -71.408598], [41.825194, -71.408463], [41.824986, -71.408341], [41.824777, -71.408222], [41.824568, -71.408104], [41.824359, -71.407985], [41.82415, -71.407867], [41.823945, -71.407737], [41.823741, -71.407604], [41.823538, -71.407467], [41.823336, -71.407331], [41.823133, -71.407194], [41.82293, -71.407058], [41.822727, -71.406922], [41.822524, -71.406785], [41.822322, -71.406649], [41.822119, -71.406512], [41.821916, -71.406376], [41.821713, -71.406239], [41.82151, -71.406103], [41.821308, -71.405967], [41.821105, -71.40583], [41.820902, -71.405694], [41.820699, -71.405557], [41.820495, -71.405426], [41.82029, -71.405295]];
function glowTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, inner); r.addColorStop(0.35, outer); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function flameTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 100, 2, 32, 80, 60); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.25, 'rgba(255,190,70,.95)'); r.addColorStop(0.6, 'rgba(255,90,20,.6)'); r.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = r; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(58, 60, 60, 110, 32, 124); g.bezierCurveTo(4, 110, 6, 60, 32, 4); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createWaterFire({ scene, geo, terrain }) {
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
  const fM = new THREE.SpriteMaterial({ map: flameTex(), ...add }), gM = new THREE.SpriteMaterial({ map: glowTex('rgba(255,170,60,.9)', 'rgba(255,90,20,.35)'), ...add });
  const rM = new THREE.SpriteMaterial({ map: glowTex('rgba(255,150,50,.55)', 'rgba(255,80,20,.18)'), ...add });
  const bowlG = new THREE.CylinderGeometry(0.9, 0.5, 0.7, 10), bowlM = new THREE.MeshBasicMaterial({ color: 0x15100c });
  bowlM.userData.glow = true; for (const m of [fM, gM, rM]) m.userData.glow = true;
  const fires = PTS.map(([la, lo], i) => {
    const c = geo.toWorld(la, lo), y = Math.max(0, terrain.height(c.x, c.z)) + 0.6, g = new THREE.Group(); g.position.set(c.x, y, c.z);
    const bowl = new THREE.Mesh(bowlG, bowlM); g.add(bowl);
    const f = new THREE.Sprite(fM); f.center.set(0.5, 0.05); f.position.y = 0.3; f.scale.set(1.6, 3.2, 1); g.add(f);
    const h = new THREE.Sprite(gM); h.position.y = 1.4; h.scale.set(14, 14, 1); g.add(h);
    const r = new THREE.Sprite(rM); r.position.y = -0.2; r.scale.set(5, 16, 1); r.center.set(0.5, 1); g.add(r); // reflection streak on the water
    group.add(g); return { f, h, ph: i * 1.7, x: c.x, z: c.z };
  });
  let t = 0;
  return {
    group, count: PTS.length,
    set(on) { group.visible = on; },
    update(dt, cam) {
      if (!group.visible) return; t += dt;
      for (const q of fires) { const k = 0.82 + 0.18 * Math.sin(t * 9 + q.ph) * Math.sin(t * 5.3 + q.ph * 2.1), d = Math.hypot(cam.x - q.x, cam.z - q.z);
        q.f.scale.set(1.6 * (0.9 + 0.2 * k), 3.2 * k, 1); q.h.scale.setScalar(Math.max(14, d * 0.018) * (0.9 + 0.1 * k)); } // glow stays visible from far off
    },
  };
}
