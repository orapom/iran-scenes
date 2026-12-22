// The courtyard's lighting (n13, a08, n06, b10): small floodlights in groups along the coping of the arcades, one group
// over each pier, white with a green one here and there, that wash down the tile by night; two lamp heads on the roof
// corners. The gold carries its own wash (goldMaterial), the iwans theirs (arcades.js), the umbrellas' masts their own.
// The green washes are soft patches of light laid on the wall below their lamps.
import { Group, BoxGeometry, InstancedMesh, Object3D, MeshBasicMaterial, Color, Mesh, PlaneGeometry, AdditiveBlending } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WALL_H, sideFrame } from './plan.js';
import { allBays } from './arcades.js';
import { bayMatrix } from './arcade.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/lamps', name: { fa: 'چراغ‌های صحن', en: 'Courtyard floodlights' },
  kind: 'prop', place: 'imam-ali-shrine', made: 'code',
  size: { w: 76, d: 83, h: 0.4 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#night', 'reference photos n13, a08, n06, b10 (SOURCES.md)'],
  budget: { tris: 12000 },
};

export function build(ctx) {
  const { U, S } = shared(ctx), g = new Group(); g.name = 'lamps';
  const d = new Object3D(), W = [], G = [], wash = [];
  allBays().forEach((b, i) => {
    const m = bayMatrix(sideFrame(b.side), b.run - b.w / 2), green = i % 3 === 1;
    for (let k = -1; k <= 1; k++) { d.position.set(k * 0.34, WALL_H + 0.12, 0.28); d.rotation.set(0.5, 0, 0); d.updateMatrix(); (green ? G : W).push(d.matrix.clone().premultiply(m)); }
    if (green) wash.push(new PlaneGeometry(2.6, 5.5).translate(0, WALL_H - 2.6, 0.06).applyMatrix4(m));
  });
  const box = new BoxGeometry(0.28, 0.16, 0.2), wm = new MeshBasicMaterial({ color: '#444', toneMapped: false }), gm = wm.clone();
  for (const [list, mat] of [[W, wm], [G, gm]]) { const m = new InstancedMesh(box, mat, list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); m.userData.noCollide = true; g.add(m); }
  const glow = new MeshBasicMaterial({ map: S.glow, color: '#1fdc6a', transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending });
  const wmesh = new Mesh(mergeGeometries(wash), glow); wmesh.userData.noCollide = true; g.add(wmesh);
  const off = new Color('#47463f'), white = new Color('#fff6e2'), green = new Color('#58ff9a');
  g.userData.applyColors = () => { const k = U.uLamp.value; wm.color.copy(off).lerp(white, k).multiplyScalar(1 + k * 0.8); gm.color.copy(off).lerp(green, k).multiplyScalar(1 + k * 0.6); glow.opacity = 0.42 * k; wmesh.visible = k > 0.02; };
  return g;
}
