// The stones of the slopes: buff limestone fallen from the escarpment, from fist size to blocks of 4 m, thick in the gullies and thin on the ribs, each sunk into the earth and
// lying down the slope (mountain-from-below). Every place has its own stones, always the same; only those round the visitor are set out.
import { BufferAttribute, Color, Group, IcosahedronGeometry, InstancedMesh, MeshLambertMaterial, MeshStandardMaterial, Object3D, Vector3, Quaternion } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { chunk, n3 } from '../gorge/rock-form.js';
import { broom } from './scrub.js';
import { patches } from '../far/patches.js';
import { h2 } from './plan.js';
export const meta = {
  id: 'bishapur/valley-scree', name: { fa: 'تخته‌سنگ‌ها و واریزهٔ دامنه', en: 'Boulders and scree of the slopes' }, kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 2.6, d: 2.2, h: 1.6 }, sources: ['places/bishapur/NOTES.md#the-valley-floor', 'mountain-from-below'], budget: { tris: 900000 },
};
export function stone(seed, fine) {
  let g = new IcosahedronGeometry(1, fine); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position, C = new Float32Array(p.count * 3), o = seed * 7.7, r = rng(seed), wx = 1.05 + 0.45 * r(), wy = 0.62 + 0.3 * r(), wz = 0.8 + 0.3 * r(), cut = Array.from({ length: 11 }, () => { const n = new Vector3(r() - 0.5, (r() - 0.5) * 0.9, r() - 0.5).normalize(); return [n.x, n.y, n.z, 0.60 + 0.26 * r()]; });
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), q = (0.66 + 0.28 / m) * (0.9 + 0.24 * chunk(x + o, y, z, 1.1) + (fine > 2 ? 0.075 * chunk(x + o, y + 5, z, 0.4) : 0) + 0.2 * (n3(x * 1.4 + o, y * 1.4, z * 1.4) - 0.5)); x *= q; y *= q; z *= q; for (const [a, b, c, d] of cut) { const e = x * a + y * b + z * c - d; if (e > 0) { x -= a * e * 0.94; y -= b * e * 0.94; z -= c * e * 0.94; } } x *= wx * 1.12; y *= wy * 1.12; z *= wz * 1.12; p.setXYZ(i, x, y, z); const s = 0.52 + 0.48 * Math.min(1, Math.max(0, y + 0.42) * 1.5); C.set([s, s, s], i * 3); }
  g.setAttribute('color', new BufferAttribute(C, 3)); g.computeVertexNormals(); g.userData.stone = true; return g;
}
// limestone laid on from three sides, in metres, for stones of any size: grain, cracks, pale scars, dust on what lies flat
export function stoneMatOf(brk, fine = 1) {
  const m = new MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (sh) => { sh.uniforms.tBrk = { value: brk };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWv, vWn;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.0); vec3 nn = normal;\n#ifdef USE_INSTANCING\n q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;\n#endif\n vWv = (modelMatrix * q).xyz; vWn = nn; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWv, vWn; uniform sampler2D tBrk; vec3 gO;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(vWn), q = abs(n); q *= q; q *= q; q /= q.x + q.y + q.z; float d = length(vViewPosition), nr = smoothstep(60.0, 12.0, d); vec3 p = vWv * ${fine.toFixed(1)};
        vec4 a = texture2D(tBrk, p.zy / 3.7) * q.x + texture2D(tBrk, p.xz / 3.7) * q.y + texture2D(tBrk, p.xy / 3.7) * q.z, b = texture2D(tBrk, p.zy / 0.9 + 0.3) * q.x + texture2D(tBrk, p.xz / 0.9 + 0.3) * q.y + texture2D(tBrk, p.xy / 0.9 + 0.3) * q.z;
        vec3 k = mix(vec3(0.40, 0.31, 0.215), vec3(0.60, 0.495, 0.365), smoothstep(0.2, 0.7, a.r)); k *= (0.72 + 0.6 * b.r * nr + 0.26 * (1.0 - nr)) * (1.0 - 0.22 * a.g) * (1.0 - 0.2 * b.g * nr); k = mix(k, vec3(0.50, 0.40, 0.28), smoothstep(0.75, 0.97, n.y) * 0.4); diffuseColor.rgb *= k;
        gO = (vec3(0.0, a.a, a.b) - vec3(0.0, 0.5, 0.5)) * q.x + (vec3(a.b, 0.0, a.a) - vec3(0.5, 0.0, 0.5)) * q.y + (vec3(a.b, a.a, 0.0) - vec3(0.5, 0.5, 0.0)) * q.z; gO *= 1.5; gO += ((vec3(0.0, b.a, b.b) - vec3(0.0, 0.5, 0.5)) * q.x + (vec3(b.b, 0.0, b.a) - vec3(0.5, 0.0, 0.5)) * q.y + (vec3(b.b, b.a, 0.0) - vec3(0.5, 0.5, 0.0)) * q.z) * nr; }`)
      .replace('#include <lights_lambert_fragment>', '{ vec3 n = normalize(vWn); normal = normalize((viewMatrix * vec4(normalize(n - (gO - n * dot(gO, n)) * 0.8), 0.0)).xyz); }\n#include <lights_lambert_fragment>'); };
  m.customProgramCacheKey = () => 'valley-stone' + fine; return m;
}
const T = 32, up = new Vector3(0, 1, 0), nrm = new Vector3(), q1 = new Quaternion(), q2 = new Quaternion();
export function* steps({ far, land, free, wild, mat, lanes = [] }) {      // free(x, z, r): may a stone lie there; wild(x, z): 0 fields .. 1 open slope
  const G = new Group(), c = new Color(), tiles = new Map(); G.name = 'valley-scree'; const make = (g, m, n, name) => { const q = new InstancedMesh(g, m, n); q.count = 0; q.name = name; q.frustumCulled = false; q.castShadow = q.receiveShadow = true; q.setColorAt(0, c.setRGB(1, 1, 1)); G.add(q); return q; };
  const BIG = []; for (let k = 0; k < 4; k++) { BIG.push(make(stone(11 + k, 4), mat, 1300, 'valley-boulders')); yield; } const MID = []; for (let k = 0; k < 3; k++) MID.push(make(stone(31 + k, 2), mat, 7000, 'valley-stones')); yield; const GRIT = make(stone(51, 1), mat, 30000, 'valley-grit'); GRIT.castShadow = false; GRIT.userData.noCollide = true;
  // the stones gathered out of the fields lie along the banks between them (orchard.js)
  const heaps = new Map(); for (const [a, b, u, v] of lanes) { const l = Math.hypot(u - a, v - b), r = rng(Math.abs(Math.round(a * 7 + b))); for (let t = 0; t < l; t += 0.2) { const s = r() < 0.5 ? -1 : 1, o = s * (2.1 + (r() - 0.5) * 1.5), x = a + (u - a) * t / l - (v - b) / l * o, z = b + (v - b) * t / l + (u - a) / l * o, k = Math.floor(x / T) + ',' + Math.floor(z / T); (heaps.get(k) || heaps.set(k, []).get(k)).push([x, z, 0.12 + 0.2 * r() * r(), r() * 6.28, 0.85 + 0.3 * r(), r(), 0.02 + 0.2 * r()]); } }
  const green = new MeshLambertMaterial({ vertexColors: true, side: 2 }), BR = [make(broom(5), green, 700, 'mountain-almond'), make(broom(9, 40), green, 1500, 'thorn-cushion')]; for (const b of BR) b.userData.noCollide = true; yield;
  function* tile(i, j, near) {      // near: 0 boulders only, 1 stones and shrubs too, 2 grit as well; each worked out when it is first wanted
    const key = i + ',' + j; let L = tiles.get(key); if (L && L.upTo >= near) return L; const from = L ? L.upTo + 1 : 0; if (!L) tiles.set(key, L = { big: [], mid: [], grit: [], br: [], upTo: -1 }); let r; const layer = (k) => { r = rng(Math.floor(h2(i, j) * 4e9) + k * 977); }, cx = (i + 0.5) * T, cz = (j + 0.5) * T; if (cx < 1440 || cx > 7000) { L.upTo = near; return L; } let time = performance.now();
    const Y = (x, z) => land(x, z), sl = Math.hypot(Y(cx + 8, cz) - Y(cx - 8, cz), Y(cx, cz + 8) - Y(cx, cz - 8)) / 16, w = wild(cx, cz); if (from <= 1 && near >= 1) for (const q of heaps.get(key) || []) L.mid.push(q); if (w <= 0) { L.upTo = near; return L; } const slope = Math.min(1, 0.14 + sl * 3.2);
    const gully = (x, z) => { const e = 14, m = (Y(x + e, z) + Y(x - e, z) + Y(x, z + e) + Y(x, z - e)) / 4 - Y(x, z); return Math.min(1, Math.max(0, 0.32 + m * 0.5 + (n3(x / 19, 1, z / 19) - 0.5) * 1.5)); };
    const lay = function* (n, size, list) { for (; n > 0; n--) { if (!(n & 31) && performance.now() - time > 2.5) { yield; time = performance.now(); } const x = (i + r()) * T, z = (j + r()) * T; if (r() > gully(x, z)) continue; const s = size(r()); if (!free(x, z, s)) continue; list.push([x, z, s, r() * 6.283, 0.8 + 0.4 * r(), r()]); } };
    if (!from) layer(0); if (!from) yield* lay(Math.round(125 * slope * w), (u) => 0.45 + 1.9 * Math.pow(u, 5.5), L.big); if (from <= 1 && near >= 1) layer(1); if (from <= 1 && near >= 1) yield* lay(Math.round(700 * slope * w), (u) => 0.14 + 0.4 * Math.pow(u, 2.2), L.mid);
    if (from <= 1 && near >= 1) { for (let n = Math.round(9 * w * (0.3 + 1.1 * r())); n > 0; n--) { const x = (i + r()) * T, z = (j + r()) * T; if (free(x, z, 0.8)) L.br.push([x, z, 0.8 + 1.1 * r(), r() * 6.28, 1 + 0.5 * r(), 0]); } for (let n = Math.round(24 * w); n > 0; n--) { const x = (i + r()) * T, z = (j + r()) * T; if (free(x, z, 0.4)) L.br.push([x, z, 0.3 + 0.35 * r(), r() * 6.28, 1.5 + 0.7 * r(), 1]); } }
    if (near >= 2) layer(2); if (near >= 2) yield* lay(Math.round(9000 * slope * w), (u) => 0.03 + 0.1 * u * u, L.grit);
    L.upTo = near; if (tiles.size > 700) tiles.delete(tiles.keys().next().value); return L;
  }
  const PB = BIG.map((m) => patches(far, m)), PM = MID.map((m) => patches(far, m)), PG = patches(far, GRIT, 16), PR = BR.map((m) => patches(far, m));
  const put = (sunk, lean) => ([x, z, s, a, t, , up1 = 0], o, c) => { const y = land(x, z) + up1, e = Math.max(0.6, s); o.position.set(x, y - sunk * s, z); q2.setFromAxisAngle(up, a); if (lean) { nrm.set(land(x - e, z) - land(x + e, z), 2 * e, land(x, z - e) - land(x, z + e)).normalize(); q1.setFromUnitVectors(up, nrm); o.quaternion.multiplyQuaternions(q1, q2); } else o.quaternion.copy(q2); o.scale.setScalar(s); c.setRGB(t, t * 0.985, t * 0.96); };
  return { group: G, posts: null, *set(px, pz) {
    const i0 = Math.floor(px / T), j0 = Math.floor(pz / T), R = 9, big = [], mid = [], grit = [], br = []; let time = performance.now();
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const d = i * i + j * j; if (d > R * R + 2) continue; const L = yield* tile(i0 + i, j0 + j, d < 3 ? 2 : d < 14 ? 1 : 0); big.push(...L.big); if (d < 14) { mid.push(...L.mid); br.push(...L.br); } if (d < 3) grit.push(...L.grit); if (performance.now() - time > 3) { yield; time = performance.now(); } }
    for (let k = 0; k < 4; k++) yield* PB[k].lay(big.filter((q) => Math.floor(q[5] * 4) === k), put(0.02, true)); for (let k = 0; k < 3; k++) yield* PM[k].lay(mid.filter((q) => Math.floor(q[5] * 3) === k), put(0.15, true)); yield* PG.lay(grit, put(0.2, false)); for (let k = 0; k < 2; k++) yield* PR[k].lay(br.filter((q) => q[5] === k), put(0.03, false));
  } };
}
export function build() { const G = new Group(); [[1.1, 0], [0.6, 2.4], [0.35, 3.8]].forEach(([s, x], i) => { const m = new InstancedMesh(stone(11 + i, 7), new MeshStandardMaterial({ color: 0xa48c6b, vertexColors: true }), 1), o = new Object3D(); o.position.set(x, s * 0.5, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(0, o.matrix); G.add(m); }); return G; }
