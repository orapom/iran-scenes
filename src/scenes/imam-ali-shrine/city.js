// Najaf round the shrine, seen over the courtyard's walls (a08, b03, b07, b10, b11): the plain at 0.6 m over the
// courtyard, the packed low old town of tan brick and render on the north, east and south, hotels of 8 to 12 storeys
// here and there, water tanks on the roofs, and on the west the long tiled wall of the Sahn Fatimah expansion with its
// upper court (its mass only: the expansion itself is for a later stage). A backdrop: the streets are not the real ones.
import { Group, Mesh, PlaneGeometry, BoxGeometry, InstancedMesh, Object3D, MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/city', name: { fa: 'شهر پیرامون حرم', en: 'The city round the shrine' },
  kind: 'terrain', place: 'imam-ali-shrine', made: 'code',
  size: { w: 1600, d: 1600, h: 42 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#surroundings', 'reference photos a08, b03, b07, b10 (SOURCES.md)'],
  budget: { tris: 90000 },
};

// three kinds of front, 16 x 13 m a sheet: rendered flats with small windows and air conditioners; concrete hotels with bands
// of glass and balconies; brick with tall paired windows; streaked and patched
function facade(kind, night) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = rng(5 + kind * 17), r = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); }; r(night ? '#000' : ['#cbbfa9', '#bdbab2', '#9c6a55'][kind], 0, 0, 256, 256);
  if (!night && kind === 2) for (let y = 0; y < 256; y += 5) r('rgba(70,45,30,0.16)', 0, y, 256, 1);
  if (!night) for (let i = 0; i < 40; i++) r(`rgba(${R() < 0.5 ? '70,60,48' : '235,228,212'},${0.04 + R() * 0.08})`, R() * 256, R() * 256, 4 + R() * 40, 10 + R() * 70);
  const lit = () => (R() < 0.18 ? (R() < 0.7 ? '#e8b46a' : '#cfe0ff') : '#000');
  for (let j = 0; j < 4; j++) { const y = j * 64;
    if (kind === 1) { r(night ? '#000' : '#8b8f92', 0, y + 14, 256, 30); for (let i = 0; i < 8; i++) { r(night ? lit() : R() < 0.4 ? '#4c565e' : '#626d74', i * 32 + 3, y + 16, 26, 26); if (!night && R() < 0.3) r('#d8d2c2', i * 32 + 3, y + 16, 26, 10 + R() * 14); } if (!night) { r('#d9d5cb', 0, y + 46, 256, 9); r('rgba(50,45,40,0.35)', 0, y + 55, 256, 3); } }
    else for (let i = 0; i < 5; i++) { const x = i * 51 + 13, tall = kind === 2; if (tall) { for (const d of [0, 14]) r(night ? lit() : '#4a4640', x + d, y + 12, 11, 36); if (!night) r('#d8c7a8', x - 2, y + 8, 29, 3); } else { r(night ? lit() : R() < 0.2 ? '#8d8576' : '#5f5a54', x, y + 20, 24, 24); if (!night) { r('#e4dac6', x - 3, y + 45, 30, 3); if (R() < 0.45) { r('#e9e6de', x + 4, y + 50, 14, 9); r('rgba(60,50,40,0.3)', x + 5, y + 59, 12, 5); } } } }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return t;
}

