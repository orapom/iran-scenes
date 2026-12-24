// The stone of the harem's main hall and portico (part 8): four carved doorways of the hall, the guardrooms' two, four windows, twelve niches, the two antae 7.8 m high. Seven of them stood in the open
// for centuries; all are in their places again inside the rebuilt wing, so the same stones serve both states: weathered today, fresh and polished as built. The shape is the Tachara's
// (tachara-frame.js), the sizes the harem's own (the report's 1:50 drawings, KIND in treasury-plan.js).
import { Group, LOD, Mesh, MeshBasicMaterial } from 'three';
import { KIND as TK } from './tachara-plan.js';
import { FRAMES, KIND, place, treasuryGroup, yT } from './treasury-plan.js';
import { SB } from './tachara-geo.js';
import { stoneFrame } from './tachara-frame.js';
import { TreasuryPanel, treasuryAtlas, PANEL } from './treasury-atlas.js';
import { stone, casts, hook, nearTo } from './treasury-stone.js';

function frame(b, f, o) { const k = f.k, own = TK[k]; TK[k] = KIND[k]; try { return stoneFrame(b, f, yT, o); } finally { if (own) TK[k] = own; else delete TK[k]; } }
// As built this one wing's stone frames carry a thin whitish wash over the dark stone, brushed on: under today's dust a layer of bone white, probably with lime, was found on a jamb of this very wing and on the Unfinished Gate's capital
// (Report 2017, pp. 110-117: M, two samples; why, and whether everywhere: open). So it is shown here alone (P). How dense it was is ours.
const washed = (m, C) => { if (!C) return m; const prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { prev(sh, r); const a = 'diffuseColor.rgb *= c;', s = sh.fragmentShader; if (!s.includes(a)) throw new Error('treasury-frames: the shared stone has changed its shape'); sh.fragmentShader = s.replace(a, '{ vec2 q9 = abs(vWn.y) > 0.7 ? vWp.xz : vec2(vWp.x + vWp.z, vWp.y); vec4 w1 = texture2D(nTex, q9 * vec2(0.9, 0.35)), w2 = texture2D(nTex, q9 * vec2(3.1, 1.1) + 0.4); float wk = clamp(0.66 + (w1.r - 0.5) * 0.5 + (w2.g - 0.5) * 0.45, 0.0, 0.9); c = mix(c, vec3(0.62, 0.585, 0.52) / max(diffuse, vec3(0.05)), wk); rough = mix(rough, 0.92, wk); }\n' + a); }; m.customProgramCacheKey = () => ck.call(m) + '-wash'; return m; };
export function treasuryFrames(era = 'today') {
  const C = era === 'complete', { site, g } = treasuryGroup('treasury-frames'), atlas = treasuryAtlas(era), near = new SB(), far = new SB(), rn = new TreasuryPanel(), rf = new TreasuryPanel();
  for (const f of FRAMES) {
    const m = place(f), K = KIND[f.k], w0 = K.w / 2, D = f.T / 2 - 0.02; near.at(m); far.at(m); frame(near, f, { whole: true }); frame(far, f, { whole: true, far: true }); if (!f.rel) continue;
    const [, , pw, ph] = PANEL[f.rel], base = 0.4, top = 0.06 + K.h, hi = Math.min(ph, top - base);
    for (const k of [-1, 1]) { const o = { O: [k * w0, yT + base, -f.face * pw / 2], T: [0, 0, f.face], N: [-k, 0, 0], lo: 0, hi, id: 0.3 + 0.05 * k }; rn.at(m).add(f.rel, { ...o, step: 0.035 }); rf.at(m).add(f.rel, { ...o, step: 3 }); for (const b of [near, far]) if (top - base > ph) b.at(m).q([k * w0, yT + base + ph, -D], [k * w0, yT + top, -D], [k * w0, yT + top, D], [k * w0, yT + base + ph, D], [-k, 0, 0], 0.3, 0); }
  }
  const id = (s, y, d) => [s, y, d]; for (const b of [near, far]) { b.at(id); antae(b, C, b === far); }
  const tint = [1.0, 0.93, 0.84], mS = washed(stone({ fresh: C, seed: 1.9, tint }), C), mR = washed(stone({ fresh: C, seed: 1.9, relief: atlas, tint }), C), lod = new LOD(), A = new Group(), B = new Group(), c = [152, yT, 260];
  const n1 = new Mesh(near.build(), mS), n2 = new Mesh(rn.build(), mR), f1 = new Mesh(far.build(), mS), f2 = new Mesh(rf.build(), mR); A.add(n1, n2); B.add(f1, f2); for (const o of [A, B]) o.position.set(-c[0], -c[1], -c[2]); lod.position.set(...c); lod.addLevel(A, 0); lod.addLevel(B, 48); g.add(lod);
  casts(A); n2.castShadow = false; for (const o of [n1, n2, f1, f2]) { o.userData.noCollide = true; hook(o, (r, s, cam) => { if (nearTo(cam, c[0], c[2], 45)) atlas.start(); }); }
  { const q = new Mesh(f1.geometry, new MeshBasicMaterial({ visible: false })); q.name = 'treasury-frames-solid'; g.add(q); }   // the walk's own copy, whatever level is drawn
  site.userData = { atlas, tris: near.tris }; return site;
}
// the portico's antae: tall slabs on a proud foot; high on the inner side the steps cut for the roof's beams, broken today
function antae(b, C, far) {
  for (const k of [-1, 1]) { const X = (a, c) => (k > 0 ? [159.53 + a, 159.53 + c] : [143.97 - c, 143.97 - a]), o = { id: 0.42 + 0.06 * k, fin: C ? 0 : 0.25, amp: C ? 0 : 0.012, wear: C ? 0.004 : 0.012, step: far ? 3 : 0.6, seed: 7 + k, skip: '-y', fq: 1.1 };
    b.box(...X(0.0, 1.6), yT - 0.2, yT + 1.05, 246.95, 248.05, { id: 0.4, fin: C ? 0 : 0.2, skip: '-y' }); b.rock(...X(0.03, 1.57), yT + 1.05, yT + 6.75, 246.98, 248.02, o); b.rock(...X(C ? 0.03 : 0.34, 1.57), yT + 6.75, yT + 7.8, 246.98, 248.02, { ...o, fin: C ? 0 : 0.9, amp: C ? 0 : 0.03 }); }
}
export const meta = {
  id: 'persepolis-site/treasury-frames', name: { fa: 'درگاه‌ها و پنجره‌های حرم‌سرا', en: 'The harem\'s stone doorways, windows and niches' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 20, d: 29, h: 7.8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 230000 },
};
export function build(ctx = {}) { return treasuryFrames(ctx.era); }
