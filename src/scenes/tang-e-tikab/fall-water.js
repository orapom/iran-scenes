// The waterfall's water: thin sheets that follow the rock down the notch and spray where they strike a ledge.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, DoubleSide, Points, ShaderMaterial, Color } from 'three';
import { column, density } from './field.js';
import { BASIN } from './site.js';
import { U, shared } from './light.js';
export const meta = {
  id: 'tang-e-tikab/fall-water', name: { fa: 'آب آبشار', en: 'Waterfall' }, kind: 'water', place: 'tang-e-tikab', made: 'code',
  size: { w: 6.6, d: 14.9, h: 18.6 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 3500 },
};
// the rock's face at a height, met coming from the south: z
function face(x, y, z0 = -4) { const c = {}; for (let z = z0; z > -30; z -= 0.12) { column(x, z, c); if (density(c, x, y, z) > 0) return z; } return -30; }
// threads of water: [x, from y, to y, width, seed, how far it stands off the rock]. Over the upper cliff they cling and break; from the lip of the
// lower ledge they fall free before the hollow; two run down beside it.
const STREAMS = (() => {
  const L = []; let k = 1; const R = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
  for (let i = 0; i < 11; i++) { const x = -47.4 + (R() + R() - 1) * 2.6; L.push([x, 43.4 - R() * 1.6, i < 6 ? 31 : 34 + R() * 5, 0.10 + R() * 0.30, i * 3.7, 0.1]); }
  for (let i = 0; i < 6; i++) L.push([-49.2 + i * 0.42 + R() * 0.3, 31.2, 24.5, 0.05 + R() * 0.13, 40 + i * 2.3, 0.25]);
  for (let i = 0; i < 3; i++) L.push([-52.0 + i * 0.35, 30.6 - R(), 24.6, 0.10 + R() * 0.16, 60 + i * 3.1, 0.08]); for (let i = 0; i < 3; i++) L.push([-44.6 + i * 0.5, 30 - R() * 2, 24.6, 0.08 + R() * 0.12, 70 + i * 3.1, 0.08]);
  return L;
})();
export function build(ctx) { const it = steps(ctx); for (;;) { const r = it.next(); if (r.done) return r.value; } }
build.steps = steps;
function* steps(ctx) {   // a stop within and after each stream
  shared(ctx); const g = new Group(), p = [], u = [], I = [], drops = [];
  for (const [x0, y0, y1, w, seed, off] of STREAMS) {
    const n = Math.round((y0 - y1) / 0.32); let z = face(x0, y0 - 0.3) + off, len = 0, py = y0, pz = z; const base = p.length / 3;
    for (let i = 0; i <= n; i++) {
      const y = y0 + (y1 - y0) * i / n, x = x0 + 0.22 * Math.sin(i * 0.17 + seed) + 0.07 * Math.sin(i * 0.9 + seed * 2), f = face(x, y) + off;   // clinging to the rock, falling free under a ledge
      z = f > z ? f : z + (f - z) * 0.05; len += Math.hypot(y - py, z - pz); if (f > pz + 0.5) drops.push([x, y + 0.15, f]); py = y; pz = z;
      const h = w * (0.5 + 0.7 * Math.abs(Math.sin(i * 0.31 + seed))) * (1 + i / n * 0.8); p.push(x - h / 2, y, z, x + h / 2, y, z + 0.02); u.push(-1, len + seed * 5, 1, len + seed * 5); if (i) { const a = base + i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); }
    }
    if (y1 < 25) drops.push([x0, y1 + 0.1, z]); yield;
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new Float32BufferAttribute(u, 2)); geo.setIndex(I);
  const mat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: DoubleSide }), tint = { value: new Color(1, 1, 1) };
  mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uTime: U.uTime, uTile: U.uTile, uTint: tint }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vU; uniform float uTime; uniform sampler2D uTile; uniform vec3 uTint;').replace('#include <color_fragment>', `
      float l = vU.y, s = texture2D(uTile, vec2(vU.x * 0.045 + floor(l * 0.02) * 0.37, l * 0.045 - uTime * 0.26)).a, q = texture2D(uTile, vec2(vU.x * 0.11 + 0.4, l * 0.16 - uTime * 0.75)).b; diffuseColor.rgb = uTint * (0.62 + 0.55 * q);
      diffuseColor.a = smoothstep(1.0, 0.25, abs(vU.x) + 0.7 * (s - 0.5)) * smoothstep(0.44, 0.68, s * 0.6 + q * 0.42) * 0.62;`); };
  const m = new Mesh(geo, mat); m.renderOrder = 2; g.add(m);
  // spray: small drops thrown up where the water strikes
  const N = 420, D = new Float32Array(N * 3), R = new Float32Array(N * 3); const r = ctx.rng(9); for (let i = 0; i < N; i++) { const d = drops[i % drops.length]; D.set(d, i * 3); R.set([r(), r(), r()], i * 3); }
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(D, 3)); pg.setAttribute('aR', new Float32BufferAttribute(R, 3));
  const pm = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uTint: tint }, vertexShader: 'attribute vec3 aR; uniform float uTime; varying float vA; void main(){ float t = fract(uTime * (0.9 + aR.x * 0.7) + aR.y), a = aR.z * 6.283; vec3 p = position + vec3(cos(a) * 0.9, 0.0, abs(sin(a)) * 0.9) * t * (0.3 + aR.x) + vec3(0.0, 1.5 * t * aR.y - 2.4 * t * t, 0.0); vA = 1.0 - t; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(38.0 / -mv.z, 1.0, 6.0); }', fragmentShader: 'uniform vec3 uTint; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uTint, vA * 0.55 * smoothstep(0.5, 0.2, d)); }' });
  const pt = new Points(pg, pm); pt.frustumCulled = false; g.add(pt);
  const day = new Color('#eef3f4'), dark = new Color('#1a2030'), lit = new Color('#e9b76a'); g.userData.applyColors = (col, night) => { tint.value.copy(day).lerp(dark, night); if (night > 0) tint.value.lerp(lit, 0.62 * U.uLampOn.value * night); };
  return g;
}
