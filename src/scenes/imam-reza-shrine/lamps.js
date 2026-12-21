// The lamps hung in the gold iwan, lit by night: a ring chandelier on its chain in the middle of the hall, a row of
// small lamps along the springing at the back, and the warm glow round the chandelier (c5).
import {
  Shape, Path, ShapeGeometry, BufferGeometry, Float32BufferAttribute, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial,
  CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Vector3, TubeGeometry, CatmullRomCurve3, SphereGeometry, Color,
  AdditiveBlending, Sprite, SpriteMaterial, CylinderGeometry, RepeatWrapping, PlaneGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rectPts, normalCanvas } from './paint.js';
import { facadeMaterial, box, IW } from './arcade.js';
import { goldMaterial } from './gold.js';
import { wornGoldTextures } from './tex.js';
import {
  SCULTA, scultaGeometry, ZP, H, OW, SPRING, RISE, ZB, arch, paintPishtaq, paintHall, shapeOf, pathOf, quad, vault, netTexture, backWall, tex,
} from './iwan-kit.js';
import { shared, nightHook } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/lamps', name: { fa: 'چلچراغ و چراغ‌های ایوان', en: 'Iwan chandelier and lamps' },
  kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 9.2, d: 4.5, h: 8.1 },
  sources: ['reference photo c5 (SOURCES.md)'],
  budget: { tris: 3000 },
};

export function build(ctx) {
  const { U } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  const apex = SPRING + RISE;
  // ---- the lamps hung in the iwan (by night): a ring chandelier and a row of small lamps along the springing
  const lampMat = new MeshBasicMaterial({ color: 0xfff0cc, toneMapped: false, transparent: true, opacity: 0 });
  const lamps = [];
  for (let k = 0; k < 14; k++) { const t = k / 14 * Math.PI * 2; const s = new SphereGeometry(0.09, 8, 6); s.translate(Math.cos(t) * 0.9, 7.6, -3.2 + Math.sin(t) * 0.9); lamps.push(s); }
  for (let k = 0; k < 7; k++) { const s = new SphereGeometry(0.12, 8, 6); s.translate(-4.5 + k * 1.5, SPRING - 0.4, ZB + 0.3); lamps.push(s); }
  const chainG = new CylinderGeometry(0.015, 0.015, apex - 8.0, 4); chainG.translate(0, (apex + 8.0) / 2 - 0.4, -3.2); lamps.push(chainG);
  const lampMesh = new Mesh(mergeGeometries(lamps.map((g) => g.toNonIndexed())), lampMat); G.add(lampMesh);
  const glowMat = new SpriteMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, map: U.glowTex });
  const glow = new Sprite(glowMat); glow.position.set(0, 7.6, -3.0); glow.scale.set(4.5, 4.5, 1); G.add(glow);
  G.userData.applyColors = nightHook(ctx, G, (k) => { lampMat.opacity = k; glowMat.opacity = 0.55 * k; });
  return G;
}
