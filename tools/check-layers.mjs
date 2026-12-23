// Does an inner garment come through the one over it?  node tools/check-layers.mjs [outfit,...|all] [pose,...|all] [--lod close,near,mid] [--bodies] [--where] [--all] [--max 0.5]
// For every figure of src/lib/people (outfit × pose × body × variant): points of each layer (shirt, skirt, trousers, scarf...) that lie OUTSIDE a layer meant to
// cover them (scarf over coat, cloak over robe, chador over all) and are not covered by another fold of it. Prints, per figure and pair of layers, the share of
// the inner layer's area that shows through, in cm², and the deepest point in mm. Walkers are also moved through a stride (the shader's gait, in JavaScript).
// By default loose upper layers (scarf, cloak and chador, the pilgrims' shoulder cloth) and trousers through the skirt of a tunic or coat on those who stand or walk; --all: every pair, folded limbs among them.
// exit 1 when a figure shows more than --max cm² (default: report only). No browser needed.
import { Vector3 } from 'three';
import { personGeometry } from '../src/lib/people/figure.js';
import { OUTFITS } from '../src/lib/people/outfits.js';
import { POSES } from '../src/lib/people/pose.js';
import { DUTY, REACH } from '../src/lib/people/gait.js';

const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, plain = A.filter((a, i) => !a.startsWith('--') && !/^--(lod|max|variants)$/.test(A[i - 1] || ''));
const pick = (s, all) => (!s || s === 'all' ? all : s.split(','));
const RANK = { skin: 0, trousers: 1, trunk: 2, skirt: 2, sash: 3, collar: 3, sleeve: 2, rida: 4, scarf: 4, cloak: 5 };
const LODS = opt('lod', 'close').split(','), MAX = opt('max') === undefined ? null : +opt('max'), where = A.includes('--where'), VAR = +(opt('variants', 0));

