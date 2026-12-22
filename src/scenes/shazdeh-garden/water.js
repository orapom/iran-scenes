// The water of Shazdeh Garden (r01-r04, r14, r22, r54): the channel running down the axis from terrace to terrace in its
// stone rims (green over a dark floor, amber where the stone shows at its edges), the big pool (turquoise in its raised
// basin, a shallow ochre sheet round it), the pale green upper pool, the forecourt's cross channel, and the cascades:
// thin uneven streams over each lip with the dark brick showing between them, white where they land.
// The still water reflects the walls of trees either side and the strip of sky between them, by tracing the reflected ray
// in the shader (cheaper than a mirror render, and it reads the same from anywhere).
import { BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, Color, Vector3, DoubleSide, PlaneGeometry, CircleGeometry, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WALLS, WALL_H, NB, TOP, X, BIG, UP, COURT, bay } from './layout.js';
import { shared } from './context.js';

export const meta = {
  id: 'shazdeh-garden/water', name: { fa: 'جوی، آبشارها و حوض‌ها', en: 'Channel, cascades and pools' }, kind: 'water',
  place: 'shazdeh-garden', made: 'code', size: { w: 26, d: 312, h: 16 }, sources: ['places/shazdeh-garden/NOTES.md#plan'], budget: { tris: 4000 },
};

