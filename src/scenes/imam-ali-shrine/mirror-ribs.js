// Raised ribs of mirror glass: the four-sided bars that border the fields of a mirrored wall and mark the folds of its vaults
// (d05, d11, d13). Used by the tomb chamber (rawda.js) and the riwaqs (riwaq.js).
import { Mesh, TubeGeometry, CatmullRomCurve3, Vector3, Float32BufferAttribute } from 'three';
import { archPts } from '../../lib/shrine/arch.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/mirror-ribs', name: { fa: 'تویزه‌های آینه‌کاری', en: 'Mirror-work ribs' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code', size: { w: 3, d: 0.12, h: 3.5 },
  sources: ['reference photos d05, d11, d13 (SOURCES.md)'],
};
// pts: [x, y, z] or Vector3; r: half the bar's width; n: lengths it is cut into
export const rib = (pts, r = 0.05, n = 0) => { const t = new TubeGeometry(new CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new Vector3(p[0], p[1], p[2] ?? 0))), false, 'catmullrom', 0.02), n || Math.max(4, pts.length * 2), r, 4, false).toNonIndexed(); t.computeVertexNormals(); t.setAttribute('color', new Float32BufferAttribute(new Float32Array(t.attributes.position.count * 3).fill(1), 3)); return t; };
export function build(ctx) { return new Mesh(rib(archPts(-1.5, 1.5, 0, 2, 3.5, 14), 0.06), shared(ctx).M.mirrorTombMuq); }
