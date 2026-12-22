// The saffron crocus (Crocus sativus) at true size: six obovate tepals, three red stigmas, three yellow anthers, a pale
// tube out of the soil and a few thin leaves. Four levels of detail and several stages: bud, half open, open, spent (`open` below 0).
import { MeshStandardMaterial, MeshLambertMaterial, DoubleSide, Mesh, Group, Color } from 'three';
import { U, Geo, hash, smooth } from './shade.js';

export const meta = {
  id: 'saffron-fields/flower', name: { fa: 'گل زعفران', en: 'Saffron crocus' }, kind: 'plant', place: 'saffron-fields',
  made: 'code', size: { w: 0.07, d: 0.07, h: 0.11 }, sources: ['NOTES.md'], budget: { tris: 1900 },
};
const lin = (h) => { const c = new Color(h); return [c.r, c.g, c.b]; };
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const THROAT = lin('#3c1572'), MID = lin('#5b38b4'), TIP = lin('#8a6cd6'), DRY = lin('#5d4468'), TUBE = lin('#e2d2e6'), TUBE2 = lin('#6e3f7c'), RED = lin('#c01208'), REDTIP = lin('#e63a12'), YEL = lin('#ffb70f');
const LEAF = lin('#5d8a34'), LEAF0 = lin('#c9cfae');
const TAU = Math.PI * 2;

