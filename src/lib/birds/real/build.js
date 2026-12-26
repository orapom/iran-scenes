// A measured bird as one mesh (one per level of detail): skin, bill, eyes, legs, wing arms, then every feather. What it is made
// from is the species' `plan` (kinds/rock-pigeon.js explains each field). The vertex shader is in material.js.
import { TAU, add, sub, mul, norm, cross, lerp, clamp, through } from './shape.js';
import { K, skinOf } from './skin.js';
import { store, tube, lin } from './store.js';
import { plumer } from './plumes.js';
import { bill, eyes, legs } from './horn.js';

const body = (st, sk, plan, lod) => {   // the closed skin
  const M = lod === 'close' ? 40 : lod === 'near' ? 16 : 7, V = [], T = [], [a, b, c] = plan.rings[lod], sN = sk.sN, sH = sk.sH, S = [];
  for (let i = 0; i < a; i++) S.push(sN * i / a); for (let i = 0; i < b; i++) S.push(lerp(sN, sH, i / b)); for (let i = 0; i <= c; i++) S.push(lerp(sH, sk.n - 1, i / c));
  const cell = plan.cell || 0.012; let along = 0, last = null; const rings = [];
  for (const s of S) {
    const r = sk.ring(s), mid = sk.at(s, 0); mid[0] = 0; const l = last ? Math.hypot(...sub(mid, last)) : 0; last = mid; along += l / (cell * (s < sN ? 1 : s < sH ? 0.6 : 0.4));
    const ring = []; for (let j = 0; j <= M; j++) {
      const th = -Math.PI / 2 + j / M * TAU, p = sk.at(s, th), out = sub(p, mid), nk = s >= sN, L = nk ? sk.local(p, s) : null, g = sk.F.back(p);
      const v = { p, out: norm(add(out, [0, Math.sin(th) * 1e-5, 0])), part: nk ? [L.i, 0, 0, 3] : [0, 0, 0, 0], wing: [j / M * (plan.around || 24), along, 3, 0], q: { part: s >= sH ? 'head' : nk ? 'neck' : 'body', s, th, up: Math.sin(th), lat: Math.cos(th), px: g[0], py: g[1], p, coarse: lod !== 'close' } };
      if (nk) { v.fix = L; v.fixer = (q) => sk.local(q, s); } ring.push(v); } rings.push(ring);
  }
  // (rings are open strips whose first and last points coincide, so that the rows of feathers run round without a jump)
  const n = M + 1; for (const r of rings) V.push(...r);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) { const q = i * n + j; T.push([q, q + 1, q + n], [q + 1, q + n + 1, q + n]); }
  for (const [e, i] of [[0, 0], [1, rings.length - 1]]) { const R = rings[i], s = S[i], mid = sk.at(s, 0); mid[0] = 0; const c = { ...R[0], p: mid, out: norm(sub(mid, sub(sk.at(clamp(s + (e ? -0.3 : 0.3), 0, sk.n - 1), 0), [0, 0, 0]))) }; if (R[0].fix) c.fix = R[0].fixer(mid); const k = V.push(c) - 1; for (let j = 0; j < M; j++) T.push([k, i * n + j, i * n + j + 1]); }
  st.mesh(V, T, rings.map((_, i) => [i * n, i * n + M]));
};

const arms = (st, sk, plan, lod, sh) => {   // the front of the wing: flesh and small feathers from shoulder to wrist and out along the hand
  const A = plan.arm, close = lod === 'close', N = close ? 14 : lod === 'near' ? 6 : 3, M = close ? 12 : lod === 'near' ? 6 : 4;
  for (const side of [1, -1]) { const rings = []; for (let i = 0; i <= N; i++) { const u = i / N, [x, z, h, d, w] = through(A.fly, u), g = through(A.rest.map((q) => [...sk.wingOn.find(q), q[2], q[3]]), u), ring = [];
    for (let j = 0; j < M; j++) { const f = j / M * TAU, cs = Math.cos(f), sn = Math.sin(f), p = [side * x, sh[1] + h + sn * d - Math.max(0, -cs) * w * 0.12, sh[2] + z + cs * w * (cs > 0 ? 0.5 : 1.0)], s = sk.wingOn.on(g[0] + cs * g[2], g[1], g[3] < 0 ? g[3] * (1.3 - 0.3 * sn) : g[3] * (0.2 + sn)), r = [s.p[0] * side, s.p[1], s.p[2]];
      ring.push({ p, r, out: norm([0, sn, cs + 1e-3]), part: [side, clamp((u - 0.45) / 0.2), 0, 1], wing: [j / M * 12, -u * (A.rows || 16), 3, 0], q: { part: 'arm', u, up: sn, front: cs, s: u, p: r } }); } rings.push(ring); } tube(st, rings, { caps: [1, 1] }); }
};

