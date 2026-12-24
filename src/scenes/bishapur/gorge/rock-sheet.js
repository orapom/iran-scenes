// Sheets of limestone (kind 'limestone': the cliff's worn face, reliefs/drawn/limestone.js; 'beds': the broken beds of relief I, bedrock.js) bent round the rock beside a relief: a brow, a pier, a ledge. Each sheet is a
// function (a, b) -> { u, v, d, c, ao, m }: a to the right, b along its profile; u, v, d metres from the panel's lower left corner and out of its face; c a tint;
// m metres on the sheet itself, along the beds and across them. The beds stand in the shape of the sheet as well as in its light.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group, RepeatWrapping, Vector3 } from 'three';
import { unpackRelief, reliefMaterial } from '../../../lib/relief/relief.js';
import { light, noBounce } from '../reliefs/drawn-stone.js';

export const meta = {
  id: 'bishapur/rock-sheet', name: { fa: 'صفحه‌های سنگ پیرامون نقش‌برجسته‌ها', en: 'Sheets of rock round the reliefs' }, kind: 'material', place: 'bishapur', made: 'code', size: { w: 6, d: 1, h: 3 },
  sources: ['rel1-wide', 'rel4-f2', 'rel4-f5'], budget: { tris: 5400 },
};
export const spline = (P, k) => { const n = P.length - 1, x = Math.min(n - 1e-6, k * n), i = x | 0, t = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)); };
// how far along a profile one has come at b, in metres
export const way = (P) => { const n = 60, L = [0]; let a = spline(P, 0); for (let i = 1; i <= n; i++) { const c = spline(P, i / n); L.push(L[i - 1] + Math.hypot(c[0] - a[0], c[1] - a[1])); a = c; } return (b) => { const x = Math.min(n - 1e-6, b * n), i = x | 0; return L[i] + (L[i + 1] - L[i]) * (x - i); }; };
const KINDS = { beds: () => import('../reliefs/drawn/bedrock.js'), limestone: () => import('../reliefs/drawn/limestone.js') }, STONE = {}, LIFT = { beds: [1, 1, 1], limestone: [1.10, 1.13, 1.24] };   // the sheet's own colour brought to the photos' (rel4-wide, rel4-pan7)
const stone = (kind) => (STONE[kind] ??= KINDS[kind]().then(unpackRelief).then((U) => { for (const m of [U.form, U.colour]) { m.wrapS = m.wrapT = RepeatWrapping; m.needsUpdate = true; } return U; }));
// at(u, v, d): the place in the world; right, out: the panel's right hand and the way out of it, unit vectors [x, z]
export async function sheets({ at, right, out }, { bounce = noBounce(), sun = -1, grain = 0.7, calm = 0.8, kind = 'limestone', name = 'rock' } = {}) {
  const U = await stone(kind), mat = light(reliefMaterial(U, { grain }), bounce, false, sun), [TW, TH] = U.metres, G = new Group(), fr = (x) => x - Math.floor(x); mat.vertexColors = true; G.name = name;
  // calm: how much of the stone's slopes the light sees, so that broad faces stay broad. Where a sheet is steeper than its pictures can follow (ledges, cracks,
  // undersides) they would be drawn out into fur: there they are laid a second time, by the place in the world
  { const was = mat.onBeforeCompile, key = mat.customProgramCacheKey(), U2 = { uR: { value: new Vector3(right[0], 0, right[1]) }, uF: { value: new Vector3(out[0], 0, out[1]) }, uT: { value: new Vector3(TW, TH, 0) } };
    mat.onBeforeCompile = (s, r) => {
      was(s, r); Object.assign(s.uniforms, U2); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = position;');
      s.fragmentShader = s.fragmentShader.replaceAll('texture2D(map, vMapUv)', 'laid(map, vMapUv)').replaceAll('texture2D(uForm, vF)', 'laid(uForm, vF)').replace('* 2. - 1.) * .995;', `* 2. - 1.) * ${calm.toFixed(3)};`)
        .replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform vec3 uR, uF, uT; vec2 uvW; float stK; vec4 laid(sampler2D t, vec2 u) { return mix(texture2D(t, u), texture2D(t, uvW), stK); }')
        .replace('void main() {', `void main() { { vec3 a = dFdx(vWp), b = dFdy(vWp); vec2 c = dFdx(vM), d = dFdy(vM); stK = smoothstep(1.25, 1.9, length(cross(a, b)) / max(abs(c.x * d.y - c.y * d.x), 1e-9)); vec3 n = normalize(cross(a, b)); float along = dot(vWp, uR), deep = dot(vWp, uF), flatF = step(abs(dot(n, uR)), .7); uvW = mix(vec2(deep, vWp.y), vec2(along, deep + vWp.y * .6), flatF) / uT.xy; }`);
    }; mat.customProgramCacheKey = () => key + '-calm' + calm; }
  const R = new Vector3(right[0], 0, right[1]), F = new Vector3(out[0], 0, out[1]);
  const sheet = (nu, nv, f, flip, id, relief = 1) => {
    const n = (nu + 1) * (nv + 1), P = new Float32Array(n * 3), C = new Float32Array(n * 3), T = new Float32Array(n * 2), M = new Float32Array(n * 2), A = new Float32Array(n * 3), B = new Float32Array(n * 3), N = [], I = [];
    for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { const q = f(i / nu, j / nv); P.set(at(q.u, q.v, q.d), k * 3); C.set(q.c.map((x, i) => x * q.ao * LIFT[kind][i]), k * 3); N.push(q); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new BufferGeometry(), o = new Vector3(), c = new Vector3(), up = new Vector3(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); const nor = g.attributes.normal;
    {   // the pictures are laid by the sheet's true length each way, or they would be drawn out into fur where it is steep; the lengths are evened out over their neighbours first, so that no row runs ahead of the next
      const W = nu + 1, len = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]), even = (L) => { for (const [d, m, q] of [[1, W, nv + 1], [W, nv + 1, W], [1, W, nv + 1], [W, nv + 1, W]]) { const o = L.slice(), step = d === 1 ? W : 1; for (let r = 0; r < q; r++) for (let i = 0; i < m; i++) { let s = 0, c = 0; for (let e = -7; e <= 7; e++) { const k = i + e; if (k >= 0 && k < m) { s += o[r * step + k * d]; c++; } } L[r * step + i * d] = s / c; } } return L; };
      const X = new Float32Array(n), Y = new Float32Array(n); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * W + i; X[k] = len(k, i ? k - 1 : k + 1); Y[k] = len(k, j ? k - W : k + W); } even(X); even(Y);
      const mu = nu >> 1, mv = nv >> 1, at0 = N.map((q) => q.m), du = Math.sign(at0[nu][0] - at0[0][0]) || 1, dv = Math.sign(at0[nv * W][1] - at0[0][1]) || 1;
      for (let j = 0; j <= nv; j++) { let s = at0[mv * W + mu][0]; for (let i = mu; i <= nu; i++) { if (i > mu) s += du * X[j * W + i]; N[j * W + i].m = [s, 0]; } s = at0[mv * W + mu][0]; for (let i = mu - 1; i >= 0; i--) { s -= du * X[j * W + i + 1]; N[j * W + i].m = [s, 0]; } }
      for (let i = 0; i <= nu; i++) { let s = at0[mv * W + mu][1]; for (let j = mv; j <= nv; j++) { if (j > mv) s += dv * Y[j * W + i]; N[j * W + i].m[1] = s; } s = at0[mv * W + mu][1]; for (let j = mv - 1; j >= 0; j--) { s -= dv * Y[(j + 1) * W + i]; N[j * W + i].m[1] = s; } }
    }
    for (let k = 0; k < n; k++) {
      o.fromBufferAttribute(nor, k); const side = Math.abs(o.dot(R)), [u, v] = N[k].m; c.copy(side > 0.75 ? F : R); if (side > 0.75 && o.dot(R) > 0) c.negate(); c.addScaledVector(o, -c.dot(o)).normalize(); up.crossVectors(o, c).normalize();
      c.toArray(A, k * 3); up.toArray(B, k * 3); T.set([u / TW, v / TH], k * 2); M.set([u, v], k * 2); const h = U.height(fr(u / TW), fr(v / TH)) * relief; for (let m = 0; m < 3; m++) P[k * 3 + m] += o.getComponent(m) * h;
    }
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); for (const [q, v, m] of [['color', C, 3], ['uv', T, 2], ['aAcross', A, 3], ['aUp', B, 3], ['aM', M, 2], ['aDeep', new Float32Array(n), 1]]) g.setAttribute(q, new Float32BufferAttribute(v, m));
    const q = g.clone(); q.computeVertexNormals(); g.setAttribute('aFace', q.attributes.normal); const m = new Mesh(g, mat); m.name = id; m.castShadow = m.receiveShadow = true; G.add(m);
  };
  return { G, sheet };
}
export async function build() {   // a flat piece of it, for the part viewer
  const { G, sheet } = await sheets({ at: (u, v, d) => [u - 3, v, d], right: [1, 0], out: [0, 1] }); sheet(90, 45, (a, b) => ({ u: a * 6, v: b * 3, d: 0, c: [1, 1, 1], ao: 1, m: [a * 6, b * 3] }), false, 'rock-sheet'); return G;
}
