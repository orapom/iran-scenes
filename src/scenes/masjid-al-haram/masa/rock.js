// The bare rock of a hill, as it stands inside the building: Safa (dark grey-brown, smoothed by centuries of feet) or
// Marwa (paler, broken in blocks), behind a railing of steel and glass, with lamps on it (masa-14..18, 22, 23).
import { BufferGeometry, Float32BufferAttribute, Group, MeshBasicMaterial, DoubleSide } from 'three';
import { SAFA, MARWA } from './survey.js';
import { mesh, walls } from './geo.js';
import { steelRail } from './barriers.js';

export const meta = {
  id: 'masjid-al-haram/masa-rock', name: { fa: 'سنگ صفا و مروه', en: 'The rock of Safa and of Marwa' }, kind: 'terrain', place: 'masjid-al-haram', made: 'code',
  size: { w: 19, d: 18, h: 6.9 }, sources: ['places/masjid-al-haram/notes/masa.md#rocks'], budget: { tris: 32000 },
};
const h2 = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v; };
// broken blocks: the nearest of jittered cells, each with its own height and tilt
function blocks(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y); let d = 9, e = 9, r = 0;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const cx = i + a + h2(i + a, j + b, s), cy = j + b + h2(i + a, j + b, s + 3), q = Math.hypot(x - cx, y - cy); if (q < d) { e = d; d = q; r = h2(i + a, j + b, s + 7) - 0.5 + (x - cx) * (h2(i + a, j + b, s + 11) - 0.5) * 1.1 + (y - cy) * (h2(i + a, j + b, s + 13) - 0.5) * 1.1; } else if (q < e) e = q; }
  return r - 0.35 * Math.max(0, 0.12 - (e - d)) / 0.12;
}
export const inRock = (R, s, t, k = 1) => ((s - R.s) / (R.a * k)) ** 2 + ((t - R.t) / (R.b * k)) ** 2 < 1;

