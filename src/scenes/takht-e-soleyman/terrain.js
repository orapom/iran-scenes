// The ground: the travertine platform round the lake (trodden rose-brown earth, patches of dry grass), the brink outside
// the ring wall, the valley's fields, the steppe hills and the far ranges, all from the elevation data (geo.js). One
// mesh in rings round the lake, finer near the viewpoint and in the directions the view looks.
import { Mesh, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, MeshStandardMaterial } from 'three';
import { simplex2, fbm2, smooth } from './noise.js';
import { groundY, lakeR, lakeD, ringE, channelD, toUV } from './geo.js';
import { addUniforms, hazeFrag, HEAD } from './shade.js';
import { shared } from './context.js';

export const meta = { id: 'takht-e-soleyman/terrain', name: { fa: 'زمین و کوه‌های پیرامون', en: 'Platform, valley and hills' }, kind: 'terrain', place: 'takht-e-soleyman', made: 'code',
  size: { w: 48649, d: 48668, h: 1525 }, sources: ['places/takht-e-soleyman/NOTES.md#the-land', 'SRTM 1 arc-second'], budget: { tris: 170000 } };

const n1 = simplex2(701), n2 = simplex2(702), n3 = simplex2(703), n4 = simplex2(704);
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };

// the ground's colour at a site point (sRGB; the shader adds the fine detail)
export function groundColour(x, z, y, slope) {
  const d = lakeD(x, z), e = ringE(x, z), r = Math.hypot(x, z);
  const a = fbm2(n1, x * 0.02, z * 0.02, 3), b = fbm2(n2, x * 0.08, z * 0.08, 2);
  if (e < 1.15) {
    // the platform: rose-brown earth, trodden pale round the lake, dry grass and low herbs away from the paths
    let c = mix3([0.585, 0.50, 0.41], [0.65, 0.57, 0.47], smooth(-0.3, 0.4, b));
    const [u, v] = toUV(x, z), halls = u > -62 && u < 64 && v > -88 && v < 30;
    const grass = smooth(0.0, 0.45, a + 0.4 * b) * smooth(9, 26, d) * (halls ? 0.55 : 1);
    c = mix3(c, mix3([0.55, 0.495, 0.32], [0.455, 0.455, 0.275], smooth(-0.1, 0.5, b + 0.4 * a)), grass * 0.85);
    const walk = 1 - smooth(1.6, 3.4, Math.abs(d - 9.5 - 2 * a)); c = mix3(c, [0.65, 0.56, 0.455], walk * 0.55);
    c = mix3(c, [0.58, 0.52, 0.43], (1 - smooth(1, 7, d)) * 0.7);
    const ch = channelD(x, z); c = mix3(c, [0.36, 0.42, 0.18], (1 - smooth(1.0, 3.4 + 2 * b, ch)) * 0.85);
    if (e < 1) return c;
    return mix3(c, [0.56, 0.49, 0.35], smooth(1, 1.15, e));
  }
  let o = mix3([0.585, 0.515, 0.345], [0.47, 0.47, 0.27], smooth(-0.25, 0.4, a + 0.4 * b));
  // the valley: strips of green and ripe wheat, fallow, brown ploughed earth
  const flat = 1 - smooth(0.02, 0.07, slope), fw = smooth(230, 420, r) * (1 - smooth(4200, 6500, r)) * flat * smooth(-0.25, 0.05, fbm2(n3, x * 0.0011, z * 0.0011, 2) + 0.15);
  if (fw > 0) {
    const w = 0.3 * n4(x * 0.0012, z * 0.0012), ca = Math.cos(0.5 + w), sa = Math.sin(0.5 + w), h = hash(Math.floor((x * ca + z * sa) / 85), Math.floor((-x * sa + z * ca) / 210));
    const f = h < 0.34 ? [0.34, 0.43, 0.18] : h < 0.58 ? [0.655, 0.575, 0.36] : h < 0.8 ? [0.55, 0.455, 0.335] : [0.45, 0.34, 0.25];
    o = mix3(o, f, fw * 0.9);
  }
  const c = fbm2(n3, x * 0.0022, z * 0.0022, 3), hl = smooth(500, 1400, r);
  let h = mix3([0.60, 0.515, 0.36], [0.49, 0.475, 0.285], smooth(-0.2, 0.45, c - smooth(60, 260, y) * 0.3));
  h = mix3(h, [0.565, 0.455, 0.35], smooth(0.05, 0.2, slope) * 0.65);                       // bare red-brown earth on the steep
  h = mix3(h, [0.55, 0.52, 0.48], smooth(0.16, 0.36, slope) * smooth(-0.1, 0.35, b) * 0.7);   // grey rock
  h = mix3(h, [0.555, 0.505, 0.455], smooth(280, 700, y) * 0.6);
  return mix3(o, h, hl * Math.max(1 - fw, 0.1));
}

