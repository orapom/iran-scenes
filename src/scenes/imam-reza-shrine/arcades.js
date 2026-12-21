// The two-storey tiled arcades either side of the gold iwan on the south side of the courtyard (bays 4.5 m, a pointed
// niche on each floor, strapwork pilasters, a tile band between the floors and a tile parapet with a white coping at
// 12.1 m), the black stone piers of the two wide bays, the flat roofs behind the parapet, and the deep passage in the
// right-hand wide bay (dark by day, lamplit by night). Frame: x east, y up, the arcade's face at z = 0.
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
  id: 'imam-reza-shrine/arcades', name: { fa: 'رواق‌های دوطبقهٔ کاشی', en: 'Two-storey tiled arcades' },
  kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 104.5, d: 14.2, h: 12.1 },
  sources: ['places/imam-reza-shrine/NOTES.md#arcades', 'reference photos c2, c7, c10 (SOURCES.md)'],
  budget: { tris: 60000 },
};

export function build(ctx) {
  const { U } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  const P = paintSheet();
  const tex = texOf;
  const map = tex(P.ca, true), dataT = tex(P.cd, false), nrm = tex(normalCanvas(P.cd, 2.2), false);

  const front = [], backs = [], revs = [];
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -HALF : IW, xb = s < 0 ? -IW : HALF;
    const holes = [];
    for (const b of bays()) if (b.s === s) for (const n of niches(b)) {
      holes.push(n.pts);
      backs.push(plate(n.pts, [], -WALL - n.d));
      revs.push(reveal(n.pts, 0, -WALL - n.d));
    }
    front.push(plate(rectPts(xa, xb, 0, Y.top), holes, 0));
    // the coping: a white moulding standing a little proud, and the flat roof behind
    front.push(box(xa, xb, Y.top - 0.18, Y.top, -0.4, 0.12));
  }
  // the black stone piers of the wide bays
  for (const b of bays()) if (b.kind !== 'bay') for (const sd of [-1, 1]) { const cx = b.c + sd * 2.775; front.push(box(cx - 0.33, cx + 0.33, 0, Y.band, -0.1, 0.22)); }
  const geo = planarUV(mergeGeometries([...front, ...backs]));
  const mat = facadeMaterial(map, nrm, dataT, U);
  const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; G.add(m);

  const rt = revealTexture();
  const rmat = facadeMaterial(rt, null, null, U, 'reveal');
  const rm = new Mesh(revealUV(mergeGeometries(revs)), rmat); rm.receiveShadow = true; G.add(rm);

  // the flat roofs behind the parapet (plaster grey), with the upper rooms' boxes and the light poles
  const roofMat = new MeshStandardMaterial({ color: 0xbdb9b0, roughness: 0.9 });
  const roofs = [box(-HALF, -IW, Y.top - 0.6, Y.top - 0.2, -14, -0.4), box(IW, HALF, Y.top - 0.6, Y.top - 0.2, -14, -0.4)];
  G.add(new Mesh(mergeGeometries(roofs), roofMat));

  // the right-hand wide bay's lower opening: a deep passage, dark by day, lamplit by night (the left one's steel-lattice
  // window is tomb-window.js)
  for (const b of bays()) if (b.kind === 'passage') {
    const fp = painter(512, 448, 4.9, 4.3, b.c - 2.45, 62);
      fp.fill(rectPts(b.c - 2.45, b.c + 2.45, 0, 4.3), '#23262e', 0.25, 0.7, 0.5);
      fp.muqarnas(archPts(b.c - 2.45, b.c + 2.45, 3.3, 3.9, 12, 0.1), { rows: 3, base: 3.3, cell: '#3c4a7a', line: '#9fb0d0', shade: '10,15,40', glow: 0.5, dots: false });
      fp.fill(archPts(b.c - 1.2, b.c + 1.2, 0, 2.6, 12, 0.18), '#0f1116', 0.9, 0.8, 0.3);
      fp.fill(archPts(b.c - 0.6, b.c + 0.6, 0, 2.0, 12, 0.18), '#5a4a32', 1.0, 0.6, 0.3);
      const t = new CanvasTexture(fp.ca); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
      const pm = facadeMaterial(t, null, new CanvasTexture(fp.cd), U, 'passage');
      const pg = new PlaneGeometry(4.9, 4.3); pg.translate(b.c, 2.15, -WALL - 0.7 + 0.03);
      G.add(new Mesh(pg, pm));
  }
  G.userData.applyColors = nightHook(ctx, G);
  return G;
}
