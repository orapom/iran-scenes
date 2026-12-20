// Pilgrims in the courtyard, kept small and far from the camera as the brief asks: modest figures with no faces, in
// the mix the photos show (c5, c8, itto day): women in black chadors (a few in white or light patterned prayer
// chadors), men in light shirts or dark jackets and trousers, children beside them; most walk or stand in loose
// groups at different depths, some sit or kneel on the prayer carpets, a few bow in prayer. Each figure has a soft
// contact shadow under it. Nobody stands within 20 m of the camera.
import {
  InstancedMesh, LatheGeometry, Vector2, SphereGeometry, CylinderGeometry, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, Object3D, Color,
  PlaneGeometry, CanvasTexture, BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { SAQQA } from './saqqa.js';

const lathe = (pts, seg) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg).toNonIndexed();
const cyl = (r0, r1, h, x, y, z, rx = 0, rz = 0) => { const g = new CylinderGeometry(r1, r0, h, 6); g.translate(0, h / 2, 0); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g.toNonIndexed(); };
// a limb hanging from a joint at (x, y): swung forward or back by rx, out by rz
const limb = (r0, r1, len, x, y, rx = 0, rz = 0) => { const g = new CylinderGeometry(r0, r1, len, 6); g.translate(0, -len / 2, 0); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, 0); return g.toNonIndexed(); };
const ball = (r, x, y, z, sy = 1) => new SphereGeometry(r, 12, 8).scale(1, sy, 1).translate(x, y, z).toNonIndexed();
const strip = (g) => { g.deleteAttribute('uv'); return g; };
const merge = (l) => mergeGeometries(l.map(strip));

