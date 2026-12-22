// The woven curtain in the south doorway of the tomb (photos ls29, ls30): two heavy kilim leaves on a rail, slanting rows of
// small lozenges, drawn aside with cords (pano2014); one walks through between them.
import { Group, PlaneGeometry } from 'three';
import { inside } from './inside.js';
import { TOMB } from './inner-plan.js';
import { Bag, box } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/kilim', name: { fa: 'پردهٔ گلیم در', en: 'The kilim curtain' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.6, d: 0.2, h: 3.1 }, sources: ['reference photos ls29, ls30 (SOURCES.md)'], budget: { tris: 1200 },
};
export function build(ctx) {
  const { M } = inside(ctx), B = new Bag('kilim'), z = TOMB.s - 0.12;
  // each leaf hangs from the rail's middle, is drawn aside at breast height by a cord, and falls straight from there (pano2014)
  for (const s of [-1, 1]) { const nx = 26, ny = 30, g = new PlaneGeometry(1, 1, nx, ny), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), t = Math.min(1, v / 0.6), inn = v < 0.6 ? 0.02 + 0.98 * Math.pow(t, 1.5) : 1.0 - 0.14 * Math.sin((v - 0.6) / 0.4 * 1.9), out = 1.42 - 0.03 * Math.sin(v * 9), gather = 1 - 0.55 * Math.exp(-Math.pow((v - 0.6) / 0.13, 2)); p.setXYZ(i, s * (inn + (out - inn) * u), 3.08 - v * 3.0 - (v < 0.6 ? 0.1 * Math.sin(t * Math.PI) * (1 - u) : 0), Math.sin(u * 23 + v * 2 + s) * 0.05 * (0.5 + 0.8 * v) * gather + 0.03); } if (s < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const e = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = e; } } g.computeVertexNormals(); B.add(M.kilim, g.translate(0, 0, z)); B.add(M.redglow, box(s * 1.21 - 0.2, s * 1.21 + 0.2, 1.24, 1.29, z - 0.03, z + 0.1)); }
  B.add(M.brass, box(-1.45, 1.45, 3.08, 3.11, z - 0.015, z + 0.015));
  const G = B.group(false); G.name = 'kilim'; G.traverse((o) => { o.userData.noCollide = true; }); return new Group().add(G);
}
