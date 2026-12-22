// What grows on the ground: short dry grass on the banks and the west cone, fresh green along the cliff's foot, low grey
// thorn cushions, the pines and the village trees to the west; and the stones: fallen blocks at the foot, grit.
import { InstancedMesh, Object3D, Color, MeshStandardMaterial, IcosahedronGeometry, PlaneGeometry, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, fbm } from '../../tex.js';
import { canvas, tex } from './tex.js';
import { PANELS } from './site.js';
import { near, at } from './path.js';
import { PAVE, pitD } from './ground.js';

export const meta = {
  id: 'naqsh-e-rostam/plants', name: { fa: 'علف خشک و خاربوته‌ها', en: 'Dry grass and thorn cushions' }, kind: 'plant', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 1.2, d: 1.2, h: 0.5 }, sources: ['NOTES.md#ground'], budget: { tris: 110000 },
};
const onPave = (x, z) => x > PAVE.x0 - 0.5 && x < PAVE.x1 + 0.5 && z > PAVE.z0 - 0.5 && z < PAVE.z1 + 0.5;
// cards are lit as the ground under them, so crossed cards never show as dark and bright planes
const lay = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);'); };
function tuftTexture() {
  const W = 256, H = 128, c = canvas(W, H), g = c.getContext('2d'), r = rng(9101);
  for (let k = 0; k < 190; k++) {   // separate thin blades over a wide foot, bleached, a few with a seed head
    const x0 = 24 + r() * (W - 48), len = (0.35 + r() * 0.6) * H * (0.6 + 0.4 * Math.sin(x0 / W * Math.PI)), lean = (r() - 0.5) * 60, t = 0.78 + r() * 0.3;
    g.strokeStyle = `rgb(${214 * t},${196 * t},${152 * t})`; g.lineWidth = 0.9 + r() * 1.1; g.beginPath(); g.moveTo(x0, H); g.quadraticCurveTo(x0 + lean * 0.3, H - len * 0.6, x0 + lean, H - len); g.stroke();
    if (r() < 0.2) { g.fillStyle = g.strokeStyle; g.beginPath(); g.ellipse(x0 + lean, H - len, 1.6, 4, lean * 0.01, 0, 7); g.fill(); }
  }
  return tex(c, true, false);
}
export function grass(groundY) {
  const r = rng(9102), R = (a, b) => a + r() * (b - a), n = noise2(9103, 64), list = [];
  const put = (x, z, s, green) => { if (pitD(x, z) < 1 || onPave(x, z)) return; const p = near(x, z); if (p.d < 1.2) return; list.push([x, groundY(x, z, p), z, s, green]); };
  for (let k = 0; k < 9000; k++) {   // the grass strip along the foot of the rock
    const s = R(-214, 190), d = 1.2 + Math.pow(r(), 1.3) * 11, p = at(s, d); if (fbm(n, s * 0.1, d * 0.2, 2) < 0.42) continue; put(p.x, p.z, R(0.12, 0.34), r() < 0.45 && fbm(n, s * 0.06 + 9, 1, 2) > 0.45);
  }
  for (let k = 0; k < 15000; k++) { const x = R(-190, 210), z = R(86, 212); if (fbm(n, x * 0.05, z * 0.09, 3) < 0.5 - Math.max(0, z - 150) * 0.001 || Math.hypot(x - 18, z - 196) < 3) continue; put(x, z, R(0.07, 0.22), r() < 0.08); }
  for (let k = 0; k < 2600; k++) { const a = r() * 7, q = Math.sqrt(r()) * 31; put(-100 + Math.cos(a) * q, -6 + Math.sin(a) * q, R(0.15, 0.4), false); }
  const card = new PlaneGeometry(1, 1, 1, 2); card.translate(0, 0.5, 0);
  const parts = [0, 1, 2].map((i) => card.clone().rotateY(i * Math.PI / 3));
  const geo = mergeGeometries(parts);
  const mat = new MeshStandardMaterial({ map: tuftTexture(), alphaTest: 0.28, side: DoubleSide, roughness: 1, metalness: 0 });
  const WU = { uTime: { value: 0 } };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = WU.uTime; lay(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
        float sway = sin(uTime * 1.7 + ip.x * 0.31 + ip.z * 0.23) * 0.5 + sin(uTime * 2.9 + ip.x * 0.7) * 0.25;
        transformed.x += sway * 0.12 * position.y * position.y; transformed.z += sway * 0.05 * position.y;`);
  };
  // the tufts stand out on the slope, beyond the floods: no night-light pass on them
  const im = new InstancedMesh(geo, mat, list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s, g], i) => { o.position.set(x, y - 0.02, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(s * R(2, 3.4), s, s * R(2, 3.4)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const t = R(0.8, 1.1); if (g) im.setColorAt(i, c.setRGB(t * 0.6, t * 0.86, t * 0.4)); else im.setColorAt(i, c.setRGB(t, t * R(0.92, 1), t * R(0.85, 0.95))); });
  im.receiveShadow = true;
  return { mesh: im, uniforms: WU };
}


function shrubTexture() {
  const W = 128, H = 96, c = canvas(W, H), g = c.getContext('2d'), r = rng(9201);
  g.clearRect(0, 0, W, H);
  for (let k = 0; k < 160; k++) {   // twigs fanning out from the root into a low dome
    const a = Math.PI * (0.1 + r() * 0.8), len = (0.55 + r() * 0.45) * (34 + Math.sin(a) * 26);   // stays inside the card
    const x1 = W / 2 - Math.cos(a) * len, y1 = H - Math.sin(a) * len * 0.95;
    g.strokeStyle = `rgb(${95 + r() * 30},${85 + r() * 25},${70 + r() * 20})`; g.lineWidth = 0.8 + r() * 1.2;
    g.beginPath(); g.moveTo(W / 2 + (r() - 0.5) * 8, H); g.quadraticCurveTo(W / 2 - Math.cos(a) * len * 0.4, H - Math.sin(a) * len * 0.7, x1, y1); g.stroke();
    for (let q = 0; q < 5; q++) { const t = 0.5 + r() * 0.5; g.fillStyle = r() < 0.7 ? `rgb(${120 + r() * 25},${128 + r() * 22},${92 + r() * 18})` : `rgb(${160 + r() * 20},${150 + r() * 20},${110 + r() * 15})`;
      g.beginPath(); g.ellipse(W / 2 + (x1 - W / 2) * t + (r() - 0.5) * 6, H + (y1 - H) * t + (r() - 0.5) * 5, 2 + r() * 2.5, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); }
  }
  return tex(c, true, false);
}
export function shrubs(groundY) {
  const r = rng(9202), R = (a, b) => a + r() * (b - a), n = noise2(9203, 64), list = [];
  for (let k = 0; k < 9000 && list.length < 420; k++) {
    const x = R(-200, 220), z = R(98, 205); if (onPave(x, z) || Math.hypot(x - 18, z - 196) < 9 || fbm(n, x * 0.05, z * 0.05, 3) < 0.55) continue;
    list.push([x, groundY(x, z), z, R(0.25, 0.6)]);
  }
  const card = new PlaneGeometry(1.4, 1, 1, 1); card.translate(0, 0.5, 0);
  const geo = mergeGeometries([0, 1, 2, 3].map((i) => card.clone().rotateY(i * Math.PI / 4)));
  const mat = new MeshStandardMaterial({ map: shrubTexture(), alphaTest: 0.4, side: DoubleSide, roughness: 1, metalness: 0 }); mat.onBeforeCompile = lay;
  const im = new InstancedMesh(geo, mat, list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s], i) => { o.position.set(x, y - 0.05, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(s, s * R(0.5, 0.75), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const t = R(0.8, 1.05); im.setColorAt(i, c.setRGB(t, t, t * R(0.9, 1))); });
  im.receiveShadow = true; im.castShadow = true;
  return im;
}


export function rubble(groundY, patch) {
  const r = rng(9201), R = (a, b) => a + r() * (b - a), list = [], ns = noise2(9203, 64);
  const put = (x, z, s) => { if (pitD(x, z) > 1 && !onPave(x, z)) list.push([x, groundY(x, z) - s * 0.3, z, s]); };
  for (let k = 0; k < 420; k++) { const s = R(-215, 200); if (PANELS.some((p) => Math.abs(s - p.s) < p.w / 2 + 1)) continue; const q = Math.pow(r(), 3) * 1.1 + 0.1, p = at(s, R(1.5, 7)); put(p.x, p.z, q); }
  // the great fallen block at the foot of the pillar by the cleft (web_48098749143)
  for (const [s, d, q] of [[-22, 4.5, 2.3], [-20, 5.5, 1.6], [-24.5, 4.2, 1.5], [-17, 3.5, 1.0]]) { const p = at(s, d); put(p.x, p.z, q); }
  for (let k = 0; k < 9000 && list.length < 2600; k++) { const x = R(-90, 130), z = R(20, 205); if (fbm(ns, x * 0.06, z * 0.06, 3) < 0.48 + r() * 0.12) continue; put(x, z, Math.pow(r(), 4) * 0.16 + 0.02); }
  const g = new IcosahedronGeometry(1, 0), p = g.attributes.position, n2 = noise2(9202, 16);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.75 + n2(x * 2 + 4, z * 2 + y * 3) * 0.5; p.setXYZ(i, x * k, y * k * 0.8, z * k); }
  g.computeVertexNormals();
  const m = patch(new MeshStandardMaterial({ color: 0xcdb898, roughness: 0.95, flatShading: true }), 'rubble');
  const im = new InstancedMesh(g, m, list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(r(), r() * 6.28, r()); o.scale.set(s * R(0.8, 1.4), s * R(0.5, 0.9), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const t = R(0.72, 1.0); im.setColorAt(i, c.setRGB(t, t * 0.96, t * 0.9)); });
  im.castShadow = im.receiveShadow = true;
  return im;
}


export function farTrees(groundY, patch) {
  const r = rng(9301), R = (a, b) => a + r() * (b - a), list = [];
  for (let k = 0; k < 260; k++) { const x = R(-700, -300), z = R(-40, 420); list.push([x, groundY(x, z), z, R(5, 10)]); }
  for (let k = 0; k < 70; k++) { const x = R(-300, -235), z = R(30, 130); list.push([x, groundY(x, z), z, R(5, 9)]); }
  const g = new IcosahedronGeometry(1, 2), p = g.attributes.position, nn = noise2(9302, 16);
  for (let i = 0; i < p.count; i++) { const k = 0.7 + nn(p.getX(i) * 2 + 5, p.getZ(i) * 2 + p.getY(i) * 2 + 5) * 0.6; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.translate(0, 0.9, 0); g.computeVertexNormals();
  const im = new InstancedMesh(g, patch(new MeshStandardMaterial({ roughness: 1 }), 'ftree'), list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(0, r() * 6, 0); o.scale.set(s * 0.5, s, s * 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setRGB(0.07 + r() * 0.03, 0.1 + r() * 0.04, 0.045)); });
  return im;
}
export const build = () => grass(() => 0).mesh;