export function terrainGeometry() {
  // directions: every half degree toward the viewpoint, 0.4 where the view looks, coarser behind
  const th = [], RAD = Math.PI / 180; for (let a = 0; a < 360;) { th.push(a * RAD); a += a > 22 && a < 80 ? 0.6 : a > 192 && a < 262 ? 0.42 : 1.35; }
  const dd = [1.4]; while (dd[dd.length - 1] < 24000) { const d = dd[dd.length - 1]; dd.push(d + Math.max(0.7, d * (d < 45 ? 0.058 : d < 240 ? 0.014 + 1.0 / d : 0.07))); }
  const NA = th.length, NR = dd.length, pos = new Float32Array((NA + 1) * NR * 3), col = new Float32Array((NA + 1) * NR * 3), idx = new Uint32Array(NA * (NR - 1) * 6);
  for (let i = 0; i <= NA; i++) { const a = th[i % NA], c = Math.cos(a), s = Math.sin(a), r0 = lakeR(a);
    for (let j = 0; j < NR; j++) { const r = r0 + dd[j], x = c * r, z = s * r, k = (j * (NA + 1) + i) * 3; pos[k] = x; pos[k + 1] = groundY(x, z); pos[k + 2] = z; } }
  let q = 0; for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, c = a + NA + 1; idx[q++] = a; idx[q++] = a + 1; idx[q++] = c; idx[q++] = a + 1; idx[q++] = c + 1; idx[q++] = c; }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeVertexNormals();
  const n = g.attributes.normal; if (n.getY(NA * 3) < 0) throw new Error('ground faces down');
  for (let v = 0; v < (NA + 1) * NR; v++) { const c = groundColour(pos[v * 3], pos[v * 3 + 2], pos[v * 3 + 1], 1 - n.getY(v)); col[v * 3] = c[0]; col[v * 3 + 1] = c[1]; col[v * 3 + 2] = c[2]; }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  return g;
}

export function groundMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh, { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vRel;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vRel = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${HEAD}\nuniform sampler2D uDetail, uDetailN; varying vec3 vP; varying vec3 vRel; vec2 gSlope;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec2 p = vP.xz; float dist = length(vRel);
          float mid = 1.0 - smoothstep(60.0, 420.0, dist), near = 1.0 - smoothstep(22.0, 110.0, dist), close = 1.0 - smoothstep(3.0, 26.0, dist);
          vec4 A = texture2D(uDetail, p * 0.011), B = texture2D(uDetail, p * 0.083 + 0.37), C = texture2D(uDetail, p * 0.43), D = texture2D(uDetail, p * 1.7 + 0.11), F = texture2D(uDetail, p * 0.0017);
          vec3 c = diffuseColor.rgb;
          float green = smoothstep(0.02, 0.12, c.g - c.r + 0.07);
          c *= mix(0.9 + 0.2 * F.a, 0.88 + 0.24 * A.a, mid);
          c *= mix(1.0, 0.88 + 0.22 * B.a, near) * mix(1.0, 0.92 + 0.16 * C.r, near) * mix(1.0, 0.92 + 0.16 * D.r, close);
          // hard pale crust showing through the trodden earth in thin sheets, with a dark broken edge
          float sh = smoothstep(0.52, 0.62, B.a + 0.22 * C.a - 0.11 + 0.1 * D.r - 0.05) * near * (1.0 - green);
          float ed = sh * (1.0 - smoothstep(0.58, 0.68, B.a + 0.22 * C.a - 0.11 + 0.1 * D.r - 0.05));
          c = mix(c, vec3(0.63, 0.555, 0.455) * (0.78 + 0.42 * C.r), sh * 0.55); c *= 1.0 - 0.10 * ed;
          // grit and small stones; straw and herbs in the grass
          float grit = smoothstep(0.45, 0.85, texture2D(uDetail, p * 0.9 + 0.2).b) * (1.0 - green * 0.7);
          c = mix(c, vec3(0.61, 0.56, 0.49) * (0.7 + 0.6 * D.r), grit * 0.55 * near);
          float tuft = smoothstep(0.5, 0.72, C.a * 0.55 + D.a * 0.45) * green * near;
          c = mix(c, c * vec3(0.66, 0.76, 0.55), tuft * 0.75);
          diffuseColor.rgb = lin(c);
          gSlope = (texture2D(uDetailN, p * 0.43).xy - 0.5) * near * 0.32 + (texture2D(uDetailN, p * 1.7 + 0.11).xy - 0.5) * close * 0.3 + (texture2D(uDetailN, p * 0.083).xy - 0.5) * mid * 0.4;
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + mat3(viewMatrix) * (uRotM * vec3(-gSlope.x, 0.0, -gSlope.y)) * 1.1);`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol * lampLight(vP, vec3(0.0, 1.0, 0.0)) * 0.5;'));
  };
  m.customProgramCacheKey = () => 'takht-ground2';
  return m;
}
export function build(ctx) { const m = new Mesh(terrainGeometry(), groundMaterial(shared(ctx).tex)); m.name = 'ground'; m.receiveShadow = true; return m; }
