// People at Persepolis as built: guards at doorways and stair feet, a few courtiers and attendants in the halls, one delegation led by the hand in the court before the Apadana, scribes in the Treasury. Attested by the
// reliefs: Persians in long robes with fluted hats and lances held upright before them, on both sides of doorways and stairs; Medes in tunic and trousers with round felt caps; ushers with a staff leading the
// first man of each delegation by the hand; attendants with towel, flask and dishes. Their numbers and places: a judgement (A). The throne stands empty: no king is made up here.
// The figures are the shared library's (src/lib/people.js); hats, lances, shields and staffs, which it lacks, are put on here. It has no pleated Persian robe with wide sleeves yet: the gown stands in for it.
import { CylinderGeometry, Group, InstancedMesh, Matrix4, Object3D, SphereGeometry, Float32BufferAttribute, MeshStandardMaterial, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makePeople } from '../../lib/people.js';
import { TURN, toSite } from './frame.js';
import { APA, courtY, floorY } from './apadana-plan.js';
import { HC, yF as yH, G as GH } from './hundred-plan.js';
import { TA, yF as yA, yC as yTC } from './tachara-plan.js';
import { HD, yF as yD, G as GD } from './hadish-plan.js';
import { TP, yF as yP } from './tripylon-plan.js';
import { T_AT, yT } from './treasury-plan.js';
import { yG } from './garrison-plan.js';