// vertical folds in a chador: the cloth falls in soft pleats from the shoulders, deeper toward the hem, with a
// gathered front where the hand holds it closed
function pleat(g, top = 1.35, n = 9, depth = 0.07) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, z); if (rr < 1e-4 || y > top) continue;
    const t = Math.atan2(x, z), k = Math.min(1, (top - y) / top) ** 0.7;
    const f = 1 + depth * k * (Math.sin(t * n + y * 1.7) * 0.7 + Math.sin(t * (n + 4) - y * 3.1) * 0.3) - 0.06 * k * Math.exp(-((t * t) / 0.08));
    p.setX(i, x * f); p.setZ(i, z * f);
  }
  g.computeVertexNormals(); return g;
}
// the shapes, each standing at the origin facing +z, 1 unit = 1 m for a 1.65 m adult
function shapes() {
  // a chador as it hangs (c2, c5, itto day): a round head under the cloth, no neck, the cloth falling from the crown
  // over the shoulders and widening like a bell to a hem that flares a little at the ground; the hands hold it closed
  // under the chin and at the chest, so the front bulges there and the elbows push it out at the sides; it is a little
  // longer at the back. Width and depth differ (a person is wider than deep).
  const chadorProf = [[0, 0], [0.31, 0], [0.32, 0.02], [0.3, 0.08], [0.27, 0.3], [0.25, 0.6], [0.235, 0.9], [0.235, 1.1], [0.225, 1.25], [0.2, 1.36], [0.16, 1.45], [0.125, 1.53], [0.115, 1.6], [0.09, 1.66], [0.05, 1.695], [0, 1.705]];
  const shapeChador = (g, walk) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const t = Math.atan2(x, z);   // 0 = front
      z *= 0.78;                     // a body is shallower front to back than it is wide
      // the hands under the cloth: a bulge at the chest in front, the elbows out at the sides
      const front = Math.max(0, Math.cos(t)), side = Math.abs(Math.sin(t));
      const chest = Math.exp(-((y - 1.12) ** 2) / 0.02);
      z += front * chest * 0.07; x *= 1 + side * Math.exp(-((y - 1.05) ** 2) / 0.03) * 0.12;
      // the back hangs a little lower and fuller, the hem trails
      if (Math.cos(t) < 0) z -= (1 - Math.min(1, y / 1.2)) * 0.05 * -Math.cos(t);
      // the head bows a little forward
      if (y > 1.42) z += (y - 1.42) * 0.12;
      if (walk) { const k = Math.max(0, 0.9 - y) / 0.9; z = z * (1 - 0.18 * k) - k * 0.08; x *= 1 + 0.1 * k; }
      p.setX(i, x); p.setZ(i, z);
    }
    g.computeVertexNormals(); return g;
  };
  const chadorWalk = pleat(shapeChador(lathe(chadorProf, 32), true), 1.3, 9, 0.07);
  const chadorStand = pleat(shapeChador(lathe(chadorProf, 32), false), 1.3, 11, 0.06);
  // a chador sitting or kneeling: the cloth spread round the folded legs, head and shoulders above
  const chadorSit = lathe([[0, 0], [0.36, 0], [0.37, 0.03], [0.33, 0.12], [0.27, 0.32], [0.22, 0.52], [0.2, 0.66], [0.16, 0.76], [0.125, 0.84], [0.115, 0.9], [0.09, 0.96], [0.05, 0.995], [0, 1.0]], 28);
  { const p = chadorSit.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); p.setZ(i, z * 0.85 + (y < 0.3 ? 0.1 : 0) + (y > 0.82 ? (y - 0.82) * 0.15 : 0)); } chadorSit.computeVertexNormals(); }
  pleat(chadorSit, 0.78, 8, 0.08);
  // bowed in prayer (sujud): knees and hips high at the back, the back sloping down to the head on the floor in front
  const prostrate = merge([
    ball(0.26, 0, 0.36, -0.22, 1.0).scale(1.05, 1.0, 1.15),
    new SphereGeometry(0.24, 10, 8).scale(1.0, 0.75, 1.6).rotateX(0.5).translate(0, 0.27, 0.12).toNonIndexed(),
    ball(0.11, 0, 0.12, 0.5, 0.9),
    lathe([[0, 0], [0.34, 0], [0.3, 0.08], [0, 0.1]], 10).scale(1.0, 1.0, 1.9).translate(0, 0, 0.02),
  ]);
  prostrate.computeVertexNormals();
  // a man walking: legs apart in stride, torso, arms swinging, head (hair, no face)
  const manLegs = merge([limb(0.075, 0.062, 0.88, -0.085, 0.88, 0.3), limb(0.075, 0.062, 0.88, 0.085, 0.88, -0.3)]);
  const manLegsStand = merge([cyl(0.075, 0.065, 0.86, -0.085, 0, 0), cyl(0.075, 0.065, 0.86, 0.085, 0, 0)]);
  const manTorso = merge([lathe([[0, 0.8], [0.165, 0.82], [0.17, 0.98], [0.18, 1.12], [0.205, 1.3], [0.2, 1.37], [0.14, 1.43], [0.055, 1.47], [0, 1.47]], 14), ball(0.048, 0, 1.49, 0), limb(0.05, 0.042, 0.62, -0.215, 1.38, -0.3, -0.06), limb(0.05, 0.042, 0.62, 0.215, 1.38, 0.3, 0.06)]);
  { const p = manTorso.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.21) p.setZ(i, p.getZ(i) * 0.65); manTorso.computeVertexNormals(); }
  const manTorsoSit = merge([lathe([[0, 0.14], [0.17, 0.16], [0.175, 0.4], [0.2, 0.64], [0.14, 0.73], [0.055, 0.78], [0, 0.78]], 14), limb(0.05, 0.042, 0.42, -0.2, 0.7, -0.6, -0.1), limb(0.05, 0.042, 0.42, 0.2, 0.7, -0.6, 0.1)]);
  const manLegsSit = merge([new CylinderGeometry(0.07, 0.07, 0.62, 8).rotateZ(Math.PI / 2).rotateY(0.25).translate(0, 0.08, 0.16).toNonIndexed(), new CylinderGeometry(0.07, 0.07, 0.62, 8).rotateZ(Math.PI / 2).rotateY(-0.25).translate(0, 0.1, 0.2).toNonIndexed(), ball(0.2, 0, 0.1, 0.02, 0.5)]);
  const head = ball(0.1, 0, 1.6, 0, 1.15), headSit = ball(0.1, 0, 0.89, 0, 1.15);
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
    const kind = r() < 0.07 ? 'child' : r() < 0.7 ? 'woman' : 'man';   // c2: ~60% black chador, ~15% white, ~25% men
    list.push({ x, z, pose, kind, w: R(0.9, 1.12), h: R(0.93, 1.07), ry: pose === 'walk' ? (r() < 0.5 ? R(-0.6, 0.6) : R(2.5, 3.8)) + (r() < 0.3 ? 1.57 : 0) : R(0, 6.28), s: kind === 'child' ? R(0.55, 0.7) : R(0.94, 1.06) });
  };
  const group = (x, z, n, rad, pose) => { for (let i = 0; i < n; i++) { const t = R(0, 6.28), d = R(0.3, rad); add(x + Math.cos(t) * d, z + Math.sin(t) * d, typeof pose === 'function' ? pose() : pose); } };
  const mixed = () => (r() < 0.62 ? 'walk' : 'stand');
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
    for (let i = 0; i < n; i++) { const x = c.x + R(-c.w / 2 + 0.4, c.w / 2 - 0.4), z = c.z + R(-c.l / 2 + 0.4, c.l / 2 - 0.4); add(x, z, r() < 0.04 ? 'pray' : 'sit'); }
  }
  for (const p of list) if (p.pose === 'walk' || p.pose === 'stand') { if (onCarpet(p.x, p.z) && r() < 0.5) p.pose = 'sit'; }
  // a row standing in prayer on the carpet nearest the iwan, shoulder to shoulder, facing the shrine
  { const c = carpets.slice().sort((a, b) => a.z - b.z)[0]; if (c) for (let x = c.x - c.w / 2 + 0.5; x < c.x + c.w / 2 - 0.5; x += R(0.62, 0.8)) if (r() < 0.75) { const n = list.length; add(x, c.z - c.l / 2 + 0.6, 'stand'); if (list.length > n) list[n].prayer = true; } }
  // children walking beside their mothers, holding a hand
  for (const p of list.slice()) if (p.pose === 'walk' && p.kind === 'woman' && r() < 0.18) { const n = list.length; add(p.x + Math.cos(p.ry) * 0.45, p.z - Math.sin(p.ry) * 0.45, 'walk'); if (list.length > n) { list[n].kind = 'child'; list[n].s = R(0.55, 0.68); list[n].ry = p.ry; } }
  for (const p of list) if (p.pose === 'pray' || p.pose === 'sit' || p.prayer) p.ry = Math.PI + R(-0.25, 0.25);   // facing the shrine

  // the meshes: one InstancedMesh per part, colours per instance
  const parts = [];
  const mk = (geo, items, colours, rough = 0.85, sheen = 0, print = false) => {
    if (!items.length) return;
    const mat = sheen > 0 ? new MeshPhysicalMaterial({ color: 0xffffff, roughness: rough, sheen: 1, sheenColor: new Color(0x8a909c), sheenRoughness: 0.45 }) : new MeshStandardMaterial({ color: 0xffffff, roughness: rough });
    if (print) mat.userData.print = true;
    const m = new InstancedMesh(geo, mat, items.length);
    const d = new Object3D(), c = new Color();
    items.forEach((p, i) => {
      d.position.set(p.x, 0, p.z); d.rotation.set(0, p.ry, 0); d.scale.set(p.s * p.w, p.s * p.h, p.s * p.w); d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.set(typeof colours === 'function' ? colours(p) : colours[Math.floor(r() * colours.length)]));
    });
    m.castShadow = true; m.receiveShadow = true; scene.add(m); parts.push(m);
  };
  const W = list.filter((p) => p.kind === 'woman' || (p.kind === 'child' && r() < 0.5));
  const M = list.filter((p) => !W.includes(p));
  // black chadors of crepe with a soft sheen (grey where the sky catches the folds), and the white or pale flowered
  // prayer chadors that visitors borrow at the gates (c2, itto day show many of them)
  // c2: about one chador in five is the white prayer chador printed with small dark flowers
  for (const p of W) p.white = r() < 0.2;
  const blackCol = () => ['#2a2a30', '#2f2f35', '#26262b', '#34333a', '#2c2b31'][Math.floor(r() * 5)];
  const whiteCol = () => ['#ecebe6', '#e4e2dc', '#e9e5dd', '#dfe2e8', '#e8e3d8'][Math.floor(r() * 5)];
  mk(S.chadorWalk, W.filter((p) => p.pose === 'walk' && !p.white), blackCol, 0.62, 1);
  mk(S.chadorStand, W.filter((p) => p.pose === 'stand' && !p.white), blackCol, 0.62, 1);
  mk(S.chadorWalk, W.filter((p) => p.pose === 'walk' && p.white), whiteCol, 0.8, 0, true);
  mk(S.chadorStand, W.filter((p) => p.pose === 'stand' && p.white), whiteCol, 0.8, 0, true);
  const darkCol = () => (r() < 0.05 ? '#d8d4cc' : r() < 0.15 ? ['#4a4540', '#3b3f4a', '#5a4b3f'][Math.floor(r() * 3)] : '#26262b');
  mk(S.chadorSit, W.filter((p) => p.pose === 'sit'), darkCol, 0.66, 1);
  mk(S.prostrate, list.filter((p) => p.pose === 'pray'), darkCol, 0.66, 1);
  // c2 (winter): mostly dark coats and jackets, grey, brown, navy, a few light shirts and a red coat
  const shirts = ['#2a2b30', '#3b3f4a', '#4a4540', '#5a4b3f', '#2f3550', '#6d6f75', '#8c8478', '#25272c', '#3d4250', '#7a6a58', '#dfe3ea', '#c9c2b0', '#8c2b2b', '#4d5a46'];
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
  const mats = parts.filter((m) => m.material.isMeshStandardMaterial || m.material.isMeshPhysicalMaterial).map((m) => m.material);
  // by night: each figure lit by the paving's glow in its own colours (white chadors pale, black ones dark), with a
  // warm rim where the floodlit iwan and gold behind them catch the edges, as c5 shows them
  const uLamp = { value: 0 };
  for (const m of mats) {
    const print = !!m.userData.print;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLamp = uLamp;
      if (print) {
        // the white prayer chador's print: small dark flowers scattered over the cloth, in the figure's own space
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            { vec2 q = vec2(atan(vLp.x, vLp.z) * 9.0, vLp.y * 24.0); vec2 c = fract(q + vec2(0.5 * floor(q.y), 0.0)) - 0.5;
              float dotm = 1.0 - smoothstep(0.12, 0.2, length(c)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.4, 0.48), dotm * 0.45); }`);
      }
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { float rim = pow(1.0 - abs(dot(normalize(normal), vec3(0.0, 0.0, 1.0))), 2.0);
            totalEmissiveRadiance += uLamp * (diffuseColor.rgb * vec3(0.55, 0.47, 0.38) + vec3(0.05, 0.035, 0.018) * rim + vec3(0.012, 0.01, 0.008)); }`);
    };
    m.customProgramCacheKey = () => 'irs-person' + (m.isMeshPhysicalMaterial ? 'p' : '') + (print ? 'w' : '');
  }
  return { parts, setNight(k) { uLamp.value = k; } };
}