// the walker's swing, as gait.js has it in GLSL
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
function gait(ph, A0, hipY, kneeY, s) {
  let p = ph / (2 * Math.PI) + (s > 0 ? 0 : 0.5); p -= Math.floor(p); const l1 = (hipY - kneeY) / 0.985, l2 = 0.955 * l1, L = l1 + l2, S = REACH * hipY * Math.sin(A0), roll = A0 / 0.36; let z, tip, lift = 0;
  if (p < DUTY) { const u = p / DUTY; z = S * (0.5 - u); tip = 0.2 * (1 - ss(0, 0.18, u)) - 0.6 * ss(0.66, 1, u); }
  else { const v = (p - DUTY) / (1 - DUTY), w = v * v; z = S * (-0.5 + w * (3 - 2 * v) - ((1 - DUTY) / DUTY) * (2 * w * v - 3 * w + v)); tip = mix(-0.6, 0.2, ss(0, 0.75, v)); lift = 0.035 * Math.sin(Math.PI * v); }
  tip *= roll; lift = lift * roll + 0.13 * Math.sin(Math.max(-tip, 0)) + 0.05 * Math.sin(Math.max(tip, 0));
  const bob = -0.4 * hipY * (1 - Math.cos(A0)) * (0.5 + 0.5 * Math.cos(2 * ph - 0.6)) + 0.01 * hipY, h = 0.985 * L + bob - lift, d = Math.min(Math.hypot(z, h), 0.998 * L), c1 = (x) => Math.acos(Math.min(1, Math.max(-1, x)));
  const line = Math.atan2(z, h), a = c1((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), k = Math.PI - c1((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2));
  return [line + a - 0.1695, k - 0.347, tip, line];
}
function clear(z, p, g, s, hipY, f) {   // cloth stays off the leg in front of it (gait.js, pClear)
  const c = (x, a, b) => Math.min(b, Math.max(a, x)), th = g[0] + 0.1695, l1 = hipY * 0.52, d = hipY - p[1], dk = l1 * Math.cos(th), sh = th - g[1] - 0.347, zc = d < dk ? d * Math.tan(th) : l1 * Math.sin(th) + (d - dk) * Math.tan(c(sh, -1.1, 1.1));
  const r = hipY * (hipY < 0.7 ? 1.12 : 1) * mix(0.142, 0.116, c(d / (hipY * 0.9), 0, 1)), q = (p[0] - s * 0.1 * hipY) / (1.9 * r), w = c(1.25 * (1 - q * q), 0, 1) * ss(-0.02, 0.13, d / hipY), u = f * (z - zc) - r;
  return z + f * w * (0.5 * (u + Math.sqrt(u * u + 0.0004)) - u);
}
function swing(P, S, ph, A0, hipY) {   // positions moved as the shader moves them
  const O = P.slice(), rot = (q, py, pz, a) => { const c = Math.cos(a), s = Math.sin(a), dy = q[1] - py, dz = q[2] - pz; q[1] = py + c * dy + s * dz; q[2] = pz - s * dy + c * dz; }, memo = new Map();
  const G = (h, k, s) => { const key = `${h},${k},${s}`; let g = memo.get(key); if (!g) memo.set(key, g = gait(ph, A0, h, k, s)); return g; };
  for (let i = 0; i < P.length / 3; i++) {
    const [x, kind, p1, p2] = [S[i * 4], S[i * 4 + 1], S[i * 4 + 2], S[i * 4 + 3]]; if (kind < 0.5) continue; let a1 = 0, a2 = 0, a3 = 0, kn = 0; const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    if (kind < 2.5 || (kind > 6.95 && kind < 7.5)) { const g = G(p1, p2, x); a1 = g[0]; kn = 0.196 * (p1 - p2); if (kind > 1.5) a2 = -g[1]; if (kind > 6.5) a3 = g[2] - (g[0] - g[1]); }
    else if (kind < 4.5) { const c = Math.cos(ph - 0.25) * x; a1 = -A0 * 0.62 * c - 0.03 * Math.abs(x); if (kind > 3.5) a2 = 0.1 + 0.5 * A0 * Math.max(0, 0.3 - c); }
    else if (kind < 5.5) { const l = G(hipY, hipY * 0.48, 1)[3], r = G(hipY, hipY * 0.48, -1)[3], own = mix(r, l, 0.5 + 0.5 * x), f = Math.min(1, Math.max(-1, q[2] * 7)); a1 = mix(own, f > 0 ? Math.max(l, r) : Math.min(l, r), 0.65 * Math.abs(f)) * p2; }
    const pz0 = q[2]; if (a3) rot(q, p1 - (p1 - p2) * 1.955, 0.02, a3); if (a2) rot(q, p2, kn, a2); if (a1) { rot(q, p1, 0, a1); if (kind > 4.5 && kind < 5.5 && Math.abs(pz0) > 0.03) { const f = Math.sign(pz0), kn = hipY * 0.48; q[2] = clear(clear(q[2], q, G(hipY, kn, 1), 1, hipY, f), q, G(hipY, kn, -1), -1, hipY, f); } }
    O[i * 3 + 1] = q[1]; O[i * 3 + 2] = q[2];
  }
  return O;
}

const CELL = 0.03, FAR = 0.04, ALL = A.includes('--all'), OVER = new Set(['scarf', 'cloak', 'rida']);   // (deeper than 4 cm it is another limb, not the same place)
export function through(P, I, layers, legs = true) {   // legs: also trousers through the skirt of a tunic or coat
  const of = new Array(P.length / 3); layers.forEach(([n, name], i) => of.fill(name, n, layers[i + 1]?.[0] ?? of.length));
  const T = {}, v = (i, o) => o.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
  for (let i = 0; i < I.length; i += 3) (T[of[I[i]]] ??= []).push(i);
  const names = Object.keys(T).filter((n) => n in RANK), out = [], a = new Vector3(), b = new Vector3(), c = new Vector3(), e1 = new Vector3(), e2 = new Vector3(), n = new Vector3(), p = new Vector3();
  const tri = (i) => { v(I[i], a); v(I[i + 1], b); v(I[i + 2], c); };
  for (const over of names) { if (!ALL && !OVER.has(over) && !(legs && over === 'skirt')) continue;
    const grid = new Map(), tr = [];
    for (const i of T[over]) { tri(i); e1.copy(b).sub(a); e2.copy(c).sub(a); const m = new Vector3().crossVectors(e1, e2), L = m.length(); if (L < 1e-10) continue; m.divideScalar(L); const id = tr.push([a.clone(), e1.clone(), e2.clone(), m]) - 1;
      const lo = [0, 1, 2].map((k) => Math.floor(Math.min(a.getComponent(k), b.getComponent(k), c.getComponent(k)) / CELL)), hi = [0, 1, 2].map((k) => Math.floor(Math.max(a.getComponent(k), b.getComponent(k), c.getComponent(k)) / CELL));
      for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = x * 73856093 ^ y * 19349663 ^ z * 83492791; (grid.get(k) || grid.set(k, []).get(k)).push(id); } }
    const h = new Vector3(), s = new Vector3(), q = new Vector3();
    const cast = (o, d, test) => { const seen = new Set(); let best = Infinity; for (let t = 0; t <= FAR + CELL / 2; t += CELL / 3) { const k = Math.floor((o.x + d.x * t) / CELL) * 73856093 ^ Math.floor((o.y + d.y * t) / CELL) * 19349663 ^ Math.floor((o.z + d.z * t) / CELL) * 83492791; for (const id of grid.get(k) || []) { if (seen.has(id)) continue; seen.add(id); const [A1, E1, E2, m] = tr[id]; if (!test(m)) continue; h.crossVectors(d, E2); const D = E1.dot(h); if (Math.abs(D) < 1e-12) continue; s.copy(o).sub(A1); const u = s.dot(h) / D; if (u < 0 || u > 1) continue; q.crossVectors(s, E1); const w = d.dot(q) / D; if (w < 0 || u + w > 1) continue; const t2 = E2.dot(q) / D; if (t2 > 0 && t2 < best) best = t2; } if (best < t) break; } return best; };
    const dir = new Vector3();
    for (const inner of names) { if (RANK[inner] >= RANK[over] || (!ALL && over === 'skirt' && inner !== 'trousers')) continue;
      let area = 0, deep = 0, at = null; for (const i of T[inner]) { tri(i); e1.copy(b).sub(a); e2.copy(c).sub(a); n.crossVectors(e1, e2); const L = n.length(); if (L < 1e-10) continue; n.divideScalar(L);
        const N0 = n.clone(), pts = [[1 / 3, 1 / 3], [0.7, 0.15], [0.15, 0.7], [0.15, 0.15]]; const A3 = a.clone(), U = e1.clone(), W = e2.clone();
        for (const [u, w] of pts) { p.copy(A3).addScaledVector(U, u).addScaledVector(W, w); const d = cast(p, dir.copy(N0).negate(), (m) => m.dot(N0) > 0.25); if (d > FAR || d < 0.0007) continue; if (cast(p, dir.copy(N0), () => true) < Infinity) continue; area += L / 2 / pts.length; if (d > deep) { deep = d; at = p.clone(); } } }
      if (area > 0) out.push({ inner, over, cm2: area * 1e4, mm: deep * 1e3, at });
    }
  }
  return out;
}

