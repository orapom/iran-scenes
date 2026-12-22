// Najaf round the shrine, seen over the courtyard's walls (a08, b03, b07, b10, b11): the plain at 0.6 m over the
// courtyard, the packed low old town of tan brick and render on the north, east and south, hotels of 8 to 12 storeys
// here and there, water tanks on the roofs, and on the west the long tiled wall of the Sahn Fatimah expansion with its
// upper court (its mass only: the expansion itself is for a later stage). A backdrop: the streets are not the real ones.
import { Group, Mesh, PlaneGeometry, BoxGeometry, InstancedMesh, Object3D, MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { faceGeometry, bayGeometries } from './arcade.js';
import { rectPts } from '../../lib/shrine/arch.js';

export const meta = {
  id: 'imam-ali-shrine/city', name: { fa: 'شهر پیرامون حرم', en: 'The city round the shrine' },
  kind: 'terrain', place: 'imam-ali-shrine', made: 'code',
  size: { w: 1600, d: 1600, h: 42 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#surroundings', 'reference photos a08, b03, b07, b10 (SOURCES.md)'],
  budget: { tris: 90000 },
};

function facade(night) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = rng(5); g.fillStyle = night ? '#000' : '#cbbfa9'; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const lit = R() < 0.16; g.fillStyle = night ? (lit ? (R() < 0.7 ? '#e8b46a' : '#cfe0ff') : '#000') : R() < 0.2 ? '#8d8576' : '#77716a'; g.fillRect(i * 51 + 16, j * 64 + 22, 17, 22); if (!night) { g.fillStyle = 'rgba(90,75,55,0.25)'; g.fillRect(i * 51 + 16, j * 64 + 44, 17, 7); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return t;
}

export function build(ctx) {
  const { M, U } = shared(ctx), g = new Group(), R = rng(1202), d = new Object3D(), list = [], c = new Color(); g.name = 'city';
  const ground = new Mesh(new PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#a4957d', roughness: 1 }));
  { // leave out the shrine's own ground: four strips round it
    const S = [[-3000, -140, -3000, 3000], [160, 3000, -3000, 3000], [-140, 160, -3000, -150], [-140, 160, 150, 3000]];
    ground.geometry = mergeGeometries(S.map(([a, b, e, f]) => new PlaneGeometry(b - a, f - e).rotateX(-Math.PI / 2).translate((a + b) / 2, 0.55, (e + f) / 2)));
  } g.add(ground);
  const step = 15;
  for (let x = -760; x < 760; x += step) for (let z = -760; z < 760; z += step) {
    const px = x + R() * 6, pz = z + R() * 6, r = Math.max(Math.abs(px - 12), Math.abs(pz)), far = Math.hypot(px, pz);
    if (r < 92 || (px < -40 && Math.abs(pz) < 85 && px > -330) || Math.abs(pz + 6) < 6 && px > 0) continue;   // the shrine, Sahn Fatimah, the bazaar street
    if (R() < far / 950) continue;
    const tall = far > 130 && R() < 0.045, h = tall ? 15 + R() * 14 : 5 + R() * 6.5;
    list.push([px, pz, 10 + R() * 7, h, 10 + R() * 7, R()]);
  }
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), day = facade(false), lit = facade(true);
  const mat = new MeshStandardMaterial({ map: day, roughness: 0.95, emissiveMap: lit, emissive: '#ffffff', emissiveIntensity: 0 });
  // windows by world size on the sides, a plain roof
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #ifdef USE_INSTANCING
      { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec2 w = abs(normal.y) > 0.5 ? vec2(0.02) : vec2(uv.x * (abs(normal.x) > 0.5 ? sc.z : sc.x) / 16.0, uv.y * sc.y / 13.0); vMapUv = w; vEmissiveMapUv = w; }
      #endif`);
  };
  const B = new InstancedMesh(box, mat, list.length); B.castShadow = false;
  list.forEach(([x, z, w, h, l, k], i) => { d.position.set(x, 0.5, z); d.scale.set(w, h, l); d.updateMatrix(); B.setMatrixAt(i, d.matrix); B.setColorAt(i, c.set(k < 0.5 ? '#ded3bd' : k < 0.8 ? '#c9b591' : k < 0.93 ? '#e9e6df' : '#b28a6c').multiplyScalar(1.0 + 0.25 * ((k * 17) % 1))); });
  g.add(B);
  // tanks and stair heads on the roofs
  const near = list.filter(([x, z]) => Math.hypot(x, z) < 320), T = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#cfc8ba', roughness: 0.8 }), near.length); near.forEach(([x, z, w, h, l, k], i) => { d.position.set(x + w * (k - 0.5) * 0.5, 0.5 + h, z + l * ((k * 7) % 1 - 0.5) * 0.5); d.scale.set(1.5 + k * 2, 1.2 + k * 1.4, 2); d.updateMatrix(); T.setMatrixAt(i, d.matrix); }); g.add(T);
  // the wall of Sahn Fatimah west of the shrine: two tiers of the same arched bays, standing back (c03, b10)
  const fr = [], bay = bayGeometries(6.2, 'blind', 1).front[0]; for (let i = -12; i <= 12; i++) fr.push(bay.clone().rotateY(Math.PI / 2).translate(-92, 0.5, i * 6.2));
  const wall = new Mesh(mergeGeometries(fr), M.block), mass = new Mesh(new BoxGeometry(226, 12.6, 160).translate(-205.1, 6.5, 0), M.roof); g.add(wall, mass);
  const low = new Mesh(mergeGeometries([faceGeometry(rectPts(-80, 80, 0, 0.9), [], 0).rotateY(Math.PI / 2).translate(-92, 12.8, 0)]), M.stone); g.add(low);
  g.traverse((o) => { o.userData.noCollide = true; });
  g.userData.applyColors = () => { mat.emissiveIntensity = 0.75 * U.uLamp.value; };
  return g;
}
