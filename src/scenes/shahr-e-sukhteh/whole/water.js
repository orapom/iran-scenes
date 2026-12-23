// Still water of 2500 BC: the lake in the city, the pond, the river arm with the marsh pools, and the great lake (Hamun) in the far west. Muddy
// green-brown, the sky in it by the angle, small wind ripples. One material; each water a flat sheet the ground rises out of.
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshLambertMaterial, ShapeUtils, Vector2, Vector3 } from 'three';
import { LAKE, POND, RIVER } from './land.js';
import { WIND } from '../land/plants.js';
export const meta = { id: 'shahr-e-sukhteh/lake', name: { fa: 'دریاچهٔ درون شهر', en: 'The lake in the city' }, kind: 'water', place: 'shahr-e-sukhteh', made: 'code', size: { w: 150, d: 264, h: 2 }, sources: ['places/shahr-e-sukhteh/NOTES.md#from-the-excavation-reports-read-23-dec-2026'], budget: { tris: 60 } };
export const SKY = { top: { value: new Color('#5d86bd') }, low: { value: new Color('#cdd6dc') }, sun: { value: new Color(1, 1, 1) }, dir: { value: new Vector3(0.5, 0.7, 0.2) }, dark: { value: 0 } };
export function waterMaterial() {
  const m = new MeshLambertMaterial({ color: '#5f6248' });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTop: SKY.top, uLow: SKY.low, uSun: SKY.sun, uDir: SKY.dir, uDark: SKY.dark, uT: WIND });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vQ; uniform vec3 uTop, uLow, uSun, uDir; uniform float uT, uDark;
      vec2 rip(vec2 p, float t) { return vec2(cos(p.x * 1.9 + p.y * 0.7 + t * 1.7) + 0.7 * cos(p.x * -1.1 + p.y * 2.9 + t * 2.3) + 0.5 * cos(p.x * 5.3 + p.y * 3.1 - t * 3.1), cos(p.y * 2.3 - p.x * 0.6 + t * 1.3) + 0.6 * cos(p.y * 4.1 + p.x * 2.7 + t * 2.9)); }`)
      .replace('#include <opaque_fragment>', `
      vec3 e = normalize(cameraPosition - vQ); float d = length(cameraPosition - vQ); vec2 r = (rip(vQ.xz * 1.1, uT) * 0.6 + rip(vQ.zx * 0.23 + 3.0, uT * 0.6)) * 0.02 / (1.0 + d * 0.02); vec3 n = normalize(vec3(r.x, 1.0, r.y));
      float f = 0.02 + 0.98 * pow(1.0 - max(0.0, dot(e, n)), 5.0); vec3 q = reflect(-e, n); q.y = abs(q.y); vec3 sky = mix(uLow, uTop, smoothstep(0.02, 0.6, q.y));
      if (uDark > 0.0) outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.3, 0.6, 0.1))) * vec3(0.34, 0.32, 0.30), uDark);
      outgoingLight = mix(outgoingLight, sky, clamp(f * 1.05 + 0.05, 0.0, 1.0)) + uSun * pow(max(0.0, dot(q, uDir)), 420.0) * 1.6;
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'sokhteh-water-4'; return m;
}
function sheet(R, y, mat) { const T = ShapeUtils.triangulateShape(R.map((p) => new Vector2(p[0], p[1])), []), g = new BufferGeometry(), P = [], N = [], I = []; for (const p of R) { P.push(p[0], y, p[1]); N.push(0, 1, 0); } for (const [a, b, c] of T) { const s = (R[b][0] - R[a][0]) * (R[c][1] - R[a][1]) - (R[b][1] - R[a][1]) * (R[c][0] - R[a][0]); s < 0 ? I.push(a, b, c) : I.push(a, c, b); } g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); const m = new Mesh(g, mat); m.receiveShadow = false; return m; }
const wider = (R, m) => { const x = R.reduce((s, p) => s + p[0], 0) / R.length, z = R.reduce((s, p) => s + p[1], 0) / R.length; return R.map((p) => { const d = Math.hypot(p[0] - x, p[1] - z); return [p[0] + (p[0] - x) / d * m, p[1] + (p[1] - z) / d * m]; }); };
export function waters() {
  const g = new Group(), mat = waterMaterial(); g.name = 'waters'; g.add(sheet(wider(LAKE.ring, 14), LAKE.y, mat), sheet(wider(POND.ring, 14), POND.y, mat)); const L = RIVER.line, a = [], b = []; for (let i = 0; i < L.length; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / d * 90, nz = (q[0] - p[0]) / d * 90; a.push([L[i][0] + nx, L[i][1] + nz]); b.push([L[i][0] - nx, L[i][1] - nz]); }
  for (let i = 1; i < L.length; i++) g.add(sheet([a[i - 1], a[i], b[i], b[i - 1]], RIVER.y, mat)); g.add(sheet([[-1760, -1360], [-740, -1360], [-740, -180], [-1760, -180]], RIVER.y + 0.004, mat));
  g.add(sheet([[-14000, -52000], [-9000, -26000], [-15000, -9000], [-17000, 6000], [-30000, 9000], [-36000, -20000], [-30000, -50000]], 3.4, mat)); return g;
}
export function build() { const m = sheet(LAKE.ring.map(([x, z]) => [x + 25, z + 540]), 0, waterMaterial()); return m; }