export function build(ctx) {
  const { U } = shared(ctx), g = new Group(), R = rng(1202), d = new Object3D(), list = [], c = new Color(); g.name = 'city';
  const ground = new Mesh(new PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#a4957d', roughness: 1 }));
  { // leave out the shrine's own ground: four strips round it
    const S = [[-3000, -140, -3000, 3000], [160, 3000, -3000, 3000], [-140, 160, -3000, -150], [-140, 160, 150, 3000]];
    ground.geometry = mergeGeometries(S.map(([a, b, e, f]) => new PlaneGeometry(b - a, f - e).rotateX(-Math.PI / 2).translate((a + b) / 2, 0.55, (e + f) / 2)));
  } g.add(ground);
  const step = 15;
  for (let x = -760; x < 760; x += step) for (let z = -760; z < 760; z += step) {
    const px = x + R() * 6, pz = z + R() * 6, r = Math.max(Math.abs(px - 12), Math.abs(pz)), far = Math.hypot(px, pz);
    if ((px > -92 && px < 112 && pz > -124 && pz < 90) || (px < -40 && Math.abs(pz) < 82 && px > -330) || Math.abs(pz + 2) < 9 && px > 0 || Math.abs(pz + 90) < 10 && px > 80) continue;   // the shrine and its tents, Sahn Fatimah, the bazaar street
    if (R() < far / 950) continue;
    const tall = R() < (r < 200 ? 0.13 : 0.05), h = tall ? 19 + R() * 13 : 5 + R() * 6.5;   // hotels of six to ten storeys stand close by (a08, b10)
    list.push([px, pz, 10 + R() * 7, h, 10 + R() * 7, R()]);
  }
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mats = [0, 1, 2].map((k) => new MeshStandardMaterial({ map: facade(k, false), roughness: 0.95, emissiveMap: facade(k, true), emissive: '#ffffff', emissiveIntensity: 0 }));
  // windows by world size on the sides, a plain roof
  for (const mat of mats) mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #ifdef USE_INSTANCING
      { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec2 w = abs(normal.y) > 0.5 ? vec2(0.02) : vec2(uv.x * (abs(normal.x) > 0.5 ? sc.z : sc.x) / 16.0, uv.y * sc.y / 13.0); vMapUv = w; vEmissiveMapUv = w; }
      #endif`);
  };
  const kindOf = ([, , , h, , k]) => (h > 18 ? (k < 0.62 ? 1 : k < 0.85 ? 0 : 2) : k < 0.68 ? 0 : k < 0.86 ? 2 : 1);
  mats.forEach((mat, q) => { const L = list.filter((b) => kindOf(b) === q), B = new InstancedMesh(box, mat, L.length); L.forEach(([x, z, w, h, l, k], i) => { d.position.set(x, 0.5, z); d.scale.set(w, h, l); d.updateMatrix(); B.setMatrixAt(i, d.matrix); B.setColorAt(i, c.set(k < 0.3 ? '#efeae0' : k < 0.55 ? '#d9d2c4' : k < 0.8 ? '#f4f3f0' : '#cdbda8').multiplyScalar(0.95 + 0.4 * ((k * 17) % 1))); }); g.add(B); });
  // tanks and stair heads on the roofs
  const near = list.filter(([x, z]) => Math.hypot(x, z) < 320), T = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#cfc8ba', roughness: 0.8 }), near.length); near.forEach(([x, z, w, h, l, k], i) => { d.position.set(x + w * (k - 0.5) * 0.5, 0.5 + h, z + l * ((k * 7) % 1 - 0.5) * 0.5); d.scale.set(1.5 + k * 2, 1.2 + k * 1.4, 2); d.updateMatrix(); T.setMatrixAt(i, d.matrix); }); g.add(T);
  // a set-back top storey on the tall ones, steel masts, and the tower crane over a half-built hotel to the west-north-west (a08)
  { const T2 = near.filter((b) => b[3] > 18), m = new InstancedMesh(box, mats[1], T2.length); T2.forEach(([x, z, w, h, l], i) => { d.position.set(x, 0.5 + h, z); d.scale.set(w * 0.62, 3.2, l * 0.7); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); g.add(m);
    const steel = [], S = (x, y, z, w, h, l) => steel.push(new BoxGeometry(w, h, l).translate(x, y, z)); near.filter((b) => b[5] > 0.9).forEach(([x, z, , h, , k]) => { const t = 7 + (k * 37 % 1) * 16; S(x, h + t / 2, z, 0.22, t, 0.22); S(x, h + t * 0.8, z, 1.6, 0.1, 0.1); S(x, h + t * 0.93, z, 0.1, 0.1, 1.2); });   // masts of 7 to 23 m (b10)
    const cx = -150, cz = -105; for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) S(cx + a, 22, cz + b, 0.22, 43, 0.22); for (let y = 2; y < 43; y += 2.2) { S(cx, y, cz - 0.8, 1.6, 0.14, 0.14); S(cx, y, cz + 0.8, 1.6, 0.14, 0.14); S(cx - 0.8, y, cz, 0.14, 0.14, 1.6); S(cx + 0.8, y, cz, 0.14, 0.14, 1.6); } S(cx, 44, cz + 12, 0.9, 0.9, 46); S(cx, 48, cz, 0.3, 8, 0.3); S(cx, 43, cz - 9, 1.6, 1.8, 3); S(cx, 32, cz + 26, 0.08, 23, 0.08);
    g.add(new Mesh(mergeGeometries(steel), new MeshStandardMaterial({ color: '#8f8a80', roughness: 0.7 }))); }
  g.traverse((o) => { o.userData.noCollide = true; });
  g.userData.applyColors = () => { for (const m of mats) m.emissiveIntensity = 0.75 * U.uLamp.value; };
  return g;
}
