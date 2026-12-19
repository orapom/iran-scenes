// Pilgrims in the courtyard, kept small and far from the camera as the brief asks: modest figures with no faces, in
// the mix the photos show (c5, c8, itto day): women in black chadors (a few in white or light patterned prayer
// chadors), men in light shirts or dark jackets and trousers, children beside them; most walk or stand in loose
// groups at different depths, some sit or kneel on the prayer carpets, a few bow in prayer. Each figure has a soft
// contact shadow under it. Nobody stands within 20 m of the camera.
import {
  InstancedMesh, LatheGeometry, Vector2, SphereGeometry, CylinderGeometry, MeshStandardMaterial, MeshBasicMaterial, Object3D, Color,
  PlaneGeometry, CanvasTexture, BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { SAQQA } from './saqqa.js';

const lathe = (pts, seg) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg).toNonIndexed();
const cyl = (r0, r1, h, x, y, z, rx = 0, rz = 0) => { const g = new CylinderGeometry(r1, r0, h, 6); g.translate(0, h / 2, 0); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g.toNonIndexed(); };
// a limb hanging from a joint at (x, y): swung forward or back by rx, out by rz
const limb = (r0, r1, len, x, y, rx = 0, rz = 0) => { const g = new CylinderGeometry(r0, r1, len, 6); g.translate(0, -len / 2, 0); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, 0); return g.toNonIndexed(); };
const ball = (r, x, y, z, sy = 1) => new SphereGeometry(r, 8, 6).scale(1, sy, 1).translate(x, y, z).toNonIndexed();
const strip = (g) => { g.deleteAttribute('uv'); return g; };
const merge = (l) => mergeGeometries(l.map(strip));

// the shapes, each standing at the origin facing +z, 1 unit = 1 m for a 1.65 m adult
function shapes() {
  // a chador walking: draped from the crown to the ground, the hem swinging back, held closed at the chin
  const chadorWalk = lathe([[0, 0], [0.3, 0.0], [0.3, 0.06], [0.26, 0.45], [0.22, 0.9], [0.21, 1.2], [0.19, 1.36], [0.12, 1.44], [0.125, 1.52], [0.11, 1.61], [0.06, 1.67], [0, 1.69]], 12);
  { const p = chadorWalk.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = Math.max(0, 0.9 - y) / 0.9; p.setZ(i, p.getZ(i) * (1 - 0.25 * k) - k * 0.1); p.setX(i, p.getX(i) * (1 + 0.12 * k)); } chadorWalk.computeVertexNormals(); }
  // a chador standing still, the cloth falling straight, a little wider at the shoulders where the arms hold it
  const chadorStand = lathe([[0, 0], [0.27, 0], [0.27, 0.06], [0.24, 0.5], [0.23, 0.95], [0.23, 1.22], [0.19, 1.36], [0.12, 1.44], [0.125, 1.52], [0.11, 1.61], [0.06, 1.67], [0, 1.69]], 12);
  { const p = chadorStand.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.8); chadorStand.computeVertexNormals(); }
  // a chador sitting or kneeling: a low mound with the head and shoulders above
  const chadorSit = lathe([[0, 0], [0.33, 0], [0.31, 0.1], [0.26, 0.34], [0.2, 0.58], [0.18, 0.74], [0.11, 0.8], [0.12, 0.88], [0.1, 0.97], [0.05, 1.02], [0, 1.03]], 12);
  { const p = chadorSit.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.85 + (p.getY(i) < 0.3 ? 0.08 : 0)); chadorSit.computeVertexNormals(); }
  // bowed in prayer: a long low shape
  const prostrate = new SphereGeometry(0.3, 14, 10).scale(1.1, 0.68, 1.5).translate(0, 0.24, 0).toNonIndexed();
  { const p = prostrate.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (p.getY(i) < 0.02) p.setY(i, 0.02); p.setY(i, p.getY(i) * (1 + 0.25 * Math.max(0, -z))); } prostrate.computeVertexNormals(); }
  // a man walking: legs apart in stride, torso, arms swinging, head (hair, no face)
  const manLegs = merge([limb(0.075, 0.062, 0.88, -0.085, 0.88, 0.3), limb(0.075, 0.062, 0.88, 0.085, 0.88, -0.3)]);
  const manLegsStand = merge([cyl(0.075, 0.065, 0.86, -0.085, 0, 0), cyl(0.075, 0.065, 0.86, 0.085, 0, 0)]);
  const manTorso = merge([lathe([[0, 0.82], [0.17, 0.84], [0.18, 1.1], [0.2, 1.34], [0.15, 1.43], [0.06, 1.46], [0, 1.46]], 8), limb(0.05, 0.042, 0.62, -0.215, 1.38, -0.3, -0.06), limb(0.05, 0.042, 0.62, 0.215, 1.38, 0.3, 0.06)]);
  { const p = manTorso.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.21) p.setZ(i, p.getZ(i) * 0.65); manTorso.computeVertexNormals(); }
  const manTorsoSit = lathe([[0, 0.14], [0.17, 0.16], [0.18, 0.4], [0.2, 0.66], [0.15, 0.75], [0.06, 0.78], [0, 0.78]], 8);
  const manLegsSit = ball(0.3, 0, 0.11, 0.08, 0.38);
  const head = ball(0.1, 0, 1.58, 0, 1.15), headSit = ball(0.1, 0, 0.89, 0, 1.15);
  return { chadorWalk, chadorStand, chadorSit, prostrate, manLegs, manLegsStand, manLegsSit, manTorso, manTorsoSit, head, headSit };
}

