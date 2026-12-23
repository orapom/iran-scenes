// The stair in the Apadana's south-eastern tower as built, and its twin in the south-western one: steps of mud brick, plastered greenish grey, up eastward from the guards' passage to a landing about 6 m high and back westward
// (the 1953 report p. 74, figs 36, 46). From the second flight's head it went on in wood, by the report's own reasoning: a closed door of planks stands there (A).
import { Mesh } from 'three';
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { APA, APA_FLOOR, floorY } from './apadana-plan.js';
import { SHAFT } from './apadana-stores-plan.js';
import { apaComplete } from './apadana-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { taPlain } from './tachara-ground.js';
import { SOLDIER } from './soldier-goods.js';

export const STAIR = { riser: 0.16, tread: 0.345, x0: 85.75, n: 37 };
export function apadanaTowerStair(era = 'today') {
  const site = terraceGroup('apadana-tower-stair'); if (era !== 'complete') return site; const b = new SB(), doors = [], { riser: R, tread: T, x0, n } = STAIR, [, , za, zb] = SHAFT.up, [xl, xr, zl] = SHAFT.land, [xb, , zc, zd] = SHAFT.back;
  for (const s of [1, -1]) { const y = floorY(s * (x0 - APA.cx)) - 0.05, X = (x) => (s > 0 ? x : 2 * APA.cx - x), box = (a, c, y0, y1, d, e, i) => b.box(Math.min(X(a), X(c)), Math.max(X(a), X(c)), y0, y1, d, e, { id: (i * 0.37) % 1, fin: 0.3, skip: '-y' });
    for (let i = 0; i < n; i++) box(x0 + i * T, xl + 0.02, y + i * R - (i ? 0.02 : 0.2), y + (i + 1) * R, za - 0.03, zb + 0.03, i);
    const top = y + n * R; box(xl, xr + 0.03, y + (n - 2) * R, top + 0.01, zl - 0.03, zb + 0.03, 3); const m = Math.floor((xl - xb - 1.0) / T);
    for (let i = 0; i < m; i++) box(xl - i * T, xb - 0.03, top + i * R - 0.4, top + (i + 1) * R, zc - 0.03, zd + 0.03, i + 5);
    doors.push(SOLDIER.door(zd - zc - 0.06, 2.05, 4).rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2).translate(X(xb + 0.1), top + m * R, s > 0 ? zd - 0.03 : zc + 0.03)); }
  void APA_FLOOR; const o = new Mesh(b.build(), apaComplete(gateGroundMaterial('plaster', { foot: -50, top: 90, color: 0xbab5a9 }), { plaster: true })); o.name = 'apadana-tower-steps'; o.receiveShadow = true; site.add(o);
  for (const g of doors) { const m = taPlain(0xffffff, 0.85); m.vertexColors = true; const d = new Mesh(g, apaComplete(m)); d.name = 'apadana-tower-door'; site.add(d); } site.userData.tris = b.tris; return site;
}
export const meta = {
  id: 'persepolis-site/apadana-tower-stair', name: { fa: 'پلکان برج آپادانا', en: 'The Apadana towers\' stair' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 14, d: 4, h: 9 }, sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], budget: { tris: 4000 },
};
export function build(ctx = {}) { return apadanaTowerStair(ctx.era ?? 'complete'); }
