// The saffron crocus (Crocus sativus) at true size: six obovate tepals, three red stigmas, three yellow anthers, a pale
// tube out of the soil and a few thin leaves. Four levels of detail and several stages (bud, half open, open).
import { MeshStandardMaterial, DoubleSide, Mesh, Group, Color } from 'three';
import { U, Geo, hash, smooth } from './shade.js';

export const meta = {
  id: 'saffron-fields/flower', name: { fa: 'گل زعفران', en: 'Saffron crocus' }, kind: 'plant', place: 'saffron-fields',
  made: 'code', size: { w: 0.07, d: 0.07, h: 0.11 }, sources: ['NOTES.md'], budget: { tris: 1900 },
};
const lin = (h) => { const c = new Color(h); return [c.r, c.g, c.b]; };
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const THROAT = lin('#3f2a96'), MID = lin('#7355c8'), TIP = lin('#b096e8'), TUBE = lin('#e4d9ea'), RED = lin('#c01208'), REDTIP = lin('#e63a12'), YEL = lin('#e9b21a');
const LEAF = lin('#4c6b2c'), LEAF0 = lin('#c9cfae');
const TAU = Math.PI * 2;

// one flower; open 0 (bud) .. 1 (wide), lod 0 near, 1 middle, 2 far, 3 farthest (12 triangles)
export function flowerGeometry(open, seed, lod) {
  const g = new Geo(), r = (k) => hash(seed, k, 91), H = 0.022 + 0.022 * r(1);   // the throat's height over the soil
  const nu = [4, 2, 1, 1][lod], nv = [9, 4, 2, 1][lod];
  for (let k = 0; k < 6; k++) {
    const inner = k % 2, az = (k / 6) * TAU + (r(10 + k) - 0.5) * 0.22;
    const L = (inner ? 0.043 : 0.047) * (0.93 + 0.14 * r(20 + k)), W = (inner ? 0.0102 : 0.0112) * (0.92 + 0.16 * r(30 + k));
    const o = Math.max(0, open + (r(40 + k) - 0.5) * 0.22 * open), a0 = 0.12 + 0.72 * o, a1 = -0.12 + 0.72 * o + (inner ? -0.1 : 0.08);
    const ca = Math.cos(az), sa = Math.sin(az), path = [[0.0022, 0]], N = 26;   // the midrib: radius, height
    for (let i = 1; i <= N; i++) { const v = i / N, a = a0 + (a1 - a0) * v ** 1.3 + (v > 0.85 ? (v - 0.85) * 1.6 * o : 0), q = path[i - 1]; path.push([q[0] + Math.sin(a) * L / N, q[1] + Math.cos(a) * L / N]); }
    const twist = (r(50 + k) - 0.5) * 0.3, wave = r(60 + k) * 6;
    g.grid(nu, nv, (uu, vv) => {
      const v = lod === 3 ? vv * 0.8 : vv, u = uu * 2 - 1, f = v * N, i = Math.min(N - 1, Math.floor(f)), t = f - i, A = path[i], B = path[i + 1];
      const w = W * (0.2 + 0.8 * smooth(0, 0.58, v)) * (v > 0.58 ? Math.sqrt(Math.max(0, 1 - ((v - 0.58) / 0.42) ** 2.3)) : 1);
      const x = u * w, cup = (1.5 - 0.95 * o) * x * x / 0.013 * (1 - 0.4 * v);           // edges curl towards the middle
      const rad = Math.max(0.0006, A[0] + (B[0] - A[0]) * t - cup + (inner ? -0.0007 : 0.0006)), y = A[1] + (B[1] - A[1]) * t + twist * x * v + Math.sin(v * 9 + wave + u * 2) * 0.0006 * u * u * v + cup * 0.5 * o;
      return { p: [ca * rad - sa * x, H + y, sa * rad + ca * x], c: v < 0.4 ? mix(THROAT, MID, v / 0.4) : mix(MID, TIP, (v - 0.4) / 0.6), a: [u, v, 1] };
    });
  }
  if (lod === 3) return g.done();
  if (lod === 2) {   // far: the red as one small tuft
    if (open > 0.3) g.grid(1, 1, (u, v) => ({ p: [(u - 0.5) * 0.012, H + 0.022 + v * 0.016, 0.002], c: RED }));
    return g.done();
  }
  const sides = lod ? 3 : 5, seg = lod ? 3 : 6;
  g.tube([[0, -0.012, 0, 0.0016], [0, H * 0.6, 0, 0.0017], [0, H + 0.002, 0, 0.0026]], lod ? 4 : 8, (v) => mix(TUBE, THROAT, v * v * 0.6));
  for (let k = 0; k < 3; k++) {
    // stigma: from the throat up, then out and over between two tepals, widening to a trumpet
    const az = (k / 3) * TAU + 0.52 + (r(70 + k) - 0.5) * 0.5, L = 0.029 + 0.007 * r(75 + k), lean = (0.15 + 1.45 * open) * (0.75 + 0.5 * r(80 + k)), pts = [];
    let d = 0.0008, y = H + 0.012; for (let i = 0; i <= seg; i++) { const v = i / seg, a = 0.08 + lean * v ** 1.25; pts.push([Math.cos(az) * d, y, Math.sin(az) * d, 0.0007 + 0.0014 * v ** 2.2]); d += Math.sin(a) * L / seg; y += Math.cos(a) * L / seg; }
    g.tube(pts, sides, (v) => mix(RED, REDTIP, v ** 3));
    // stamen
    const b = az + TAU / 6, x = Math.cos(b), z = Math.sin(b), s = 0.003 + 0.004 * open;
    g.tube([[x * 0.0015, H, z * 0.0015, 0.0004], [x * s, H + 0.011, z * s, 0.0005], [x * s * 1.1, H + 0.0125, z * s * 1.1, 0.0012], [x * s * 1.5, H + 0.021, z * s * 1.5, 0.0011], [x * s * 1.6, H + 0.0235, z * s * 1.6, 0.0002]], sides, (v) => (v < 0.3 ? mix(TUBE, YEL, 0.4) : YEL));
  }
  const nl = Math.floor(2 + r(90) * 4.4);   // leaves: 2-6, short at flowering
  for (let k = 0; k < nl; k++) {
    const az = r(100 + k) * TAU, L = 0.03 + 0.06 * r(110 + k), bend = 0.25 + 0.7 * r(120 + k), ca = Math.cos(az), sa = Math.sin(az);
    g.grid(lod ? 1 : 2, lod ? 3 : 7, (uu, v) => {
      const w = 0.0008 * (1 - v ** 5) * (uu * 2 - 1), d = 0.004 + L * bend * v * v * 0.8;
      return { p: [ca * d - sa * w, -0.003 + L * v * (1 - 0.25 * bend * v), sa * d + ca * w - (uu === 0.5 ? 0.0003 : 0)], c: mix(LEAF0, LEAF, smooth(0, 0.3, v)) };
    });
  }
  return g.done();
}

