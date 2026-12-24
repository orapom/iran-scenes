// The Tripylon's three great stone doorways (part 7), north, south and east, alike in size (opening 2.8 x 6.72 m; the report's 1:50 drawing): built by the Tachara's stone frame
// (tachara-frame.js) in this building's sizes, their jambs carved (tripylon-atlas.js): north and south the king leaving the hall under his parasol, east the king enthroned with the
// prince behind him, on a dais carried by the peoples of the empire. Today: the northern jambs under a lintel put back in new stone, the south's western jamb, the east's two.
import { Mesh, LOD, Group, MeshBasicMaterial } from 'three';
import { KIND as TK } from './tachara-plan.js';
import { stoneFrame } from './tachara-frame.js';
import { FRAMES, KIND, halfW, tripylonGroup, place, yF } from './tripylon-plan.js';
import { SB, rnd } from './tachara-geo.js';
import { TripylonPanel, tripylonAtlas, PANEL } from './tripylon-atlas.js';
import { stone, casts, hook, nearTo } from './tripylon-stone.js';

// the shared builder looks its sizes up by the kind's letter: they are lent to it for the length of the call
export function tripylonFrame(b, f, y0, o) { const own = TK.A; TK.A = KIND.A; try { return stoneFrame(b, f, y0, o); } finally { TK.A = own; } }
const BASE = 0.46;   // the carving's foot line over the floor: the foot blocks' top
export function tripylonFrames(era = 'today') {
  const C = era === 'complete', { site, g } = tripylonGroup('tripylon-frames'), atlas = tripylonAtlas(era), near = new SB(), far = new SB(), rn = new TripylonPanel(), rf = new TripylonPanel(), K = KIND.A, w0 = K.w / 2;
  for (const f of FRAMES) {
    const at = place(f), D = f.T / 2 - 0.04, panel = f.rel === 'king' ? 'dK' : 'dE', [, , pw, ph] = PANEL[panel], top = 0.06 + K.h, hi = Math.min(ph, top - BASE);
    tripylonFrame(near.at(at), f, yF, { whole: C }); tripylonFrame(far.at(at), f, yF, { whole: C, far: true }); if (!C) { torn(near.at(at), f); torn(far.at(at), f, true); }
    for (const k of [-1, 1]) {
      if (!C && ((f.now === 'one+' && k < 0) || (f.now === 'one-' && k > 0))) continue;
      const o = { O: [k * (w0 - 0.003), yF + BASE, -f.face * pw / 2], T: [0, 0, f.face], N: [-k, 0, 0], lo: 0, hi, id: 0.3 + 0.05 * k };
      rn.at(at).add(panel, { ...o, step: 0.035 }); rf.at(at).add(panel, { ...o, step: 3 });
    }
  }
  const mS = stone({ fresh: C, coat: true, seed: 1.9, amber: 1 }), mR = stone({ fresh: C, seed: 1.9, relief: atlas, amber: 0.45 }), lod = new LOD(), A = new Group(), B = new Group();
  const n1 = new Mesh(near.build(), mS), n2 = new Mesh(rn.build(), mR), f1 = new Mesh(far.build(), mS), f2 = new Mesh(rf.build(), mR);
  A.add(n1, n2); B.add(f1, f2); for (const o of [A, B]) o.position.y = -yF; lod.position.y = yF; lod.addLevel(A, 0); lod.addLevel(B, 60); g.add(lod);
  casts(A); n2.castShadow = false; for (const o of [n1, n2, f1, f2]) o.userData.noCollide = true; n1.name = 'tripylon-frames-near';
  { const q = new Mesh(f1.geometry, new MeshBasicMaterial({ visible: false })); q.name = 'tripylon-frames-solid'; g.add(q); }   // the walk's own copy, whatever level is drawn
  hook(n1, () => atlas.start()); hook(f1, (r, s, cam) => { if (nearTo(cam, 0, 0, 95)) atlas.start(); });
  site.userData = { atlas, tris: { near: near.tris + rn.i.length / 3, far: far.tris + rf.i.length / 3 } }; return site;
}
// today: the flanks that stood in the brick are torn, the jambs' heads broken, lumps of the lost cornice on the northern lintel (photographs, in kind)
function torn(b, f, topOnly) {
  const r = rnd(f.c * 3.7 + f.t * 1.9 + 60), W = halfW, D = f.T / 2, H = 0.06 + KIND.A.h;
  for (const k of f.now === 'one-' ? [-1] : [-1, 1]) {
    // the flank's blocks, course on course, square sockets left between them where they held to the wall (photographs)
    if (!topOnly) for (let y = 0.02; y < H - 0.25;) { let h = 0.62 + r() * 0.75; if (H - y - h < 0.5) h = H - y; const x = 0.1 + r() * 0.12, half = r() < 0.82 && y > 0.5 && H - y - h > 0.3, o = () => ({ id: r(), fin: 1.2, amp: 0.05, wear: 0.035, step: 0.3, seed: y * 5 + f.t + k, fq: 1.6, skip: k > 0 ? '-s' : '+s' }), S = [Math.min(k * (W - 0.12), k * (W + x)), Math.max(k * (W - 0.12), k * (W + x))];
      if (half) { const w = 0.5 + r() * 0.35; b.rock(...S, yF + y, yF + y + h - 0.03, -D + 0.05, -D + w, o()); b.rock(...S, yF + y, yF + y + h - 0.03, D - w, D - 0.05, o()); b.rock(...S, yF + y, yF + y + h * 0.42, -D + w - 0.05, D - w + 0.05, o()); } else b.rock(...S, yF + y, yF + y + h - 0.03, -D + 0.05, D - 0.05, o()); y += h; }
    if (f.now !== 'lintel') b.rock(k > 0 ? 1.12 : -W + 0.2, k > 0 ? W - 0.2 : -1.12, yF + H - 0.06, yF + H + 0.55 + r() * 0.35, -D * 0.82, D * 0.55, { id: r(), fin: 1.5, amp: 0.13, wear: 0.06, step: 0.24, seed: f.t + k });
  }
  if (f.now === 'lintel') for (const [a, c, h] of [[-1.7, -0.75, 0.6], [-0.3, 0.7, 0.42], [1.1, 1.75, 0.5]]) b.rock(a, c, yF + H + 1.0, yF + H + 1.02 + h, -0.8, 0.75, { id: r(), fin: 1.35, amp: 0.1, wear: 0.06, step: 0.22, seed: a });
}
export const meta = {
  id: 'persepolis-site/tripylon-frames', name: { fa: 'سه درگاه کاخ سه‌دروازه', en: 'The Tripylon\'s three doorways' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 13.3, d: 21, h: 9.2 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 230000 },
};
export function build(ctx = {}) { return tripylonFrames(ctx.era); }
