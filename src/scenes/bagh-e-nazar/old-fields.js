// The fields behind the mansion in 1891, as one sees them from its roof and its back door: small plots of uneven outline between low earth banks, some in stubble, some ploughed, some
// lying fallow, one or two green with young barley, a cart track out to the plain, thorn scrub along the banks. No picture shows this side (D): the ground was open country at the town's edge, and
// the plots follow the custom of the plain, not a survey. `FIELDS` paints them into the two sheets of the ground (ground.js); this file sets banks and plants.
import { DoubleSide, Group, InstancedMesh, MeshLambertMaterial, Object3D, Color, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { shared, dress, matt } from './context.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { LAWN, MANSION } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/old-fields', name: { fa: 'کرت‌های پشت کوشک (حدسی)', en: 'Fields behind the mansion (a guess)' }, kind: 'terrain', place: 'bagh-e-nazar', made: 'code',
  size: { w: 230, d: 150, h: 1.4 }, sources: ['places/bagh-e-nazar/NOTES.md#before-and-behind-the-mansion-round-15'], budget: { tris: 150000 },
};
const O = [MANSION.x, 163], W = 31, H = 24, T = 0.17, f = (v) => v.toFixed(4), ct = Math.cos(T), st = Math.sin(T);
// a place in the plots' own bent net, and back
const bend = (u, v) => [u + 4.5 * Math.sin(v * 0.043 + 1) + 1.6 * Math.sin(v * 0.13), v + 3.8 * Math.sin(u * 0.037) + 1.3 * Math.sin(u * 0.117 + 2)];
const place = (u, v) => { let a = u, b = v; for (let i = 0; i < 7; i++) { const [x, y] = bend(a, b); a += u - x; b += v - y; } return [O[0] + a * ct - b * st, O[1] + a * st + b * ct]; };
const kindOf = (i, j) => { const q = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return q - Math.floor(q); };
const TRACK_U = 0.5 * W;   // the cart track runs out along the middle of the plots behind the door
export const FIELDS = (v, g) => `if (${g}.y > 157.0 && ${g}.y < 330.0 && abs(${g}.x - ${f(O[0])}) < 135.0) { vec2 h = ${g} - vec2(${f(O[0])}, ${f(O[1])}), p = vec2(h.x * ${f(ct)} + h.y * ${f(st)}, h.y * ${f(ct)} - h.x * ${f(st)}); p = vec2(p.x + 4.5 * sin(p.y * 0.043 + 1.0) + 1.6 * sin(p.y * 0.13), p.y + 3.8 * sin(p.x * 0.037) + 1.3 * sin(p.x * 0.117 + 2.0));
        vec4 n1 = texture2D(uNoise, ${g} * 0.13), n2 = texture2D(uNoise, ${g} * 0.71), n3 = texture2D(uNoise, ${g} * 3.1); vec2 c = floor(p / vec2(${f(W)}, ${f(H)})), q = p - c * vec2(${f(W)}, ${f(H)}); float e = min(min(q.x, ${f(W)} - q.x), min(q.y, ${f(H)} - q.y)) + (n2.r - 0.5) * 1.3, k = fract(sin(mod(c.x * 12.9898 + c.y * 78.233, 6.2831853)) * 43758.5453), far = smoothstep(0.02, 0.10, fwidth(p.x) + fwidth(p.y));
        float row = 0.5 + 0.5 * sin((k > 0.5 ? p.x : p.y) * 7.4 + n1.r * 3.0), fine = mix(row, 0.5, far); vec3 soil = mix(vec3(0.34, 0.265, 0.18), vec3(0.47, 0.385, 0.275), n1.g * 0.5 + n2.r * 0.5);
        vec3 stub = mix(soil, vec3(0.55, 0.46, 0.265) * (0.8 + 0.4 * n3.r), 0.30 + 0.5 * fine), plough = soil * (0.62 + 0.36 * fine) * (0.85 + 0.3 * n3.g), barley = mix(soil, vec3(0.20, 0.265, 0.085) * (0.75 + 0.5 * n2.g), (0.35 + 0.5 * fine) * smoothstep(0.25, 0.5, n1.b + 0.12)), fallow = mix(soil * 1.06, vec3(0.36, 0.33, 0.18) * (0.7 + 0.6 * n3.r), smoothstep(0.48, 0.66, n2.g * 0.5 + n1.r * 0.5));
        vec3 field = k < 0.36 ? stub : k < 0.60 ? plough : k < 0.74 ? barley : fallow; field = mix(vec3(0.42, 0.36, 0.215) * (0.65 + 0.7 * n3.g), field, smoothstep(0.7, 1.5, e));      // the bank's foot, dry grass
        field *= (0.72 + 0.56 * texture2D(uNoise, ${g} * 0.031 + 0.2).r) * (0.86 + 0.28 * n2.b); field = mix(field, vec3(0.33, 0.30, 0.16) * (0.6 + 0.8 * n3.g), 0.55 * smoothstep(0.56, 0.68, n1.g * 0.6 + n2.a * 0.4));      // wetter and drier ground, weeds
        float tr = abs(p.x - ${f(TRACK_U)} + 0.5 * (n1.a - 0.5)), way = smoothstep(1.55, 1.05, tr + (n2.g - 0.5) * 0.7); field = mix(field, vec3(0.53, 0.45, 0.335) * (0.86 + 0.26 * n2.r) * (1.0 - 0.20 * smoothstep(0.24, 0.08, abs(tr - 0.62))) * (1.0 - 0.14 * smoothstep(0.35, 0.1, tr) * n3.g), 0.92 * way);
        float in1 = smoothstep(157.0, 163.0, ${g}.y + (n1.r - 0.5) * 5.0) * smoothstep(330.0, 280.0, ${g}.y) * smoothstep(135.0, 100.0, abs(${g}.x - ${f(O[0])})); ${v} = mix(${v}, field, in1); }`;