// a soft round shadow, darker in the middle
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}

// carpets: { x, z, w, l } rectangles people may sit on
export function people(scene, camZ, carpets = []) {
  const r = rng(2024), R = (a, b) => a + r() * (b - a);
  const S = shapes();
  const list = [];
  const onCarpet = (x, z) => carpets.some((c) => Math.abs(x - c.x) < c.w / 2 && Math.abs(z - c.z) < c.l / 2);
  const add = (x, z, pose) => {
    if (z > camZ - 20) return;
    if (Math.hypot(x - SAQQA.x, z - SAQQA.z) < SAQQA.R + 1.4) return;
    const kind = r() < 0.12 ? 'child' : r() < 0.6 ? 'woman' : 'man';
    list.push({ x, z, pose, kind, ry: pose === 'walk' ? (r() < 0.5 ? R(-0.6, 0.6) : R(2.5, 3.8)) + (r() < 0.3 ? 1.57 : 0) : R(0, 6.28), s: kind === 'child' ? R(0.55, 0.7) : R(0.94, 1.06) });
  };
  const group = (x, z, n, rad, pose) => { for (let i = 0; i < n; i++) { const t = R(0, 6.28), d = R(0.3, rad); add(x + Math.cos(t) * d, z + Math.sin(t) * d, typeof pose === 'function' ? pose() : pose); } };
  const mixed = () => (r() < 0.55 ? 'walk' : 'stand');
  // the crowd before the iwan, thinning out toward the courtyard
  for (let i = 0; i < 46; i++) add(R(-7, 7), 1.6 + Math.pow(r(), 1.6) * 10, mixed());
  // small groups and walkers along the arcade, at different depths
  for (let i = 0; i < 10; i++) group(R(-46, 46), R(1.2, 6), 2 + Math.floor(r() * 4), 1.4, mixed);
  for (let i = 0; i < 26; i++) add(R(-48, 48), R(0.8, 3.5), mixed());
  // walkers crossing the open courtyard
  for (let i = 0; i < 24; i++) add(R(-36, 34), R(6, 36), 'walk');
  // round the Saqqakhaneh, drinking and waiting
  for (let i = 0; i < 22; i++) { const t = R(0, 6.28), d = R(SAQQA.R + 1.5, SAQQA.R + 5); add(SAQQA.x + Math.cos(t) * d, SAQQA.z + Math.sin(t) * d, mixed()); }
  // on the carpets: sitting, kneeling, a few bowed in prayer
  for (const c of carpets) {
    const n = Math.round(c.w * c.l / 9);
    for (let i = 0; i < n; i++) { const x = c.x + R(-c.w / 2 + 0.4, c.w / 2 - 0.4), z = c.z + R(-c.l / 2 + 0.4, c.l / 2 - 0.4); add(x, z, r() < 0.18 ? 'pray' : 'sit'); }
  }
  for (const p of list) if (p.pose === 'walk' || p.pose === 'stand') { if (onCarpet(p.x, p.z) && r() < 0.5) p.pose = 'sit'; }
  for (const p of list) if (p.pose === 'pray' || p.pose === 'sit') p.ry = Math.PI + R(-0.25, 0.25);   // facing the shrine

  // the meshes: one InstancedMesh per part, colours per instance
  const parts = [];
  const mk = (geo, items, colours, rough = 0.85) => {
    if (!items.length) return;
    const m = new InstancedMesh(geo, new MeshStandardMaterial({ color: 0xffffff, roughness: rough }), items.length);
    const d = new Object3D(), c = new Color();
    items.forEach((p, i) => {
      d.position.set(p.x, 0, p.z); d.rotation.set(0, p.ry, 0); d.scale.setScalar(p.s); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.set(typeof colours === 'function' ? colours(p) : colours[Math.floor(r() * colours.length)]));
    });
    m.castShadow = true; m.receiveShadow = true; scene.add(m); parts.push(m);
  };
  const W = list.filter((p) => p.kind === 'woman' || (p.kind === 'child' && r() < 0.5));
  const M = list.filter((p) => !W.includes(p));
  const chadorCol = () => (r() < 0.06 ? ['#c9c6c0', '#b9bcc4', '#c8bdb4', '#a9b0bc'][Math.floor(r() * 4)] : ['#121214', '#16161a', '#101012', '#1b1b20', '#19181c'][Math.floor(r() * 5)]);
  mk(S.chadorWalk, W.filter((p) => p.pose === 'walk'), chadorCol);
  mk(S.chadorStand, W.filter((p) => p.pose === 'stand'), chadorCol);
  mk(S.chadorSit, W.filter((p) => p.pose === 'sit'), chadorCol);
  mk(S.prostrate, list.filter((p) => p.pose === 'pray'), chadorCol);
  const shirts = ['#e9e7e2', '#dfe3ea', '#9fb0c6', '#2a2b30', '#6d6f75', '#efe9dc', '#3b4a64', '#efefef', '#c9c2b0', '#4d5a46'];
  const trousers = ['#24252a', '#2f3440', '#3a3a3c', '#4a4740', '#1d1f24'];
  const Mw = M.filter((p) => p.pose === 'walk'), Ms = M.filter((p) => p.pose === 'stand'), Mt = M.filter((p) => p.pose === 'sit');
  mk(S.manLegs, Mw, trousers); mk(S.manLegsStand, Ms, trousers); mk(S.manLegsSit, Mt, trousers);
  mk(S.manTorso, [...Mw, ...Ms], shirts); mk(S.manTorsoSit, Mt, shirts);
  mk(S.head, [...Mw, ...Ms], ['#2a211c', '#1c1714', '#3a2e26', '#6a6460']); mk(S.headSit, Mt, ['#2a211c', '#1c1714', '#3a2e26']);

  // the contact shadows: one soft dark disc under everyone (the sun's shadows fall on top of these)
  const sg = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const sm = new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, color: 0x000000, opacity: 0.9 });
  sm.color.set(0xffffff);
  const sh = new InstancedMesh(sg, sm, list.length);
  const d = new Object3D();
  list.forEach((p, i) => { const k = p.pose === 'sit' || p.pose === 'pray' ? 1.3 : 0.95; d.position.set(p.x, 0.012, p.z); d.rotation.set(0, p.ry, 0); d.scale.set(k * p.s, 1, k * p.s * (p.pose === 'pray' ? 1.6 : 1)); d.updateMatrix(); sh.setMatrixAt(i, d.matrix); });
  sh.renderOrder = 1; scene.add(sh); parts.push(sh);
  void BufferGeometry;
  // by night the lamps on the paving and the gold give the figures a little warm fill, so they are not cut-outs
  const mats = parts.filter((m) => m.material.isMeshStandardMaterial).map((m) => m.material);
  return { parts, setNight(k) { for (const m of mats) { m.emissive.setRGB(0.018, 0.016, 0.014).multiplyScalar(k); } } };
}
