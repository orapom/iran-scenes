// The date palms (Phoenix dactylifera) in four rows, at the crowns measured on the satellite picture (plaza-plan.js), with young palms
// filling the gaps of the two inner rows. Full crowns that touch, a skirt of dry hanging fronds, scaly leaning trunks, fruit stalks (p02, p24).
// A frond is a bent, folded card of 20 triangles; its leaflets are drawn on a canvas. No palm in src/lib yet.
import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { materials } from './mats.js';
import { PALMS, RY, uv } from './plaza-plan.js';

export const meta = {
  id: 'bayn-al-haramayn/palm', name: { fa: 'نخل خرما', en: 'Date palm' },
  kind: 'tree', place: 'bayn-al-haramayn', made: 'code', size: { w: 8.4, d: 8.4, h: 11 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 150000, textures: 1 },
};

// one frond, 1 long along +z, arched; its two halves folded up into a shallow V
function frond(n = 5, droop = 0.62) {
  const P = [], N = [], U = [], rib = (t) => [0.5 * t - droop * 1.15 * t * t, t * (1 - 0.12 * t)];
  const W = 0.17, side = (s) => { for (let i = 0; i < n; i++) { const q = [i / n, (i + 1) / n].map((t) => { const [y, z] = rib(t); return { a: [0, y, z], b: [s * W, y + 0.055 - 0.10 * t, z + 0.01], t }; }); const [A, B] = q;
    for (const [v, u, t] of [[A.a, 0.5, A.t], [A.b, 0.5 + s / 2, A.t], [B.b, 0.5 + s / 2, B.t], [A.a, 0.5, A.t], [B.b, 0.5 + s / 2, B.t], [B.a, 0.5, B.t]]) { P.push(...v); U.push(u, t); N.push(-s * 0.55, 0.55 + 0.2 * t, 0.3 + 0.5 * t); } } };
  side(-1); side(1);
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)).setAttribute('normal', new Float32BufferAttribute(N, 3)).setAttribute('uv', new Float32BufferAttribute(U, 2));
}

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), r = rng(57), R = (a, b) => a + (b - a) * r(), o = new Object3D(), c = new Color(); g.name = 'palms';
  const trees = [], add = (u, d, h, k) => { const [x, z] = uv(u, d), a = R(0, 6.28), l = R(0.1, 0.75) * h / 8; trees.push({ x, z, h, k, lx: l * Math.cos(a), lz: l * Math.sin(a), L: R(3.7, 4.5) * k, full: R(0.8, 1.1), old: r(), pave: Math.abs(d) > 30 }); };
  for (const [i, row] of PALMS.entries()) {
    const inner = i === 1 || i === 2, all = [...row.u, ...(row.low || [])].sort((a, b) => a - b);
    for (const u of row.u) add(u + R(-0.4, 0.4), row.d + R(-0.5, 0.5), R(5.2, 8), 1);
    for (const u of row.low || []) add(u, row.d, R(2.6, 4.2), 0.9);
    for (let j = 1; j < all.length; j++) { const gap = all[j] - all[j - 1], n = inner ? Math.max(0, Math.round(gap / 5) - 1) : gap > 12 && gap < 20 ? 1 : 0; for (let q = 1; q <= n; q++) add(all[j - 1] + gap * q / (n + 1) + R(-0.5, 0.5), row.d + R(-0.9, 0.9), inner ? R(1.6, 4.4) : R(3, 5), R(0.72, 0.92)); }
  }
  const at = (T, y) => { const t = y / T.h; return [T.x + T.lx * t * t, y, T.z + T.lz * t * t]; };
  const green = [], dry = [], rings = [], stalks = [], FRUIT = new Color('#c98a3a');
  for (const T of trees) {
    const K = Math.round(66 * T.full * (T.k < 0.95 ? 0.7 : 1)), D = Math.round(T.k < 0.95 ? 8 : 20 + 10 * T.old), ph = R(0, 6);
    for (let i = 0; i < Math.round(T.h / 0.45); i++) rings.push([...at(T, i * 0.45), i, T.k * (1 + 0.32 * Math.exp(-i / 1.3) + (i * 0.45 > T.h - 1.2 ? 0.25 : 0) + 0.05 * Math.sin(i * 2.7))]);
    for (let i = 0; i < K; i++) { const e = i / (K - 1), p = at(T, T.h + 0.1 + e * 0.45); green.push([p, 0.8 - 1.95 * Math.pow(e, 0.85) + R(-0.1, 0.1), ph + i * 2.39996 + R(-0.25, 0.25), T.L * (1 - 0.3 * e * e) * R(0.88, 1.06), e, T]); }
    for (let i = 0; i < D; i++) { const y = T.h - R(0, 1) * R(0.2, 1.5) * T.k; dry.push([at(T, Math.max(0.3, y)), R(1.05, 1.42), i * 2.39996 + R(-0.4, 0.4), Math.min(T.L * R(0.5, 0.78), T.h * 0.8), R(0, 1), T]); }
    if (T.k > 0.95 && T.old > 0.35) for (let i = 0; i < 6; i++) stalks.push([at(T, T.h + 0.1), i * 1.05 + ph]);
  }
  const im = (geo, mat, list, name, set, sh = true) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { set(q, i, m); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.castShadow = sh; m.receiveShadow = true; m.userData.noCollide = true; g.add(m); };
  const put = ([p, tilt, yaw, L]) => { o.position.set(...p); o.rotation.set(tilt, yaw, 0, 'YXZ'); o.scale.set(L * 1.12, L, L); };
  im(frond(), M.frond, green, 'fronds', (q, i, m) => { put(q); m.setColorAt(i, c.setRGB(1.46, 1.64, 1.26).lerp(new Color(2.05, 1.84, 1.24), (q[4] < 0.25 ? 0.5 : 0.12) + 0.3 * q[5].old * r()).multiplyScalar(R(0.78, 1.08) * (0.66 + 0.45 * q[4]))); });
  im(frond(3, 0.45), M.dryFrond, dry, 'dry-fronds', (q, i, m) => { put(q); m.setColorAt(i, c.setRGB(1.9, 1.45, 0.98).multiplyScalar(R(0.6, 1))); }, false);
  im(new CylinderGeometry(0.25, 0.2, 0.47, 9, 1, true).translate(0, 0.235, 0), M.trunk, rings, 'trunks', ([x, y, z, i, k]) => { o.position.set(x, y - (i ? 0 : 0.12), z); o.rotation.set(0, i * 1.7, 0); o.scale.set(k, 1, k); });
  im(new CylinderGeometry(0.02, 0.11, 0.9, 5, 1, true).translate(0, -0.45, 0), M.fruit, stalks, 'fruit', ([p, a], i, m) => { o.position.set(p[0] + 0.55 * Math.cos(a), p[1], p[2] + 0.55 * Math.sin(a)); o.rotation.set(0.3 * Math.sin(a), 0, -0.3 * Math.cos(a)); o.scale.setScalar(R(0.7, 1.1)); m.setColorAt(i, c.copy(FRUIT).multiplyScalar(R(0.7, 1))); }, false);
  // square earth pits with a stone rim round the palms that stand in the paving (the two outer rows)
  const pits = trees.filter((T) => T.pave), rim = mergeGeometries([[0, 0.85, 1.9, 0.2], [0, -0.85, 1.9, 0.2], [0.85, 0, 0.2, 1.5], [-0.85, 0, 0.2, 1.5]].map(([x, z, w, d]) => new BoxGeometry(w, 0.1, d).translate(x, 0.05, z)));
  for (const [geo, mat, n] of [[new BoxGeometry(1.5, 0.05, 1.5).translate(0, 0.03, 0), M.soil, 'pits'], [rim, M.stone, 'pit-rims']]) im(geo, mat, pits, n, (T) => { o.position.set(T.x, 0, T.z); o.rotation.set(0, RY, 0); o.scale.set(1, 1, 1); }, false);
  g.userData.posts = trees.map((T) => [T.x, T.z, 0.3]); return g;
}
