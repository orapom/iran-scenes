// The Tachara's stone doorways, windows and niches (part 4), the frames that make its silhouette today and the openings of its
// walls as built, with the carved jambs: the king leaving and entering with his attendants, the hero against bull, lion and winged monster, guards
// behind tall shields, servants with bottle, towel, censer and pail (the report's description; the doorways' places: tachara-plan.js).
// Near: every flute and fascia, the reliefs displaced; beyond 70 m plain cornices and flat carved faces.
import { whole } from './slices.js';
import { Mesh, LOD, Group } from 'three';
import { FRAMES, KIND, TA, tacharaGroup, place, yF } from './tachara-plan.js';
import { SB } from './tachara-geo.js';
import { stoneFrame } from './tachara-frame.js';
import { ReliefPanel, taAtlas, PANEL } from './tachara-atlas.js';
import { taStone, TONE, casts, shadowHook } from './tachara-stone.js';
import { antae } from './tachara-antae.js';
import { antaText, doorTexts, kuficText } from './tachara-texts.js';

const REL = { kingOut: 'kingOut', kingIn: 'kingIn', bull: 'bull', lion: 'lion', monster: 'monster', guards: 'guards', cub: 'cub', bottle: 'bottle', censer: 'censer', pair: 'pair' };

export const tacharaFrames = whole(function* tacharaFrames(era = 'today') {
  const C = era === 'complete', { site, g } = tacharaGroup('tachara-frames'), atlas = taAtlas(era);
  const near = new SB(), far = new SB(), rn = new ReliefPanel(), rf = new ReliefPanel(), tops = {};
  for (const f of FRAMES) { yield;
    const m = place(f), at = (s, y, d) => m(s, y, d);
    tops[f.id] = stoneFrame(near.at(at), f, yF, { whole: C }); stoneFrame(far.at(at), f, yF, { whole: C, far: true });
    if (!f.rel) continue;
    // the reliefs, on both jambs' inner faces, from the foot block up; the figures walk toward `face`
    const K = KIND[f.k], w0 = K.w / 2, D = f.T / 2 - 0.04, yl = 0.06 + K.h, name = REL[f.rel], pw = PANEL[name][2], u0 = Math.max(0, pw / 2 - D);
    for (const k of [-1, 1]) {
      if (!C && ((f.now === 'one+' && k < 0) || (f.now === 'one-' && k > 0))) continue;
      const o = { O: [k * w0, yF + 0.4, -f.face * pw / 2], T: [0, 0, f.face], N: [-k, 0, 0], u0, u1: pw - u0, lo: 0, hi: Math.min(3.1, yl - 0.4), id: 0.3 + 0.05 * k };
      rn.at(at).add(name, { ...o, step: 0.03 }); rf.at(at).add(name, { ...o, step: 3 });
      // the plain stone over the panel and beside it
      for (const b of [near, far]) { if (yl - 0.4 > 3.1) b.at(at).q([k * w0, yF + 3.5, -D], [k * w0, yF + yl, -D], [k * w0, yF + yl, D], [k * w0, yF + 3.5, D], [-k, 0, 0], 0.3, 0);
        if (D > pw / 2) for (const q of [-1, 1]) b.at(at).q([k * w0, yF + 0.4, q * pw / 2], [k * w0, yF + 3.5, q * pw / 2], [k * w0, yF + 3.5, q * D], [k * w0, yF + 0.4, q * D], [-k, 0, 0], 0.3, 0); }
    }
  }
  const id = (s, y, d) => [s, y, d];
  antae(near.at(id), era, false); antae(far.at(id), era, true);
  const mS = taStone({ tone: TONE.frames, fresh: C, coat: true, seed: 1.7 }), mR = taStone({ tone: TONE.frames, fresh: C, seed: 1.7, relief: atlas });
  const lod = new LOD(), A = new Group(), B = new Group(), c = [0, yF, 0];
  yield; const n1 = new Mesh(near.build(), mS); yield; const n2 = new Mesh(rn.build(), mR), f1 = new Mesh(far.build(), mS), f2 = new Mesh(rf.build(), mR);
  A.add(n1, n2); B.add(f1, f2); for (const o of [A, B]) o.position.set(-c[0], -c[1], -c[2]);
  lod.position.set(...c); lod.addLevel(A, 0); lod.addLevel(B, 70); g.add(lod);
  casts(A); n2.castShadow = false; f1.receiveShadow = f2.receiveShadow = false; f1.userData.noCollide = f2.userData.noCollide = n2.userData.noCollide = true;
  shadowHook(n1, () => atlas.start()); shadowHook(f1, (r, s, cam) => { if (cam.position.distanceTo(lod.getWorldPosition(cam.position.clone())) < 130) atlas.start(); });
  yield;
  // the Old Persian texts: on the western anta (the eastern one's is broken), and over the king on both jambs of the southern doorway
  { const f = FRAMES.find((q) => q.id === 'south'), w0 = KIND.A.w / 2 - 0.002, D = f.T / 2 - 0.045, y = yF + 4.02;
    g.add(antaText(C, { O: [-TA.hu, yF + TA.beam - 0.185, TA.s - 0.055], T: [0, 0, -1], N: [1, 0, 0] }), doorTexts(C, { O: [w0, y, f.t + D - 0.49], T: [0, 0, 1], N: [-1, 0, 0] }, { O: [-w0, y, f.t + D], T: [0, 0, -1], N: [1, 0, 0] }));
    if (!C) g.add(kuficText({ O: [KIND.A.w / 2 + 0.35 + 0.06, yF + 1.95, f.t + f.T / 2 + 0.002], T: [1, 0, 0], N: [0, 0, 1] })); }
  site.userData = { tops, atlas, tris: { near: near.tris + rn.i.length / 3, far: far.tris + rf.i.length / 3 } };
  return site;
});
export const meta = {
  id: 'persepolis-site/tachara-frames', name: { fa: 'درگاه‌ها و پنجره‌های تچر', en: 'The Tachara\'s doorways and windows' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 29, d: 40, h: 7.52 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'], budget: { tris: 260000 },
};
export function build(ctx = {}) { return tacharaFrames(ctx.era); }
void TA;