// [openness, seed]: the variants the field is planted with
export const VARIANTS = [[0.02, 3], [0.38, 11], [0.6, 23], [0.75, 37], [0.9, 41], [1.0, 59]];

export function flowerMaterial() {
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.62, metalness: 0 });
  m.name = 'saffron-flower';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPart; varying vec3 vPart;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart = aPart;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPart; uniform vec3 uSun, uSunCol; uniform float uNight;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float pet = vPart.z, uq = vPart.x * 11.0 + sin(vPart.y * 7.0 + vPart.x * 5.0) * 0.35;
        float vein = smoothstep(0.62, 1.0, abs(cos(uq * 1.5708))) * (1.0 - smoothstep(0.35, 1.1, fwidth(uq)));
        vein *= (1.0 - 0.7 * vPart.y) * (1.0 - smoothstep(0.75, 1.0, abs(vPart.x)));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.26, 0.55), vein * pet * 0.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.27, 0.34) * (0.35 + 1.5 * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))), 0.8 * uNight);   // little colour by moonlight`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 sv = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
        float thru = max(dot(-normal, sv), 0.0) * pet;
        reflectedLight.directDiffuse += uSunCol * diffuseColor.rgb * thru * vec3(0.27, 0.27, 0.30);`);
  };
  return m;
}

export function build() {
  const g = new Group(), mat = flowerMaterial();
  VARIANTS.forEach(([o, s], i) => { const m = new Mesh(flowerGeometry(o, s, 0), mat); m.position.x = (i - 2.5) * 0.09; g.add(m); });
  return g;
}
