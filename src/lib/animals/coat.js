// Puts one animal together: the sculpted body (meshes/), its wool or hair, horns, ears, eyes and bags, on three levels; and what a herd (herd.js)
// has to know of a sheep or goat: its form, its pose, how its head is held.
import { BufferGeometry } from 'three';
import { loadMesh, meshData as bare, finer } from './mesh.js';
import { Skin, KIND } from './skin.js';
import { locks, lay } from './locks.js';
import { shells } from './shell.js';
import { horn } from './horn.js';
import { ear } from './ear.js';
import { eye } from './eye.js';
import { bag } from './bag.js';
import { headPose } from './hide.js';

const LV = ['', 'Mid', 'Far'], sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const POSES = ['stand', 'graze', 'lie'];
export const breathe = () => new Promise((r) => setTimeout(r, 0));   // (a big flock is put together a piece at a time)

// how far a place on the body goes with the leg it is near [0..1], and how far down that leg it lies [0..1]
export function legsOf(R) {
  const E = R.legs.map((l) => ({ ...l, at: l.at || [0, 0.45, 0.82, 1] }));
  return (p) => {
    let down = 0, bd = 1e9; for (const l of E) for (let i = 0; i < l.P.length - 1; i++) { const a = l.P[i], b = l.P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / (dx * dx + dy * dy + dz * dz))), d = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t, p[2] - a[2] - dz * t) / l.r[i]; if (d < bd) { bd = d; down = l.at[i] + (l.at[i + 1] - l.at[i]) * t; } }
    down *= sm(1.7, 1.15, bd); if (R.lie) return [0, down];
    const J = p[2] > (R.fore.top[1] + R.hind.top[1]) / 2 ? R.fore : R.hind, x = Math.abs(p[0]), k = Math.max(0, Math.min(1, (J.elbow[0] - p[1]) / (J.elbow[0] - J.knee[0]))), zc = p[1] > J.elbow[0] ? J.elbow[1] + (J.top[1] - J.elbow[1]) * Math.min(1, (p[1] - J.elbow[0]) / (J.top[0] - J.elbow[0])) : J.elbow[1] + (J.knee[1] - J.elbow[1]) * k;
    const free = sm(J.knee[0] + 0.06 * R.size, J.knee[0], p[1]) * sm(3.4, 2.2, bd), dz = Math.abs(p[2] - zc), r = J.reach, w = sm(J.top[0], J.elbow[0], p[1]) * Math.max(free, sm(r * 1.7, r * 0.9, dz) * (R.udder && J === R.hind ? sm(J.x * 0.55, J.x * 0.95, x) : sm(J.x * 0.1, J.x * 0.62, x))); return [w, down];
  };
}
const meshData = (name, R) => { const M = bare(name), N = R?.neck, d = 0.13 * R?.size; return R && !name.endsWith('Far') ? finer(M, (name.endsWith('Mid') ? 0.09 : 0.056) * R.size, (y, z) => z > N.c[1] - d && y > N.c[0] - d * 1.4 && z < N.poll[1]) : M; };   // (the neck bends)
const CACHE = new Map(), once = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
// the geometry of one form (ewe, ram ...) in one pose on level lv; the same points serve every flock, only the instances' own numbers differ
export async function coated(S, id, form, lie, lv) {
  const R = lie ? form.lie : form.stand, name = R.mesh, key = `${id}/${form.id}/${lie ? 1 : 0}`; await loadMesh(name);
  const g = await once(`${key}/${lv}`, async () => {
    await breathe(); const legs = legsOf(R), F = R.head, T = (([a, b], [c, d]) => { const l = Math.hypot(c - a, d - b); return [(c - a) / l, (d - b) / l]; })(R.neck.c, R.neck.poll), hz = R.muzzle / 0.246, place = (p, n) => { const o = [p[1] - F.p[0], p[2] - F.p[1]], c = Math.cos(F.a), s = Math.sin(F.a); const S1 = -s * o[0] + c * o[1], V1 = c * o[0] + s * o[1]; const E = R.eye; return { p, n, eye: Math.hypot(Math.abs(p[0]) - E.at[0], S1 - E.at[1], V1 - E.at[2]) / E.r, x: Math.abs(p[0]), y: p[1] + (R.drop || 0), z: p[2], s: S1, v: V1, nk: Math.max((p[1] - R.neck.poll[0]) * T[0] + (p[2] - R.neck.poll[1]) * T[1], 3 * Math.min(S1 - 0.045 * hz, V1 + 0.085 * hz)), leg: legs(p)[1], lie, form: form.id }; };
    const M = warped(meshData(name + LV[lv], R), form, R), skin = new Skin(), W = S.wool, puff = [W.puff[0], W.puff[1], W.puff[2]][lv];
    for (let i = 0; i < M.n; i++) { const p = [0, 1, 2].map((k) => M.pos[i * 3 + k]), n = [0, 1, 2].map((k) => M.nrm[i * 3 + k]), q = place(p, n), f = S.fur?.(q), g = S.fur ? null : S.style(q), c = f ? f.wool * Math.min(1, f.len / 0.02) : g && !g.sparse ? Math.min(1, (g.len / W.len) * 1.3) : 0, [w, d] = legs(p); const under = !lv && f ? Math.min(1, f.len / 0.004) : 0; skin.point(p.map((v, k) => v + n[k] * (puff * c - (W.sink || 0) * under)), n, p, [lv ? 1 : 0, under, 0, KIND.body], [0.25 + 0.75 * M.ao[i], w, d, c]); }
    for (const v of M.idx) skin.I.push(v);
    const two = (f, list) => { for (const e of list || []) for (const side of e.one ? [1] : [1, -1]) f(skin, F, { ...e, side }, lv); };
    if (lv < 2) two(eye, [R.eye]); if (lv < 2 || form.horns?.[0]?.len > 0.12) two(horn, form.horns); two(ear, [form.ear]); for (const b of (lie ? form.bagsLie : form.bags) || []) bag(skin, b, lv);
    const solid = skin.I.length;   // what throws the shadow; the coat comes after it
    if (W.shells[lv]) shells(skin, M, { n: W.shells[lv], top: lv ? 0.62 : 1, thin: lv ? 0 : 3, fur: lv ? (q) => { const f = S.fur(q); return f && f.wool ? f : null; } : S.fur, place, legs });
    if (lv < 2 && W.n) {
      const list = await once(`${key}/locks`, async () => locks(warped(meshData(name), form, R), { n: W.n, style: S.style, place, seed: 7, clump: W.clump })); lay(skin, list, { to: lv ? W.share : 1, of: W.n, legs, segs: lv ? 2 : 9 });
    }
    for (const t of (lv < 2 && S.tufts?.(form, R, lie)) || []) if (!lv || !t.near) { const L = tuft(t, R); lay(skin, L, { to: lv ? 0.25 : 1, wide: lv ? 2.2 : 1, last: t.near ? 0.94 : 0, legs: t.pale ? () => [0, 1] : legs, segs: lv ? 2 : 9 }); }
    const g0 = skin.geometry(); g0.userData.solid = solid; return g0;
  });
  const c = new BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) c.setAttribute(k, a); c.setIndex(g.index); c.userData.solid = g.userData.solid; return c;
}
// a form's own build on the common body (a thicker neck, a deeper chest): warp(p) → p, before the wool grows
function warped(M, form, R) { if (!form.warp) return M; for (let i = 0; i < M.n; i++) { const p = form.warp([M.pos[i * 3], M.pos[i * 3 + 1], M.pos[i * 3 + 2]], R); for (let k = 0; k < 3; k++) M.pos[i * 3 + k] = p[k]; } return M; }
// a beard, a tail's switch: { n, from: [p, p], r, style }: locks rooted along a line, all of them always there
function tuft(t) {
  let a = t.seed || 5; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r();
  return Array.from({ length: t.n }, (_, i) => { const u = i / t.n * 0.97 % 1, k = r() * 6.2832, [A, B] = t.from, n = [Math.cos(k), 0.15, Math.sin(k)], p = A.map((v, q) => v + (B[q] - v) * u + n[q] * (t.r || 0)); return { p, n, s: { segs: 3, lift: 0.3, clump: 0, free: 1, ...t.style, len: t.style.len * (t.taper ? 1 - t.taper * u : 1) }, ao: 0.6 + 0.4 * r(), q: [r(), r(), r()] }; }).sort(() => r() - 0.5);
}

