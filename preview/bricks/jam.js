// Brick: jam — "Washington Bridge": an arcade joke. You're stuck in eastbound I-195 traffic from the
// Iway arch bridge in Providence, past the India Point on-ramp and Fox Point, over the Washington Bridge,
// through the Taunton Ave split and up the hill in East Providence. It never ends.
// Checked against public sources (Dec 2026):
//  - Route, ramps and the westbound carriageway follow the Overture/OSM road lines.
//  - On the Washington Bridge both directions share the eastbound span (RIDOT bridge 020001): 3 lanes each
//    way, 10/10/11 ft, precast median barrier, 40 mph, trucks right lane only (RIDOT, Apr 2024). Weathering
//    steel plate girders (10 lines), 14 spans, 13 piers of 3 concrete columns (B and C on a stone-faced pier
//    wall, A on its own drilled shaft); light poles on the south railing, construction fence on the north
//    railing (RIDOT inspection report, Apr 2025). Traffic from the India Street ramp merges into the right lane.
//  - The 1968 westbound span is gone (demolition done Dec 2025); the new one is at the foundation stage:
//    access trestle, 10 ft shaft casings, 4 in-water piers on 3 shafts, deck barges and cranes, no steel yet
//    (Coast Guard notice PN217-2025, RI Current Jun/Aug 2026, RIDOT fall 2026). Opening planned fall 2028.
//  - South: the 1930 stone-arch bridge, now the George Redman Linear Park. North: Crook Point bascule bridge.
//  - Iway (Providence River) bridge: pale steel network tied arch, from the player's reference recording.
import * as THREE from 'three';
const EB_LINE = [[41.814414,-71.403240],[41.814687,-71.402770],[41.816572,-71.399510],[41.816989,-71.398787],[41.817101,-71.398596],[41.817398,-71.398088],[41.817465,-71.397970],[41.817526,-71.397860],[41.817594,-71.397737],[41.817659,-71.397613],[41.817718,-71.397493],[41.817777,-71.397368],[41.817831,-71.397249],[41.817887,-71.397123],[41.817940,-71.396993],[41.817988,-71.396868],[41.818024,-71.396768],[41.818072,-71.396632],[41.818116,-71.396500],[41.818159,-71.396359],[41.818196,-71.396230],[41.818232,-71.396103],[41.818264,-71.395978],[41.818294,-71.395859],[41.818321,-71.395737],[41.818346,-71.395609],[41.818368,-71.395471],[41.818821,-71.392599],[41.818964,-71.391707],[41.818980,-71.391600],[41.818993,-71.391499],[41.819006,-71.391393],[41.819017,-71.391291],[41.819032,-71.391148],[41.819044,-71.390995],[41.819053,-71.390848],[41.819058,-71.390713],[41.819061,-71.390562],[41.819061,-71.390413],[41.819053,-71.389847],[41.819005,-71.387096],[41.818957,-71.384356],[41.818954,-71.384162],[41.818951,-71.384071],[41.818949,-71.383985],[41.818945,-71.383902],[41.818939,-71.383814],[41.818932,-71.383713],[41.818924,-71.383615],[41.818914,-71.383506],[41.818902,-71.383403],[41.818890,-71.383304],[41.818874,-71.383184],[41.818858,-71.383072],[41.818842,-71.382959],[41.818822,-71.382847],[41.818787,-71.382647],[41.818755,-71.382483],[41.818724,-71.382338],[41.818691,-71.382199],[41.818659,-71.382064],[41.818624,-71.381921],[41.818585,-71.381777],[41.818549,-71.381651],[41.818504,-71.381505],[41.818466,-71.381382],[41.818418,-71.381240],[41.818371,-71.381106],[41.818323,-71.380974],[41.818274,-71.380846],[41.818220,-71.380712],[41.818169,-71.380590],[41.817853,-71.379847],[41.817807,-71.379733],[41.817762,-71.379625],[41.817720,-71.379521],[41.817683,-71.379428],[41.817636,-71.379309],[41.817592,-71.379192],[41.817548,-71.379078],[41.817499,-71.378950],[41.817451,-71.378820],[41.817405,-71.378691],[41.817360,-71.378566],[41.817315,-71.378436],[41.815309,-71.372487],[41.815221,-71.372225],[41.815178,-71.372092],[41.815134,-71.371959],[41.815091,-71.371824],[41.815049,-71.371689],[41.815008,-71.371555],[41.814967,-71.371418],[41.814927,-71.371284],[41.814886,-71.371146],[41.814808,-71.370868],[41.814734,-71.370595],[41.814661,-71.370320],[41.814623,-71.370170],[41.814589,-71.370032],[41.814559,-71.369901],[41.814494,-71.369605],[41.814435,-71.369322],[41.812482,-71.359910]]; // I-195 eastbound (OSM), west -> east
const WB_LINE = [[41.812292,-71.358266],[41.813213,-71.362680],[41.813891,-71.365958],[41.814255,-71.367715],[41.814601,-71.369367],[41.814635,-71.369520],[41.814670,-71.369678],[41.814709,-71.369847],[41.814743,-71.369989],[41.814777,-71.370130],[41.814813,-71.370273],[41.814860,-71.370452],[41.814910,-71.370641],[41.814985,-71.370916],[41.815063,-71.371188],[41.815147,-71.371472],[41.815227,-71.371730],[41.815301,-71.371957],[41.815371,-71.372168],[41.816365,-71.375114],[41.817279,-71.377824],[41.817326,-71.377964],[41.817376,-71.378112],[41.817429,-71.378264],[41.817485,-71.378422],[41.817542,-71.378578],[41.817602,-71.378737],[41.817662,-71.378894],[41.817720,-71.379041],[41.817781,-71.379192],[41.817841,-71.379341],[41.817901,-71.379480],[41.817959,-71.379615],[41.818042,-71.379801],[41.818121,-71.379987],[41.818197,-71.380165],[41.818249,-71.380297],[41.818300,-71.380433],[41.818353,-71.380585],[41.818407,-71.380737],[41.818458,-71.380887],[41.818517,-71.381079],[41.818557,-71.381212],[41.818597,-71.381349],[41.818634,-71.381486],[41.818671,-71.381626],[41.818707,-71.381771],[41.818741,-71.381909],[41.818771,-71.382049],[41.818803,-71.382196],[41.818832,-71.382340],[41.818859,-71.382483],[41.818883,-71.382622],[41.818907,-71.382766],[41.818927,-71.382894],[41.818946,-71.383018],[41.818960,-71.383124],[41.818977,-71.383246],[41.818992,-71.383364],[41.819004,-71.383482],[41.819016,-71.383607],[41.819028,-71.383746],[41.819037,-71.383877],[41.819043,-71.384016],[41.819049,-71.384181],[41.819053,-71.384354],[41.819099,-71.387092],[41.819145,-71.389844],[41.819154,-71.390434],[41.819156,-71.390581],[41.819156,-71.390741],[41.819154,-71.390878],[41.819150,-71.391020],[41.819145,-71.391168],[41.819138,-71.391322],[41.819131,-71.391469],[41.819123,-71.391613],[41.819112,-71.391762],[41.819100,-71.391916],[41.819087,-71.392081],[41.819070,-71.392248],[41.819052,-71.392425],[41.819034,-71.392591],[41.819014,-71.392764],[41.818992,-71.392942],[41.818964,-71.393128],[41.818938,-71.393294],[41.818714,-71.394712],[41.818646,-71.395140],[41.818623,-71.395284],[41.818599,-71.395428],[41.818574,-71.395572],[41.818548,-71.395714],[41.818517,-71.395868],[41.818485,-71.396006],[41.818451,-71.396148],[41.818416,-71.396281],[41.818377,-71.396417],[41.818336,-71.396555],[41.818291,-71.396697],[41.818245,-71.396832],[41.818197,-71.396964],[41.818150,-71.397090],[41.818100,-71.397218],[41.818045,-71.397347],[41.817988,-71.397477],[41.817932,-71.397600],[41.817872,-71.397726],[41.817813,-71.397843],[41.817743,-71.397974],[41.817677,-71.398089],[41.817613,-71.398203],[41.817287,-71.398766],[41.817179,-71.398952],[41.816746,-71.399702],[41.814910,-71.402874]]; // I-195 westbound (OSM), east -> west
const ONRAMP = [[41.816870,-71.398520],[41.816927,-71.398417],[41.817097,-71.398123],[41.817205,-71.397919],[41.817304,-71.397722],[41.817411,-71.397514],[41.817519,-71.397296],[41.817613,-71.397111],[41.817714,-71.396911],[41.817850,-71.396631],[41.817932,-71.396456],[41.818013,-71.396271],[41.818054,-71.396167],[41.818095,-71.396050],[41.818126,-71.395949],[41.818162,-71.395826],[41.818198,-71.395693],[41.818199,-71.395686],[41.818228,-71.395565],[41.818256,-71.395440],[41.818821,-71.392599]]; // India Street / South Water St on-ramp, merges at the Iway's east end
const TAUNTON = [[41.818957,-71.384356],[41.818944,-71.384218],[41.818932,-71.384117],[41.818917,-71.384015],[41.818898,-71.383912],[41.818880,-71.383821],[41.818855,-71.383721],[41.818828,-71.383624],[41.818800,-71.383540],[41.818765,-71.383448],[41.818735,-71.383374],[41.818701,-71.383297],[41.818608,-71.383114],[41.818558,-71.383016],[41.818484,-71.382876]]; // exit just past the bridge, then it splits:
const TAUNTON_A = [[41.818484,-71.382876],[41.818343,-71.382581],[41.818319,-71.382509],[41.818303,-71.382440],[41.818292,-71.382367],[41.818286,-71.382294],[41.818285,-71.382226],[41.818288,-71.382158],[41.818297,-71.382085],[41.818312,-71.382012],[41.818331,-71.381941],[41.818353,-71.381875],[41.818380,-71.381812],[41.818408,-71.381758],[41.818439,-71.381706],[41.818941,-71.380940],[41.819065,-71.380756],[41.819114,-71.380683],[41.819163,-71.380603],[41.819205,-71.380531],[41.819245,-71.380458],[41.819282,-71.380382]]; // to Taunton Ave
const TAUNTON_B = [[41.818484,-71.382876],[41.818355,-71.382657],[41.818327,-71.382611],[41.818299,-71.382567],[41.818267,-71.382525],[41.818233,-71.382483],[41.818195,-71.382442],[41.818156,-71.382407],[41.818114,-71.382378],[41.818068,-71.382352],[41.818021,-71.382331],[41.817972,-71.382315],[41.817924,-71.382305],[41.817877,-71.382301],[41.817832,-71.382301],[41.817791,-71.382305],[41.817748,-71.382312],[41.817706,-71.382322],[41.817663,-71.382336],[41.817620,-71.382356],[41.817571,-71.382385],[41.817526,-71.382417],[41.817491,-71.382447],[41.817456,-71.382481],[41.817421,-71.382520],[41.817390,-71.382559],[41.817361,-71.382603],[41.817336,-71.382648],[41.817313,-71.382693],[41.817291,-71.382740],[41.817190,-71.382951],[41.817160,-71.383013],[41.817126,-71.383075],[41.817095,-71.383129],[41.817061,-71.383182],[41.817024,-71.383235],[41.816987,-71.383280],[41.816941,-71.383328],[41.816896,-71.383369],[41.816839,-71.383416],[41.816777,-71.383461],[41.816716,-71.383501],[41.816450,-71.383662]]; // to Warren Ave / Veterans Memorial Pkwy
// offsets are metres to the right of eastbound travel (right = south)
const LANES = [-3.05, 0, 3.2], MED = -5.15, EDGE_R = 7.6;  // eastbound lanes, median barrier, south railing
const ADJ = 2 * MED;                                       // westbound centreline when the carriageways share a deck
const PARK_N = 8.35, PARK_S = 20.35, PARK_C = 14.35;       // linear park ~19 m south of the median (OSM)
const NEW_C = -30.15, TRESTLE_C = -44.15, EDGE_N = -17.9;  // new westbound span ~24 m north of the median (old alignment, OSM)
const BRIDGE_W = -71.38975, BRIDGE_E = -71.3831, SPANS = 14; // Washington Bridge ends (OSM outline), 14 spans (RIDOT)
const CROOK_POINT = [41.82376, -71.38500];
const WL = 0;
const RIVER = [[41.82666,-71.37944],[41.82429,-71.38125],[41.8237,-71.38187],[41.82348,-71.38298],[41.82347,-71.38367],[41.82338,-71.38381],[41.82325,-71.38386],[41.82302,-71.38375],[41.82245,-71.38313],[41.82211,-71.3829],[41.8216,-71.38277],[41.82122,-71.38282],[41.82066,-71.38351],[41.82071,-71.38402],[41.82062,-71.3844],[41.82022,-71.385],[41.81985,-71.38516],[41.81935,-71.38525],[41.81911,-71.38576],[41.81876,-71.38588],[41.81843,-71.38573],[41.8183,-71.38491],[41.81832,-71.38557],[41.81806,-71.38577],[41.81809,-71.38603],[41.81789,-71.38616],[41.81773,-71.38614],[41.8177,-71.38649],[41.81748,-71.38645],[41.81615,-71.38733],[41.81583,-71.38806],[41.81576,-71.38863],[41.81583,-71.38873],[41.81564,-71.38966],[41.81549,-71.38974],[41.81545,-71.39099],[41.81546,-71.3911],[41.81568,-71.39117],[41.8158,-71.39132],[41.81579,-71.39176],[41.8156,-71.39183],[41.81506,-71.39153],[41.8147,-71.39149],[41.81436,-71.39155],[41.81412,-71.39141],[41.81351,-71.39141],[41.81316,-71.39158],[41.81247,-71.39219],[41.81227,-71.39225],[41.81208,-71.39213],[41.81204,-71.39217],[41.812,-71.396],[41.81746,-71.396],[41.81771,-71.39491],[41.81768,-71.39409],[41.81759,-71.39409],[41.81757,-71.3937],[41.81767,-71.39369],[41.81767,-71.39265],[41.81777,-71.39267],[41.81786,-71.39253],[41.81786,-71.39234],[41.81777,-71.39185],[41.81751,-71.39171],[41.81728,-71.39079],[41.81674,-71.39026],[41.8166,-71.38953],[41.81682,-71.38847],[41.81712,-71.38822],[41.81788,-71.38802],[41.81794,-71.38804],[41.81797,-71.38834],[41.81852,-71.38846],[41.81856,-71.38855],[41.81895,-71.38868],[41.81956,-71.38866],[41.81995,-71.38886],[41.82007,-71.38859],[41.82022,-71.38854],[41.82118,-71.38876],[41.82132,-71.3889],[41.82225,-71.38852],[41.82295,-71.38796],[41.82357,-71.38762],[41.82386,-71.38729],[41.82404,-71.38665],[41.82436,-71.38619],[41.82453,-71.38629],[41.82452,-71.38599],[41.8247,-71.38588],[41.82476,-71.38545],[41.8251,-71.38449],[41.82588,-71.3831],[41.82605,-71.38299],[41.8262,-71.38256],[41.82635,-71.38171],[41.82698,-71.38103],[41.827,-71.3787],[41.82661,-71.37931],[41.82666,-71.37944]]; // Seekonk River outline (Overture/OSM water), [lat, lon]
const RIVER2 = [[41.81001,-71.40238],[41.81055,-71.40277],[41.81061,-71.40274],[41.81088,-71.40288],[41.81096,-71.40287],[41.81108,-71.40261],[41.81125,-71.40267],[41.81119,-71.40312],[41.81134,-71.40323],[41.81184,-71.40256],[41.81212,-71.40142],[41.81216,-71.40133],[41.81224,-71.40131],[41.81333,-71.40202],[41.81333,-71.40214],[41.81369,-71.40235],[41.81375,-71.40222],[41.81529,-71.40307],[41.81561,-71.40224],[41.81568,-71.40229],[41.8159,-71.4017],[41.81597,-71.40175],[41.81576,-71.40232],[41.81586,-71.40239],[41.81548,-71.40324],[41.81676,-71.40396],[41.8168,-71.40393],[41.81688,-71.40404],[41.81758,-71.40448],[41.81968,-71.4057],[41.81952,-71.40604],[41.81972,-71.40628],[41.81958,-71.40686],[41.81964,-71.40689],[41.81968,-71.40681],[41.82007,-71.40589],[41.8202,-71.40587],[41.8205,-71.40602],[41.8205,-71.40456],[41.82,-71.40429],[41.81984,-71.40414],[41.81978,-71.40392],[41.81939,-71.40356],[41.81709,-71.40179],[41.81625,-71.40101],[41.81614,-71.40128],[41.81608,-71.40124],[41.81618,-71.40098],[41.81458,-71.39962],[41.8159,-71.39835],[41.81663,-71.39742],[41.81684,-71.39697],[41.81717,-71.39673],[41.81729,-71.3965],[41.8095,-71.3965],[41.8095,-71.4022],[41.80999,-71.40246],[41.81001,-71.40238]]; // Providence River at the Iway bridge

