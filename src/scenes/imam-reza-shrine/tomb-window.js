// The steel-lattice window of the tomb chamber in the left-hand wide bay, under the dome (c12, c7): a gilded screen
// with a lattice frieze and three pointed arches of fine steel grille, green-lit from behind by night.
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
  id: 'imam-reza-shrine/tomb-window', name: { fa: 'پنجره فولاد', en: 'Steel-lattice window' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 4.9, d: 0.01, h: 4.3 },
  sources: ['reference photos c12, c7 (SOURCES.md)'],
  budget: { tris: 10 },
};

export function build(ctx) {
  const { U, env } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  for (const b of bays()) if (b.kind === 'window') {
    const fp = painter(512, 448, 4.9, 4.3, b.c - 2.45, 61);
      fp.fill(rectPts(b.c - 2.45, b.c + 2.45, 0, 4.3), '#ffffff', 0, 0.3, 0.7);
      // gilded panelling with a lattice frieze over the arches
      for (let x = b.c - 2.35; x < b.c + 2.3; x += 0.38) fp.stroke(rectPts(x, x + 0.3, 0.1, 0.5), '#9a8a5a', 0.02, 0.55);
      fp.lattice(rectPts(b.c - 2.3, b.c + 2.3, 3.75, 4.2), { hole: '#3a3220', glow: 0.5, s: 0.14, bar: '#ffffff' });
      for (let k = -1; k <= 1; k++) {
        const cx = b.c + k * 1.55, ar = archPts(cx - 0.65, cx + 0.65, 0.6, 2.75, 12, 0.18);
        fp.fill(archPts(cx - 0.75, cx + 0.75, 0.55, 2.75, 12, 0.18), '#e8dcc0', 0, 0.25, 0.75);
        fp.fill(ar, '#1f3a2c', 1.0, 0.4, 0.3);
        fp.a.save(); fp.path(fp.a, ar); fp.a.clip(); fp.d.save(); fp.path(fp.d, ar); fp.d.clip();
        fp.a.strokeStyle = '#c8ccc8'; fp.d.strokeStyle = fp.data(0, 0.25, 0.7); fp.a.lineWidth = fp.d.lineWidth = 0.03 * fp.M;
        for (const g of [fp.a, fp.d]) { g.beginPath(); for (let x = cx - 0.7; x <= cx + 0.7; x += 0.12) { g.moveTo(fp.X(x), fp.Y(0.6)); g.lineTo(fp.X(x), fp.Y(3.6)); } for (let y = 0.6; y <= 3.6; y += 0.12) { g.moveTo(fp.X(cx - 0.7), fp.Y(y)); g.lineTo(fp.X(cx + 0.7), fp.Y(y)); } g.stroke(); }
        fp.a.restore(); fp.d.restore();
        fp.stroke(ar, '#8a7a4a', 0.05, 0.75);
      }
      const ft = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
      const greenGlow = { value: new Color(0.55, 1.0, 0.7) };
      const fm = goldMaterial(U, { map: ft(fp.ca, true), normalMap: ft(normalCanvas(fp.cd, 2), false) }, env, { key: 'gold-fit-window', data: ft(fp.cd, false), glowCol: new Color(0.45, 1.0, 0.6), rough: 0.2, flood: 1.4, floodY: new Vector3(0, 6, 0.3) });
      void greenGlow;
      const pg = new PlaneGeometry(4.9, 4.3); pg.translate(b.c, 2.15, -WALL - 0.7 + 0.03);
      const mm = new Mesh(pg, fm); mm.receiveShadow = true; G.add(mm);
  }
  G.userData.applyColors = nightHook(ctx, G);
  return G;
}
