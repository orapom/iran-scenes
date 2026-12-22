// The ground inside the enclosure: grey gravel raked in rings round the tower, worn to dusty earth in patches and along the ways people
// take, two heaps' bare places, and the gravel path from the roadside gap (photos o08, c05, c06, c12, paper-fig5; satellite view).
import { Mesh, Shape, ShapeGeometry, Vector2 } from 'three';
import { WALL, PATH } from './plan.js';
import { landMaterial, WORLD_NORMAL } from './shade.js';
import { gravel, earth, GRAVEL, EARTH } from './ground-maps.js';

export const meta = {
  id: 'radkan-tower/yard', name: { fa: 'محوطهٔ شن‌ریزی‌شده', en: 'Gravel yard' }, kind: 'terrain', place: 'radkan-tower', made: 'code',
  size: { w: 126.8, d: 128, h: 0.1 }, sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos o08, c05, c06, c12, paper-fig5'], budget: { tris: 40 },
};
export function build() {
  const s = new Shape(WALL.map(([x, z]) => new Vector2(x, -z))), g = new ShapeGeometry(s); g.rotateX(-Math.PI / 2);
  const G = gravel(), E = earth(), [a, b] = PATH;
  const m = landMaterial({ key: 'yard', std: true, wrap: 0.055,
    uniforms: { gMap: { value: G.map }, gNor: { value: G.normalMap }, eMap: { value: E.map }, eNor: { value: E.normalMap } },
    pars: `uniform sampler2D gMap, gNor, eMap, eNor; vec3 gN; float gWet;
      float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a, q = p - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }`,
    color: `{ vec2 p = vP.xz; float r = length(p), th = atan(p.x, -p.y);
      vec4 n1 = texture2D(uNoise, p * 0.0137), n2 = texture2D(uNoise, p * 0.071 + 0.37), n3 = texture2D(uNoise, p * 0.33 + 0.11);
      // where the gravel has gone: broad patches, more to the south and near the wall; wheel tracks round the tower
      float bare = smoothstep(0.5, 0.72, n1.g * 0.62 + n2.r * 0.3 + n3.g * 0.12 + 0.05 * smoothstep(38.0, 62.0, r));
      float track = smoothstep(0.42, 0.1, abs(abs(r - 21.4 - (n1.r - 0.5) * 5.0) - 0.78)) * smoothstep(0.35, 0.6, n2.g);
      float walked = smoothstep(2.6, 0.4, seg(p, vec2(-14.0, -8.1), vec2(-36.0, -21.0)) + (n2.b - 0.5) * 2.5) * 0.7;
      float heap = max(smoothstep(4.6, 2.4, distance(p, vec2(27.5, -22.7)) + n3.r * 1.4), smoothstep(4.2, 2.0, distance(p, vec2(-21.0, 6.7)) + n3.r * 1.4));
      float path = seg(p, vec2(${a[0].toFixed(1)}, ${a[1].toFixed(1)}), vec2(${b[0].toFixed(1)}, ${b[1].toFixed(1)}));
      float e = clamp(max(max(bare, heap), max(track, walked) * 0.8), 0.0, 1.0) * smoothstep(1.4, 1.7, path);
      mat2 R = mat2(0.82, 0.57, -0.57, 0.82); vec2 ug = p / ${GRAVEL.toFixed(2)}, ug2 = R * p / ${(GRAVEL * 1.73).toFixed(3)} + 0.4, ue = p / ${EARTH.toFixed(2)};
      float w2 = smoothstep(0.35, 0.65, n3.b); vec4 gn = mix(texture2D(gNor, ug), texture2D(gNor, ug2), w2), en = texture2D(eNor, ue);
      vec3 gc = mix(texture2D(gMap, ug).rgb, texture2D(gMap, ug2).rgb, w2) * vec3(1.0, 0.985, 0.95), ec = texture2D(eMap, ue).rgb * mix(vec3(0.8, 0.76, 0.72), vec3(1.0), n2.r);
      // stones stand through the dust where it is thin
      float k = smoothstep(-0.18, 0.18, e - 0.5 + (0.5 - gn.a) * 0.55 * (1.0 - abs(2.0 * e - 1.0)));
      vec3 c = mix(gc, ec, k); c *= 0.78 + 0.44 * n1.b + 0.16 * (n2.a - 0.5);
      // raked rings: low ridges, combed again and again and trodden away in places
      float rk = smoothstep(0.62, 0.35, n1.r) * smoothstep(15.6, 17.0, r) * smoothstep(58.0, 48.0, r) * (1.0 - k) * smoothstep(1.5, 2.2, path), ph = (r + (n2.g - 0.5) * 0.3) * 7.4, fw = fwidth(ph); rk *= 1.0 - smoothstep(1.2, 3.0, fw);
      c *= 1.0 - rk * 0.10 * (0.5 + 0.5 * cos(ph));
      // brick edging of the path
      float ed = smoothstep(0.1, 0.06, abs(path - 1.62)); c = mix(c, vec3(0.42, 0.25, 0.15) * (0.7 + 0.6 * n3.a), ed * 0.9); if (path < 1.6) c *= 1.12;
      // spring green creeping in from the edges
      float gr = uGreen * smoothstep(0.42, 0.7, n1.g * 0.5 + n2.g * 0.35 + n3.a * 0.25) * smoothstep(17.0, 26.0, r) * smoothstep(1.5, 2.4, path); c = mix(c, vec3(0.10, 0.15, 0.035) * (0.6 + 0.9 * n3.a), gr * 0.85);
      diffuseColor.rgb = c;
      vec2 nn = mix(gn.xy, en.xy, k) * 2.0 - 1.0; vec2 rad = p / max(r, 0.1); nn += vec2(rad.x, -rad.y) * rk * 0.17 * sin(ph);
      gN = vec3(nn.x * 1.1, 1.0, -nn.y * 1.1); gWet = k; }`,
    normal: `{ ${WORLD_NORMAL('gN')} }`, rough: 'roughnessFactor = mix(0.86, 0.97, gWet);',
  });
  const o = new Mesh(g, m); o.name = 'yard'; o.receiveShadow = true; o.matrixAutoUpdate = false; return o;
}
