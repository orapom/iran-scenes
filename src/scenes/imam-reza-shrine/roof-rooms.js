// What shows over the arcades' parapets (itto day and night photos, c2): low cream-white roof rooms and stair heads
// set well back, only their tops showing, pale by day with dark window bands, a few lit by night. (The thin roof
// railings read as scaffolding at this distance and are left out; so is the far minaret, which c2 does not show.)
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
  id: 'imam-reza-shrine/roof-rooms', name: { fa: 'اتاقک‌های بام', en: 'Roof rooms' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 102, d: 11, h: 5.3 },
  sources: ['reference photos itto day, itto night, c2 (SOURCES.md)'],
  budget: { tris: 1000 },
};

export function build(ctx) {
  shared(ctx);
  const G = new Group(); G.name = meta.id;
  // the roofline is not a straight strip (itto, c2): low plastered roof rooms and stair heads set well back, only
  // their tops showing over the parapet, pale by day with dark window bands, a few lit by night
  const rooms = [[20, 31, 16.2, -17, -13], [34, 47, 15.6, -19, -15], [49, 58, 16.8, -24, -19], [-44, -36, 15.4, -16, -13], [-31, -27, 16.0, -18, -15]];
  const rg = rooms.map(([xa, xb, top, za, zb]) => box(xa, xb, 11.5, top, za, zb));
  const roomM = new MeshStandardMaterial({ color: 0xd7d0c2, roughness: 0.85, emissive: new Color(0x000000) });
  const rmesh = new Mesh(mergeGeometries(rg), roomM); rmesh.receiveShadow = true; G.add(rmesh);
  const winG = rooms.map(([xa, xb, top, za, zb]) => { const g = new PlaneGeometry(xb - xa - 0.8, 0.45); g.translate((xa + xb) / 2, top - 0.85, zb + 0.01); return g; });
  const winM = new MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.3, emissive: new Color(0xffe2b8), emissiveIntensity: 0 });
  G.add(new Mesh(mergeGeometries(winG), winM));
  G.userData.rooms = roomM; G.userData.roomWin = winM;
  G.userData.applyColors = nightHook(ctx, G, (k) => { G.userData.rooms.emissive.setRGB(0.09, 0.08, 0.075).multiplyScalar(k); G.userData.roomWin.emissiveIntensity = 0.8 * k; });
  return G;
}
