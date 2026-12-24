// The rock round relief I as the photos show it (rel1-wide, b073, g1-pl11): over the right two thirds a heavy dark brow, its underside a deep hollow, a
// sharp cut corner at its right end; on the left the bed breaks off and a ragged pier of raw rock leans in over the edge, a deep cleft behind it; at the
// foot a worn pale ledge, rounded by hands and feet, dark in its hollows.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group, RepeatWrapping, Vector3 } from 'three';
import { unpackRelief, reliefMaterial } from '../../../lib/relief/relief.js';
import { light, noBounce } from '../reliefs/drawn-stone.js';
import { n3, f3, chunk } from './rock-form.js';
import { sm, mix } from './plan.js';

export const meta = {
  id: 'bishapur/relief-1-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ یکم', en: 'Brow, pier and ledge of relief I' }, kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 14, d: 3, h: 9 },
  sources: ['rel1-wide', 'b073', 'g1-pl11'], budget: { tris: 70000 },
};
const spline = (P, k) => { const n = P.length - 1, x = Math.min(n - 1e-6, k * n), i = x | 0, t = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)); };

// how far along a profile one has come at b, in metres
const way = (P) => { const n = 60, L = [0]; let a = spline(P, 0); for (let i = 1; i <= n; i++) { const c = spline(P, i / n); L.push(L[i - 1] + Math.hypot(c[0] - a[0], c[1] - a[1])); a = c; } return (b) => { const x = Math.min(n - 1e-6, b * n), i = x | 0; return L[i] + (L[i + 1] - L[i]) * (x - i); }; };
// the stone: the bedded limestone of the panel itself (reliefs/drawn/bedrock.js), its beds in the shape of every sheet as well as in its light
let STONE;
const stone = () => (STONE ??= import('../reliefs/drawn/bedrock.js').then(unpackRelief).then((U) => { for (const m of [U.form, U.colour]) { m.wrapS = m.wrapT = RepeatWrapping; m.needsUpdate = true; } return U; }));
export async function rock(open, whole = false, bounce = noBounce()) {
  const U = await stone(), mat = light(reliefMaterial(U, { grain: 0.7 }), bounce); mat.vertexColors = true; const [TW, TH] = U.metres, fr = (x) => x - Math.floor(x);
  const { r, t, y0 } = open, W = r.w, H = r.h, G = new Group(), cut = whole ? 0.55 : 1; G.name = 'relief-1-rock';
  const at = (u, v, d) => { const x = W / 2 - u, o = open.out(Math.max(-W / 2, Math.min(W / 2, x))) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
  // f(a, b) -> { u, v, d, c, k, ao }: a sheet of rock, a to the right, b as given; flip turns its front to the visitor
  // s: metres along the beds, w: metres across them, both on the sheet itself; up: the way b runs (1: upwards)
  const sheet = (nu, nv, f, flip, name, relief = 1) => {
    const n = (nu + 1) * (nv + 1), P = new Float32Array(n * 3), C = new Float32Array(n * 3), T = new Float32Array(n * 2), M = new Float32Array(n * 2), A = new Float32Array(n * 3), B = new Float32Array(n * 3), N = [], I = [];
    for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { const q = f(i / nu, j / nv), w = at(q.u, q.v, q.d); P.set(w, k * 3); C.set(q.c.map((x) => x * q.ao), k * 3); N.push(q); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); const nor = g.attributes.normal, D = new Float32Array(n * 3), out = new Vector3(), R = new Vector3(-t[0], 0, -t[1]), F = new Vector3(r.n[0], 0, r.n[1]), c = new Vector3(), up = new Vector3();
    for (let k = 0; k < n; k++) {   // the beds run along the sheet, m: metres along them and across them
      out.fromBufferAttribute(nor, k); const side = Math.abs(out.dot(R)), [u, v] = N[k].m;
      c.copy(side > 0.75 ? F : R); if (side > 0.75 && out.dot(R) > 0) c.negate(); c.addScaledVector(out, -c.dot(out)).normalize(); up.crossVectors(out, c).normalize(); c.toArray(A, k * 3); up.toArray(B, k * 3); T.set([u / TW, v / TH], k * 2); M.set([u, v], k * 2);
      const h = U.height(fr(u / TW), fr(v / TH)) * relief; D.set([out.x * h, out.y * h, out.z * h], k * 3);
    }
    for (let k = 0; k < P.length; k++) P[k] += D[k]; g.attributes.position = new Float32BufferAttribute(P, 3);
    for (const [q, v, m] of [['color', C, 3], ['uv', T, 2], ['aAcross', A, 3], ['aUp', B, 3], ['aM', M, 2], ['aDeep', new Float32Array(n), 1]]) g.setAttribute(q, new Float32BufferAttribute(v, m)); { const q = g.clone(); q.computeVertexNormals(); g.setAttribute('aFace', q.attributes.normal); } const m = new Mesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = true; G.add(m);
  };
  const alongBrow = way([[-0.1, 0], [0.7, 0], [1.4, -0.1], [2.1, -0.3], [2.4, 0.2], [2.35, 0.95], [2.1, 1.55], [1, 2], [-0.5, 2.5]]), alongLedge = way([[0.3, 0], [0.56, 0], [0.85, 0], [1, -0.15], [1.16, -0.42], [1.3, -0.72], [1.6, -0.97], [2.3, -1.12]]), alongPier = way([[-0.12, 0.2], [0.5, 0.2], [1, 0.1], [1.4, -0.1], [1.5, -0.56], [1.3, -1.02], [0.5, -1.18], [0.3, -1.42], [1, -1.9], [1, -2.7]]), alongEdge = way([[-0.12, 0], [0.6, 0], [1.1, 0], [1.2, 0.1], [1.2, 0.7], [1.1, 1.9]]);
  // the brow: thin and broken at the left, from u = 2.6 on a mass that stands out up to 2 m
  sheet(170, 60, (a, b) => {
    const u = -1.6 + a * (W + 3.4), heavy = sm(1.6, 4.0, u), end = sm(W + 1.8, W + 0.5, u) * sm(-1.6, -0.5, u), low = -0.10 - Math.max(0, f3(u * 0.55, 1.7, 5, 3) - 0.22 + 0.10 * Math.sin(u * 0.9)) * 0.85 * cut * mix(0.6, 1, heavy), past = sm(W - 0.35, W + 0.15, u);
    const far = mix(1.15, mix(2.35, 1.45, past), heavy), [d0, v0] = spline([[-0.10, -0.05], [far * 0.30, -0.05 + low * 0.35], [far * 0.62, low * 0.8], [far * 0.93, low - 0.10 * heavy], [far * 1.04, low + 0.30], [far * 1.02, 0.95], [far * 0.90, 1.55], [far * 0.42, 2.0], [-0.5, 2.5]], b);
    const k = sm(0.03, 0.25, b), n = chunk(u, v0 * 1.4, d0, 1.6) * 0.17 + (f3(u * 0.7, v0 * 0.9, d0 + 3, 4) - 0.5) * 0.55 + chunk(u + 9, v0, d0, 0.55) * 0.09 + chunk(u + 2, v0 + 1, d0, 0.3) * 0.02, d = mix(Math.min(d0, 0.75), d0, end) + n * k * cut;
    const v = H + v0 + (f3(u * 1.5, d0 * 1.9, 8, 4) - 0.5) * 0.26 * sm(0, 0.15, b) * sm(0.62, 0.35, b) * cut + chunk(u, d0, 3, 0.5) * 0.06 * sm(0.05, 0.2, b) * cut, under = sm(0.44, 0.2, b), top = sm(0.42, 0.55, b), stain = sm(0.46, 0.62, n3(u * 0.9, d0 * 0.8, 9) * 0.7 + n3(u * 3.4, d0 * 2, 4) * 0.3), run = sm(0.60, 0.70, n3(u * 1.5, 3, 19) * 0.7 + n3(u * 4.6, 1, 4) * 0.3) * top;
    const c = [[0.82, 0.40, 0.56], [0.72, 0.40, 0.58], [0.60, 0.41, 0.62]].map(([warm, dark, grey], m) => mix(mix(mix(warm, dark, stain * 0.7), grey, top), [1.1, 1.08, 1.04][m], run * 0.55)); return { u, v, d, c, m: [u + 3, alongBrow(b) + 0.4], ao: (1 - 0.62 * under * mix(0.5, 1, heavy)) };
  }, false, 'relief-1-brow', whole ? 0.6 : 1);
  // the raw pier at the left: thin at the foot, leaning in and standing out farther up, its face eaten into holes; a cleft behind it
  sheet(46, 110, (a, b) => {
    const v = H + 0.7 - b * (H + 1.9), up = Math.max(0, Math.min(1, v / H)), rag = ((n3(v * 1.7, 2, 3) - 0.5) * 0.34 + (n3(v * 5.2, 2, 9) - 0.5) * 0.14) * cut, lean = whole ? -0.06 : mix(0.0, 0.34, Math.pow(up, 1.6)), out = mix(1.15, 1.75, Math.pow(up, 0.7)), foot = sm(-0.1, -1.1, v);
    const [d0, u0] = spline([[-0.12, 0.10], [out * 0.35, 0.09], [out * 0.72, 0.05], [out, -0.10], [out * 1.06, -0.56], [out * 0.92, -1.02], [out * 0.35, -1.18], [out * 0.2, -1.42], [out * 0.75, -1.9], [out * 0.7, -2.7]], a);
    const k = sm(0.02, 0.2, a), n = chunk(v * 1.2, u0, d0, 0.9) * 0.20 + (f3(v * 0.9, u0 * 1.3, d0, 4) - 0.5) * 0.36 + chunk(v, u0 + 4, d0, 0.34) * 0.035, hole = whole ? 0 : sm(0.70, 0.78, n3(v * 2.3, u0 * 2.3 + d0 * 2.3, 6)) * 0.12, cream = sm(0.50, 0.62, n3(v * 0.8, u0 * 1.2, 7) + 0.12 * (1 - up)) * sm(0.62, 0.3, a), crack = sm(0.60, 0.68, a) * sm(0.80, 0.72, a);
    return { u: a < 0.24 ? Math.max(0.03, u0 + lean + rag * k * 0.6 + n * 0.3 * k) : u0 + lean + rag * k + n * 0.4 * k, m: [9 - alongPier(a), v + 1.3], v: v + n * 0.12 * k, d: mix(d0, d0 * 0.8, foot) + n * k * cut - hole, c: [mix(0.62, 1.18, cream), mix(0.61, 1.12, cream), mix(0.62, 1.02, cream)], ao: mix(0.5, 1, sm(0, 0.3, a)) * (1 - 0.72 * crack) * (1 - hole * 4) };
  }, false, 'relief-1-pier', whole ? 0.45 : 1);
  // the right edge: a shallow dressed strip, a groove, the cliff going on almost flush with it
  sheet(26, 90, (a, b) => {
    const v = H + 0.5 - b * (H + 1.5), up = Math.max(0, Math.min(1, v / H)), out = mix(0.98, 1.45, sm(0.55, 0.98, up)), rag = (n3(v * 2.1, 6, 3) - 0.5) * 0.10 * cut, [d0, u0] = spline([[-0.12, -0.12], [out * 0.5, -0.10], [out * 0.92, -0.06], [out, 0.10], [out * 1.02, 0.7], [out * 0.92, 1.9]], a);
    const k = sm(0.05, 0.35, a), n = (chunk(v * 1.1, u0, 6, 1.0) * 0.14 + (f3(v * 0.8, u0, 7, 4) - 0.5) * 0.30 + chunk(v, u0, 9, 0.34) * 0.03) * k, pale = sm(0.42, 0.62, n3(v * 0.7, u0, 13)); return { u: W + (a < 0.42 ? Math.min(-0.02, u0 + rag * 0.6 + n * 0.25) : u0 + rag), v, m: [alongEdge(a) + 2, v + 2.6], d: d0 + n * cut, c: [mix(0.62, 1.0, pale), mix(0.62, 0.97, pale), mix(0.65, 0.92, pale)], ao: mix(0.5, 1, sm(0, 0.45, a)) };
  }, true, 'relief-1-edge', whole ? 0.45 : 1);
  // the ledge the dead men lie on, broken off in front, and the rock under it down to the ground
  const foot = open.base != null ? open.base - y0 : -1.0;
  sheet(230, 70, (a, b) => {
    const u = -1.9 + a * (W + 3.8), ends = sm(-1.9, -0.4, u) * sm(W + 1.9, W + 0.5, u), wide = 0.98 + (f3(u * 0.45, 1, 27, 3) - 0.5) * 0.55 * cut, up = (0.06 + (f3(u * 1.3, 4, 3, 4) - 0.5) * 0.34) * cut;
    const [d0, v0] = spline([[0.30, 0.0], [0.60, up * 0.9 - 0.01], [wide * 0.86, up - 0.10], [wide, up - 0.26], [wide + 0.16, foot * 0.42], [wide + 0.30, foot * 0.72], [wide + 0.62, foot * 0.97], [wide + 1.3, foot - 0.12]], b);
    const k = sm(0.02, 0.2, b), n = (f3(u * 0.7, d0 * 1.2 + v0 * 2, 34, 4) - 0.5) * 0.34 + chunk(u * 0.7, (d0 + v0) * 1.8, 2, 1.2) * 0.07 + chunk(u, (d0 - v0) * 1.5, 6, 0.4) * 0.035, dark = sm(0.50, 0.62, n3(u * 1.1, v0 * 3.2 + d0 * 3, 5)) * sm(0.2, 0.4, b);
    return { u, m: [u + 1.3, 2.4 - alongLedge(b)], v: v0 + n * 0.55 * k * sm(1, 0.8, b), d: mix(d0 * 0.7, d0, ends) + n * 0.5 * sm(0.3, 0.5, b), c: (whole ? [1.02, 1.0, 0.97] : [mix(1.22, 0.58, dark), mix(1.19, 0.58, dark), mix(1.12, 0.58, dark)]), k: 0.5, ao: mix(0.7, 1, sm(0.0, 0.2, b)) * mix(1, 0.84, sm(0.45, 0.8, b)) };
  }, true, 'relief-1-ledge', whole ? 0.35 : 1);
  return G;
}
export async function build(ctx = {}) { const r = { w: 9.2, h: 5.7, at: [0, 0], n: [0, -1] }, G = new Group(); G.rotation.y = Math.PI; G.add(await rock({ r, t: [1, 0], y0: 1, out: () => 0 }, ctx.era === 'complete')); return G; }
