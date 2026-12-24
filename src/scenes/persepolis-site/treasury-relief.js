// The Treasury's two audience reliefs (part 8), the most finished carvings of the site, each on slabs 6.26 m long and 2.66 m high, once the middle of the Apadana's stairs, set up in antiquity in
// two porticoes of the Treasury's northern court. The king faces north on the eastern and west on the southern one. Today the eastern stands where it was found, in a mud-walled housing under
// a sheet roof; the southern is in the museum in the capital and its wall is bare. As built: both in their walls.
import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RELIEF, floorY, treasuryGroup } from './treasury-plan.js';
import { SB } from './tachara-geo.js';
import { cells, shell } from './treasury-mass.js';
import { treasuryAtlas, TreasuryPanel } from './treasury-atlas.js';
import { stone, mudCap, lit, casts, hook, nearTo } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';

export function treasuryRelief(era = 'today') {
  const C = era === 'complete', { site, g } = treasuryGroup('treasury-relief'), atlas = treasuryAtlas(era), rp = new TreasuryPanel(), b = new SB(), { w, h, east: E, south: S } = RELIEF, y0 = floorY(E.x, E.z) + 0.06, X = E.x + (C ? -0.04 : 0);
  // the slabs: the carved face, its thickness, a plain foot course
  rp.add('aud', { O: [X, y0 + 0.1, E.z + w / 2], T: [0, 0, -1], N: [-1, 0, 0], step: 0.04, id: 0.71 });
  b.box(X + 0.006, X + 0.34, y0 - 0.25, y0 + 0.1 + h, E.z - w / 2 - 0.03, E.z + w / 2 + 0.03, { id: 0.71, fin: { all: C ? 0.1 : 0.8 }, skip: '-y' }); b.box(X - 0.03, X + 0.05, y0 - 0.25, y0 + 0.1, E.z - w / 2 - 0.03, E.z + w / 2 + 0.03, { id: 0.5, fin: C ? 0.1 : 0.6, skip: '-y' });
  if (C) { const Z = S.z - 0.04; rp.add('aud', { O: [S.x + w / 2, y0 + 0.1, Z], T: [-1, 0, 0], N: [0, 0, -1], step: 0.04, id: 0.45 }); b.box(S.x - w / 2 - 0.03, S.x + w / 2 + 0.03, y0 - 0.25, y0 + 0.1 + h, Z + 0.006, Z + 0.3, { id: 0.45, skip: '-y' }); }
  const mR = new Mesh(rp.build(), stone({ fresh: C, seed: 4.8, relief: atlas, tint: [0.96, 0.95, 0.92] })), mS = new Mesh(b.build(), stone({ fresh: C, coat: true, seed: 4.8, tint: [0.96, 0.95, 0.92] })); mR.name = 'treasury-audience'; casts(mS); g.add(mR, mS);
  const start = (r, s, cam) => { if (nearTo(cam, E.x, E.z, 60)) atlas.start(); }; hook(mR, start); hook(mS, start);
  if (!C) {
    // the housing: a back wall and two cheeks of straw-tempered mud, posts and purlins, corrugated sheets falling to the back
    const top = y0 + 3.35, A = (r, y1) => ({ r, y0: y0 - 0.4, y1 }), z0 = E.z - w / 2 - 0.12, z1 = E.z + w / 2 + 0.12, gr = cells([A([X + 0.36, X + 1.5, z0 - 0.7, z1 + 0.7], top), A([X - 1.75, X + 0.4, z0 - 0.7, z0], top - 0.05), A([X - 1.75, X + 0.4, z1, z1 + 0.7], top - 0.05)], []), m = new SB(); shell(m, gr, { skipUnder: y0 });
    const mm = new Mesh(m.build(), mudCap()); mm.name = 'treasury-housing'; casts(mm); hook(mm); g.add(mm);
    const P = [], bar = (x0, x1, y, y1, a, c) => P.push(new BoxGeometry(x1 - x0, y1 - y, c - a).translate((x0 + x1) / 2, (y + y1) / 2, (a + c) / 2)); for (const z of [z0 - 0.35, E.z, z1 + 0.35]) bar(X - 2.5, X + 1.7, top - 0.02, top + 0.12, z - 0.06, z + 0.06); for (const x of [X - 2.4, X - 0.9, X + 0.6, X + 1.6]) bar(x - 0.05, x + 0.05, top + 0.12, top + 0.22, z0 - 1.0, z1 + 1.0);
    const tm = new Mesh(mergeGeometries(P), lit(taPlain(0x6f5f4d, 0.85))); casts(tm); hook(tm); tm.userData.noCollide = true; g.add(tm);
    const s = new SB(), n = 96; s.grid((u, v) => [X - 2.7 + 4.7 * v, top + 0.3 - 0.12 * v + 0.022 * Math.sin(u * n / 2 * Math.PI), z0 - 1.15 + (z1 - z0 + 2.3) * u], n * 2, 1, [0, 1, 0], 0.5, 0); const sm = lit(taPlain(0xb5b3a8, 0.55)); sm.side = 2; const sh = new Mesh(s.build(), sm); sh.name = 'treasury-housing-roof'; casts(sh); hook(sh); sh.userData.noCollide = true; g.add(sh);
    // a low glass rail before it
    const gl = new Mesh(new BoxGeometry(0.012, 0.9, w).translate(X - 1.55, y0 + 0.62, E.z), new MeshStandardMaterial({ color: 0xa8c4b8, roughness: 0.06, transparent: true, opacity: 0.16, depthWrite: false })); gl.renderOrder = 2; g.add(gl);
  }
  site.userData.atlas = atlas; return site;
}
export const meta = {
  id: 'persepolis-site/treasury-relief', name: { fa: 'نقش بار عام خزانه', en: 'The Treasury\'s audience reliefs' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 17, d: 15, h: 3.9 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 45000 },
};
export function build(ctx = {}) { return treasuryRelief(ctx.era); }