export function build(ctx) {
  const S = shared(ctx), G = new Group(); let near = null;   // made when first seen, so that opening the scene does not wait for it
  G.userData.update = (t, dt, camera) => { const on = camera.matrixWorld.elements[10] < 0.5 && (camera.position.y > 5 ? camera.position.z > 60 : camera.position.z > 146); if (on && !near) { near = plots(S); G.add(near); } if (near) near.visible = on; }; return G;   // the garden's wall and the house hide them from everywhere else
}
function plots(S) {
  const B = new Mould(), r = rng(1815), y0 = LAWN - 0.09, near = new Group();
  // the banks: rounded, 0.25 to 0.4 m high, trodden down where the track goes through and here and there besides
  const bank = (at, n, s) => { let prev = null, l = 0; for (let i = 0; i <= n; i++) { const p = at(i), q = at(i + 0.5), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, nz = (q[0] - p[0]) / L, gap = Math.min(1, Math.max(0, Math.abs(p[2] ?? 9) - 1.2)), low = gap * (0.5 + 0.42 * Math.sin(i * 0.17 + s) + 0.12 * Math.sin(i * 1.7 + s * 2)) * (p[1] > 158.5 ? 1 : 0), h = 0.40 * Math.max(0, low), w = 0.42 + 0.09 * Math.sin(i * 0.9 + s); l += 1.5;
    const c = 0.86 + 0.2 * Math.sin(i * 2.3 + s) ** 2, col = [0.46 * c, 0.375 * c, 0.26 * c], v = [[-1, 0], [-0.55, 0.55], [-0.1, 1], [0.3, 0.9], [0.7, 0.4], [1, 0]].map(([a, b]) => B.vert([p[0] + nx * a * w, y0 + b * h, p[1] + nz * a * w], [nx * a * 0.6, 0.8, nz * a * 0.6], [a, l], col)); if (prev) for (let j = 0; j < 5; j++) B.i.push(prev[j], v[j + 1], v[j], prev[j], prev[j + 1], v[j + 1]); prev = v; } };
  const U0 = -3, U1 = 3, V1 = 5; for (let j = 0; j <= V1; j++) bank((i) => { const u = U0 * W + i * 1.5; return [...place(u, j * H), u - TRACK_U]; }, Math.round((U1 - U0) * W / 1.5), j * 3.1); for (let k = U0; k <= U1; k++) bank((i) => place(k * W, i * 1.5), Math.round(V1 * H / 1.5), k * 5.3 + 1);
  const bm = matt(S, 'fieldbanks', { grain: 0.5, size: 0.9, lamp: 0, map: '{ vec4 n = texture2D(uNoise, vWp.xz * 1.9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.37, 0.325, 0.17) * (0.7 + 0.6 * n.r), 0.7 * smoothstep(0.45, 0.62, n.g * 0.5 + texture2D(uNoise, vWp.xz * 0.4).r * 0.5)); diffuseColor.rgb *= 1.0 - 0.62 * uNight; }' }, {}); near.add(B.mesh(bm, { cast: false, name: 'field-banks' }));
  // thorn scrub on the banks and in the fallow plots, dry grass and stubble tufts: each a round of thin upright blades
  const up = new Vector3(0, 1, 0), clump = (n, e, len, wid, out, col) => { const C = new Crown('diamond'); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * e, k = 0.65 + 0.6 * r(); C.leaf(new Vector3(Math.cos(a) * d, len * 0.5 * r() * (out > 0.8 ? 1 : 0), Math.sin(a) * d), new Vector3(Math.cos(a) * out * (0.3 + r()), 1, Math.sin(a) * out * (0.3 + r())), up, len * (0.5 + 0.6 * r()), wid, col.map((v) => v * k), 0.7); } return C.geometry(); };
  const M = dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: 'field-plants', leaf: { gloss: 0.01, through: 0.4, under: 0 }, lamp: 0, map: 'diffuseColor.rgb *= (0.45 + 0.75 * vUv2.y) * (1.0 - 0.6 * uNight);' }), scrub = [], tufts = [], ob = new Object3D(), tint = new Color();
  const put = (L, u, v, s) => { const [x, z] = place(u, v); if (z > 160.5 && Math.abs(u - TRACK_U) > 1.7) L.push([x, z, s]); };
  for (let i = 0; i < 420; i++) { const along = r() < 0.5, a = r(), o = (r() - 0.5) * 1.5; put(scrub, along ? (U0 + a * (U1 - U0)) * W : (U0 + Math.floor(r() * (U1 - U0 + 1))) * W + o, along ? Math.floor(r() * (V1 + 1)) * H + o : a * V1 * H, 0.35 + 0.9 * r() * r()); }
  for (let i = 0; i < 5200; i++) { const u = (U0 + r() * (U1 - U0)) * W, v = Math.pow(r(), 1.5) * V1 * H, k = kindOf(Math.floor(u / W), Math.floor(v / H)); if (r() < (k < 0.36 ? 1 : k < 0.6 ? 0.12 : 0.45)) put(tufts, u, v, 0.55 + 0.6 * r()); }
  for (const [L, g, c, name] of [[scrub, clump(90, 0.42, 0.62, 0.035, 1.1, [0.27, 0.235, 0.145]), [1, 1.25], 'scrub'], [tufts, clump(16, 0.2, 0.27, 0.018, 0.45, [0.50, 0.41, 0.23]), [0.8, 1.15], 'stubble']]) {
    const im = new InstancedMesh(g, M, L.length); L.forEach(([x, z, s], i) => { ob.position.set(x, y0 - 0.02, z); ob.rotation.set(0, r() * 6.283, 0); ob.scale.set(s, s * (0.8 + 0.4 * r()), s); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); const q = c[0] + (c[1] - c[0]) * r(); im.setColorAt(i, tint.setRGB(q * (0.95 + 0.1 * r()), q, q * 0.95)); }); im.name = name; im.frustumCulled = false; im.receiveShadow = true; near.add(im); }
  near.traverse((o) => { o.userData.noCollide = true; }); return near;
}
