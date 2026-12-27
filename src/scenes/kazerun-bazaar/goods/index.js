// The stock of all the shops: each trade drawn a few times over (near: all of it; middle: the same with
// half the facets; far: blocks of its colours) and laid in the
// open shops by instances, only round the visitor.
import { InstancedMesh, Matrix4, Quaternion, Vector3, Group } from 'three';
import { Bufs, lite } from '../geo.js';
import { rng } from '../../../tex.js';
import * as pots from './pots.js'; import * as cloth from './cloth.js'; import * as clothes from './clothes.js'; import * as shoes from './shoes.js';
import * as maleki from './maleki.js'; import * as malekiNow from './maleki-now.js'; import * as grocer from './grocer.js'; import * as spices from './spices.js'; import * as felt from './felt.js';
import { spill } from './spill.js'; import { clutter } from './clutter.js'; import { look } from './kit.js';
import * as gold from './gold.js'; import * as saddle from './saddle.js'; import * as butcher from './butcher.js'; import * as potshop from './potshop.js';

const TODAY = { pots, potshop, cloth, clothes, shoes, grocer, spices, felt, gold, maleki: malekiNow }, OLD = { maleki, pots, cloth, clothes: maleki, shoes: maleki, grocer, spices, felt, gold: saddle, butcher };
const FARCOL = { maleki: [0.6, 0.55, 0.45], pots: [0.6, 0.6, 0.58], cloth: [0.3, 0.12, 0.16], clothes: [0.16, 0.13, 0.17], shoes: [0.35, 0.33, 0.32], grocer: [0.5, 0.4, 0.25], spices: [0.36, 0.2, 0.08], felt: [0.4, 0.32, 0.23], gold: [0.6, 0.38, 0.12] };
// the second kind of each trade is laid out the other way round: no two neighbours alike
export const mirrored = (v) => v % 3 === 1;
const flip = (b) => { for (let i = 0; i < b.p.length; i += 3) { b.p[i] = -b.p[i]; b.n[i] = -b.n[i]; } for (let i = 0; i < b.i.length; i += 3) { const k = b.i[i + 1]; b.i[i + 1] = b.i[i + 2]; b.i[i + 2] = k; } };
const CLUTTER = { pots: {}, cloth: { kinds: [0, 1, 3] }, clothes: { kinds: [0, 1, 1, 3] }, shoes: { kinds: [4, 5, 7, 9, 12, 15] }, spices: { sacks: true }, grocer: { sacks: true, kinds: [0, 1, 4, 8, 9] } };
const UP = new Vector3(0, 1, 0), CLOSE = 7;

// shops: what shop() returns for the open ones
export function* goods(M, shops, old, { near = 26, far = 120, variants = 3 } = {}) {
  const group = new Group(), T = old ? OLD : TODAY, sets = {}, r = rng(77); group.name = 'goods';
  for (const s of shops) { const sq = !old && s.f.lane === 'square'; s.key = `${sq ? 'potshop' : s.trade || s.f.trade}/${s.f.seed % (sq ? 5 : T[s.trade || s.f.trade]?.variants || variants)}`; if (!T[s.key.split('/')[0]]) continue; (sets[s.key] ||= []).push(s); const q = new Quaternion().setFromAxisAngle(UP, s.yaw), k = Math.min(1.15, s.w / 2.5); s.m = new Matrix4().compose(new Vector3(s.f.x, 0, s.f.z), q, new Vector3(k, s.top < 2.4 ? 0.86 : 1, s.D / 4.4)); }
  const parts = [], capNear = 22;
  for (const [key, list] of Object.entries(sets)) {
    const [t, v] = key.split('/'), B = new Bufs(), F = new Bufs(), g = new Group(), h = new Group();
    const E = lite(), e3 = new Group(); look(+v); for (const X of [B, E]) { T[t].stock(X, rng(11 + v * 17), old, +v); if (!old && CLUTTER[t]) clutter(X, rng(90 + v * 13), +v, CLUTTER[t]); if (!old) spill(X, rng(40 + v * 7), t, +v); if (t === 'potshop') for (const b of Object.values(X.b)) for (let i = 1; i < b.l.length; i += 2) b.l[i] = Math.min(0.92, b.l[i]); }   // no lamps by day in the pot shops
    for (const X of [B, E]) for (const b of Object.values(X.b)) for (let i = 0; i < b.p.length; i += 3) { const x = Math.abs(b.p[i]); if (x > 1.2) b.p[i] = Math.sign(b.p[i]) * (1.2 + 0.21 * (1 - Math.exp((1.2 - x) / 0.21))); }   // nothing past the middle of the pier: the next shop's goods begin there
    if (t !== 'potshop' && !T[t].variants && mirrored(+v)) for (const X of [B, E]) for (const b of Object.values(X.b)) flip(b);
    B.meshes(M, g); E.meshes(M, e3);
    const c = (!old && FARCOL[t]) || { pots: [0.4, 0.2, 0.12], cloth: [0.28, 0.14, 0.1], clothes: [0.5, 0.47, 0.4], shoes: [0.5, 0.47, 0.4], maleki: [0.5, 0.47, 0.4] }[t] || [0.33, 0.26, 0.18]; for (let i = 0; i < 14; i++) { const e = i % 2 ? 1 : -1, z = i < 4 ? 0.35 : -0.6 - (i % 5) * 0.75, w = 0.6 + r() * 0.7; F.of('paint').box(e * (0.85 + r() * 0.1), i < 4 ? 0 : (i % 3) * 0.75 + 0.2, z, 0.5, w, 0.6, { col: c.map((x) => x * (0.6 + r() * 0.9)), sky: i < 4 ? 0.5 : 0.24, lamp: i < 4 ? 0.6 : 1.1 }); }
    F.meshes(M, h);
    const inst = (src, cap) => src.children.map((m) => { const im = new InstancedMesh(m.geometry, m.material, cap); im.count = 0; im.frustumCulled = false; im.castShadow = cap === capNear && m.castShadow; im.receiveShadow = true; im.name = `${key}/${m.name}`; im.userData.noCollide = true; group.add(im); return im; });
    yield; parts.push({ list, near: inst(g, capNear), mid: inst(e3, capNear), far: inst(h, list.length) });
  }
  const last = new Vector3(1e9, 0, 0);
  function place(cam) {
    if (last.distanceToSquared(cam) < 4) return false; last.copy(cam);
    for (const p of parts) {
      const d = p.list.map((s) => [Math.hypot(s.f.x - cam.x, s.f.z - cam.z, cam.y > 6 ? cam.y : 0), s]).filter((x) => x[0] < far).sort((a, b) => a[0] - b[0]); let n = 0, m2 = 0, k = 0;
      for (const [q, s] of d) { if (q < CLOSE && n < capNear) { for (const m of p.near) m.setMatrixAt(n, s.m); n++; } else if (q < (s.f.lane === 'main-3' ? 46 : near) && m2 < capNear) { for (const m of p.mid) m.setMatrixAt(m2, s.m); m2++; } else { for (const m of p.far) m.setMatrixAt(k, s.m); k++; } }
      for (const m of p.near) { m.count = n; m.instanceMatrix.needsUpdate = true; } for (const m of p.mid) { m.count = m2; m.instanceMatrix.needsUpdate = true; } for (const m of p.far) { m.count = k; m.instanceMatrix.needsUpdate = true; }
    }
    return true;
  }
  return { group, place };
}
