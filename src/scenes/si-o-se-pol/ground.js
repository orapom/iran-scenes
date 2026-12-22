// What one walks on: the deck's grey road between its raised stone walks and gutters (r22, r44), the approaches, the quays, the
// promenades with crazy paving, and the grass behind them. One material; `kind` picks the surface: 0 road, 1 stone slabs, 2 crazy
// paving, 3 grass and earth. Patches are quads [x, y, z] in the bridge's frame.
import { MeshStandardMaterial, Mesh, Group, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { FLOOR, W, MID, BACK_D, LENGTH, STAIR_PIER } from './kit.js';
import { shared } from './context.js';
export const meta = {
  id: 'si-o-se-pol/ground', name: { fa: 'گذر پل، اسکله‌ها و پیاده‌روها', en: 'The deck, quays and promenades' }, kind: 'terrain', place: 'si-o-se-pol', made: 'code',
  size: { w: 1800, d: 1800, h: 6.1 }, sources: ['places/si-o-se-pol/NOTES.md#deck-and-banks'], budget: { tris: 2000 },
};
export const ROAD = FLOOR - 0.14, WALK_IN = BACK_D + 1.22, BANK = 1.9, QUAY = 0.66;
export const NEAR = 18, FAR = -LENGTH - 13;           // the two banks' edges: south (x > 18) and north
export const RAMP = 38;                               // the approaches come down to the promenade over this length

class Quads {
  constructor() { this.p = []; this.k = []; }
  quad(a, b, c, d, kind, glow = 0) { for (const q of [a, b, c, a, c, d]) { this.p.push(...q); this.k.push(kind, typeof glow === 'function' ? glow(q) : glow); } }
  flat(x0, x1, z0, z1, y, kind, glow) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], kind, glow); }
  box(x0, x1, y0, y1, z0, z1, kind) {
    this.flat(x0, x1, z0, z1, y1, kind);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], kind); this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], kind);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], kind); this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], kind);
  }
  mesh(m) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('surf', new Float32BufferAttribute(this.k, 2)); g.computeVertexNormals(); const o = new Mesh(g, m); o.receiveShadow = true; return o; }
}
export function groundMaterial(tex, U) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { tNoise: { value: tex.noise } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 surf; varying vec2 vSurf; varying vec3 vLp; varying vec3 vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf; vLp = position; vLn = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tNoise; uniform float uLamp; uniform vec3 uLampCol; varying vec2 vSurf; varying vec3 vLp; varying vec3 vLn; float gRough;
      float gh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
      .replace('#include <map_fragment>', `{
        vec3 an = abs(vLn); vec2 uv = an.y > 0.5 ? vLp.xz : (an.x > 0.5 ? vLp.zy : vLp.xy); vec3 c; gRough = 0.92;
        float fw = max(length(dFdx(vLp)), length(dFdy(vLp)));
        float a = texture2D(tNoise, uv * 0.031).r, b = texture2D(tNoise, uv * 0.37).g, d = texture2D(tNoise, uv * 2.9).a;
        if (vSurf.x < 0.5) {        // the road: worn grey-brown concrete with cracks and patches
          c = vec3(0.43, 0.425, 0.42) * (0.82 + 0.3 * a) * (0.92 + 0.16 * d) * (0.94 + 0.12 * b);
          float cr = abs(texture2D(tNoise, uv * vec2(0.11, 0.17)).b - 0.5); c *= 1.0 - 0.25 * (1.0 - smoothstep(0.0, 0.006 + fw * 0.1, cr)) * (1.0 - smoothstep(0.02, 0.1, fw));
          gRough = 0.8;
        } else if (vSurf.x < 1.5) { // stone slabs in rows
          vec2 s = uv / vec2(0.95, 0.6); float r = floor(s.y); s.x += gh(vec2(r, 2.0)) * 3.0; vec2 id = floor(s), f = fract(s) * vec2(0.95, 0.6);
          float e = min(min(f.x, 0.95 - f.x), min(f.y, 0.6 - f.y));
          c = vec3(0.6, 0.57, 0.52) * (0.82 + 0.26 * gh(id)) * (0.86 + 0.24 * d) * (0.85 + 0.3 * a); c *= mix(0.62, 1.0, smoothstep(0.0, 0.014 + fw, e)); gRough = 0.72;
        } else if (vSurf.x < 2.5) { // crazy paving: irregular flags (r45)
          vec2 s = uv / 0.85, ip = floor(s), fp = fract(s); float m1 = 9.0, m2 = 9.0; vec2 cell = ip;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = vec2(gh(ip + g), gh(ip + g + 17.3)); float q = length(g + o - fp); if (q < m1) { m2 = m1; m1 = q; cell = ip + g; } else if (q < m2) m2 = q; }
          c = mix(vec3(0.6, 0.54, 0.46), vec3(0.6, 0.5, 0.44), step(0.72, gh(cell + 3.1))) * (0.8 + 0.3 * gh(cell)) * (0.88 + 0.2 * d); c = mix(vec3(0.42, 0.4, 0.36), c, smoothstep(0.02, 0.06 + fw, m2 - m1));
        } else {                    // clipped grass going bare at the edges
          c = mix(vec3(0.3, 0.37, 0.17), vec3(0.5, 0.44, 0.33), smoothstep(0.55, 0.75, a + 0.25 * (b - 0.5))) * (0.75 + 0.45 * d);
        }
        if (an.y < 0.5) c *= 0.7 + 0.3 * smoothstep(-0.1, 0.9, vLp.y);
        diffuseColor.rgb *= pow(c, vec3(2.2)); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLampCol * (vSurf.y + 0.03) * uLamp;');
  };
  m.customProgramCacheKey = () => 'sosp-ground';
  return m;
}
const spill = (q) => 0.16 + 0.5 * Math.max(0, Math.min(1, (Math.abs(q[2] - MID) - 2.4) / 1.8));

export function build(ctx) {
  const S = shared(ctx), Q = new Quads(), E = -LENGTH, sc = S.L.piers[STAIR_PIER].c;
  const x0 = E - 13, x1 = 20;
  for (const g of [1, -1]) {
    const z = (v) => MID + g * v, inn = -MID - WALK_IN, out = -MID - BACK_D + 0.02;     // distances from the axis
    Q.flat(E, 0, Math.min(z(inn), z(out)), Math.max(z(inn), z(out)), FLOOR, 1, spill);
    Q.quad([E, ROAD - 0.05, z(inn)], [0, ROAD - 0.05, z(inn)], [0, FLOOR, z(inn)], [E, FLOOR, z(inn)], 1);
    Q.flat(x0, x1, Math.min(z(inn), z(inn - 0.3)), Math.max(z(inn), z(inn - 0.3)), ROAD - 0.05, 1);
    Q.flat(x0, x1, Math.min(z(inn - 0.3), z(0)), Math.max(z(inn - 0.3), z(0)), ROAD, 0, spill);
    // the wings past the end drums, with a low parapet
    for (const [a, b] of [[x0, E], [0, x1]]) { Q.flat(a, b, Math.min(z(inn), z(-MID)), Math.max(z(inn), z(-MID)), ROAD + 0.02, 1); Q.box(a, b, ROAD, FLOOR + 0.75, Math.min(z(-MID - 0.4), z(-MID)), Math.max(z(-MID - 0.4), z(-MID)), 1); }
  }
  // the approaches come down to the promenades
  for (const [a, b] of [[x1, x1 + RAMP], [x0, x0 - RAMP]]) {
    const dn = b > a ? 1 : -1, P = [[a, ROAD, 0], [a, ROAD, -W], [b, BANK, -W], [b, BANK, 0]]; Q.quad(...(dn > 0 ? P : [...P].reverse()), 0);
    for (const z of [0, -W]) Q.quad([a, -0.5, z], [b, -0.5, z], [b, BANK, z], [a, ROAD, z], 1);
  }
  for (const [edge, dir] of [[NEAR, 1], [FAR, -1]]) {
    const X = (d) => edge + dir * d, f = (a, b, z0, z1, y, k, w) => Q.flat(Math.min(X(a), X(b)), Math.max(X(a), X(b)), z0, z1, y, k, w);
    const zs = [[0, 900], [-900, -W]];
    for (const [z0, z1] of zs) {
      Q.quad([edge, -1.6, z0], [edge, -1.6, z1], [edge, BANK, z1], [edge, BANK, z0], 1);
      f(0, 1.1, z0, z1, BANK, 1); f(1.1, 9, z0, z1, BANK, 2); f(9, 34, z0, z1, BANK - 0.01, 3); f(34, 41, z0, z1, BANK, 0); f(41, 900, z0, z1, BANK - 0.02, 3);
    }
    f(RAMP + (dir > 0 ? 2 : 0), 900, -W, 0, BANK, 0);
  }
  // the quays at the foot of the bridge, and the flights up to the promenade
  for (const [x0q, x1q, z0, z1] of QUAYS) Q.box(x0q, x1q, -1.6, QUAY, z0, z1, 2);
  for (const [xs, dir, zc] of FLIGHTS) for (let k = 0; k < 8; k++) Q.box(Math.min(xs + dir * k * 0.32, xs + dir * 2.56), Math.max(xs + dir * k * 0.32, xs + dir * 2.56), QUAY, QUAY + (BANK - QUAY) * (k + 1) / 8, zc - 2.2, zc + 2.2, 1);
  const g = new Group(); g.add(Q.mesh(groundMaterial(S.tex, S.U))); return g;
}
export const QUAYS = [[2, NEAR, -W - 34, -W], [3, NEAR, 0, 17.5], [FAR, -LENGTH - 2, -W - 34, -W], [FAR, -LENGTH - 2, 0, 24]];
export const FLIGHTS = [[NEAR - 2.56, 1, -W - 14], [NEAR - 2.56, 1, 12], [FAR + 2.56, -1, -W - 14], [FAR + 2.56, -1, 12]];