// ---- tiny geometry builder: many parts -> one mesh with vertex colours (keeps draw calls low on phones)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const GEO = { box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12).toNonIndexed(), cyl6: new THREE.CylinderGeometry(0.5, 0.5, 1, 6).toNonIndexed(), cone: new THREE.CylinderGeometry(0.06, 0.5, 1, 10).toNonIndexed() };
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, color, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
    const P = g.attributes.position, N = g.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(_m), v = new THREE.Vector3();
    _c.set(color);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  box(c, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) { return this.add(GEO.box, c, x, y, z, sx, sy, sz, ry, rx, rz); }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere();
    return new THREE.Mesh(g, mat);
  }
}
const BODY = new THREE.MeshLambertMaterial({ vertexColors: true });
const LIGHT = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const BRAKE = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const DIM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, color: 0x9a9a9a });

// ---- vehicles (front is -z). Each kind returns body + lamp builders and its length
const GLASS = 0x1d2a38, TIRE = 0x1a1b1e, TRIM = 0x2a2c30, CHROME = 0xb8bcc2, HEAD = 0xfff4d6, TAIL = 0xff2318, PLATE = 0xf2f0e6;
function wheels(b, xs, zs, r = 0.34, w = 0.26) {
  for (const x of xs) for (const z of zs) { b.add(GEO.cyl, TIRE, x, r, z, r * 2, w, r * 2, 0, 0, Math.PI / 2); b.add(GEO.cyl, CHROME, x + Math.sign(x) * 0.13, r, z, r * 1.1, 0.02, r * 1.1, 0, 0, Math.PI / 2); }
}
function lightsFor(l, w, y, front, rear, wide) {
  for (const s of [-1, 1]) {
    l.box(HEAD, s * (w / 2 - 0.25), y, front - 0.01, 0.38, 0.16, 0.04);
    l.box(TAIL, s * (w / 2 - 0.2), y + 0.05, rear + 0.01, wide ? 0.25 : 0.4, 0.18, 0.04);
  }
}
const KINDS = {
  sedan(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 0.62, 0, 1.8, 0.62, 4.5).box(col, 0, 0.98, 1.95, 1.74, 0.12, 0.6).box(col, 0, 0.98, -1.75, 1.74, 0.1, 1.0)
     .box(GLASS, 0, 1.22, 0.15, 1.6, 0.5, 2.3).box(col, 0, 1.49, 0.15, 1.56, 0.06, 1.7)
     .box(TRIM, 0, 0.42, -2.27, 1.82, 0.22, 0.08).box(TRIM, 0, 0.42, 2.27, 1.82, 0.22, 0.08).box(PLATE, 0, 0.58, 2.3, 0.5, 0.12, 0.02)
     .box(col, -0.95, 1.1, -0.8, 0.12, 0.08, 0.18).box(col, 0.95, 1.1, -0.8, 0.12, 0.08, 0.18);
    wheels(b, [-0.82, 0.82], [-1.4, 1.45]); lightsFor(l, 1.8, 0.78, -2.25, 2.25); return { b, l, len: 4.5 }; },
  suv(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 0.8, 0, 1.95, 0.9, 4.8).box(GLASS, 0, 1.55, 0.35, 1.84, 0.62, 3.2).box(col, 0, 1.9, 0.35, 1.86, 0.08, 3.3)
     .box(TRIM, 0, 0.45, -2.42, 1.98, 0.28, 0.1).box(TRIM, 0, 0.45, 2.42, 1.98, 0.28, 0.1).box(PLATE, 0, 0.75, 2.42, 0.5, 0.12, 0.02)
     .box(0x333333, 0, 2.0, 0.4, 1.4, 0.05, 2.4);
    wheels(b, [-0.86, 0.86], [-1.5, 1.55], 0.4); lightsFor(l, 1.95, 1.0, -2.4, 2.4, true); return { b, l, len: 4.8 }; },
  pickup(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 0.85, -0.8, 2.0, 0.85, 3.2).box(GLASS, 0, 1.6, -0.55, 1.88, 0.62, 1.7).box(col, 0, 1.94, -0.55, 1.9, 0.08, 1.75)
     .box(col, 0, 0.6, 1.75, 2.0, 0.35, 2.1).box(col, -0.96, 1.0, 1.75, 0.08, 0.5, 2.1).box(col, 0.96, 1.0, 1.75, 0.08, 0.5, 2.1).box(col, 0, 1.0, 2.78, 2.0, 0.5, 0.08)
     .box(CHROME, 0, 0.55, -2.45, 2.0, 0.3, 0.12).box(TRIM, 0, 0.45, 2.85, 2.0, 0.2, 0.1);
    wheels(b, [-0.88, 0.88], [-1.6, 1.85], 0.42); lightsFor(l, 2.0, 1.05, -2.42, 2.84, true); return { b, l, len: 5.6 }; },
  boxtruck(col) { const b = new Builder(), l = new Builder();
    b.box(0xeeeeee, 0, 1.25, -2.6, 2.3, 1.7, 2.0).box(GLASS, 0, 1.9, -3.25, 2.1, 0.7, 0.7).box(TRIM, 0, 0.55, -3.65, 2.3, 0.35, 0.15)
     .box(col, 0, 2.15, 1.1, 2.5, 2.9, 5.6).box(0x9a9a9a, 0, 0.5, 1.1, 2.4, 0.2, 5.6).box(0x555555, 0, 2.15, 3.92, 2.4, 2.7, 0.04);
    wheels(b, [-1.0, 1.0], [-2.6, 2.4, 3.3], 0.48, 0.35); lightsFor(l, 2.5, 0.9, -3.72, 3.93, true); return { b, l, len: 7.9 }; },
  semi(col) { const b = new Builder(), l = new Builder(), trailer = [0xe8e8e8, 0xd8d8d8, 0x9aa6b2, 0xf0f0f0][(Math.random() * 4) | 0];
    b.box(col, 0, 1.55, -6.6, 2.5, 2.1, 2.4).box(col, 0, 1.1, -8.2, 2.4, 1.2, 1.3).box(GLASS, 0, 2.25, -7.6, 2.3, 0.75, 0.6).box(col, 0, 3.0, -6.2, 2.4, 0.9, 1.6)
     .box(CHROME, 0, 0.75, -8.9, 2.4, 0.9, 0.12).add(GEO.cyl, CHROME, -1.2, 3.0, -5.6, 0.18, 2.6, 0.18).add(GEO.cyl, CHROME, 1.2, 3.0, -5.6, 0.18, 2.6, 0.18)
     .box(trailer, 0, 2.35, 1.6, 2.6, 2.9, 13.6).box(0x3a3a3a, 0, 0.75, 1.6, 2.3, 0.25, 13.6).box(0x555555, 0, 2.35, 8.42, 2.5, 2.7, 0.04)
     .box(TIRE, 0, 0.7, -4.4, 2.0, 0.5, 2.6);
    wheels(b, [-1.05, 1.05], [-7.9, -5.0, -3.8, 6.0, 7.3], 0.5, 0.4); lightsFor(l, 2.6, 0.95, -8.97, 8.43, true);
    for (let z = -4; z <= 7; z += 2.75) for (const s of [-1, 1]) l.box(0xff8a1a, s * 1.31, 3.7, z, 0.04, 0.08, 0.12); // side marker lamps
    return { b, l, len: 17.5 }; },
  bus(col) { const b = new Builder(), l = new Builder();
    b.box(col, 0, 1.75, 0, 2.55, 2.7, 12).box(GLASS, 0, 2.15, -0.3, 2.58, 0.95, 10.6).box(GLASS, 0, 2.0, -6.02, 2.3, 1.6, 0.04).box(0xdddddd, 0, 3.15, 0, 2.3, 0.15, 10)
     .box(TRIM, 0, 0.5, -6.05, 2.55, 0.35, 0.12);
    wheels(b, [-1.05, 1.05], [-4.0, 3.8], 0.5, 0.35); lightsFor(l, 2.55, 0.85, -6.03, 6.02, true);
    l.box(0xffb000, 0, 2.95, -6.04, 1.6, 0.25, 0.03); return { b, l, len: 12 }; },
};
const PAINT = [0xd8d8d8, 0x1c1c1e, 0x9a1f22, 0x1f3f8c, 0xf4f4f4, 0x5a5f66, 0x2f5f3c, 0xb39248, 0x7c7f86, 0x3b2f2a, 0x6b8fb3, 0xc4c7cc];
const pickKind = () => { const r = Math.random(); return r < 0.42 ? 'sedan' : r < 0.68 ? 'suv' : r < 0.8 ? 'pickup' : r < 0.89 ? 'boxtruck' : r < 0.97 ? 'semi' : 'bus'; };
function vehicle(kind, col) {
  const k = KINDS[kind](col ?? (kind === 'bus' ? 0xf0f0f0 : PAINT[(Math.random() * PAINT.length) | 0]));
  const g = new THREE.Group(), lm = k.l.mesh(DIM); g.add(k.b.mesh(BODY), lm); g.userData.lights = lm; return { g, len: k.len };
}