const ROBE = ['#b08a4e', '#c9bfa2', '#8f4a3a', '#a9743f', '#5a6c86', '#bda777'], TUNIC = ['#7f3b2c', '#6c6848', '#b8955a', '#4c607c', '#8a6a48'], TUNIC_LEG = ['#8a4a3a', '#6a6650', '#b39460', '#53678a', '#7e6244'], TROU = ['#b9a888', '#8c4a34', '#cbbf9f', '#5a6a80'], phone = () => typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 600;
// who stands where: [frame, u, v, y, rot (0: toward the frame's south), kind, how it is lit: 0 open air, 1 portico, 2 hall, 3 the Treasury's rooms, 4 the courts' business; 3 and 4 by day only]; what comes first is kept on small screens
const N = Math.PI, E = Math.PI / 2, W = -Math.PI / 2;
export function places() {
  const P = [], at = (cx, cz, y) => (u, v, rot, kind, lit = 0, o = {}) => P.push({ tx: cx + u, tz: cz + v, y: typeof y === 'function' ? y(u, v) : y, rot, kind, lit, ...o });
  // the Apadana: guards beside its doorways, courtiers in the hall, the court with a delegation before the eastern stair
  const a = at(APA.cx, APA.cz, (u) => floorY(u) - 0.05), ac = at(APA.cx, APA.cz, (u, v) => courtY(u, v) + 0.02), H = APA.outer + 0.75;
  for (const c of [-8.65, 8.65]) for (const s of [-1, 1]) a(c + s * 4.1, -H, N, s < 0 ? 'persian' : 'mede', 1); for (const s of [-1, 1]) { a(H, s * 4.4, E, s < 0 ? 'persian' : 'mede', 1); a(-H, s * 4.4, W, 'persian', 1); }
  for (const s of [-1, 1]) { a(s * 3.4, 25.6, N, 'attendant', 2); a(s * 4.2, 18.2, N, 'guard2', 2); } a(-6.6, 6.2, 0.9, 'courtier', 2); a(-5.5, 7.1, -2.0, 'courtMede', 2); a(-6.8, 7.4, 2.4, 'courtier', 2); a(12.6, -12.2, 0.5, 'courtMede', 2); a(12.9, -11.0, 3.4, 'courtier', 2); a(0.9, 12.5, N, 'usher', 2);
  { const u0 = 78, v0 = 4.5; ac(u0, v0, W, 'usher', 4); ac(u0 + 0.75, v0 - 0.35, W, 'led', 4); [['bearer', 2.3, 0.1], ['bearer', 3.8, -0.3], ['dish', 5.4, 0.2], ['bearer', 7.0, -0.1], ['walker', 8.5, 0.3]].forEach(([k, d, e]) => ac(u0 + d, v0 + e, W, k, 4)); ac(u0 + 4.6, v0 - 4.2, 0.4, 'courtMede', 4); ac(u0 + 5.6, v0 - 3.5, -1.9, 'courtier', 4); }
  for (const s of [-1, 1]) { ac(APA.edge + 14.9, s * 9.5, E, 'persian'); ac(s * 9.5, -(APA.edge + 14.9), N, 'persian'); }
  // the Hall of a Hundred Columns
  const h = at(HC.cx, HC.cz, yH + 0.012); for (const c of [-2 * GH, 2 * GH]) for (const s of [-1, 1]) h(c + s * 4.2, -HC.nw - 0.7, N, s < 0 ? 'persian' : 'mede', 1); for (const s of [-1, 1]) { h(s * 3.9, 26.0, N, 'attendant', 2); h(s * 4.6, 18.6, N, 'guard2', 2); h(s * (HC.pu + 1.6 - 2.4), -43.0, s > 0 ? W : E, 'persian', 1); } h(5.6, -8.8, 0.7, 'courtier', 2); h(6.6, -7.9, -2.3, 'courtMede', 2); h(-9.4, 9.9, 2.0, 'courtier', 2); h(-8.4, 9.3, -1.2, 'courtier', 2);
  // the Tachara, the Hadish, the Tripylon
  const t = at(TA.cx, TA.cz, yA + 0.012); for (const s of [-1, 1]) { t(s * 2.0, 9.6, 0, 'persian', 1); t(s * 4.0, -10.0, N, 'attendant', 2); } t(3.4, 5.9, -2.2, 'dishIn', 2); t(-2.6, -2.0, 0.6, 'courtier', 2); at(TA.cx, TA.cz, yTC + 0.03)(-3.2, 23.2, 0, 'persian'); at(TA.cx, TA.cz, yTC + 0.03)(3.2, 23.2, 0, 'persian');
  const d = at(HD.cx, HD.cz, yD + 0.012); for (const c of [-2 * GD, 2 * GD]) for (const s of [-1, 1]) d(c + s * 2.1, -16.2, N, s < 0 ? 'persian' : 'mede', 1); for (const s of [-1, 1]) d(s * 2.4, 9.2, N, 'attendant', 2); d(-5.6, -5.6, 0.8, 'courtier', 2); d(-4.7, -4.8, -2.2, 'courtMede', 2); d(21.6, -1.1, 0.5, 'dishIn', 2);
  const p = at(TP.cx, TP.cz, yP + 0.012); for (const s of [-1, 1]) { p(s * 2.9, -11.2, N, 'persian', 1); p(s * 2.9, 11.2, 0, 'persian', 1); } p(5.4, 0.9, W - 0.5, 'courtier', 2); p(4.5, 1.5, 1.9, 'courtMede', 2); for (const s of [-1, 1]) at(TP.cx, TP.cz, TP.court + 0.02)(s * 3.0, -26.2, N, 'mede');
  // the Treasury: the entrance's guard, two scribes at the archive's table, a porter
  const r = at(T_AT[0], T_AT[1], yT + 0.015); r(65.4, 4.4, N, 'mede', 3); r(59.0, 41.6, 0.5, 'courtier', 3); r(57.6, 42.4, 1.3, 'dishIn', 3); r(24.4, 47.0, N, 'porter', 3); r(56.0, 59.0, 0.3, 'courtMede', 4); r(56.9, 59.9, -2.4, 'courtier', 4);
  // the soldiers' quarters, the Hall of Thirty-two Columns, the south-eastern tower: a few men at their doors, eating, at the mill, at rest
  const q = at(0, 0, yG + 0.115), S = Math.PI; q(233.9, 116.4, W, 'mede', 2); q(233.9, 113.6, W, 'persian', 2); q(242.6, 107.3, 1.1, 'sitter', 2); q(244.6, 109.6, S + 0.3, 'sitter', 2); q(245.4, 106.4, -0.2, 'sitter', 2); q(243.3, 120.2, 0.6, 'courtMede', 2); q(244.1, 121.1, -2.4, 'courtMede', 2); q(241.7, 146.6, W - 0.6, 'sitter', 2); q(244.6, 158.0, 2.2, 'courtMede', 2); q(254.6, 121.0, 0, 'porter', 2);
  q(238.1, 61.6, 1.2, 'sitter', 2); q(236.0, 60.3, -0.4, 'sitter', 2); q(236.9, 78.9, 2.6, 'courtMede', 2); q(230.0, 70.2, W, 'persian', 1); q(230.0, 75.3, W, 'mede', 1); q(227.6, 33.4, 0.5, 'courtMede', 2);
  a(42.6, 35.4, -1.2, 'mede', 2); a(35.4, 42.6, 1.4, 'sitter', 2);
  return P;
}
const KIND = {
  persian: { o: 'gownMan', p: 'lead', hat: 'fluted', lance: 1 }, guard2: { o: 'gownMan', p: 'lead', hat: 'fluted', lance: 1 }, mede: { o: 'sasMan', p: 'lead', lance: 1 }, courtier: { o: 'gownMan', p: ['stand', 'talk'], hat: 'fluted' }, sitter: { o: 'sasMan', p: 'sitCross' }, courtMede: { o: 'sasMan', p: ['talk', 'stand'] }, attendant: { o: 'gownMan', p: 'armsFolded', hat: 'band' },
  usher: { o: 'gownMan', p: 'lead', hat: 'fluted', staff: 1 }, led: { o: 'sasServant', p: 'stand', hat: 'cap' }, bearer: { o: 'sasServant', p: 'carry', hat: 'cap', load: 1 }, dish: { o: 'sasMan', p: 'carryTray', dish: 1 }, dishIn: { o: 'gownMan', p: 'carryTray', dish: 1, hat: 'band' }, walker: { o: 'sasServant', p: 'stand', hat: 'cap' }, porter: { o: 'sasServant', p: 'carry', hat: 'cap', load: 2 },
};
const c3 = new Color(), paint = (g, hex, f) => { const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, C = []; for (let i = 0; i < p.count; i++) { c3.set(hex); if (f) c3.multiplyScalar(f(p.getX(i), p.getY(i), p.getZ(i))); C.push(c3.r, c3.g, c3.b); } q.setAttribute('color', new Float32BufferAttribute(C, 3)); q.deleteAttribute('uv'); return q; };
// the things they wear and hold, in the figure's own frame (it looks along +z, its feet at 0), for a man 1.75 m tall
const THINGS = {
  fluted: () => { const n = 72, g = new CylinderGeometry(0.119, 0.103, 0.16, n, 3, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.02) continue; const k = 1 + 0.03 * Math.cos(Math.atan2(z, x) * 18); p.setX(i, x * k * 0.92); p.setZ(i, z * k * 1.08); } g.computeVertexNormals(); return paint(g.rotateX(-0.08).translate(0, 1.735, -0.008), '#cdbd94', (x, y, z) => 0.9 + 0.12 * Math.cos(Math.atan2(z, x) * 18)); },
  cap: () => mergeGeometries([paint(new SphereGeometry(0.112, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.95, 1.12, 1.12).translate(0, 1.665, -0.012), '#a9906a', (x, y) => 0.8 + 0.25 * Math.min(1, (y - 1.62) * 8)), paint(new CylinderGeometry(0.113, 0.113, 0.03, 26, 1, true).scale(0.95, 1, 1.12).translate(0, 1.655, -0.012), '#7a5a3a'), paint(new SphereGeometry(0.06, 12, 8).scale(0.7, 1.7, 0.45).translate(0, 1.56, -0.125), '#a08660')]),
  band: () => paint(new CylinderGeometry(0.098, 0.098, 0.03, 28, 1, true).scale(0.92, 1, 1.12).rotateX(-0.12).translate(0, 1.655, -0.006), '#b88a44'),
  lance: () => mergeGeometries([paint(new CylinderGeometry(0.013, 0.015, 2.05, 8).translate(0, 1.03, 0), '#7a5836'), paint(new CylinderGeometry(0.001, 0.026, 0.22, 4).scale(1, 1, 0.35).translate(0, 2.16, 0), '#8f8a7e'), paint(new SphereGeometry(0.028, 10, 8).translate(0, 0.03, 0), '#c79a4a')]).translate(0.2, 0, 0.5),
  staff: () => mergeGeometries([paint(new CylinderGeometry(0.012, 0.015, 1.45, 8).translate(0, 0.73, 0), '#6b4a2c'), paint(new SphereGeometry(0.03, 10, 8).translate(0, 1.47, 0), '#c79a4a')]).translate(0.2, 0, 0.5),
  dish: () => mergeGeometries([paint(new CylinderGeometry(0.2, 0.15, 0.035, 22).translate(0, 0, 0), '#b8924e'), paint(new SphereGeometry(0.075, 14, 9).scale(1, 0.75, 1).translate(0.05, 0.06, 0), '#9c7440'), paint(new CylinderGeometry(0.03, 0.045, 0.13, 12).translate(-0.07, 0.08, 0.02), '#c79a4a')]).translate(0, 1.09, 0.36),
  load1: () => mergeGeometries([paint(new CylinderGeometry(0.06, 0.05, 0.05, 16).translate(0, -0.13, 0), '#b8924e'), paint(new SphereGeometry(0.125, 18, 12).scale(1, 1.1, 1), '#b8924e', (x, y) => 0.9 + 0.12 * Math.sin(y * 90)), paint(new CylinderGeometry(0.075, 0.05, 0.12, 16).translate(0, 0.17, 0), '#c79a4a')]).translate(0, 1.07, 0.31),
  load2: () => paint(new CylinderGeometry(0.16, 0.16, 0.4, 14).rotateZ(Math.PI / 2).scale(1, 0.8, 0.9), '#93703a', (x) => (Math.abs(Math.abs(x) - 0.12) < 0.03 ? 0.6 : 1)).translate(0, 1.05, 0.33),
};
// a crowd's materials under a roof: the sun does not reach in (the library's figures know only the scene's lights); k: how much of sun and sky is left
function indoors(root, k, tag) { root.traverse((o) => { const m = o.material; if (!m || m.isMeshBasicMaterial || m.userData.indoors) return; m.userData.indoors = tag; const prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { prev?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n reflectedLight.directDiffuse *= ${k[0].toFixed(3)}; reflectedLight.directSpecular *= ${k[0].toFixed(3)}; reflectedLight.indirectDiffuse *= ${k[1].toFixed(3)};`); }; m.customProgramCacheKey = () => (ck ? ck.call(m) : '') + tag; m.needsUpdate = true; }); }
export function peopleAsBuilt(era = 'today') {
  const root = new Group(); root.name = 'people-asbuilt'; if (era !== 'complete') return root;
  const small = phone(), all = places().filter((q, i) => !small || i % 5 < 3 || q.kind === 'usher' || q.kind === 'led'), crowds = [], v = toSite(0, 0, 0), o = new Object3D(), m4 = new Matrix4(); void m4;
  for (const lit of [0, 1, 2, 3, 4]) {
    const L = all.filter((q) => q.lit === lit); if (!L.length) continue; const hold = {};
    const points = L.map((q, i) => { const K = KIND[q.kind], s = 0.96 + 0.075 * ((i * 0.618) % 1), j = i * 7 + lit * 3, sas = K.o !== 'gownMan'; toSite(q.tx, q.y, q.tz, v); const rot = q.rot + TURN + (/court/.test(q.kind) ? 0 : 0.05 * Math.sin(i * 9.1));
      for (const k of [K.hat, K.lance && 'lance', K.staff && 'staff', K.dish && 'dish', K.load && 'load' + K.load]) if (k) (hold[k] ??= []).push([v.x, v.y, v.z, rot, s]);
      return { x: v.x, y: v.y, z: v.z, rot, scale: s, outfit: K.o, body: 'man', pose: Array.isArray(K.p) ? K.p[i % K.p.length] : K.p, colors: { top: (sas ? TUNIC : ROBE)[j % (sas ? TUNIC : ROBE).length], bottom: (sas ? TUNIC_LEG : TROU)[(sas ? j : j + 1) % (sas ? TUNIC : TROU).length], acc2: ['#6a4a30', '#8c4a34', '#b88a44'][i % 3], shoe: ['#7a5a3a', '#8c4030', '#4a5c74'][i % 3], beard: 1, hairAmt: 1, hair: '#1b1613' } }; });
    const crowd = makePeople({ points, palette: 'sasanian', seed: 40 + lit, move: false, still: true, lod: { close: small ? 2.5 : 4, near: small ? 8 : 13, far: 34, dot: 60, max: small ? 70 : 125 } });
    const held = new Group(), mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }); for (const [k, Q] of Object.entries(hold)) { const im = new InstancedMesh(THINGS[k](), mat, Q.length); Q.forEach(([x, y, z, r, s], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.computeBoundingSphere(); im.name = 'held-' + k; im.userData.noCollide = true; held.add(im); }
    crowd.group.userData.noCollide = true; const g = new Group(); g.add(crowd.group, held); root.add(g); crowds.push({ crowd, g, lit }); 
  }
  const K = [null, [0.22, 0.8], [0.0, 0.62], [0.0, 0.62], null], shade = () => crowds.forEach((c) => { if (K[c.lit]) indoors(c.g, K[c.lit], '-in' + c.lit); }); shade();
  root.userData.update = (t, dt, cam) => { for (const c of crowds) c.crowd.update(t, dt, cam); shade(); };
  root.userData.applyColors = (col, n) => { for (const c of crowds) { c.g.visible = c.lit < 3 || n < 0.5; c.crowd.applyColors(col, n); const w = n * (c.lit === 2 ? 0.2 : c.lit ? 0.2 : 0.07), day = (1 - n) * (c.lit === 2 || c.lit === 3 ? 0.2 : c.lit === 1 ? 0.05 : 0); c.crowd.setFill(w + day, w * 0.62 + day * 0.95, w * 0.34 + day * 0.86); } };
  root.userData.count = all.length; return root;
}
export const meta = {
  id: 'persepolis-site/people-asbuilt', name: { fa: 'نگهبانان، درباریان و هدیه‌آوران', en: 'Guards, courtiers and a delegation' }, kind: 'person', place: 'persepolis-site', made: 'code',
  size: { w: 300, d: 200, h: 2.3 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 250000 },
};
export function build(ctx = {}) { return peopleAsBuilt(ctx.era ?? 'complete'); }