const surface = {
  vertexShader: /* glsl */`
    attribute vec4 aW; varying vec3 vW; varying vec4 vA;
    void main() { vA = aW; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tNoise; uniform float uTime, uNight, uLamp, uHazeK;
    uniform vec3 uSky1, uSky3, uSunDir, uSunCol, uLampCol, uHaze;
    varying vec3 vW; varying vec4 vA;   // vA: kind, the foot of the cascade that lands here, the jets' line, how many jets
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist; vec2 p = vW.xz; float kind = vA.x;
      float run = kind < 0.5 ? 1.0 : 0.0, ax = abs(p.x);
      vec4 a = texture2D(tNoise, p * vec2(0.21, 0.09) + vec2(0.0, uTime * (0.02 + 0.12 * run)));
      vec4 b = texture2D(tNoise, p * vec2(0.63, 0.31) + vec2(uTime * 0.015, uTime * (0.03 + 0.24 * run)));
      vec2 slope = (a.gb - 0.5) * 0.5 + (b.ba - 0.5) * 0.4 + (texture2D(tNoise, p * vec2(1.7, 1.1) + vec2(-uTime * 0.05, uTime * (0.04 + 0.4 * run))).ab - 0.5) * 0.5;
      float dz = p.y - vA.y, churn = exp(-max(dz, 0.0) * 0.55) * step(0.0, dz);
      slope *= 1.0 + churn * 2.2;
      float ring = 0.0;
      if (vA.w > 0.5) {
        float jx = vA.w > 1.5 ? p.x - clamp(floor(p.x / 3.5 + 0.5), -2.0, 2.0) * 3.5 : p.x;
        float rr = length(vec2(jx, p.y - vA.z)); ring = exp(-rr * 0.9);
        slope += normalize(vec2(jx, p.y - vA.z) + 1e-3) * sin(rr * 9.0 - uTime * 6.5) * ring * 0.55;
      }
      slope *= mix(1.0, 0.4, smoothstep(15.0, 110.0, dist));
      vec3 n = normalize(vec3(slope.x * 0.17, 1.0, slope.y * 0.26)), r = reflect(-v, n); r.y = abs(r.y);
      // the reflected ray against the trees: walls of leaves at |x| ~ 12, up to ~25 m, with a ragged top
      float wall = ax > 11.0 ? 19.0 : 11.8, tx = (wall - sign(r.x) * p.x) / max(abs(r.x), 1e-3), hy = r.y * tx;
      vec4 tn = texture2D(tNoise, vec2((p.y + r.z * tx) * 0.013, hy * 0.022));
      float tree = 1.0 - smoothstep(-13.0, 13.0, hy - 21.0 - 12.0 * (tn.g - 0.5));
      vec3 sky = mix(uSky3, uSky1, clamp(r.y * 1.6, 0.0, 1.0));
      vec3 leaf = mix(vec3(0.035, 0.055, 0.018), vec3(0.13, 0.19, 0.05), smoothstep(0.3, 0.75, tn.b * 0.6 + tn.r * 0.5)) * mix(1.0, 0.1, uNight);
      if (kind > 3.5) tree = 0.0;   // the oval pool before the gate: open sky over it
      sky = mix(sky, vec3(dot(sky, vec3(0.333))), uNight * 0.6) * mix(1.0, 0.7, uNight);
      vec3 refl = mix(sky, leaf, tree);
      float fres = 0.04 + 0.96 * pow(1.0 - max(0.02, dot(n, v)), 5.0);
      // what shows through: the channel's dark green over stone, amber at its edges; turquoise; ochre; pale green
      vec3 deep = kind < 0.5 ? mix(vec3(0.075, 0.105, 0.045), vec3(0.30, 0.20, 0.06), smoothstep(1.2, 1.95, ax + (a.r - 0.5) * 0.8))
        : kind < 1.5 ? vec3(0.13, 0.36, 0.31) : kind < 2.5 ? vec3(0.42, 0.235, 0.07) * (0.8 + 0.4 * b.r) : kind < 3.5 ? vec3(0.26, 0.34, 0.21) : vec3(0.17, 0.15, 0.075) * (0.7 + 0.6 * b.r);
      deep *= (0.75 + 0.5 * a.r) * mix(1.0, 0.05, uNight);
      vec3 col = mix(deep, refl, clamp(0.05 + fres * 0.95, 0.0, 1.0) * (kind > 1.5 && kind < 2.5 ? 0.62 : 1.0));   // the shallow sheet shows its floor
      // white water where the cascade lands, breaking up downstream, and round the jets
      float fn = texture2D(tNoise, p * vec2(1.9, 0.7) + vec2(0.0, uTime * 0.45)).a * 0.5 + texture2D(tNoise, p * vec2(3.7, 1.3) + vec2(0.3, uTime * 0.6)).b * 0.35 + b.g * 0.28;
      float foam = smoothstep(0.62, 0.95, fn + 0.62 * exp(-max(dz, 0.0) * 2.4) * step(0.0, dz) + 0.12 * churn) + smoothstep(0.75, 1.0, fn + ring * 0.42) * 0.6;
      col = mix(col, vec3(0.86, 0.9, 0.9) * mix(1.0, 0.12, uNight), clamp(foam, 0.0, 0.85));
      float sg = pow(max(0.0, dot(r, uSunDir)), 900.0); col += min(sg * 2.0, 0.8) * uSunCol * (1.0 - tree) * (1.0 - uNight);
      if (uLamp > 0.001) {
        float g = exp(-abs(dz - 0.4) * 0.7) * 1.1 * step(-0.5, dz) + (vA.w > 0.5 ? ring * 0.8 : 0.0);
        col += uLamp * uLampCol * (g * (0.10 + 0.7 * foam + 0.18 * a.r) + 0.02 * smoothstep(0.4, 0.8, b.r));
      }
      col = mix(col, uHaze, clamp(1.0 - exp(-pow(uHazeK * dist, 2.0)), 0.0, 0.9));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// the falling water: separate streams of uneven width, some places bare, breaking into drops lower down
const sheet = {
  vertexShader: /* glsl */`
    attribute float aSeed; varying vec2 vUv; varying vec3 vW; varying float vS;
    void main() { vUv = uv; vS = aSeed; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tNoise; uniform float uTime, uNight, uLamp, uHazeK; uniform vec3 uLampCol, uHaze, uSunCol;
    varying vec2 vUv; varying vec3 vW; varying float vS;
    void main() {
      float y = vUv.y, x = vW.x + vS * 7.3, fall = (1.0 - y) * (1.6 - y * 0.6);   // drawn out as it speeds up
      float dens = texture2D(tNoise, vec2(x * 0.11, vS + uTime * 0.013)).r;
      float s1 = texture2D(tNoise, vec2(x * 0.62 + 0.02 * sin(uTime * 0.7 + x), fall * 0.05 - uTime * 0.16 + vS)).g;
      float s2 = texture2D(tNoise, vec2(x * 1.7, fall * 0.11 - uTime * 0.42 + vS)).b;
      float s3 = texture2D(tNoise, vec2(x * 2.6 + 0.4, fall * 0.5 - uTime * 0.9)).a;
      float st = smoothstep(0.42, 0.68, s1 * 0.55 + s2 * 0.35 + dens * 0.28 - 0.08);
      float drops = smoothstep(0.5, 0.72, s3 * 0.6 + s2 * 0.5) * (1.0 - y);
      float foot = smoothstep(0.16, 0.0, y - 0.1 * (s2 - 0.5)), lip = smoothstep(0.9, 1.0, y);
      float al = clamp(0.10 + 0.55 * st + 0.35 * drops * st + 0.8 * foot + 0.25 * lip, 0.0, 0.93);
      vec3 c = mix(vec3(0.33, 0.37, 0.36), vec3(0.88, 0.91, 0.91), clamp(st * 0.55 + drops * 0.4 + foot, 0.0, 1.0)) * mix(1.0, 0.06, uNight);
      c += uLamp * uLampCol * (0.10 + 0.55 * st + 0.8 * foot) * (0.55 + 0.45 * (1.0 - y));
      float dist = length(cameraPosition - vW); c = mix(c, uHaze, clamp(1.0 - exp(-pow(uHazeK * dist, 2.0)), 0.0, 0.9));
      gl_FragColor = vec4(c, al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export const waterUniforms = (S) => ({
  tNoise: { value: S.noise }, uTime: { value: 0 }, uNight: { value: 0 }, uLamp: S.U.uLamp, uLampCol: S.U.uLampCol,
  uSky1: { value: S.env.sky1 }, uSky3: { value: S.env.sky3 }, uSunDir: { value: S.env.sunDir }, uSunCol: { value: S.env.sunCol }, uHaze: { value: S.env.haze }, uHazeK: { value: S.env.hazeK },
});

export function build(ctx) {
  const S = shared(ctx), group = new Group(), parts = [], FAR = -1e4;
  const quad = (xa, xb, za, zb, y, kind, foot = FAR, jet = FAR, jets = 0) => {
    const g = new PlaneGeometry(xb - xa, za - zb); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2);
    const n = g.attributes.position.count, w = new Float32Array(n * 4); for (let i = 0; i < n; i++) w.set([kind, foot, jet, jets], i * 4);
    g.setAttribute('aW', new Float32BufferAttribute(w, 4)); parts.push(g);
  };
  const w = X.water;
  quad(-11, 11, -6.9, -8.1, -0.06, 0);
  for (let k = 0; k <= NB; k++) {
    const y = k * WALL_H, [zf, zb] = bay(k), foot = k < NB ? WALLS[k] : COURT.z;
    if (k === 0) quad(-w, w, -8.1, zb, y - 0.06, 0, foot, -18, 1);
    else if (k === 1) {
      const o = BIG.out, yo = y - 0.02;
      quad(-w, w, zf, o.z0, yo, 2); quad(-o.hw, o.hw, o.z0, BIG.z0 + BIG.rim, yo, 2); quad(-o.hw, o.hw, BIG.z1 - BIG.rim, o.z1, yo, 2, foot);
      for (const s of [1, -1]) quad(...(s > 0 ? [BIG.hw + BIG.rim, o.hw] : [-o.hw, -BIG.hw - BIG.rim]), BIG.z0 + BIG.rim, BIG.z1 - BIG.rim, yo, 2);
      quad(-w, w, o.z1, zb, y - 0.04, 0, foot);
      quad(-BIG.hw, BIG.hw, BIG.z0, BIG.z1, y + 0.13, 1, FAR, (BIG.z0 + BIG.z1) / 2, 5);
    } else if (k === NB) {
      quad(-w, w, zf, UP.z0, y - 0.04, 2); quad(-UP.hw, UP.hw, UP.z0, UP.z1, y + 0.02, 3, FAR, (UP.z0 + UP.z1) / 2, 5); quad(-w, w, UP.z1, zb, y - 0.03, 0, foot);
    } else quad(-w, w, zf, zb, y - 0.06, 0, foot, (zf + zb) / 2, k % 2 ? 0 : 1);
  }
  quad(-w, w, COURT.z, -318.6, COURT.y - 0.05, 0);
  { const o = new CircleGeometry(1, 48); o.rotateX(-Math.PI / 2); o.scale(5.75, 1, 3.95); o.translate(0, -0.59, 33.2); const n = o.attributes.position.count, w = new Float32Array(n * 4); for (let i = 0; i < n; i++) w.set([4, FAR, 33.2, 1], i * 4); o.setAttribute('aW', new Float32BufferAttribute(w, 4)); parts.push(o); }   // the oval pool before the gate
  const sMat = new ShaderMaterial({ ...surface, uniforms: waterUniforms(S) });
  group.add(new Mesh(mergeGeometries(parts), sMat));

  // the cascades: a sheet bowed out from the lip as it falls
  const sheets = [];
  [...WALLS.map((z, i) => [z, i * WALL_H - 0.06, (i + 1) * WALL_H]), [COURT.z, TOP - 0.03, COURT.y]].forEach(([z, y0, y1], i) => {
    const pos = [], uv = [], sd = [], idx = [], rows = 6;
    for (let j = 0; j <= rows; j++) {
      const f = j / rows, yy = y1 - (y1 - y0) * f, zz = z + 0.03 + 0.2 * Math.sqrt(f);
      for (const [xx, u] of [[-w, 0], [w, 1]]) { pos.push(xx, yy, zz); uv.push(u, 1 - f); sd.push(i * 0.37 % 1); }
      if (j < rows) { const b = j * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aSeed', new Float32BufferAttribute(sd, 1)); g.setIndex(idx);
    sheets.push(g);
  });
  const cMat = new ShaderMaterial({ ...sheet, uniforms: waterUniforms(S), transparent: true, depthWrite: false, side: DoubleSide });
  const cas = new Mesh(mergeGeometries(sheets), cMat); cas.renderOrder = 2; group.add(cas);

  group.traverse((o) => { o.userData.noCollide = true; });
  group.userData.update = (t) => { sMat.uniforms.uTime.value = cMat.uniforms.uTime.value = t; };
  group.userData.applyColors = (col, night) => { for (const m of [sMat, cMat]) { m.uniforms.uNight.value = night; m.uniforms.uHazeK.value = S.env.hazeK; } };
  return group;
}
void Color; void Vector3;
