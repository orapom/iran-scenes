// The fires of the city: flames over hearths, ovens and lamps near the visitor, smoke over courts near and far, pools of light before the doors of
// houses that are awake, and the four open-air lights of fire-light.js. Three meshes for all of it. That houses had hearths, ovens and lamps is known
// (NOTES.md, "Light and fire"); which of them burn at an hour is ours.
import { AdditiveBlending, Color, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, BufferAttribute, ShaderMaterial, NormalBlending } from 'three';
import { FIRE, FIRES } from './fire-light.js';
import { hash } from './mesh.js';
export const meta = { id: 'shahr-e-sukhteh/fire', name: { fa: 'آتش، دود و نور درگاه‌ها', en: 'Fire, smoke and the light of doorways' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.5, d: 0.5, h: 0.7 }, sources: ['places/shahr-e-sukhteh/NOTES.md#light-and-fire'], budget: { tris: 900 } };
const NOISE = 'float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n1(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }';
// cards: one quad each at a = [x, y, z, size]; kinds: flame and smoke stand up and turn to the eye, pools lie flat
function cards(max, kind) {
  const g = new InstancedBufferGeometry(), flat = kind === 'pool', at = new InstancedBufferAttribute(new Float32Array(max * 4), 4); at.setUsage(DynamicDrawUsage);
  g.setAttribute('position', new BufferAttribute(new Float32Array(flat ? [-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1] : [-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('at', at); g.instanceCount = 0;
  const U = { t: FIRE.t, night: FIRE.dark, col: FIRE.col, lit: { value: new Color(1, 1, 1) } }, m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: kind === 'smoke' ? NormalBlending : AdditiveBlending, uniforms: U,
    vertexShader: `attribute vec4 at; uniform float t; varying vec2 v; varying float s, d; void main() { v = ${flat ? 'position.xz' : 'vec2(position.x * 2.0, position.y)'}; s = fract(at.x * 0.371 + at.z * 0.713) * 6.283; vec3 p = at.xyz;
      ${flat ? 'p.xz += position.xz * at.w; vec4 w = viewMatrix * vec4(p, 1.0);' : `vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); ${kind === 'smoke' ? 'float y = position.y; p += r * position.x * at.w * (0.3 + 1.0 * y) + vec3(y * y * at.w * 1.5 + sin(t * 0.5 + s + y * 3.0) * y * 0.35, y * at.w * 4.2, y * y * at.w * 0.6);' : 'p += r * position.x * at.w + vec3(0.0, position.y * at.w * 1.5, 0.0);'} vec4 w = viewMatrix * vec4(p, 1.0);`}
      d = -w.z; gl_Position = projectionMatrix * w; ${flat ? 'gl_Position.z -= 0.0006 * gl_Position.w;' : ''} }`,
    fragmentShader: `uniform float t, night; uniform vec3 col, lit; varying vec2 v; varying float s, d; ${NOISE} void main() { ${{
      pool: 'float a = max(0.0, 1.0 - length(v)); gl_FragColor = vec4(col * a * a * 0.2 * night * smoothstep(26.0, 60.0, d), 1.0);',
      flame: `float y = v.y, q = t * 1.7 + s, x = v.x + (n1(vec2(v.x * 2.0 + s, y * 3.0 - q * 1.9)) - 0.5) * 0.9 * y; float b = (1.0 - y) * (0.3 + 0.7 * smoothstep(0.0, 0.2, y)) * 0.8, f = smoothstep(b, b * 0.2, abs(x)) * smoothstep(1.0, 0.4, y + (n1(vec2(x * 3.0, y * 4.0 - q * 2.6)) - 0.35) * 0.8);
        vec3 c = mix(vec3(1.0, 0.24, 0.03), vec3(1.0, 0.78, 0.34), f * (1.15 - y)); gl_FragColor = vec4(c * f * (0.75 + 0.55 * night), 1.0);`,
      smoke: `float y = v.y, w = 0.5 + 0.45 * y, e = n1(vec2(v.x * 1.7 + s * 3.0, y * 4.5 - t * 0.33)) * 0.65 + n1(vec2(v.x * 4.1 - s, y * 10.0 - t * 0.62)) * 0.35; float a = smoothstep(1.0, 0.25, abs(v.x) / (w + 0.25)) * smoothstep(0.0, 0.1, y) * smoothstep(1.0, 0.3, y) * smoothstep(0.22, 0.75, e) * 0.42 * smoothstep(1.5, 5.0, d); if (a < 0.004) discard; gl_FragColor = vec4(lit, a);`,
    }[kind]} }` });
  const o = new Mesh(g, m); o.frustumCulled = false; o.renderOrder = kind === 'smoke' ? 6 : 5; o.name = kind; o.userData.U = U;
  o.userData.fill = (L) => { const n = Math.min(max, L.length); for (let i = 0; i < n; i++) at.array.set(L[i], i * 4); at.clearUpdateRanges(); at.addUpdateRange(0, n * 4); at.needsUpdate = true; g.instanceCount = n; o.visible = n > 0; }; return o;
}
export function makeFires(town, G, near, phone) {
  const group = new Group(), flames = cards(phone ? 60 : 130, 'flame'), smoke = cards(phone ? 40 : 90, 'smoke'), pools = cards(1500, 'pool'), out = [], all = []; group.name = 'fires'; group.add(pools, flames, smoke);
  const awake = (T) => hash(T.seed, 41) < 0.62;
  // the plumes that stand over the town, and the light before the doors: one list for good
  function* start() {
    const P = []; let n = 0; for (const T of town.list) {
      const B = T.B, W = T.known ? (x, z) => [x, z] : (x, z) => [T.ox + x * T.c + z * T.s, T.oz - x * T.s + z * T.c]; T.doorsOut = [];
      for (const d of B.doors) if (d.out) { let q = null; for (const s of [1, -1]) { const e = [d.c[0] + d.u[0] * s * (d.t / 2 + 0.5), d.c[1] + d.u[1] * s * (d.t / 2 + 0.5)]; if (!town.over(...W(...e))) q = [e, s]; } if (!q) continue; const [x, z] = W(...q[0]), [a, b] = W(...d.c), l = Math.hypot(x - a, z - b) || 1, w = [x, T.base + 1.0, z, (x - a) / l, (z - b) / l]; T.doorsOut.push(w); if (awake(T) || T.known) P.push([x + w[3] * 0.6, T.base + 0.02, z + w[4] * 0.6, 2.6]); }
      if (T.known || (hash(T.seed, 77) < 0.045)) { const c = B.rooms.filter((q) => q.open).sort((p, q) => q.a - p.a)[0]; if (c) { const [x, z] = W(c.box[0], c.box[1]); all.push([x, T.base + B.H * 0.6, z, 1.5 + hash(T.seed, 5) * 1.3, T]); } } if (++n % 260 === 0) yield; }
    pools.userData.fill(P);
  }
  let seen = '', px = 1e9, pz = 0, wait = 0; const base = new Float32Array(FIRES), figures = [];
  // the flames and smoke round the visitor: made anew when he has moved or a building has come or gone
  function collect(p, up) {
    const F = [], S = [], L = []; let key = 0; for (const T of near.live) key += T.seed; key = `${FIRE.dark.value < 0.3},${near.live.size},${key.toFixed(1)}`; if (key === seen && Math.hypot(p.x - px, p.z - pz) < 1.5) return false; seen = key; px = p.x; pz = p.z; figures.length = 0;
    for (const T of near.live) for (const g of T.glow || []) { const [x, z] = T.known ? [g[0], g[2]] : [T.ox + g[0] * T.c + g[2] * T.s, T.oz - g[0] * T.s + g[2] * T.c], k = g[4]; F.push([x, g[1] + (k === 2 ? -0.01 : k === 1 ? -0.12 : -0.05), z, k === 2 ? 0.05 : k === 1 ? 0.3 : 0.34]); figures.push([x, g[1] + 0.35, z, k === 2 ? 0.35 : 1]); if (g[3]) S.push([x, g[1] + 0.3, z, 0.55 + 0.3 * hash(x, z)]); }
    for (const f of out) { if (f[5] && FIRE.dark.value < 0.3) continue; F.push([f[0], f[1], f[2], 0.55 * f[3]]); figures.push([f[0], f[1] + 0.5, f[2], 1.5]); L.push([f[0], f[1] + 0.45, f[2], 2.9 * f[3], 0, 0, -9]); if (f[4]) S.push([f[0], f[1] + 0.3, f[2], 0.9 * f[3]]); }
    for (const T of near.live) if (T.doorsOut && (T.known || awake(T))) for (const d of T.doorsOut) L.push([d[0] - d[3] * 0.7, d[1] + 0.3, d[2] - d[4] * 0.7, 0.55, d[3], d[4], 0.62]);
    const far = (a) => Math.hypot(a[0] - p.x, a[2] - p.z); L.sort((a, b) => far(a) - far(b)); figures.sort((a, b) => far(a) - far(b)); F.sort((a, b) => far(b) - far(a));
    for (let i = 0; i < FIRES; i++) { const l = L[i]; base[i] = l && up < 90 ? l[3] : 0; if (l) { FIRE.at.value[i].set(l[0], l[1], l[2], 0); FIRE.way.value[i].set(l[4], l[5], l[6], 0); } }
    for (const a of all) if (!a[4].near && Math.hypot(a[0] - p.x, a[2] - p.z) < 900) S.push(a.slice(0, 4)); S.sort((a, b) => far(b) - far(a)); flames.userData.fill(F.slice(-(phone ? 60 : 130))); smoke.userData.fill(S.slice(-(phone ? 40 : 90))); return true;
  }
  return { group, start, out, figures, smoke,
    update(t, p, up) { FIRE.t.value = t; if (--wait < 0) { wait = 12; collect(p, up); } for (let i = 0; i < FIRES; i++) FIRE.at.value[i].w = base[i] * FIRE.dark.value * (0.9 + 0.1 * Math.sin(t * 8.3 + i * 2.1) * Math.sin(t * 5.1 + i));},
    colors(night, sun) { FIRE.dark.value = Math.max(0, (night - 0.15) / 0.85); FIRE.glow.value = 0.3 + 0.7 * night; smoke.userData.U.lit.value.setRGB(0.66, 0.64, 0.61).lerp(new Color(0.1, 0.095, 0.1), night); void sun; },
  };
}
export function build() { const f = cards(4, 'flame'); f.userData.fill([[0, 0, 0, 0.35], [0.8, 0, 0, 0.05]]); return f; }
