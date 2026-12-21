// The floodlights along the arcades' parapets and at the foot of the drum (c5: a row of bright white lamps on the roof
// edge, aimed at the dome and the iwan): by day the fittings are too small to see from the courtyard, by night they
// are bright points.
import {
  LatheGeometry, Vector2, Vector3, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace,
  LinearMipmapLinearFilter, CylinderGeometry, SphereGeometry, PlaneGeometry, DoubleSide, InstancedMesh, Object3D,
  BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, Color, Sprite, SpriteMaterial, AdditiveBlending, RepeatWrapping,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { goldMaterial } from './gold.js';
import { box } from './arcade.js';
import { painter, rectPts, archPts } from './paint.js';
import { DOME, MINARET, lathe, tex, paintDrum, bandMaterial } from './domes.js';
import { DOME_OPENING } from './texts.js';
import { shared, nightHook } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/floodlights', name: { fa: 'نورافکن‌های بام', en: 'Roof floodlights' },
  kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 96, d: 34, h: 1.1 },
  sources: ['reference photo c5 (SOURCES.md)'],
  budget: { tris: 100 },
};

export function build(ctx) {
  const { U } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  // the floodlights along the arcade's parapet (c5: a row of bright white lamps on the roof edge, aimed at the dome and
  // the iwan); by day the fittings are too small to see from here, by night they are bright points
  const sprites = [];
  // c5: one about every two bays along both parapets, and two at the foot of the drum either side of the lantern
  const lampsAt = [];
  for (let x = -47; x < -9; x += 9.1) lampsAt.push([x, -1.2, 12.6]);
  for (let x = 12.5; x < 50; x += 9.1) lampsAt.push([x, -1.2, 12.6]);
  lampsAt.push([DOME.x - 2.6, DOME.z + 11.5, 17.6], [DOME.x + 9.2, DOME.z + 12.8, 17.4]);
  for (const [px, pz, top] of lampsAt) {
    const s = new Sprite(new SpriteMaterial({ map: U.glowTex, color: 0xf4f6ff, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    s.position.set(px, top, pz); s.scale.set(1.1, 1.1, 1); G.add(s); sprites.push(s);
  }
  G.userData.poleGlow = sprites;
  G.userData.applyColors = nightHook(ctx, G, (k) => { for (const s of sprites) s.material.opacity = 0.9 * k; });
  return G;
}