// ---- text textures for signs
function signTex(w, h, bg, fg, lines, border) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); if (border) { x.strokeStyle = fg; x.lineWidth = h * 0.04; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, size, y]) => { x.font = `bold ${size}px "Saira Condensed", Arial, sans-serif`; x.fillText(t, w / 2, y); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
GEO.ring = new THREE.CylinderGeometry(0.5, 0.5, 1, 14, 1, true).toNonIndexed();
GEO.pyr = new THREE.ConeGeometry(0.7, 1, 4).toNonIndexed();

function roadTex() { // one carriageway: 3 lanes, yellow line on the left, white on the right (u = across, v = along)
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#3b3d40'; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 2600; i++) { const g = 50 + Math.random() * 25 | 0; x.fillStyle = `rgb(${g},${g},${g + 2})`; x.fillRect(Math.random() * 256, Math.random() * 512, 2, 2); }
  const W = 12.75, u = o => (o + W / 2 + 0.75) / W * 256; // texture spans left edge (-5.15+... ) to right railing
  x.fillStyle = 'rgba(0,0,0,0.2)'; for (const o of LANES) x.fillRect(u(o) - 11, 0, 22, 512);
  x.fillStyle = '#e2bd36'; x.fillRect(u(-4.3) - 2, 0, 4, 512);
  x.fillStyle = '#ecece6'; x.fillRect(u(4.9) - 2, 0, 4, 512);
  for (const o of [-1.53, 1.6]) for (let v = 0; v < 512; v += 128) x.fillRect(u(o) - 2, v, 4, 40);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function polyline(geo, pts) { // world points + cumulative length + sampler
  const P = pts.map(([la, lo]) => geo.toWorld(la, lo)), S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
  const L = S[S.length - 1];
  function at(s, off = 0) {
    s = Math.max(0, Math.min(L - 0.01, s)); let i = 1; while (i < S.length - 1 && S[i] < s) i++;
    const seg = S[i] - S[i - 1] || 1, t = (s - S[i - 1]) / seg, a = P[i - 1], b = P[i], dx = (b.x - a.x) / seg, dz = (b.z - a.z) / seg;
    return { x: a.x + (b.x - a.x) * t - dz * off, z: a.z + (b.z - a.z) * t + dx * off, h: Math.atan2(dx, -dz), dx, dz };
  }
  return { P, S, L, at };
}

export function createJam({ scene, geo, world, terrain }) {
  const R = polyline(geo, EB_LINE), L = R.L;
  const RW = RIVER.map(([la, lo]) => geo.toWorld(la, lo)), RW2 = RIVER2.map(([la, lo]) => geo.toWorld(la, lo));
  const pip = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) c = !c; } return c; };
  const wet = (x, z) => pip(RW, x, z) || pip(RW2, x, z);
  const ground = (x, z) => { const g = terrain ? terrain.height(x, z) : 0; return wet(x, z) ? Math.min(g, WL - 2) : g; };
  const at = (s, off) => R.at(s, off);
  const wetAt = (s, off) => { const q = at(s, off); return wet(q.x, q.z); };
  const lonAt = s => { const q = at(s, 0); return geo.toLatLon(q.x, q.z).lon; };
  let sW = 0, sE = L; // Washington Bridge ends along the route (s grows eastward)
  for (let s = 0; s < L; s += 1) if (lonAt(s) >= BRIDGE_W) { sW = s; break; }
  for (let s = sW; s < L; s += 1) if (lonAt(s) >= BRIDGE_E) { sE = s; break; }
  let iW = -1, iE = -1; for (let s = 0; s < sW; s += 2) if (pip(RW2, at(s, 0).x, at(s, 0).z)) { if (iW < 0) iW = s; iE = s; } // Providence River crossing

  // westbound carriageway as an offset from ours: the real line where the roads split, side by side where they share a deck
  const W = polyline(geo, WB_LINE), WO = [];
  for (let s = 0; s <= L + 10; s += 10) { const q = at(s, 0); let best = 1e9, off = ADJ;
    for (let i = 1; i < W.P.length; i++) { const a = W.P[i - 1], b = W.P[i], vx = b.x - a.x, vz = b.z - a.z, t = Math.max(0, Math.min(1, ((q.x - a.x) * vx + (q.z - a.z) * vz) / (vx * vx + vz * vz)));
      const px = a.x + vx * t, pz = a.z + vz * t, d = Math.hypot(px - q.x, pz - q.z); if (d < best) { best = d; off = (px - q.x) * -q.dz + (pz - q.z) * q.dx; } }
    WO.push(Math.abs(off) < 22 || (iW >= 0 && s > iW - 90 && s < iE + 90) ? ADJ : Math.min(ADJ, off)); } // one wide deck over the Providence River, like the real Iway bridge
  for (let k = 0; k < 6; k++) for (let i = 1; i < WO.length - 1; i++) WO[i] = (WO[i - 1] + WO[i] * 2 + WO[i + 1]) / 4;
  for (let i = 0; i < WO.length; i++) if (Math.abs(WO[i] - ADJ) < 0.6) WO[i] = ADJ;
  const wOff = s => { const f = Math.max(0, Math.min(WO.length - 1.001, s / 10)), i = Math.floor(f); return WO[i] + (WO[i + 1] - WO[i]) * (f - i); };
  const shared = s => Math.abs(wOff(s) - ADJ) < 0.05;

  // deck height: smoothed map heights, a crest ~15 m over the Seekonk (41 ft clearance), at least 9 m over the Providence River
  const DY = []; for (let s = 0; s <= L + 10; s += 10) { const q = at(s, 0); DY.push(world.roadY(q.x, q.z) + 0.05); }
  const smooth = n => { for (let k = 0; k < n; k++) for (let i = 1; i < DY.length - 1; i++) DY[i] = (DY[i - 1] + DY[i] * 2 + DY[i + 1]) / 4; };
  smooth(4);
  const lift = (a, b, top) => { const ia = Math.max(0, Math.round(a / 10)), ib = Math.min(DY.length - 1, Math.round(b / 10)), y0 = DY[ia], y1 = DY[ib];
    for (let i = ia; i <= ib; i++) { const t = (i - ia) / Math.max(1, ib - ia), p = y0 + (y1 - y0) * t + (top - (y0 + y1) / 2) * 4 * t * (1 - t); DY[i] = Math.max(DY[i], p); } };
  lift(sW - 200, sE + 70, 15.2);                 // Fox Point viaduct over Gano/Tockwotton up onto the bridge
  if (iW >= 0) lift(iW - 60, iE + 60, 9);
  smooth(3);
  const deckY = s => { const f = Math.max(0, Math.min(DY.length - 1.001, s / 10)), i = Math.floor(f); return DY[i] + (DY[i + 1] - DY[i]) * (f - i); };
  const pt = (s, off) => { const q = at(s, off); q.y = deckY(s); return q; };
  const side = q => ({ x: -q.dz, z: q.dx }); // right of eastbound travel (south)
  const pitch = s => Math.atan((deckY(s + 2) - deckY(s - 2)) / 4);

  const group = new THREE.Group(); group.visible = false; scene.add(group);
  // flat river surfaces at the real shorelines; map vertices under them are pushed down while this mode runs
  for (const poly of [RW, RW2]) { const g = new THREE.ShapeGeometry(new THREE.Shape(poly.map(p => new THREE.Vector2(p.x, -p.z)))); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x467f9c })); m.position.y = WL + 0.05; group.add(m); }
  const carved = [];
  if (terrain && terrain.mesh) for (const poly of [RW, RW2]) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of poly) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    terrain.mesh.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); if (x < x0 || x > x1 || z < z0 || z > z1 || !pip(poly, x, z)) continue; carved.push([a, i, a.getY(i)]); } }); }
  const carve = on => { const set = new Set(); for (const [a, i, y] of carved) { a.setY(i, on ? Math.min(y, WL - 1.5) : y); set.add(a); } for (const a of set) a.needsUpdate = true; };

  const stat = new Builder(), glow = new Builder();
  const CONC = 0xbab7ae, CONC2 = 0xa7a49b, FRESH = 0xd3cfc6, WEATHER = 0x6b4630, STEEL = 0x3b3f44, RUST = 0x7a4a32,
    WHITE = 0xf5f5f0, YEL = 0xf2c230, STONE = 0x948670, STONE2 = 0x857762, GRANITE = 0xb3aca2, BLACK = 0x26282b, TIMBER = 0x6f5a40, ARCH = 0xa9d3d2;
  const seg = (s0, s1, off, y, sx, sy, c) => { const s = (s0 + s1) / 2, q = pt(s, off); stat.box(c, q.x, y ?? q.y, q.z, sx, sy, s1 - s0 + 0.05, -q.h, pitch(s)); return q; };

  // ---- the two carriageways: decks, lane lines, railings, the median barrier where they share a deck
  const tex = roadTex(), roadMat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide });
  function deck(offOf, flip) { const pos = [], uv = [], idx = []; let n = 0;
    for (let s = 0; s <= L; s += 5) { const o = offOf(s), a = pt(s, o + (flip ? 5.9 : -5.9)), b = pt(s, o + (flip ? -6.85 : 6.85));
      pos.push(a.x, a.y + 0.02, a.z, b.x, b.y + 0.02, b.z); uv.push(0, s / 40, 1, s / 40); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, roadMat)); }
  deck(() => 0, false); deck(s => wOff(s), true);
  const rail = (s, off) => { const q = pt(s + 2, off), px = pitch(s + 2); stat.box(CONC, q.x, q.y + 0.25, q.z, 0.8, 0.5, 4.06, -q.h, px).box(CONC2, q.x, q.y + 0.78, q.z, 0.42, 0.56, 4.06, -q.h, px); };
  for (let s = 0; s < L; s += 4) { rail(s, EDGE_R); rail(s, wOff(s) - EDGE_R);
    if (!shared(s + 2)) { rail(s, MED + 0.4); rail(s, wOff(s) - MED - 0.4); } }
  for (let s = 0; s < L; s += 6.1) if (shared(s + 3)) { const q = pt(s + 3.05, MED), px = pitch(s + 3.05); // precast median barrier, 20 ft pieces
    stat.box(CONC, q.x, q.y + 0.18, q.z, 0.6, 0.36, 5.95, -q.h, px).box(CONC, q.x, q.y + 0.6, q.z, 0.26, 0.5, 5.95, -q.h, px);
    if ((s / 6.1 | 0) % 2 === 0) for (const o of [-0.16, 0.16]) { const r = pt(s + 3.05, MED + o); glow.box(0xffd23a, r.x, r.y + 0.6, r.z, 0.03, 0.1, 0.1, -q.h); } }
  for (let s = 10; s < L; s += 33) { const q = pt(s, EDGE_R), r = side(q), ry = Math.atan2(-r.x, -r.z); // light poles on the south railing, arms reaching north over the road
    stat.add(GEO.cyl, 0x8d949b, q.x, q.y + 6.9, q.z, 0.24, 12, 0.24).box(0x8d949b, q.x - r.x * 1.9, q.y + 12.8, q.z - r.z * 1.9, 0.14, 0.14, 3.8, ry);
    glow.box(0xffe2a8, q.x - r.x * 3.6, q.y + 12.65, q.z - r.z * 3.6, 0.9, 0.12, 0.5, ry); }
  { const pos = [], uv = [], idx = []; let n = 0; // temporary chain-link fence on the north railing beside the work site
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d');
    cx.strokeStyle = '#b9bec2'; cx.lineWidth = 3; for (const k of [0, 32, 64]) { cx.beginPath(); cx.moveTo(k - 32, 0); cx.lineTo(k + 32, 64); cx.moveTo(k + 32, 0); cx.lineTo(k - 32, 64); cx.stroke(); }
    const ft = new THREE.CanvasTexture(cv); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.colorSpace = THREE.SRGBColorSpace;
    const a0 = Math.max(0, sW - 40), a1 = Math.min(L, sE + 40);
    for (let s = a0; s <= a1; s += 5) { const q = pt(s, EDGE_N); pos.push(q.x, q.y + 1.06, q.z, q.x, q.y + 2.9, q.z); uv.push(s / 0.25, 0, s / 0.25, 1.84 / 0.25); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    group.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: ft, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide })));
    for (let s = a0; s <= a1; s += 3) { const q = pt(s, EDGE_N); stat.add(GEO.cyl6, 0x9aa0a6, q.x, q.y + 1.98, q.z, 0.06, 1.85, 0.06); }
    for (let s = a0; s < a1; s += 6) seg(s, s + 6, EDGE_N, pt(s + 3, EDGE_N).y + 2.9, 0.05, 0.05, 0x9aa0a6); }

  // ---- Washington Bridge structure: slab, 10 weathering-steel plate girders, 13 piers
  const pierS = []; for (let k = 1; k < SPANS; k++) pierS.push(sW + (sE - sW) * k / SPANS);
  for (let s = sW; s < sE; s += 12) { const s1 = Math.min(sE, s + 12), y = deckY((s + s1) / 2);
    seg(s, s1, MED, y - 0.14, 2 * 12.75 + 0.6, 0.26, CONC2);
    for (let i = 0; i < 10; i++) { const off = MED - 11.7 + i * 2.6;
      seg(s, s1, off, y - 0.33, 0.42, 0.06, WEATHER); seg(s, s1, off, y - 1.15, 0.05, 1.6, WEATHER); seg(s, s1, off, y - 1.97, 0.5, 0.07, WEATHER); } }
  const wallTop = WL + 4;
  for (const s of pierS) {
    const q0 = pt(s, MED), capTop = deckY(s) - 2.05, wetHere = wetAt(s, MED + 6);
    stat.box(CONC, q0.x, capTop - 0.65, q0.z, 2 * 12.75 - 0.5, 1.3, 1.8, -q0.h);
    for (const [o, onWall] of [[-8.5, false], [1.5, true], [9.5, true]]) { const q = pt(s, MED + o), g = ground(q.x, q.z);
      const bot = wetHere ? (onWall ? wallTop : WL - 2) : Math.min(g, capTop - 2) - 1;
      stat.add(GEO.cyl, CONC, q.x, (bot + capTop - 1.3) / 2, q.z, 1.45, capTop - 1.3 - bot, 1.45);
      if (wetHere && !onWall) stat.add(GEO.cyl, CONC2, q.x, WL - 0.5, q.z, 2.1, 3, 2.1); }
    if (wetHere) { const a = MED - 3, b = PARK_S + 0.6, c = pt(s, (a + b) / 2), len = b - a;
      stat.box(STONE, c.x, (WL - 3 + wallTop) / 2, c.z, len, wallTop - WL + 3, 3.0, -q0.h).box(0x4b4f42, c.x, WL + 0.35, c.z, len + 0.08, 0.7, 3.08, -q0.h);
      for (const o of [a, b]) { const e = pt(s, o); stat.add(GEO.cyl, STONE, e.x, (WL - 3 + wallTop) / 2, e.z, 3.0, wallTop - WL + 3, 3.0); }
      for (let r = WL + 1.2; r < wallTop; r += 0.9) stat.box(STONE2, c.x, r, c.z, len + 0.04, 0.06, 3.04, -q0.h); }
  }
  // elevated stretches elsewhere (Fox Point viaduct, ramps over streets): plain concrete bents
  for (let s = 16; s < L; s += 30) { if (s > sW - 4 && s < sE + 4) continue; const y = deckY(s);
    for (const [o0, o1] of [[-5.5, 7], [wOff(s) - 7, wOff(s) + 5.5]]) { const c = pt(s, (o0 + o1) / 2), g = ground(c.x, c.z); if (y - g < 4.5) continue;
      stat.box(CONC2, c.x, y - 0.9, c.z, o1 - o0, 1.1, 1.4, -c.h);
      for (const o of [o0 + 1.5, (o0 + o1) / 2, o1 - 1.5]) { const q = pt(s, o); stat.add(GEO.cyl, CONC, q.x, (Math.min(g, ground(q.x, q.z)) + y - 1.4) / 2 - 0.5, q.z, 1.1, y - 1.4 - Math.min(g, ground(q.x, q.z)) + 1, 1.1); } }
    if (y - ground(pt(s, 0).x, pt(s, 0).z) > 4.5) for (let i = 0; i < 6; i++) { const o = -5 + i * 2.3; seg(s - 15, s + 15, o, y - 0.9, 0.4, 1.2, 0x8f8d87); } }

  // ---- Iway bridge over the Providence River: a pale network tied arch spanning both carriageways
  if (iW >= 0) { const c = (iW + iE) / 2, span = Math.min(130, iE - iW + 20), a = c - span / 2, rise = 26, N = 32;
    for (const ro of [EDGE_R + 0.9, wOff(c) - EDGE_R - 0.9]) { const lean = ro > 0 ? -1 : 1;
      for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, s0 = a + span * t0, s1 = a + span * t1, h0 = rise * 4 * t0 * (1 - t0), h1 = rise * 4 * t1 * (1 - t1);
        const sm = (s0 + s1) / 2, hm = (h0 + h1) / 2, q = pt(sm, ro + lean * hm * 0.12), base = deckY(sm) + 1.0, len = Math.hypot(s1 - s0, h1 - h0);
        stat.box(ARCH, q.x, base + hm, q.z, 1.1, 1.3, len + 0.1, -q.h, Math.atan2(h1 - h0, s1 - s0));
        seg(s0, s1, ro, deckY(sm) + 0.6, 1.2, 1.4, ARCH); } // tie girder
      for (let i = 1; i < 16; i++) for (const dirn of [-1, 1]) { const t = i / 16, s = a + span * t, h = rise * 4 * t * (1 - t), sb = s + dirn * span * 0.09, base = deckY(s) + 1.0; // crossing hangers
        const q = pt(s, ro + lean * h * 0.12), r = pt(sb, ro), dy = h, len = Math.hypot(sb - s, dy);
        stat.box(0xdfe9ea, (q.x + r.x) / 2, base + dy / 2, (q.z + r.z) / 2, 0.08, 0.08, len, -q.h, Math.atan2(dy, sb - s) * -1); } }
    for (let i = 2; i < N - 1; i += 3) { const t = i / N, s = a + span * t, h = rise * 4 * t * (1 - t); if (h < 15) continue; // top bracing between the two ribs
      const o0 = EDGE_R + 0.9 - h * 0.12, o1 = wOff(s) - EDGE_R - 0.9 + h * 0.12, q = pt(s, (o0 + o1) / 2); stat.box(ARCH, q.x, deckY(s) + 1.0 + h, q.z, Math.abs(o1 - o0), 0.6, 0.6, -q.h); } }

  // ---- the 1930 stone-arch bridge to the south, now the George Redman Linear Park
  const parkY = s => deckY(s) - 1.0, spanEnds = [sW, ...pierS, sE];
  for (let j = 0; j < spanEnds.length - 1; j++) {
    const s0 = spanEnds[j], s1 = spanEnds[j + 1], arch = wetAt(s0 + 2, PARK_C) && wetAt(s1 - 2, PARK_C) && j > 0 && j < spanEnds.length - 2, n = 12, crown = parkY((s0 + s1) / 2) - 1.7;
    for (let i = 0; i < n; i++) {
      const a = s0 + i * (s1 - s0) / n, b = a + (s1 - s0) / n, s = (a + b) / 2, top = parkY(s) - 0.45, u = (i + 0.5) / n * 2 - 1;
      if (arch) { const soffit = wallTop + (crown - wallTop) * Math.sqrt(Math.max(0, 1 - u * u));
        seg(a, b, PARK_C, soffit + 0.4, PARK_S - PARK_N, 0.8, STONE2); seg(a, b, PARK_S - 0.5, (soffit + top) / 2, 1.0, top - soffit, STONE);
        seg(a, b, PARK_N + 0.5, (soffit + top) / 2, 1.0, top - soffit, STONE); seg(a, b, PARK_S + 0.08, soffit + 0.45, 0.3, 0.9, 0xb3a58c);
      } else seg(a, b, PARK_C, top - 0.6, PARK_S - PARK_N, 1.2, STONE2);
    }
    if (j > 0) { const e = pt(s0, PARK_S + 0.35), top = parkY(s0); stat.box(STONE, e.x, (wallTop + top) / 2, e.z, 0.7, top - wallTop, 2.6, -e.h); }
    if (!arch && j > 0) { const q = pt(s0, PARK_C), g = ground(q.x, q.z); if (!wetAt(s0, PARK_C) && g < parkY(s0) - 1.5) stat.box(STONE, q.x, (g + parkY(s0)) / 2, q.z, PARK_S - PARK_N, parkY(s0) - g, 2.4, -q.h); }
  }
  for (let s = sW; s < sE; s += 6) { const s1 = Math.min(sE, s + 6), y = parkY((s + s1) / 2); // path, bike lane, walkway, railings
    seg(s, s1, 10.65, y - 0.12, 4.6, 0.24, 0xc7b496); seg(s, s1, 14.63, y - 0.12, 3.35, 0.24, 0x44474c); seg(s, s1, 18.15, y - 0.12, 3.75, 0.24, 0xd3cab6);
    for (const o of [13.05, 16.2]) seg(s, s1, o, y + 0.005, 0.12, 0.01, 0xecece6);
    seg(s, s1, PARK_S - 0.2, y + 0.25, 0.45, 0.5, GRANITE); seg(s, s1, PARK_S - 0.2, y + 1.1, 0.07, 0.06, BLACK); seg(s, s1, PARK_N - 0.05, y + 1.1, 0.07, 0.06, BLACK); }
  for (let s = sW; s < sE; s += 1.4) for (const [o, y0] of [[PARK_S - 0.2, 0.5], [PARK_N - 0.05, 0]]) { const q = pt(s, o), y = parkY(s); stat.box(BLACK, q.x, y + y0 + (1.1 - y0) / 2, q.z, 0.04, 1.1 - y0, 0.04); }
  for (const s of pierS) { const q = pt(s, PARK_S - 0.2), y = parkY(s); stat.box(GRANITE, q.x, y + 1.6, q.z, 0.9, 3.2, 0.9, -q.h).add(GEO.pyr, GRANITE, q.x, y + 3.6, q.z, 0.9, 0.8, 0.9, -q.h + Math.PI / 4); }
  for (const s of [sW + 6, sE - 6]) for (const o of [PARK_N - 0.8, PARK_S - 0.8]) { const q = pt(s, o), y = parkY(s);
    stat.box(GRANITE, q.x, y + 2.3, q.z, 1.6, 4.6, 1.6, -q.h).box(0xa49d92, q.x, y + 4.75, q.z, 1.9, 0.3, 1.9, -q.h).box(0x6f5b2e, q.x, y + 2.6, q.z, 1.62, 0.7, 0.9, -q.h); }
  for (let s = sW + 12; s < sE; s += 24) { const q = pt(s, PARK_S - 0.9), y = parkY(s); stat.add(GEO.cyl6, BLACK, q.x, y + 2.1, q.z, 0.12, 4.2, 0.12); glow.add(GEO.cyl6, 0xfff0c0, q.x, y + 4.35, q.z, 0.42, 0.5, 0.42); }
  { const sm = (sW + sE) / 2, y = parkY(sm); for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6, q = pt(sm + Math.cos(a) * 3.2, 11.3 - Math.sin(a) * 2.4); stat.box(FRESH, q.x, y + 0.22, q.z, 0.6, 0.45, 1.3, -q.h - a); } }
  for (const s of [pierS[4], pierS[8]]) if (s) { const q = pt(s, PARK_S + 1.4), y = parkY(s); stat.box(GRANITE, q.x, y - 0.15, q.z, 2.8, 0.3, 4.2, -q.h).box(GRANITE, q.x, y + 0.3, q.z, 2.8, 0.6, 0.3, -q.h); }

  // ---- new westbound span: foundation stage (no steel yet)
  let wA = -1, wB = -1; for (let s = sW - 40; s < sE + 40; s += 2) if (wetAt(s, NEW_C)) { if (wA < 0) wA = s; wB = s; }
  if (wA < 0) { wA = sW + 60; wB = sE - 60; }
  const mid = (wA + wB) / 2, newPiers = [0, 1, 2, 3].map(i => mid + (i - 1.5) * 73), shafts = [NEW_C - 7, NEW_C, NEW_C + 7]; // west -> east
  newPiers.forEach((s, i) => { const q0 = pt(s, NEW_C);
    if (i >= 2) { // east piers: steel starter casings being drilled
      for (const o of shafts) { const q = pt(s, o); stat.add(GEO.cyl, STEEL, q.x, WL + 0.6, q.z, 3.05, 6, 3.05).add(GEO.ring, RUST, q.x, WL + 3.55, q.z, 3.1, 0.15, 3.1); }
      for (const d of [-2.3, 2.3]) { const q = pt(s + d, NEW_C); stat.box(0x5a5e62, q.x, WL + 2.2, q.z, 19, 0.6, 0.4, -q.h); }
      for (const [d, o] of [[-2.3, NEW_C - 9.5], [2.3, NEW_C - 9.5], [-2.3, NEW_C + 9.5], [2.3, NEW_C + 9.5]]) { const q = pt(s + d, o); stat.add(GEO.cyl, STEEL, q.x, WL + 0.8, q.z, 0.6, 3.6, 0.6); }
    } else { // west piers: shafts done, tie beam at the water line, column cages going up
      stat.box(FRESH, q0.x, WL + 0.8, q0.z, 19, 2.4, 3.3, -q0.h);
      shafts.forEach((o, k) => { const q = pt(s, o), H = i === 0 ? 9 : 5;
        if (i === 0 && k === 1) { stat.box(0xe0aa00, q.x, WL + 5.5, q.z, 2.6, 7, 2.6, -q.h); for (let r = 0; r < 4; r++) stat.box(0x5c4a10, q.x, WL + 2.8 + r * 1.8, q.z, 2.65, 0.12, 2.65, -q.h); }
        else { for (let b = 0; b < 10; b++) { const a = b / 10 * Math.PI * 2; stat.box(RUST, q.x + Math.cos(a) * 0.9, WL + 2 + H / 2, q.z + Math.sin(a) * 0.9, 0.05, H, 0.05); }
          for (let r = 1; r < H; r += 1.6) stat.add(GEO.ring, RUST, q.x, WL + 2 + r, q.z, 1.85, 0.05, 1.85); } }); }
  });
  function crane(s, off, aim, up, base, barge) { // crawler crane, lattice boom; aim = radians from travel toward the right
    const q = pt(s, off), r = side(q), dir = { x: q.dx * Math.cos(aim) + r.x * Math.sin(aim), z: q.dz * Math.cos(aim) + r.z * Math.sin(aim) }, ang = Math.atan2(dir.x, dir.z), len = 48;
    if (barge) stat.box(0x50555b, q.x, base - 0.9, q.z, 12, 1.8, 30, -q.h);
    stat.box(0x2a2c2f, q.x, base + 0.5, q.z, 5.5, 1.0, 7, -q.h).box(YEL, q.x, base + 2.1, q.z, 4.2, 2.2, 5.5, ang);
    for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24, along = t * len * Math.cos(up), h = base + 3.2 + t * len * Math.sin(up);
      for (const sd of [-0.9, 0.9]) stat.box(YEL, q.x + dir.x * along + Math.cos(ang) * sd, h, q.z + dir.z * along - Math.sin(ang) * sd, 0.2, 0.2, len / 24 + 0.1, ang, -up);
      if (i % 2 === 0) stat.box(YEL, q.x + dir.x * along, h, q.z + dir.z * along, 1.8, 0.12, 0.12, ang); }
    const tA = len * Math.cos(up), tH = base + 3.2 + len * Math.sin(up), tx = q.x + dir.x * tA, tz = q.z + dir.z * tA, drop = tH - WL - 6;
    stat.box(0x222222, tx, tH - drop / 2, tz, 0.05, drop, 0.05).box(0xffb000, tx, tH - drop, tz, 0.9, 1.1, 0.9); glow.box(0xff3b2e, tx, tH + 0.6, tz, 0.4, 0.4, 0.4);
  }
  crane(newPiers[3], NEW_C - 17, 1.35, 0.95, WL + 1.8, true);
  { const q = pt(newPiers[3] - 34, NEW_C - 16); stat.box(0x50555b, q.x, WL + 0.9, q.z, 10, 1.8, 26, -q.h);
    for (let k = 0; k < 3; k++) { const c = pt(newPiers[3] - 34 + (k - 1) * 3.2, NEW_C - 16); stat.add(GEO.cyl, STEEL, c.x, WL + 3.4, c.z, 3.05, 9, 3.05, -q.h, Math.PI / 2); }
    const t = pt(newPiers[3] - 50, NEW_C - 16); stat.box(0x1d3557, t.x, WL + 0.8, t.z, 5, 1.6, 9, -t.h).box(WHITE, t.x, WL + 2.6, t.z, 3.4, 2, 3.4, -t.h).box(GLASS, t.x, WL + 3.2, t.z, 3.5, 0.6, 3.5, -t.h); }
  const trTop = WL + 4.5, tr0 = wA - 24, tr1 = Math.max(newPiers[2] + 10, wA);
  for (let s = tr0; s <= tr1; s += 9) { const q = pt(s, TRESTLE_C);
    for (const o of [-3.6, 3.6]) { const p = pt(s, TRESTLE_C + o); stat.add(GEO.cyl, STEEL, p.x, (WL - 2 + trTop - 0.9) / 2, p.z, 0.76, trTop - 0.9 - WL + 2, 0.76); }
    stat.box(0x4a4e52, q.x, trTop - 0.75, q.z, 9, 0.6, 0.6, -q.h); }
  for (let s = tr0; s < tr1; s += 9) { const s1 = Math.min(tr1, s + 9); for (const o of [-3, -1, 1, 3]) seg(s, s1, TRESTLE_C + o, trTop - 0.3, 0.35, 0.5, 0x4a4e52);
    seg(s, s1, TRESTLE_C, trTop - 0.03, 9.4, 0.12, TIMBER); for (const o of [-4.6, 4.6]) seg(s, s1, TRESTLE_C + o, trTop + 1.05, 0.08, 0.08, YEL); }
  for (let s = tr0; s <= tr1; s += 3) for (const o of [-4.6, 4.6]) { const q = pt(s, TRESTLE_C + o); stat.box(YEL, q.x, trTop + 0.55, q.z, 0.08, 1.1, 0.08); }
  for (const s of newPiers.slice(0, 2)) { const a = pt(s, TRESTLE_C + 4.8), b = pt(s, NEW_C - 8.5), m = pt(s, (TRESTLE_C + 4.8 + NEW_C - 8.5) / 2); stat.box(0x4a4e52, m.x, trTop - 0.3, m.z, Math.hypot(a.x - b.x, a.z - b.z), 0.3, 2.4, -m.h); }
  crane(newPiers[2] - 6, TRESTLE_C, 1.25, 1.05, trTop, false);
  { const q = pt(tr0 + 4, TRESTLE_C - 1.5); stat.box(0xffd000, q.x, trTop + 0.6, q.z, 1.4, 1.2, 2.6, -q.h).add(GEO.cyl, 0x888888, q.x, trTop + 5, q.z, 0.15, 9, 0.15); glow.box(0xfff8e0, q.x, trTop + 9.6, q.z, 2.2, 0.8, 0.3, -q.h); }
  { const q = pt(newPiers[3] - 30, NEW_C - 20); stat.box(0xffd000, q.x, WL + 2.4, q.z, 1.4, 1.2, 2.6, -q.h).add(GEO.cyl, 0x888888, q.x, WL + 6.8, q.z, 0.15, 9, 0.15); glow.box(0xfff8e0, q.x, WL + 11.4, q.z, 2.2, 0.8, 0.3, -q.h); }
  for (let o = -46; o <= -14; o += 0.6) { const q = pt(wA - 3, o); stat.box((o * 5 | 0) % 2 ? 0x4a3a2c : 0x5a4636, q.x, WL + 0.6, q.z, 0.6, 3.6, (o * 5 | 0) % 2 ? 0.35 : 0.6, -q.h); } // sheet piles at the Providence bank

  // ---- ramps: India Street on-ramp (merges into the right lane), Taunton Ave / Warren Ave exit just past the bridge
  const ramps = [];
  function ramp(pts, y0f, y1f) { const r = polyline(geo, pts), pos = [], uv = [], idx = []; let n = 0;
    const yAt = s => { const t = s / r.L; return y0f() * (1 - t) + y1f() * t; };
    for (let s = 0; s <= r.L; s += 4) { const q = r.at(s, 0), a = r.at(s, -3.3), b = r.at(s, 3.3), y = yAt(s) + 0.03;
      pos.push(a.x, y, a.z, b.x, y, b.z); uv.push(0.18, s / 40, 0.62, s / 40); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); n++;
      if ((s / 4 | 0) % 1 === 0) for (const o of [-3.6, 3.6]) { const p = r.at(s + 2, o); stat.box(CONC, p.x, yAt(s + 2) + 0.4, p.z, 0.45, 0.8, 4.06, -q.h); }
      if (y - ground(q.x, q.z) > 4.5 && (s / 4 | 0) % 7 === 0) stat.add(GEO.cyl, CONC, q.x, (y + ground(q.x, q.z)) / 2, q.z, 1.1, y - ground(q.x, q.z), 1.1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, roadMat)); ramps.push({ r, yAt }); return { r, yAt }; }
  const near = (lat, lon) => { const p = geo.toWorld(lat, lon); let best = 0, bd = 1e9; for (let s = 0; s < L; s += 2) { const q = at(s, 0), d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = s; } } return best; };
  const sMerge = near(ONRAMP[ONRAMP.length - 1][0], ONRAMP[ONRAMP.length - 1][1]), sExit = near(TAUNTON[0][0], TAUNTON[0][1]);
  const onr = ramp(ONRAMP, () => { const p = geo.toWorld(ONRAMP[0][0], ONRAMP[0][1]); return world.roadY(p.x, p.z) + 0.05; }, () => deckY(sMerge));
  const tk = ramp(TAUNTON, () => deckY(sExit), () => { const p = geo.toWorld(TAUNTON[TAUNTON.length - 1][0], TAUNTON[TAUNTON.length - 1][1]); return Math.max(world.roadY(p.x, p.z), deckY(sExit) - 4); });
  const kEnd = tk.yAt(tk.r.L);
  const trimTo = (pts, minD) => { const out = []; for (const p of pts) { const w = geo.toWorld(p[0], p[1]); let d = 1e9; for (let s = Math.max(0, sExit - 50); s < Math.min(L, sExit + 400); s += 4) { const q = at(s, 0); d = Math.min(d, Math.hypot(q.x - w.x, q.z - w.z)); } if (d < minD && out.length > 2) break; out.push(p); } return out; };
  const ta = trimTo(TAUNTON_A, 20); if (ta.length > 2) ramp(ta, () => kEnd, () => { const p = geo.toWorld(ta[ta.length - 1][0], ta[ta.length - 1][1]); return world.roadY(p.x, p.z) + 0.05; });
  ramp(TAUNTON_B, () => kEnd, () => { const p = geo.toWorld(TAUNTON_B[TAUNTON_B.length - 1][0], TAUNTON_B[TAUNTON_B.length - 1][1]); return world.roadY(p.x, p.z) + 0.05; });

  // ---- Crook Point bascule bridge, stuck raised
  { const c = geo.toWorld(CROOK_POINT[0], CROOK_POINT[1]), gy = Math.max(0, ground(c.x, c.z)), ang = 1.25, len = 64, yaw = Math.PI * 0.08, fx = Math.sin(yaw), fz = Math.cos(yaw), DARK = 0x2f3438;
    stat.box(CONC, c.x, gy + 4, c.z, 12, 8, 14, yaw); stat.box(0x3c3f43, c.x, gy + 13, c.z, 9, 6, 9, yaw);
    for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16, h = gy + 9 + t * len * Math.sin(ang), a = t * len * Math.cos(ang);
      for (const sd of [-3.2, 3.2]) { const x = c.x + fx * a + Math.cos(yaw) * sd, z = c.z + fz * a - Math.sin(yaw) * sd;
        stat.box(DARK, x, h, z, 0.7, 0.7, len / 16 + 0.2, yaw, -ang).box(DARK, x - fx * 2.6, h + 1.0, z - fz * 2.6, 0.4, 0.4, len / 16 + 0.2, yaw, -ang); }
      if (i % 2 === 0) stat.box(DARK, c.x + fx * a, h, c.z + fz * a, 6.4, 0.35, 0.35, yaw, -ang); } }

  // ---- signs
  const regTex = lines => signTex(400, 512, '#f6f6f2', '#111', lines, true);
  for (const [s, tx] of [[sW - 60, regTex([['SPEED', 96, 120], ['LIMIT', 96, 225], ['40', 190, 370]])], [sW + 140, regTex([['TRUCKS', 78, 110], ['USE', 78, 205], ['RIGHT', 78, 300], ['LANE', 78, 395]])]]) {
    if (s < 5 || s > L - 20) continue; const q = pt(s, EDGE_R + 0.6);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide })); m.position.set(q.x, q.y + 2.6, q.z); m.rotation.y = -q.h; group.add(m);
    stat.box(0x777777, q.x, q.y + 1.0, q.z, 0.09, 2.0, 0.09); }
  function guide(s, lines, off, w) { const q = pt(s, off), p = pt(s, EDGE_R + 0.8); stat.box(0x8d949b, p.x, p.y + 3.8, p.z, 0.45, 7.6, 0.45); seg(s - 0.2, s + 0.2, (EDGE_R + 0.8 + off - w / 2) / 2, p.y + 7.6, Math.abs(EDGE_R + 0.8 - off + w / 2), 0.35, 0x8d949b);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 3), new THREE.MeshLambertMaterial({ map: signTex(1024, 384, '#0b6b3a', '#ffffff', lines, true), side: THREE.DoubleSide })); m.position.set(q.x, q.y + 9.3, q.z); m.rotation.y = -q.h; group.add(m); }
  guide(Math.min(L - 30, Math.max(30, iW - 120)), [['195 EAST', 120, 110], ['East Providence', 100, 245], ['Fall River · Cape Cod', 60, 335]], 0, 8);
  guide(Math.max(30, sE - 90), [['Taunton Ave · Warren Ave', 74, 120], ['EXIT ONLY', 64, 230], ['↘', 110, 320]], 3.2, 7);
  group.add(stat.mesh(BODY), glow.mesh(LIGHT));

  // ---- traffic: eastbound (yours) and westbound on its own carriageway; trucks keep right; a trickle from the on-ramp
  const cars = [];
  const kindFor = lane => { let k = pickKind(); if (lane !== 2) while (k === 'boxtruck' || k === 'semi' || k === 'bus') k = pickKind(); return k; };
  for (const dir of [1, -1]) for (let li = 0; li < 3; li++)
    for (let s = 20; s < L - 20;) { const v = vehicle(kindFor(li)); group.add(v.g); cars.push({ m: v.g, dir, lane: li, s: s + v.len / 2, v: 0, len: v.len }); s += v.len + (dir > 0 ? 2.2 : 3.5) + Math.random() * (dir > 0 ? 2.5 : 5); }
  const rampCars = []; for (let s = 6; s < onr.r.L - 10; s += 9 + Math.random() * 6) { const v = vehicle(pickKind()); group.add(v.g); rampCars.push({ m: v.g, s, v: 0, len: v.len }); }
  const START = Math.max(10, (iW >= 0 ? iW : 60) - 60); // just before the arch bridge
  const player = { m: vehicle('sedan', 0xff3d6e).g, dir: 1, lane: 1, s: START, v: 0, laneX: LANES[1], len: 4.5 }; group.add(player.m);
  { const i = cars.findIndex(o => o.dir > 0 && o.lane === 1 && Math.abs(o.s - START) < 9); if (i >= 0) { group.remove(cars[i].m); cars.splice(i, 1); } }
  let t = 0, stuck = 0, moved = 0, msgT = 0, laneLock = 0;
  const MSGS = ['Speed limit 40', 'Trucks: right lane only', 'India St ramp merging', 'Three lanes each way, one bridge', 'Still on the bridge', 'New span opens: fall 2028', 'Taunton Ave: exit only'];
  const ui = { stuck: document.getElementById('jStuck'), moved: document.getElementById('jMoved'), msg: document.getElementById('jMsg') };
  const offOf = o => (o.dir > 0 ? LANES[o.lane] : wOff(o.s) - LANES[o.lane]);
  function place(o, off) { const q = pt(o.s, off); o.m.position.set(q.x, q.y + 0.03, q.z); o.m.rotation.y = -q.h + (o.dir < 0 ? Math.PI : 0); }
  const gapAhead = (dir, lane, s, len) => { let m = 1e9; for (const o of cars) if (o.dir === dir && o.lane === lane && (o.s - s) * dir > 0) { const g = Math.abs(o.s - s) - (o.len + len) / 2; if (g < m) m = g; } return m; };
  return {
    start() { group.visible = true; carve(true); if (world.roads) world.roads.visible = false; t = 0; stuck = 0; moved = 0; player.s = START; player.lane = 1; player.laneX = LANES[1]; player.v = 0; },
    stop() { group.visible = false; carve(false); if (world.roads) world.roads.visible = true; },
    honk() { ui.msg.textContent = 'Honk! Nobody moved.'; msgT = 2; },
    step(dt, c) {
      t += dt; stuck += dt; msgT -= dt;
      for (const car of cars) {
        const near = Math.abs(car.s - player.s) < 260; car.m.visible = near;
        const wave = Math.max(0, Math.sin(t * 0.35 - car.s * 0.03 * car.dir + car.lane * 1.7 + (car.dir < 0 ? 2 : 0)));
        let v = wave * wave * (car.dir > 0 ? 2.2 : 5);
        if (gapAhead(car.dir, car.lane, car.s, car.len) < 2.2) v = 0;
        if (car.dir > 0 && player.lane === car.lane && player.s > car.s && player.s - car.s - (player.len + car.len) / 2 < 2.2) v = 0;
        car.v += (v - car.v) * Math.min(1, dt * 3); if (v === 0 && car.v < 0.4) car.v = 0;
        car.s += car.v * dt * car.dir;
        if (car.dir > 0 && car.s > L - 5) car.s -= L - 30; if (car.dir < 0 && car.s < 5) car.s += L - 30;
        if (near) { car.m.userData.lights.material = car.v < 0.3 ? BRAKE : DIM; place(car, offOf(car)); }
      }
      for (const rc of rampCars) { // on-ramp crawl; at the end of the ramp they fold into the right lane and a new one appears
        const near = Math.abs(sMerge - player.s) < 420; rc.m.visible = near; if (!near) continue;
        rc.v += ((Math.sin(t * 0.5 + rc.s * 0.05) > 0.2 ? 1.6 : 0) - rc.v) * Math.min(1, dt * 2); rc.s += rc.v * dt;
        if (rc.s > onr.r.L - 3) rc.s = 4 + Math.random() * 6;
        const q = onr.r.at(rc.s, 0); rc.m.position.set(q.x, onr.yAt(rc.s) + 0.06, q.z); rc.m.rotation.y = -q.h; rc.m.userData.lights.material = rc.v < 0.3 ? BRAKE : DIM; }
      player.v += (c.gas > 0.1 ? c.gas * 2.5 : -4) * dt; player.v = Math.max(0, Math.min(3.5, player.v));
      if (gapAhead(1, player.lane, player.s, player.len) < 2) player.v = 0;
      player.s += player.v * dt; moved += player.v * dt;
      player.m.userData.lights.material = player.v < 0.3 ? BRAKE : DIM;
      laneLock -= dt;
      if (laneLock <= 0 && Math.abs(c.steer) > 0.5) {
        const want = player.lane + (c.steer > 0 ? 1 : -1);
        if (want < 0) { ui.msg.textContent = 'That\u2019s the median'; msgT = 2; }
        else if (want > 2) { ui.msg.textContent = 'That\u2019s the railing'; msgT = 2; }
        else { const clear = !cars.some(o => o.dir > 0 && o.lane === want && Math.abs(o.s - player.s) < (o.len + player.len) / 2 + 1.5);
          if (clear) { player.lane = want; if (want === 2) { ui.msg.textContent = 'Truck lane. Good luck.'; msgT = 2; } } else { ui.msg.textContent = 'No room. Nobody lets you in.'; msgT = 2; } }
        laneLock = 0.6;
      }
      player.laneX += (LANES[player.lane] - player.laneX) * Math.min(1, dt * 3);
      if (player.s > L - 60) { const back = player.s - START; player.s -= back; for (const o of cars) if (o.dir > 0) { o.s -= back; if (o.s < 10) o.s += L - 30; } ui.msg.textContent = 'Somehow you are back at the Iway'; msgT = 3; }
      place(player, player.laneX);
      if (msgT <= 0) { ui.msg.textContent = MSGS[Math.floor(t / 6) % MSGS.length]; msgT = 6; }
      ui.stuck.textContent = `${Math.floor(stuck)} min`; ui.moved.textContent = `${Math.round(moved * 3.28)} ft`;
      return player.m;
    },
    player,
    dbg() { const P = s => { const q = pt(s, 0); return [Math.round(q.x), Math.round(q.y), Math.round(q.z)]; }; return { L, sW, sE, iW, iE, sMerge, sExit, START, carved: carved.length, pts: { start: P(START), iway: P((iW + iE) / 2), merge: P(sMerge), mid: P((sW + sE) / 2), exit: P(sExit), hill: P(L - 300) } }; },
  };
}
