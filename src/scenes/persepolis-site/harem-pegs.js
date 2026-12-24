// Wall pegs of blue composition in the harem as built: many were found there, their round heads about 11 cm across (the 1957 report, pp. 50 and 74: M). That they sat in the walls as an ornament is the excavator's guess (O); here one row high on the
// walls of the columned main rooms, 0.9 m apart, broken where a doorway or a niche stands below (ours). The head: a domed disc with a raised ring.
import { InstancedMesh, Object3D } from 'three';
import { treasuryGroup } from './treasury-plan.js';
import { APART, foot } from './harem-plan.js';
import { lathe } from './harem-furniture.js';
import { lit, hook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';

const head = () => lathe([[0.055, 0], [0.053, 0.013], [0.044, 0.028], [0.033, 0.022], [0.014, 0.033], [0, 0.034]], 12).rotateX(Math.PI / 2);   // looking along +z
export function haremPegs(era = 'complete') {
  const { site, g } = treasuryGroup('treasury-pegs'); if (era !== 'complete') return site; const P = [], Y = 2.95;
  for (const r of APART) { const [a, b, c, d] = r, y = foot(r) + Y; for (const [s0, s1, at, t] of [[a, b, (s) => [s, c], 0], [a, b, (s) => [s, d], Math.PI], [c, d, (s) => [a, s], Math.PI / 2], [c, d, (s) => [b, s], -Math.PI / 2]]) { const n = Math.floor((s1 - s0 - 0.6) / 0.9); for (let i = 0; i <= n; i++) { const [x, z] = at((s0 + s1) / 2 + (i - n / 2) * 0.9); P.push([x, y, z, t]); } } }
  const o = new Object3D(), m = new InstancedMesh(head(), lit(taPlain(0x567f98, 0.5), { roof: true }, 'complete'), P.length); P.forEach(([x, y, z, t], i) => { o.position.set(x, y, z); o.rotation.y = t; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = 'treasury-pegs-heads'; m.userData.noCollide = true; m.computeBoundingSphere(); hook(m); g.add(m); return site;
}
export const meta = {
  id: 'persepolis-site/harem-pegs', name: { fa: 'گل‌میخ‌های آبی حرم‌سرا', en: 'The harem\'s blue wall pegs' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 0.11, d: 0.035, h: 0.11 }, sources: ['places/persepolis-site/NOTES.md#the-treasury-room-by-room'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return haremPegs(ctx.era ?? 'complete'); }
