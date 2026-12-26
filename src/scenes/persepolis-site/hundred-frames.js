// The stone doorways, windows and niches of the Hall of a Hundred Columns (part 5): eight carved doorways (two in each wall), the two of
// the guardrooms, seven windows and twenty-nine niches, each in its measured place (hundred-plan.js) and built by hundred-frame.js; on the jambs
// the reliefs of hundred-atlas.js. Near: every flute, fascia and block, the reliefs displaced; beyond 80 m plain.
import { whole } from './slices.js';
import { Mesh, LOD, Group, MeshBasicMaterial } from 'three';
import { FRAMES, KIND, HC, depth, hallGroup, openTop, place, yF } from './hundred-plan.js';
import { SB } from './tachara-geo.js';
import { hallFrame } from './hundred-frame.js';
import { CarvedFaces, hallAtlas, PANEL } from './hundred-atlas.js';
import { HALL } from './hundred-stone.js';

const unseen = new MeshBasicMaterial({ visible: false });
export const hundredFrames = whole(function* hundredFrames(era = 'today') {
  const C = era === 'complete', { site, g } = hallGroup('hundred-frames'), atlas = hallAtlas(era), mS = HALL.stone({ fresh: C, coat: true, seed: 1.7 }), mR = HALL.stone({ fresh: C, seed: 1.7, relief: atlas }), tris = { near: 0, far: 0 };
  // wall by wall, each its own two levels
  const wallOf = (f) => (f.ax === 'u' ? (f.t < 0 ? 'n' : 's') : f.t < 0 ? 'w' : 'e');
  for (const side of ['n', 's', 'w', 'e']) {
    const near = new SB(), far = new SB(), rn = new CarvedFaces(), rf = new CarvedFaces(), F = FRAMES.filter((f) => wallOf(f) === side);
    for (const f of F) {
      yield; const m = place(f); hallFrame(near.at(m), f, { whole: C }); hallFrame(far.at(m), f, { whole: C, far: true });
      if (!f.rel) continue;
      const K = KIND[f.k], w0 = K.w / 2, D = depth(f) / 2 - 0.05, [, , pw, ph] = PANEL[f.rel], u0 = Math.max(0, pw / 2 - D), y0 = K.foot[1], room = openTop(f.k) - y0;
      for (const k of [-1, 1]) {
        const stand = C ? 99 : k < 0 ? f.now.hm : f.now.hp, hi = Math.min(ph, room, stand - y0 - 0.5); if (hi < 0.6) continue;
        const o = { O: [k * w0, yF + y0, -f.face * pw / 2], T: [0, 0, f.face], N: [-k, 0, 0], u0, u1: pw - u0, hi, id: 0.3 + 0.05 * k };
        rn.add(m, f.rel, { ...o, step: 0.055 }); rf.add(m, f.rel, { ...o, step: 4 });
      }
    }
    const lod = new LOD(), A = new Group(), B = new Group(), c = { n: [0, 4, -36], s: [0, 4, 36], w: [-36, 4, 0], e: [36, 4, 0] }[side]; lod.position.set(...c); A.position.set(-c[0], -c[1], -c[2]); B.position.copy(A.position);
    yield; const n1 = new Mesh(near.build(), mS), n2 = new Mesh(rn.build(), mR), f1 = new Mesh(far.build(), mS), f2 = new Mesh(rf.build(), mR);
    A.add(n1, n2); B.add(f1, f2); lod.addLevel(A, 0); lod.addLevel(B, 58); g.add(lod);
    HALL.casts(A); n2.castShadow = false; f1.userData.noCollide = f2.userData.noCollide = n1.userData.noCollide = n2.userData.noCollide = true; { const q = new Mesh(f1.geometry, unseen); q.position.set(0, 0, 0); q.name = 'hundred-frames-solid'; g.add(q); }   // the walk's own copy, whatever level is drawn
    n1.name = 'hundred-frames-' + side;
    HALL.hook(n1, () => atlas.start()); HALL.hook(f1, (r, s, cam) => { if (cam.position.distanceTo(lod.getWorldPosition(cam.position.clone())) < 120) atlas.start(); });
    tris.near += near.tris + rn.i.length / 3; tris.far += far.tris + rf.i.length / 3;
  }
  // as built the niches of the southern wall are painted red inside (samples of 1975: hematite, once with a little cinnabar; how far the red went: ours)
  if (C) { const q = new SB(); for (const f of FRAMES) if (f.nd && f.ax === 'u' && f.t > 0) { const K = KIND[f.k], w = K.w / 2 - 0.006, D = depth(f) / 2, o = f.nd, back = o * (D - K.rec) + o * 0.006, front = o * (D - 0.2), y0 = yF + (K.sill ?? 0) + 0.004, y1 = yF + openTop(f.k) - 0.004; q.at(place(f)); q.q([-w, y0, back], [w, y0, back], [w, y1, back], [-w, y1, back], [0, 0, o], 0.5, 0); for (const k of [-1, 1]) q.q([k * w, y0, back], [k * w, y0, front], [k * w, y1, front], [k * w, y1, back], [-k, 0, 0], 0.5, 0); q.q([-w, y1, back], [w, y1, back], [w, y1, front], [-w, y1, front], [0, -1, 0], 0.5, 0); }
    if (q.tris) { const m = new Mesh(q.build(), HALL.ground('plaster', { foot: -50, top: 90, color: 0x7e3b32 })); m.name = 'hundred-niches-red'; m.userData.noCollide = true; HALL.hook(m); g.add(m); } }
  site.userData = { atlas, tris }; return site;
});
export const meta = {
  id: 'persepolis-site/hundred-frames', name: { fa: 'درگاه‌ها و پنجره‌های تالار صدستون', en: 'The doorways and windows of the Hall of a Hundred Columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 75, d: 81, h: 12.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 420000 },
};
export function build(ctx = {}) { return hundredFrames(ctx.era); }
void HC;