export function rockMaterial(I, marwa) {
  return I.make(`
    vec3 fn = normalize(cross(dFdx(vL), dFdy(vL))); fn *= sign(dot(fn, n)); n = normalize(mix(n, fn, ${marwa ? '0.85' : '0.6'}));
    vec2 q = vL.xz + vL.y * vec2(0.83, -0.61); float e = 0.05;
    float a = fbm(q * 1.3), b = fbm(q * 5.0 + 4.0), cr = pow(1.0 - abs(sin(q.x * 0.9 + q.y * 2.2 + fbm(q * 0.8) * 7.0)), 14.0);
    vec3 bump = vec3(fbm(q * 6.0 + vec2(e, 0.0)) - fbm(q * 6.0), 0.0, fbm(q * 6.0 + vec2(0.0, e)) - fbm(q * 6.0)) * 5.0; n = normalize(n - bump * 0.55);
    c = mix(${marwa ? 'vec3(0.2, 0.165, 0.13), vec3(0.52, 0.45, 0.37)' : 'vec3(0.075, 0.066, 0.06), vec3(0.25, 0.215, 0.185)'}, a); c = mix(c, c * vec3(${marwa ? '1.14, 1.0, 0.86' : '1.12, 1.0, 0.85'}), smoothstep(0.45, 0.7, fbm(q * 0.55 + 11.0)));
    c *= ${marwa ? '0.72 + 0.5 * b' : '0.62 + 0.75 * b'}; c *= 1.0 - 0.45 * cr; c = mix(c, vec3(0.62, 0.58, 0.52), 0.35 * pow(1.0 - abs(sin(q.x * 1.7 - q.y * 0.6 + a * 9.0)), 40.0));
    vec3 LP = vec3(${marwa ? `${(MARWA.s - 2).toFixed(2)}, 6.9, 18.0` : `${SAFA.s.toFixed(2)}, 6.9, 19.0`}) - vL; float at = 26.0 / (12.0 + dot(LP, LP)), nl = max(dot(n, normalize(LP)), 0.0);
    vec3 V = normalize(uEye - vL), Hh = normalize(V + normalize(LP)); float sp = pow(max(dot(n, Hh), 0.0), ${marwa ? '18.0' : '34.0'}) * ${marwa ? '0.1' : '0.28'};
    vec3 L = vec3(0.5) + 0.22 * n.y + vec3(1.0, 0.93, 0.8) * nl * at * 1.1 + 0.22 * max(dot(n, normalize(vec3(${marwa ? '-0.7' : '0.7'}, 0.4, 0.3))), 0.0);
    ${marwa ? '' : 'L += vec3(0.02, 0.5, 0.16) * max(dot(n, normalize(vec3(-0.2, 0.5, -0.8))), 0.0) * smoothstep(13.0, 6.0, vL.z);'}
    c = c * L * smoothstep(-0.6, 1.4, vL.y + 0.7) + sp * at;`);
}
export function build({ I, glass }, W, marwa) {
  const G = new Group(); G.name = marwa ? 'marwa-rock' : 'safa-rock';
  const R = W.rock, NA = 200, NR = 70, p = [], ix = [], sd = marwa ? 5 : 2;
  for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) {
    const a = i / NA * Math.PI * 2, r = j / NR, edge = 0.9 + 0.16 * noise(Math.cos(a) * 2.2 + 5, Math.sin(a) * 2.2 + 5, sd);
    const x = Math.cos(a) * R.a * r * edge, z = Math.sin(a) * R.b * r * edge;
    // a long broken back, not a dome: high at the rear, falling in ledges to the side people stand on
    const lean = 0.5 + 0.5 * Math.cos(a - (marwa ? 0.5 : Math.PI + 0.5)), body = (1 - Math.pow(r, 3.4)) ** 0.5;
    let h = R.h * body * (0.42 + 0.34 * lean * r + 0.24 * (1 - r) + 0.5 * noise(x * 0.2 + 3, z * 0.2 + 1, sd)); { const st = marwa ? 1.5 : 1.15, q = h / st, w = q - Math.floor(q); h = st * (Math.floor(q) + (w < 0.7 ? w * 0.45 : 0.315 + (w - 0.7) * 2.283)); }
    const c = Math.min(1, h * 0.7) * (r < 1 ? 1 : 0); h += c * (blocks(x * 0.42, z * 0.42, sd) * (marwa ? 2.1 : 1.3) + blocks(x * 1.15, z * 1.15, sd + 1) * (marwa ? 0.6 : 0.45) + (noise(x * 3.1, z * 3.1, sd) - 0.5) * 0.14);
    p.push(R.s + x, Math.min(R.h, h) - 0.12, R.t + z);
  }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA, c = a + NA, d = b + NA; ix.push(a, b, c, b, d, c); }
  const g0 = new BufferGeometry(); g0.setAttribute('position', new Float32BufferAttribute(p, 3)); g0.setIndex(ix); g0.computeVertexNormals();
  G.add(mesh(g0, rockMaterial(I, marwa), 'rock'));
  const P = rail(R);
  G.add(mesh(steelRail(P, 0, 2.2), I.steel, 'rail'));
  G.add(mesh(walls(P.slice(1).map((b, i) => [P[i], b, 0.55, 2.12, 0, 1])), glass, 'glass'));
  return G;
}
// the railing: an oval round the rock, a post every ~1.5 m
export function rail(R) { const n = Math.round(2 * Math.PI * Math.sqrt((R.a * R.a + R.b * R.b) / 2) * 1.07 / 1.55); return Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2; return [R.s + Math.cos(a) * R.a * 1.08, R.t + Math.sin(a) * R.b * 1.08]; }); }
export function solids(R) { const P = rail(R); return P.slice(1).map((b, i) => { const a = P[i]; return [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 2.2, 0.16, -Math.atan2(b[1] - a[1], b[0] - a[0])]; }); }
export const glassMaterial = () => new MeshBasicMaterial({ color: 0xcfe0dd, transparent: true, opacity: 0.13, depthWrite: false, side: DoubleSide });
