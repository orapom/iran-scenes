// The valley and the mountains from 2 km out to 125 km, on their true bearings and at their true heights in the sky (elevation
// data): the high range in the north-east (Hezar Masjed), Binalud in the south-west and south, and between them, toward 120 degrees, the open
// valley where the winter sun comes up. Snow by height, bearing and date.
import { Mesh, BufferGeometry, Float32BufferAttribute, Group } from 'three';
import { RINGS, BEARINGS as N, ringY } from './heights.js';
import { JOIN, FIELD_GLSL } from './plain.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/ranges', name: { fa: 'کوه‌های هزارمسجد و بینالود و درهٔ میان آن‌ها', en: 'Hezar Masjed, Binalud and the valley between' }, kind: 'terrain', place: 'radkan-tower', made: 'code',
  size: { w: 250000, d: 250000, h: 3970 }, sources: ['places/radkan-tower/SOURCES.md', 'places/radkan-tower/NOTES.md#the-winter-sunrise-checked', 'photos c05, c44, o12'], budget: { tris: 150000 },
};
const SECT = 8;
export function build() {
  const g = new Group(); g.name = 'ranges'; const M = RINGS.length, W = N / SECT;
  const m = landMaterial({ key: 'ranges', far: true, wrap: 0.03, pars: `varying vec3 vNw; varying float vAlt;\n${FIELD_GLSL}`, vpars: 'attribute float alt; varying vec3 vNw; varying float vAlt;', vert: 'vNw = normal; vAlt = alt;',
    color: `{ vec2 p = vP.xz; float d = length(p); vec3 N0 = normalize(vNw); float slope = 1.0 - N0.y; vec4 n = texture2D(uNoise, p * 0.00029), f = texture2D(uNoise, p * 0.0021), big = texture2D(uNoise, p * 0.00005);
      float edge; vec3 field = fieldCol(mix(madeFields(p, edge), vec3(0.3, 0.3, 0.35), smoothstep(5000.0, 22000.0, d)), n, f);
      vec3 steppe = mix(vec3(0.33, 0.255, 0.17), vec3(0.21, 0.165, 0.115), n.g) * mix(vec3(1.0), vec3(0.72, 0.95, 0.55), uGreen * 0.6), rock = mix(vec3(0.24, 0.2, 0.165), vec3(0.155, 0.135, 0.12), f.r) * (0.75 + 0.5 * n.b);
      float hill = smoothstep(0.004, 0.03, slope + (n.g - 0.5) * 0.012) , high = smoothstep(0.05, 0.2, slope + (f.g - 0.5) * 0.08);
      vec3 c = mix(mix(field, steppe, max(hill, smoothstep(1360.0, 1500.0, vAlt))), rock, high);
      // snow lies lower on slopes that face north and away from the sun, and in the gullies
      float line = uSnow - 260.0 * dot(N0.xz, vec2(-0.15, -1.0)) * 2.2 + (n.g - 0.5) * 620.0 + (f.g - 0.5) * 420.0; float sn = smoothstep(-60.0, 190.0, vAlt - line) * smoothstep(0.62, 0.3, slope + (f.b - 0.5) * 0.3);
      diffuseColor.rgb = mix(c, vec3(0.8, 0.83, 0.88), sn * 0.92); }` });
  for (let s = 0; s < SECT; s++) {
    const p = [], nn = [], al = [], id = [], w = W + 1;
    for (let i = JOIN; i < M; i++) for (let q = 0; q < w; q++) {
      const j = s * W + q, r = RINGS[i], a = j / N * 2 * Math.PI, S = Math.sin(a), C = Math.cos(a), h = ringY(i, j), i0 = i - 1, i1 = Math.min(M - 1, i + 1);
      const dr = (ringY(i1, j) - ringY(i0, j)) / (RINGS[i1] - RINGS[i0]), da = (ringY(i, j + 1) - ringY(i, j - 1)) / (4 * Math.PI / N * r), l = Math.hypot(dr, da, 1);
      p.push(S * r, h, -C * r); nn.push(-(dr * S + da * C) / l, 1 / l, (dr * C - da * S) / l); al.push(1174 + h + r * r * 0.87 / 12742000);
      if (i < M - 1 && q < W) { const k = (i - JOIN) * w + q; id.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
    }
    const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); b.setAttribute('normal', new Float32BufferAttribute(nn, 3)); b.setAttribute('alt', new Float32BufferAttribute(al, 1)); b.setIndex(id);
    const o = new Mesh(b, m); o.name = 'range ' + s; o.matrixAutoUpdate = false; g.add(o);
  }
  return g;
}
