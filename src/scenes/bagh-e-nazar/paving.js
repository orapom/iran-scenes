// The paving of today: 0.5 m concrete slabs, pale grey-green with odd pink ones, in three patterns: fans on the paths by the building
// (commons-04, -22), octagon strapwork on the avenues (commons-02, -36), moulded squares about the pool (commons-30); a row of pink
// slabs along each edge, low earth-stained kerbs, a wet patch where the pool leaks.
import { Group, MeshLambertMaterial } from 'three';
import { shared, dress, matt } from './context.js';
import { slab } from './tex.js';
import { Mould, arc } from './geom.js';
import { BEDS, DISCS, PATHS, PLAZA, PLAY, SHOULDER, WALK, YARDS, corner, playAt } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/paving', name: { fa: 'سنگ‌فرش خیابان‌ها و میدان حوض', en: 'Paving of the avenues and the pool round' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 140, d: 190, h: 0.3 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 12000 },
};
export function slabs(S, pat, { wet = false } = {}) {
  const t = slab(pat); t.repeat.setScalar(pat === 'fan' ? 1.25 : 2); const n = pat === 'fan' ? '2.5' : '2.0'; return dress(S, new MeshLambertMaterial({ map: t, bumpMap: t, bumpScale: pat === 'square' ? 0.6 : pat === 'fan' ? 0.8 : 1.1, polygonOffset: true, polygonOffsetFactor: pat === 'square' ? -2 : -1, polygonOffsetUnits: -1, vertexColors: true }), { key: 'slab-' + pat + wet, map: `
    { vec2 id = floor(vUv2 * ${n}); float h = fract(sin(dot(id, vec2(12.99, 78.23))) * 43758.5), h2 = fract(sin(dot(id, vec2(39.3, 11.1))) * 24634.6), blk = fract(sin(dot(floor(id / vec2(3.0, 2.0)), vec2(7.1, 157.3))) * 1753.1);
      float edge = step(vColor.r, abs(id.x + 0.5) * 0.2 / ${n}) * step(vColor.r, 0.98);
      vec3 grey = mix(vec3(0.62, 0.59, 0.51), vec3(0.74, 0.70, 0.61), h), pink = ${pat === 'square' ? 'grey * mix(vec3(1.0, 0.92, 0.955), vec3(0.95, 0.85, 0.885), step(0.86, h2))' : 'mix(vec3(0.61, 0.45, 0.40), vec3(0.71, 0.555, 0.49), h2)'};   // on the plaza faded: about one slab in six, hardly pinker than the rest (measured on commons-30)
      float isPink = max(edge, ${pat === 'fan' ? 'step(0.95, blk) * step(0.4, h2)' : 'max(step(0.9, blk) * step(0.35, h2), step(0.88, h))'});
      vec4 n = texture2D(uNoise, vWp.xz * 0.13), n2 = texture2D(uNoise, vWp.xz * 1.1);
      vec3 col = mix(grey, pink, isPink) * (0.8 + 0.3 * n.r + 0.18 * n2.g); col = mix(col, vec3(0.36, 0.32, 0.255), smoothstep(0.55, 0.85, n.b + (n2.r - 0.5) * 0.5) * 0.5);
      diffuseColor.rgb *= col / max(vColor.rgb, vec3(0.05)) * 1.12;
      float shade = planAt(vWp).g, far = smoothstep(uShadow.z * 0.72, uShadow.z * 0.98, distance(vWp.xz, uShadow.xy)); diffuseColor.rgb *= 1.0 - far * 0.55 * smoothstep(0.25, 0.9, shade + (n2.a - 0.5) * 0.7) * (1.0 - uNight);
      ${wet ? `vec2 w = (vWp.xz - vec2(-4.1, -8.7)) * mat2(0.86, -0.5, 0.5, 0.86); float pool = 1.0 - smoothstep(0.0, 1.0, length(w / vec2(2.5, 4.9)) + (n.r - 0.5) * 0.5 + (n2.g - 0.5) * 0.12);
      float damp = smoothstep(2.2, 0.0, length(vWp.xz) - 5.2 - 1.6 * n.r) * smoothstep(0.42, 0.62, n.b * 0.6 + n2.g * 0.45) * step(length(vWp.xz), 12.0); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.50, 0.30), 0.5 * damp);   // green damp where the pool sweats
      // the joint between slabs, 6 mm wide and a fifth darker, never narrower than the picture can show (drawn sharp it broke up into rows of dashes from afar)
      vec2 jp = vUv2 * 2.0, jw = fwidth(jp) + 1e-4, jt = 0.5 - abs(fract(jp) - 0.5), jl = clamp((0.007 - jt) / jw + 0.5, 0.0, 1.0) * min(vec2(1.0), 0.014 / jw); diffuseColor.rgb *= 1.0 - 0.2 * max(jl.x, jl.y) * (0.6 + 0.7 * n2.r);
      // standing water (commons-30, -28): first in the joints and round the sunk fields, dark green-brown lines of 2 to 4 cm; only in the middle over whole slabs. It mirrors the trees, and a little sky
      if (pool > 0.0) { vec4 n3 = texture2D(uNoise, vWp.xz * 3.7); vec3 v = normalize(cameraPosition - vWp); float fr = 0.06 + 0.94 * pow(1.0 - v.y, 4.0), wide = (0.008 + 0.075 * pool) * (0.35 + 1.1 * n3.r + 0.4 * (n2.g - 0.5)); vec2 fq = abs(fract(jp) - 0.5); float fld = abs(max(max(fq.x, fq.y), (fq.x + fq.y) * 0.78) - 0.37); vec2 ln = smoothstep(vec2(wide) + jw * 0.5 + 0.012, vec2(wide) * 0.4 - jw * 0.5, jt);   // soft towards the dry stone, uneven, broken off where the slabs lie higher
        
        float line = max(max(ln.x, ln.y), clamp((wide * 0.5 - fld) / max(jw.x, jw.y) + 0.5, 0.0, 1.0)) * smoothstep(0.1, 0.5, pool + (n2.r - 0.5) * 0.5 + (n3.g - 0.5) * 0.6), open = smoothstep(0.5, 0.64, pool + (n2.r - 0.5) * 0.36 + (n3.b - 0.5) * 0.12), wt = max(line, open);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.79, 0.72), smoothstep(0.1, 0.5, pool)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.062, 0.05, 0.026), vec3(0.115, 0.105, 0.036) * (0.75 + 0.5 * n2.b), open), 0.93 * wt); wetGlow = mix(vec3(0.02, 0.026, 0.01), uSky * 0.7, 0.05 + 0.5 * open * smoothstep(0.5, 0.62, n2.b)) * fr * 0.6 * wt * (1.0 - 0.85 * uNight); }` : ''} }`, head: wet ? 'vec3 wetGlow = vec3(0.0);' : '' });
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), by = { fan: new Mould(), strap: new Mould(), square: new Mould() }, kerb = new Mould();
  // the vertex colour carries where the pink edge row begins (half the width less half a metre, over ten)
  const row = (w) => { const e = (w / 2 - 0.55) * 0.2; return [e, 1, 1]; };
  PATHS.forEach((p, i) => { by[p.pat].strip(p.line, p.w, 0.002 + (i % 5) * 0.003, row(p.w)); kerb.strip(p.line, p.w + 0.24, -0.022 - (i % 5) * 0.002, '#a59c8b'); for (const s of [0, 1]) side(kerb, p.line, p.w / 2 + 0.12, s); });
  // the pieces apart from the paths: openings to the street, pads, the yard and the apron at the building (YARDS)
  for (const [i, y] of YARDS.entries()) { by[y.pat].poly([[y.x0, y.z0], [y.x1, y.z0], [y.x1, y.z1], [y.x0, y.z1]], -0.004 - i * 0.0012, [1, 1, 1], (x, z) => [x - y.x0, z - y.z0]); kerb.box(y.x0 - 0.12, y.x1 + 0.12, -0.6, -0.024 - i * 0.0012, y.z0 - 0.12, y.z1 + 0.12, '#a59c8b'); }
  const ring = arc(PLAZA.r, 0, 360, 72).slice(0, -1); by.square.poly(ring, 0.02, [1, 1, 1]); kerb.lathe(0, 0, [[PLAZA.r + 0.1, -0.5], [PLAZA.r + 0.1, -0.012], [PLAZA.r - 0.1, -0.012]], '#a59c8b', 72);
  // the outer walk round the beds beyond the pool
  by.square.poly(WALK, 0.016, [1, 1, 1]); kerb.poly(WALK.map(([x, z]) => [x * 1.012, z * 1.012]), -0.03, '#a59c8b'); for (const [i, p] of [1, 2, 3].entries()) side(kerb, [WALK[p], WALK[p + 1]], -0.1, 1 + i * 0);
  { const K = SHOULDER.kerb; for (let i = 0; i + 1 < K.length; i++) { const [a, b] = [K[i], K[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.8); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; kerb.turned(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0]), L / n - 0.008, 0.13, -0.4, 0.085 + 0.008 * Math.sin(j * 2.3 + i), ['#a9a294', '#9f988a', '#b0a99b'][(j + i) % 3]); } } }
  for (const b of BEDS) if (b.id === 'far-south') by.square.strip(arc(b.r1 + 1.1, b.a0 - 3, b.a1 + 3, 30), 2.2, 0.016, [1, 1, 1]);
  for (const [x, z, r] of DISCS) { by.square.poly(arc(r, 0, 360, 40).slice(0, -1).map(([a, b]) => [a + x, b + z]), 0.03, [1, 1, 1]); kerb.lathe(x, z, [[r, -0.5], [r, 0.03]], '#9d9484', 40); }
  { const [a, b, c, d] = PLAY.rim, q = [[a, c], [b, c], [b, d], [a, d]].map(([x, z]) => playAt(x, z)); by.square.poly(q, 0.012, [1, 1, 1], (x, z) => { const C = Math.cos(PLAY.turn), s = Math.sin(PLAY.turn); return [(x - PLAY.x) * C - (z - PLAY.z) * s, (x - PLAY.x) * s + (z - PLAY.z) * C]; }); kerb.rim(q, -0.12, -0.6, -0.01, '#a59c8b'); }
  // round the statue's pool: a walk at its north-western end, a narrow one at the other
  for (const [a, b, c, d] of [[-13.4, 0, 12.8, 14.3], [-13.4, 0, -14.6, -12.8], [-13.6, -11.8, -14.6, 14.3]]) by.square.poly([corner(a, c), corner(b, c), corner(b, d), corner(a, d)], 0.011, [1, 1, 1]);
  for (const [k, m] of Object.entries(by)) { const mesh = m.mesh(slabs(S, k, { wet: k === 'square' }), { cast: false, name: 'paving-' + k }); if (k === 'square') wetSpec(mesh.material); G.add(mesh); }
  G.add(kerb.mesh(matt(S, 'kerb', { grain: 0.4, size: 1.4, stain: 0.35 }), { cast: false, name: 'kerbs' })); G.userData.floors = G.children.slice(); return G;
}
const wetSpec = (m) => { const f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { f(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += wetGlow;\n#include <opaque_fragment>'); }; };
function side(M, line, h, s) {
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * h * (s ? 1 : -1), nz = (b[0] - a[0]) / L * h * (s ? 1 : -1), A = [a[0] + nx, a[1] + nz], B = [b[0] + nx, b[1] + nz], [p, q] = s ? [B, A] : [A, B]; M.quad([p[0], -0.65, p[1]], [q[0], -0.65, q[1]], [q[0], -0.022, q[1]], [p[0], -0.022, p[1]], '#8d7a5e'); }
}
