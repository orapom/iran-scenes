// Potted plants on the arcades' upper sills (c7, c10): three to a niche, each a round glazed terracotta pot with a
// leafy plant of several small clumps in it, not every pot the same plant; lit by the niche lamps behind them by night.
import {
  Mesh, Group, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, Vector3, Color, InstancedMesh, Object3D, IcosahedronGeometry, PlaneGeometry, CylinderGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { goldMaterial } from './gold.js';
import { painter, archPts, rectPts, normalCanvas } from './paint.js';
import {
  HALF, IW, Y, WALL, UP_D, bays, niches, paintSheet, plate, reveal, planarUV, revealUV, revealTexture, box, facadeMaterial, texOf,
} from './arcade.js';
import { shared, nightHook } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/sill-plants', name: { fa: 'گلدان‌های لب طاقچه', en: 'Potted plants on the sills' },
  kind: 'plant', place: 'imam-reza-shrine', made: 'code',
  size: { w: 100, d: 0.7, h: 1 },
  sources: ['reference photos c7, c10 (SOURCES.md)'],
  budget: { tris: 60000 },
};

export function build(ctx) {
  const { U } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  // potted plants on the upper sills: small round shrubs, three or four to a niche
  const pots = [], leaves = [];
  const dummy = new Object3D();
  for (const b of bays()) if (b.kind === 'bay') for (let k = 0; k < 3; k++) {
    const x = b.c - 0.85 + k * 0.85 + (k % 2 ? 0.06 : -0.04), z = -WALL - UP_D + 0.45;
    pots.push([x, Y.band + 0.3, z]);
  }
  // individual planters (c7, c10): a round glazed pot each, and in it a leafy plant of several small clumps, darker and
  // more varied than a single lump; not every pot the same plant
  const shrubG = new IcosahedronGeometry(0.13, 1);
  const shrubM = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  // by night the niche lamps behind light the plants (no black blobs on the sills)
  shrubM.onBeforeCompile = (sh) => { sh.uniforms.uLamp = U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(0.7, 0.75, 0.6);'); };
  shrubM.customProgramCacheKey = () => 'irs-shrub';
  const NC = 6, shrubs = new InstancedMesh(shrubG, shrubM, pots.length * NC);
  const greens = [0x3e5f30, 0x4a6b36, 0x34522a, 0x587a3c, 0x2f4a2a, 0x6a7f3a].map((h) => new Color(h));
  let n = 0;
  pots.forEach(([x, y, z], pi) => {
    const tall = (pi * 5) % 4 === 0, g0 = greens[(pi * 7) % greens.length];
    for (let j = 0; j < NC; j++) {
      const a2 = j / NC * 6.28 + pi, rr = j === 0 ? 0 : 0.1 + 0.03 * ((j * 3 + pi) % 3);
      dummy.position.set(x + Math.cos(a2) * rr, y + 0.36 + (j === 0 ? (tall ? 0.32 : 0.16) : 0.06 + 0.05 * ((j + pi) % 3)), z + Math.sin(a2) * rr);
      const sc = tall ? 1.1 : 0.9; dummy.scale.set(sc, sc * (tall && j === 0 ? 1.8 : 1.0), sc); dummy.rotation.set(j + pi, j * 0.7, 0); dummy.updateMatrix();
      shrubs.setMatrixAt(n, dummy.matrix); shrubs.setColorAt(n, g0.clone().multiplyScalar(0.8 + 0.4 * ((j * 13 + pi) % 5) / 5)); n++;
    }
  });
  shrubs.castShadow = true; G.add(shrubs);
  const potM = new MeshStandardMaterial({ color: 0xb06a44, roughness: 0.45 });
  const potGs = pots.map(([x, y, z], pi) => { const g = new CylinderGeometry(0.15, 0.11, 0.3, 10); g.translate(x, y + 0.15, z); if (pi % 3 === 0) potM.color.set(0xb06a44); return g.toNonIndexed(); });
  G.add(new Mesh(mergeGeometries(potGs), potM));
  G.userData.applyColors = nightHook(ctx, G);
  return G;
}