if (process.argv[1]?.endsWith('check-layers.mjs')) {
  let bad = 0, figures = 0; const worst = new Map();
  for (const outfit of pick(plain[0], Object.keys(OUTFITS))) for (const pose of pick(plain[1], Object.keys(POSES))) for (const body of Object.keys(OUTFITS[outfit].bodies)) {
    const child = /boy|girl/.test(body); if (/Parent$/.test(pose) !== child && /Parent$|Child$/.test(pose)) continue;
    const nv = VAR || (/hador/.test(outfit) ? 8 : 2); for (let va = 0; va < nv; va++) for (const lod of LODS) {
      const geo = personGeometry({ body, outfit, pose, lod, seed: va + 1 }); if (!geo.userData.layers) continue; figures++;
      const P = geo.attributes.position.array, S = geo.attributes.aSwing.array, I = geo.index.array, L = geo.userData.legLen, moments = geo.userData.walk ? [null, 0, 1.05, 2.1, 3.15, 4.2, 5.25] : [null], sum = {};
      for (const ph of moments) for (const r of through(ph === null ? P : swing(P, S, ph, 0.36, L), I, geo.userData.layers, !geo.userData.seated)) { const k = `${r.inner} through ${r.over}`, o = sum[k]; if (!o || r.cm2 > o.cm2) sum[k] = { ...r, ph }; }
      for (const [k, r] of Object.entries(sum)) { if (r.cm2 < 0.05) continue; const key = `${outfit}\t${k}`, w = worst.get(key) || { n: 0, cm2: 0, mm: 0 }; w.n++; if (r.cm2 > w.cm2) { w.cm2 = r.cm2; w.who = `${pose} ${body} v${va} ${lod}${r.ph === null ? '' : ` phase ${r.ph}`}`; w.at = r.at; } w.mm = Math.max(w.mm, r.mm); worst.set(key, w); if (MAX !== null && r.cm2 > MAX) bad++;
        if (where) console.log(`${outfit} ${pose} ${body} v${va} ${lod}: ${k} ${r.cm2.toFixed(1)} cm² ${r.mm.toFixed(0)} mm at ${r.at.toArray().map((x) => x.toFixed(2))}${r.ph === null ? '' : ` phase ${r.ph}`}`); }
    }
  }
  console.log(`${figures} figures; outfit | layers | figures it shows in | worst cm² | deepest mm | worst figure`);
  for (const [k, w] of [...worst].sort((x, y) => y[1].cm2 - x[1].cm2)) console.log(`${k.replace('\t', ' | ')} | ${w.n} | ${w.cm2.toFixed(1)} | ${w.mm.toFixed(0)} | ${w.who} at ${w.at.toArray().map((x) => x.toFixed(2))}`);
  if (bad) { console.log(`${bad} above ${MAX} cm²`); process.exitCode = 1; }
}