// what one animal of a list becomes: its form, pose and how it holds its head (herd.js)
const pickOf = (W, x) => { const E = Object.entries(W), s = E.reduce((a, [, v]) => a + v, 0); x *= s; for (const [k, v] of E) if ((x -= v) <= 0) return k; return E[0][0]; };
export function settle(b, q, o, r) {
  const S = b.S, fm = q.form ?? o.form ?? pickOf(S.sexes, r()); if (!S.forms[fm]) throw new Error(`animals: no form "${fm}" of ${b.species}`);
  const moves = !!(q.path || q.follow != null), ps = moves ? 'stand' : q.pose ?? o.pose ?? pickOf(S.habits, r()); if (!POSES.includes(ps)) throw new Error(`animals: no pose "${ps}"`);
  b.form = S.forms[fm]; b.pose = ps; b.R = ps === 'lie' ? b.form.lie : b.form.stand; b.scale *= b.form.size || 1; b.foot = b.R.foot; b.stride = b.R.walk.reach * 2 / b.R.walk.duty; b.eat = ps === 'graze' ? 1 : 0;
  const N = b.R.neck; if (ps === 'graze') { const g = grazing(b.R); b.bend = g[0]; b.up = g[1]; b.look = (r() - 0.5) * 0.7; b.held = true; b.head = 1; } else { [b.bend, b.up] = headPose(N, b.head * (ps === 'lie' ? 0.3 : 1)); }
  if (q.head == null && o.head == null && ps !== 'graze') b.look = (r() - 0.5) * 1.1;
}
// where a point (y, z) of the head comes to: the same sum as in the shader (pelt.js)
export function headGoes(N, [y, z], [a, up]) {
  const T0 = [N.poll[0] - N.c[0], N.poll[1] - N.c[1]], L = Math.hypot(...T0), T = T0.map((v) => v / L), S = [-T[1], T[0]], F = N.bow ?? 0.4, turn = (c, d, g) => [c[0] + Math.cos(g) * d[0] - Math.sin(g) * d[1], c[1] + Math.sin(g) * d[0] + Math.cos(g) * d[1]], H = N.head.p, p = turn(H, [y - H[0], z - H[1]], -up); a ||= 1e-3;
  const M = L * (1 + (N.reach ?? 0.16) * sm(0.5, 1.4, a)), s = Math.sin(a), k = Math.cos(a), e = [0, 1].map((i) => N.c[i] + M * F / a * (s * T[i] + (1 - k) * S[i]) + M * (1 - F) * (k * T[i] + s * S[i])); return turn(e, [p[0] - N.c[0] - T[0] * L, p[1] - N.c[1] - T[1] * L], a);
}
// the bend that brings the muzzle to the ground, the face at the slant they graze with
export const grazing = (R) => (R.neck.grazing ??= (() => { const N = R.neck, F = R.head, m = R.muzzle, mz = [F.p[0] - Math.sin(F.a) * m - Math.cos(F.a) * R.chin, F.p[1] + Math.cos(F.a) * m - Math.sin(F.a) * R.chin]; let best = null; for (let a = 0.4; a < 2.7; a += 0.004) { const up = F.a + a - N.face, y = headGoes(N, mz, [a, up])[0] - 0.012; if (!best || Math.abs(y) < best[0]) best = [Math.abs(y), a, up, y]; if (y < 0) break; }   /* the first way down: the neck stretched forward, not curled under */ R.neck.miss = best[3]; return [best[1], best[2]]; })());