// one flower; open 0 (bud) .. 1 (wide), -1 spent: limp, twisted together and dull; lod 0 near, 1 middle, 2 far, 3 farthest (12 triangles)
export function flowerGeometry(open, seed, lod) {
  const old = open < 0 ? 1 : 0; if (old) open = 0.22;
  const g = new Geo(), r = (k) => hash(seed, k, 91), H = 0.022 + 0.022 * r(1);   // the throat's height over the soil
  const nu = [7, 4, 2, 1][lod], nv = [7, 4, 2, 1][lod], out = Math.floor(r(2) * 6);   // `out`: the tepal that leans right out
  for (let k = 0; k < 6; k++) {
    const inner = k % 2, az = (k / 6) * TAU + (r(10 + k) - 0.5) * 0.34;
    const L = (inner ? 0.042 : 0.047) * (0.86 + 0.26 * r(20 + k)) * (1 - 0.18 * old), W = (inner ? 0.0126 : 0.0146) * (0.86 + 0.28 * r(30 + k)) * (1 - 0.35 * old);
    const o = Math.max(0, open + (r(40 + k) - 0.5) * 0.42 * open + (k === out && open > 0.5 ? 0.42 : 0)), a0 = 0.2 + 0.85 * o, a1 = -0.2 + 0.7 * o + (inner ? -0.1 : 0.08);
    const ca = Math.cos(az), sa = Math.sin(az), path = [[0.0022, 0]], N = 26;   // the midrib: radius, height
    for (let i = 1; i <= N; i++) { const v = i / N, a = a0 + (a1 - a0) * v ** 0.8 + (v > 0.7 ? (v - 0.7) ** 2 * 7 * o * (0.4 + r(65 + k)) : 0), q = path[i - 1]; path.push([q[0] + Math.sin(a) * L / N, q[1] + Math.cos(a) * L / N]); }
    const twist = (r(50 + k) - 0.5) * (0.5 + 1.6 * old), wave = r(60 + k) * 6, side = r(55 + k) - 0.5, soft = 0.5 + 1.1 * r(57 + k) + 1.5 * old;   // soft: how far this tepal's rim waves
    const rim = (e, v) => 1 + (0.075 * Math.sin(v * 9 + wave * 3 + e * 2.1) + 0.045 * Math.sin(v * 21 + wave * 5 - e * 1.7)) * smooth(0.15, 0.6, v) * (lod < 2 ? 1 : 0);   // an outline of its own on each side
    g.grid(nu, nv, (uu, vv) => {
      // the grid's last row is itself the rounded end with its slight point, so few triangles still make a round tepal
      const u = uu * 2 - 1, au = Math.abs(u), v = vv * (1 - (lod === 3 ? 0.14 : 0.27) * au ** 2.3 - 0.015 * au), f = v * N, i = Math.min(N - 1, Math.floor(f)), t = f - i, A = path[i], B = path[i + 1];
      const w = W * (0.2 + 0.8 * smooth(-0.1, 0.68, vv)) * (1 - 0.2 * smooth(0.72, 1, vv));   // obovate: widest past the middle
      const x = u * w * (1 + au * (rim(Math.sign(u), v) - 1)), ra = A[0] + (B[0] - A[0]) * t, cup = x * x / (2 * (ra + 0.0045)) * (1.25 - 0.5 * v) * (1 - 0.35 * Math.min(1, o) * v),   // across, it follows the round of the cup: no fold down the middle
         roll = au ** 3 * smooth(0.35, 0.9, v) * 0.0022 * Math.min(1, o + 0.2);   // edges curl in low down and roll out near the end
      const wv = soft * v * (Math.sin(v * 8 + wave + u * 2.6) * 0.0014 * u * u + Math.sin(v * 17 + wave * 2 + u * 4) * 0.0009 * au ** 3 + Math.sin(u * 4.5 + wave * 4) * 0.0006);
      const rad = Math.max(0.0006, ra - cup + roll + wv + (inner ? -0.0004 - 0.0022 * v : 0.0007)), y = A[1] + (B[1] - A[1]) * t + twist * x * v + cup * 0.5 * o - roll * 0.6 * o + wv * 0.6, xx = x + side * 0.008 * v * v;
      return { p: [ca * rad - sa * xx, H + y, sa * rad + ca * xx], c: mix(v < 0.38 ? mix(THROAT, MID, smooth(0.04, 0.38, v)) : mix(MID, TIP, (v - 0.38) / 0.62), DRY, old * (0.45 + 0.4 * v)), a: [u, v, 1] };
    });
  }
  if (lod === 3) return g.done();
  if (lod === 2) {   // far: the red as one small tuft
    if (open > 0.3) g.grid(1, 1, (u, v) => ({ p: [(u - 0.5) * 0.005 + (v - 0.5) * 0.012, H + 0.02 + v * 0.018, 0.002], c: RED }));
    if (r(95) < 0.7) for (let k = 0; k < 3; k++) { const b = r(100 + k) * TAU, l = 0.035 + 0.035 * r(110 + k); g.grid(1, 1, (u, v) => ({ p: [Math.cos(b) * (0.004 + 0.022 * v) + (u - 0.5) * 0.003 * (1 - v), -0.003 + l * v, Math.sin(b) * (0.004 + 0.022 * v)], c: LEAF })); }
    return g.done();
  }
  const sides = lod ? 3 : 4, seg = lod ? 3 : 5;
  g.tube([[0, -0.012, 0, 0.0021], [0, H * 0.55, 0, 0.0021], [0, H + 0.003, 0, 0.0034]], lod ? 4 : 8, (v) => mix(TUBE, TUBE2, smooth(0.1, 0.75, v) * (0.35 + 0.65 * r(97))));
  for (let k = 0; k < 3; k++) {
    // stigma: thin from the throat, then out between two tepals, curling and widening only at the end to a trumpet
    let az = (k / 3) * TAU + 0.52 + (r(70 + k) - 0.5) * 0.7, d = 0.0008, y = H + 0.01; const L = 0.03 + 0.01 * r(75 + k), lean = (0.12 + 1.5 * Math.min(1, open)) * (0.6 + 0.7 * r(80 + k)), curl = (r(85 + k) - 0.5) * 1.5, pts = [];
    let px = Math.cos(az) * d, pz = Math.sin(az) * d;
    for (let i = 0; i <= seg; i++) { const v = i / seg, a = 0.08 + lean * v ** 1.1 + curl * 0.5 * v * v; pts.push([px, y, pz, v > 0.99 ? 0.0014 : 0.0005 + 0.0007 * v ** 2]); az += curl / seg; px += Math.cos(az) * Math.sin(a) * L / seg; pz += Math.sin(az) * Math.sin(a) * L / seg; y += Math.cos(a) * L / seg; }
    g.tube(pts, sides, (v) => mix(RED, REDTIP, v ** 3));
    // stamen: a short thread and a long, fat yellow anther
    const b = (k / 3) * TAU + 0.52 + TAU / 6, x = Math.cos(b), z = Math.sin(b), s = 0.003 + 0.0045 * Math.min(1, open);
    g.tube([[x * 0.0015, H, z * 0.0015, 0.0005], [x * s, H + 0.009, z * s, 0.0006], [x * s * 1.1, H + 0.0105, z * s * 1.1, 0.0019], [x * s * 1.6, H + 0.021, z * s * 1.6, 0.0018], [x * s * 1.8, H + 0.0245, z * s * 1.8, 0.0003]], sides, (v) => (v < 0.3 ? mix(TUBE, YEL, 0.4) : YEL));
  }
  const nl = Math.floor(1 + r(90) * 4);   // leaves of its own: 1-4 (the tufts are leaves.js), thin, up to the flower's height, a white line along each
  for (let k = 0; k < nl; k++) {
    const az = r(100 + k) * TAU, L = 0.035 + 0.055 * r(110 + k), bend = 0.15 + 0.7 * r(120 + k) ** 2, ca = Math.cos(az), sa = Math.sin(az), fa = az + (r(130 + k) - 0.5) * 2, cf = Math.cos(fa), sf = Math.sin(fa);
    g.grid(lod ? 1 : 2, lod ? 3 : 6, (uu, v) => {
      const u = uu * 2 - 1, w = 0.0012 * (1 - v ** 4) * u, d = 0.004 + L * bend * v * v * 0.8;
      return { p: [ca * d - sf * w, -0.003 + L * v * (1 - 0.25 * bend * v), sa * d + cf * w], c: mix(LEAF0, LEAF, smooth(0, 0.35, v)), a: [u, v, -1] };
    });
  }
  return g.done();
}

