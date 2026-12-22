// The ground: the pale gravel walk before the cliff, the grass strip and stone edge of the pond, the hollows of the pond and
// of the spring's channel under the iwans, the earth mound of the two plane trees, the slope up to the hill on the right,
// and the near bank the visitor stands on. walk: the part of it that can be walked on, for explore mode.
import { BufferGeometry, Mesh, MeshBasicMaterial } from 'three';
import { noise2, fbm } from '../../tex.js';
import { shared } from './context.js';
import { SITE, sm, hex, mix3 } from './site.js';
import { axis, gridGeo } from './grid.js';

export const meta = {
  id: 'taq-e-bostan/ground', name: { fa: 'زمین و گذر کنار آبگیر', en: 'Ground, walk and pond hollow' }, kind: 'terrain', place: 'taq-e-bostan', made: 'code',
  size: { w: 520, d: 200, h: 34 }, sources: ['places/taq-e-bostan/NOTES.md', 'refs wm-07 (aerial), wm-01'], budget: { tris: 120000 },
};
const nB = noise2(5102, 256), nC = noise2(5103, 128), nD = noise2(5104, 64);
const P = SITE.pond, C = SITE.channel;

// signed distance outside the pond's rounded outline
export function pondD(x, z) {
  const cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, hx = (P.x1 - P.x0) / 2, hz = (P.z1 - P.z0) / 2 - (x - cx) * 0.03;
  const wob = (fbm(nD, x * 0.05, z * 0.05, 3) - 0.5) * 6.5, qx = Math.abs(x - cx) - hx + 12, qz = Math.abs(z - cz) - hz + 12;
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 12 + wob;
}
// the same for the channel: its cliff side is the foot of the bench, further out it leaves a strip before the relief panel
export function channelD(x, z) {
  const z0 = C.z0 + 0.85 * sm(11.5, 14.5, x) - 1.6 * sm(-9, -15, x), z1 = C.z1 + (fbm(nD, x * 0.21, 3.3, 3) - 0.5) * 1.8 - 1.2 * sm(-12, -21, x), w = (fbm(nD, z * 0.3, 8.1, 2) - 0.5) * 2;
  return Math.max(z0 - z, z - z1, C.x0 - x + w, x - C.x1);
}
const hill = (x, z) => sm(42, 92, x) * sm(16, -30, z) * 25 + sm(80, 150, x) * sm(60, 0, z) * 8;
export function groundY(x, z) {
  const d = pondD(x, z), c = channelD(x, z), left = sm(-10, -20, x);
  let y = hill(x, z) + (fbm(nB, x * 0.05, z * 0.05, 3) - 0.5) * 0.3 * sm(0, 6, d);
  y += left * (sm(7, -3, z) * 2.4 + 0.9 * Math.exp(-(((x + 23) / 9) ** 2 + ((z - 5.5) / 3.2) ** 2)));                     // the cliff's foot, the trees' mound
  y += sm(80.5, 84, z) * sm(0, 4, d) * 1.35;                                                                      // the near bank
  if (d < 1) y += (Math.min(-0.25 - sm(0, -6, d) * 1.5, y) - y) * sm(1, 0, d);
  if (c < 0.35 && x < 47) y += (-0.2 - 1.1 * sm(0.1, -0.9, c) - y) * sm(0.35, -0.05, c);
  return y;
}
const W = SITE.walk;
const K = { pave: hex(0xeee4d6), paveD: hex(0xd2c6b5), grass: hex(0x63763f), grassL: hex(0x869252), dry: hex(0xa8966a), dirt: hex(0x8d745a), bed: hex(0x55614a), hillD: hex(0xb29a72), rubble: hex(0x9c9184) };
export function build(ctx) {
  const T = shared(ctx), k = T.half ? 1.5 : 1;
  const xs = axis(-260, 260, (x) => k * (x > -30 && x < 52 ? 0.55 : x > -70 && x < 95 ? 1.1 : 4)), zs = axis(-40, 190, (z) => k * (z > 0 && z < 9 ? 0.32 : z > 9 && z < 24 ? 0.6 : z > 76 && z < 90 ? 0.45 : 2));
  const g = gridGeo(xs, zs, (x, z) => {
    const y = groundY(x, z), d = pondD(x, z), n = fbm(nC, x * 0.08, z * 0.08, 3), n2 = fbm(nB, x * 0.6, z * 0.6, 3);
    let c = mix3(K.grass, K.grassL, sm(0.35, 0.65, n * 0.6 + n2 * 0.4)); c = mix3(c, K.dry, sm(0.5, 0.75, fbm(nD, x * 0.05, z * 0.05, 3)) * 0.55);
    c = mix3(c, mix3(K.grass, K.hillD, sm(0.2, 0.45, n)), sm(44, 56, x) * sm(12, 4, z));
    c = mix3(c, mix3(K.dirt, K.rubble, sm(0.35, 0.6, n)), sm(8.5, 6, z) * sm(42, 36, x));
    // the walk swings up behind the culvert on the right, as in the photos
    const bend = sm(46, 80, x) * 5, wk = sm(W.z0 - 0.5 - bend, W.z0 + 0.4 - bend, z) * sm(W.z1 + 0.5 - bend * 0.7 + (n2 - 0.5), W.z1 - 0.2 - bend * 0.7 + (n2 - 0.5), z) * sm(-105, -90, x) * sm(120, 100, x);
    c = mix3(c, mix3(K.pave, K.paveD, sm(0.35, 0.7, n * 0.5 + n2 * 0.5)), wk);
    c = mix3(c, K.bed, Math.max(sm(0.4, -1.5, d), sm(0.1, -0.8, channelD(x, z))));
    c = mix3(c, K.dirt, sm(0.2, 0.9, d) * sm(1.9, 1.1, d) * 0.6);
    const L = 0.82 + 0.36 * n2; return [x, y, z, c[0] * L, c[1] * L, c[2] * L];
  }, { flip: true, keep: (a, b, c, d, V) => !(V[d * 3 + 1] < -1.5 && V[a * 3 + 1] < -1.5) });
  const m = T.mesh(g, T.gravel, false);
  // where one can walk: dry ground, not the water's edge nor the steep hill
  const V = g.attributes.position.array, ix = g.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) { let ok = true; for (let q = 0; q < 3; q++) { const o = ix[i + q] * 3; if (V[o + 1] < -0.3 || V[o + 2] < -14 || V[o] < -75 || V[o] > 100 || V[o + 2] > 100) ok = false; } if (ok) keep.push(ix[i], ix[i + 1], ix[i + 2]); }
  const wg = new BufferGeometry(); wg.setAttribute('position', g.attributes.position); wg.setIndex(keep);
  const walk = new Mesh(wg, new MeshBasicMaterial()); walk.layers.set(5); walk.frustumCulled = false; m.add(walk); m.userData.walk = walk;
  return m;
}
