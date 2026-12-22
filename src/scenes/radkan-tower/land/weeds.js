// Dry weeds: tufts of thin bent stalks in patches over the yard and the fallow beyond the fence, and low round thorn cushions
// (camel thorn and wild rue as on photos c05, c06, o12). Straw-coloured in winter and summer, green in spring.
import { InstancedMesh, BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Vector3, Color, Euler, Group, DoubleSide } from 'three';
import { rng } from '../../../tex.js';
import { WALL, PATH, inPoly, toLine } from './plan.js';
import { height } from './heights.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/weeds', name: { fa: 'علف‌های خشک و بوته‌های خار', en: 'Dry weeds and thorn cushions' }, kind: 'plant', place: 'radkan-tower', made: 'code',
  size: { w: 300, d: 300, h: 0.6 }, sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c05, c06, c12, o12'], budget: { tris: 130000 },
};
function tuft(n, seed, spread, up) { // n bent stalks from one root; height 1
  const r = rng(seed), P = [], N = [], I = [], H = [];
  for (let k = 0; k < n; k++) { const a = r() * 6.28, out = spread * (0.25 + r() * 0.75), h = up * (0.45 + r() * 0.55), w = 0.007 + r() * 0.01, x0 = Math.cos(a) * 0.05 * spread * r(), z0 = Math.sin(a) * 0.05 * spread * r(), dx = Math.cos(a), dz = Math.sin(a), b = P.length / 3, S = [[0, 0, 1], [0.38, 0.6, 0.75], [1, 1, 0.08]];
    for (const [o, y, t] of S) for (const s of [-1, 1]) { P.push(x0 + dx * out * o - dz * w * t * s, y * h, z0 + dz * out * o + dx * w * t * s); N.push(dx * 0.35, 0.85, dz * 0.35); H.push(y); }
    I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('tip', new Float32BufferAttribute(H, 1)); g.setIndex(I); return g;
}
export function build(ctx) {
  const g = new Group(); g.name = 'weeds'; const r = rng(41), no = ctx.noise2(6, 64), D = 0.0174533, A = [], B = [];
  const wind = { value: 0 };
  const m = landMaterial({ key: 'weeds', wrap: 0.5, uniforms: { uT: wind }, vpars: 'attribute float tip; varying float vTip; uniform float uT;', vert: `vTip = tip; { vec3 o = vec3(instanceMatrix[3]); transformed.x += tip * tip * 0.05 * sin(uT * 1.7 + o.x * 0.7 + o.z * 0.4); }`, pars: 'varying float vTip;',
    color: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.2, 0.045) * (0.7 + diffuseColor.r), clamp(uGreen * 1.1 - 0.12, 0.0, 0.92)) * (0.5 + 0.6 * vTip);' }, { side: DoubleSide });
  const ok = (x, z, q) => { const d = Math.hypot(x, z); return d > 15.6 && toLine(PATH, x, z) > 2 && !(toLine([[-13, -7.5], [-38, -22]], x, z) < 1.6 && q > 0.2); };
  for (let i = 0; i < 26000 && A.length < 3300; i++) { const a = r() * 6.283, d = 15 + Math.sqrt(r()) * 62, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!inPoly(WALL, x, z) || !ok(x, z, r())) continue; const k = no(x * 0.09 + 9, z * 0.09 + 5) * 0.65 + no(x * 0.4, z * 0.4) * 0.35; if (k < 0.46 + 0.12 * r()) continue; (r() < 0.035 ? B : A).push([x, 0, z, 0.13 + r() * r() * 0.3]); }
  for (let i = 0; i < 26000 && A.length < 5200; i++) { const a = r() * 6.283, d = 55 + Math.pow(r(), 1.4) * 95, x = Math.cos(a) * d, z = Math.sin(a) * d; if (inPoly(WALL, x, z)) continue; const s = Math.atan2(x, -z) / D; if (s < -60 || s > 175 || (s < 62 && s > -60 && r() < 0.6) || toLine([[14, -70], [52, -51], [97, -24], [151, 2], [212, 32]], x, z) < 6 || toLine([[-62, -131], [-19, -84], [14, -70]], x, z) < 6) continue; if (no(x * 0.06, z * 0.06 + 3) < 0.4) continue; (r() < 0.06 ? B : A).push([x, height(x, z), z, 0.12 + r() * r() * 0.34]); }
  const M = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(), c = new Color();
  const put = (L, geo, name, wide, col) => { const o = new InstancedMesh(geo, m, L.length); L.forEach(([x, y, z, h], i) => { e.set((r() - 0.5) * 0.2, r() * 6.28, (r() - 0.5) * 0.2); s.set(wide(h), h, wide(h)); o.setMatrixAt(i, M.compose(v.set(x, y, z), q.setFromEuler(e), s)); o.setColorAt(i, col(c)); }); o.name = name; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true; o.userData.noCollide = true; g.add(o); return o; };
  put(A, tuft(20, 3, 0.75, 1), 'tufts', (h) => h * 0.9 + 0.05, (k) => k.setRGB(0.52 + r() * 0.16, 0.37 + r() * 0.1, 0.18 + r() * 0.06));
  put(B, tuft(46, 5, 0.62, 0.8), 'cushions', (h) => h * 1.3 + 0.16, (k) => k.setRGB(0.15 + r() * 0.1, 0.105 + r() * 0.06, 0.06 + r() * 0.03));
  g.userData.update = (t) => { wind.value = t % 3000; }; return g;
}