// [openness, seed]: the variants the field is planted with
export const VARIANTS = [[0.03, 3], [0.3, 11], [0.55, 23], [0.76, 83], [0.88, 37], [1.02, 41], [1.2, 59], [-1, 71]];

// far: without the veins and threads, which nobody sees from more than 4.6 m
export function flowerMaterial(far = false) {
  const m = far ? new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }) : new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.86, metalness: 0 });   // earth and far petals have no shine: the plain matt model does
  m.name = 'saffron-flower' + (far ? '-far' : ''); if (far) m.defines = { ...m.defines, FAR: '' };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPart; varying vec3 vPart;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart = aPart;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPart; uniform vec3 uSun, uSunCol; uniform float uNight;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float pet = max(vPart.z, 0.0), leaf = max(-vPart.z, 0.0), up = vPart.x, vp = vPart.y;
        #ifdef FAR
        float vein = 0.0, streak = 0.0;
        #else
        // fine veins that leave the base together and fork on the way out
        float bend = sin(vp * 9.0 + up * 6.0) * 0.12 + sin(vp * 23.0 + up * 17.0) * 0.05;
        float fan = up * (1.0 - 0.25 * vp), q1 = fan * 8.0 + bend, q2 = fan * 19.0 + bend * 2.0 + 0.5;
        float v1 = smoothstep(0.80, 1.0, abs(cos(q1 * 1.5708))) * (1.0 - smoothstep(0.3, 1.0, fwidth(q1)));
        float v2 = smoothstep(0.80, 1.0, abs(cos(q2 * 1.5708))) * (1.0 - smoothstep(0.3, 1.0, fwidth(q2))) * smoothstep(0.3, 0.6, vp);
        float vein = max(v1 * (1.0 - 0.5 * vp) * (0.35 + 0.65 * fract(sin(floor(q1 * 0.5 + 0.5) * 12.99) * 43.7)), v2 * (1.0 - 0.4 * vp) * fract(sin(floor(q2 * 0.5 + 0.5) * 78.23) * 43.7));   // no two alike
        float streak = (0.5 + 0.5 * sin(fan * 11.0 + vp * 1.5 + 2.0 * sin(fan * 4.0 + 1.0))) * (0.5 + 0.5 * sin(fan * 27.0 - vp * 2.0)) * (1.0 - smoothstep(0.05, 0.25, fwidth(up)));
        #endif
        float inside = gl_FrontFacing ? 1.0 : 0.0;
        vec3 petal = diffuseColor.rgb * mix(vec3(1.14, 1.12, 1.06), mix(vec3(0.72, 0.60, 0.84), vec3(1.0), smoothstep(0.1, 0.8, vp)), inside);
        petal = mix(petal, petal * vec3(0.50, 0.30, 0.60), vein * 0.8);
        petal *= mix(vec3(1.0), vec3(1.10, 1.14, 1.05), streak * vp) * mix(vec3(0.93, 0.88, 0.95), vec3(1.0), smoothstep(0.0, 0.35, abs(up)));   // light streaks between the veins
        float hem = smoothstep(0.55, 1.0, max(abs(up) + 0.06 * sin(vp * 19.0 + up * 3.0), vp + 0.05 * sin(up * 11.0))); petal = mix(petal, petal * 1.12 + vec3(0.06, 0.05, 0.075), hem * 0.75);   // thin pale edge, uneven
        petal *= mix(0.58, 1.0, smoothstep(0.02, 0.6, vp));   // deep between the flowers of a clump it is dark
        #ifdef FAR
        petal *= vec3(0.84, 0.82, 0.96);
        #endif
        diffuseColor.rgb = mix(diffuseColor.rgb, petal, pet);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.80, 0.62), leaf * mix(1.0 - smoothstep(0.12, 0.3, abs(up)), 0.12, smoothstep(0.25, 0.8, fwidth(up))) * 0.7);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.455, 0.53) * (0.34 + 2.1 * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))), 0.88 * uNight);   // little colour by moonlight`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #ifndef FAR
        {   // the skin between the veins stands up a little, so light runs along the tepal in soft threads
          vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition), gu = px * dFdy(vPart.x) - py * dFdx(vPart.x); float l = dot(gu, gu), w = max(vPart.z, 0.0) * (1.0 - smoothstep(0.04, 0.16, fwidth(vPart.x)));
          if (w > 0.0 && l > 0.0) { float f = vPart.x * (1.0 - 0.25 * vPart.y); vec3 g = px * dFdy(vPart.y) - py * dFdx(vPart.y); g -= normal * dot(g, normal); normal = normalize(normal + normalize(g + 1e-9) * w * (0.13 * cos(f * 25.0 + sin(vPart.y * 7.0) * 0.8) + 0.07 * cos(f * 57.0 + vPart.y * 3.0))); }
        }
        #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 sv = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
        float thru = max(dot(-normal, sv) * 0.85 + 0.15, 0.0) * max(pet, 0.4), thin = pet > 0.5 ? 0.45 + 0.55 * vp : 1.0;
        reflectedLight.directDiffuse += uSunCol * mix(diffuseColor.rgb, vec3(0.42, 0.30, 0.95), 0.40 * pet * (1.0 - uNight)) * thru * thin * mix(mix(vec3(0.27, 0.29, 0.36), vec3(0.30, 0.31, 0.38), pet), vec3(0.34), uNight);
        float edge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0) * pet;
        reflectedLight.directDiffuse += uSunCol * uNight * vec3(0.10, 0.104, 0.115) * (edge + 0.5 * smoothstep(0.8, 1.0, max(abs(up), vp)) * pet)   // moonlit rim
          + uSunCol * (1.0 - uNight) * vec3(0.07, 0.06, 0.09) * pet * (0.25 + thru) * hem;   // and by day the rim, where the tepal is thinnest, lit through`);
  };
  return m;
}

export function build() {
  const g = new Group(), mat = flowerMaterial();
  VARIANTS.forEach(([o, s], i) => { const m = new Mesh(flowerGeometry(o, s, 0), mat); m.position.x = (i - 2.5) * 0.09; g.add(m); });
  return g;
}