const GEO = new Map();
export function realGeometry(name, S, lod) { const it = realSteps(name, S, lod); for (;;) { const r = it.next(); if (r.done) return r.value; } }
export function* realSteps(name, S, lod) {   // the same with a stop after each part of the bird
  const plan = S.plan, key = `${name}:sk`; if (!GEO.has(key)) GEO.set(key, skinOf(plan)); yield; const sk = GEO.get(key);
  const st = store(), sh = sk.F.B(plan.shoulder.at, plan.shoulder.x);
  body(st, sk, plan, lod); yield; bill(st, sk, plan, lod); eyes(st, sk, plan, lod); yield; const leg = legs(st, sk, plan, lod); arms(st, sk, plan, lod, sh); yield;
  const P = plumer(st, sk, lod);
  for (const R of plan.rows) { yield; (R.on === 'body' ? P.onBody(R) : R.on === 'tail' ? P.tail(R) : R.on === 'coat' ? P.coat(R) : R.on === 'belt' ? P.belt(R) : R.on === 'curl' ? P.curls(R) : R.on === 'thigh' ? P.thighs({ ...R, leg: plan.leg }) : P.row(R, sh)); }
  yield; const g = st.geometry(), forms = Object.values(S.morphs || { one: S });
  g.userData = {
    real: true, tris: st.tris, hb: plan.hb, hip: [0, sk.F.hip[1], sk.F.hip[2]], shoulder: sh, wristX: plan.wrist[0] - sh[0], wristZ: plan.wrist[1], leg, tilt: sk.tilt, neck: sk.table, top: sk.eye[1], fanZ: (plan.rows.find((r) => r.key === 'tail') ? sk.F.B(plan.rows.find((r) => r.key === 'tail').at)[2] : 0),
    skins: st.paintSkins(forms.map((f) => (part, q) => f.real.skin(part, q))), plumes: plumeTable(P.rows, forms, sk, `${name}`), K,
  };
  return g;
}

// ---- the table of feathers: eight numbers-of-four each, for every colour form (what they mean: fragment.js)
const PT = new Map();
const W = 64;
function plumeTable(rows, forms, sk, name) {
  if (PT.has(name)) return PT.get(name);
  const n = rows.reduce((s, r) => s + r.n, 0), h = Math.ceil(n / W), data = new Float32Array(W * 8 * h * forms.length * 4);
  forms.forEach((f, m) => { for (const r of rows) for (let i = 0; i < r.n; i++) {
    const q = { i, n: r.n, k: r.n > 1 ? i / (r.n - 1) : 0.5, id: r.from + i }; if (r.at) { const [s, th] = r.at[i], g = sk.F.back(sk.at(s, th)); Object.assign(q, { s, th, up: Math.sin(th), px: g[0], py: g[1], part: s >= sk.sH ? 'head' : s >= sk.sN ? 'neck' : 'body' }); }
    const c = f.real.plume(r.key, q) || {}, base = lin(c.c || '#ff00ff'), id = r.from + i, o = ((m * h + Math.floor(id / W)) * W * 8 + (id % W) * 8) * 4, [L, wd] = r.L[i] || [0.02, 0.01];
    data.set([...base, c.sheen || 0,
      ...lin(c.u || c.c || '#ff00ff'), c.shaft ?? -0.15,
      ...lin(c.edge || c.c || '#fff'), c.ew ?? 0,
      ...lin(c.bar || '#000'), c.b0 ?? 2,
      c.b1 ?? 3, c.soft ?? 0.03, c.t0 ?? 2, c.pat || 0,
      ...lin(c.tip || c.c || '#000'), c.under ?? 0.5,
      ...lin(c.m || c.c || '#000'), c.mk ?? 0,
      L, wd, (Math.sin(id * 91.7) * 4375.85) % 1, c.lap ?? 1], o);
  } });
  const t = { data, w: W * 8, h: h * forms.length, rows: h }; PT.set(name, t); return t;
}
export { mul, cross };
