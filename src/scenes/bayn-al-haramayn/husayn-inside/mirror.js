// The mirror work inside the rooms (hi05, hi14, hi24, hi65, hi71): small triangles of silvered glass, each brighter or darker and flashing by its own tilt as
// one walks, never drawn finer than a few pixels so that a far vault still glitters; fine star lines in blue and gold glass between. Lit by the inside's
// light (light.js): warm under the great chandelier, cool white round it (hi82).
import { DoubleSide } from 'three';
import { glossy } from './light.js';

export const meta = { id: 'bayn-al-haramayn/inside-mirror', name: { fa: 'آینه‌کاری رواق‌ها', en: 'Mirror work of the riwaqs' }, kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['refs hi05, hi14, hi24, hi65, hi71, hi82'], budget: { tris: 0 } };

const f = (v) => Number(v).toFixed(4);
// size: the glass, metres; star: distance of the star lines (0: none); line: their colour
export function mirror(ctx, o = {}) {
  const FS = o.size ?? 0.055, star = o.star ?? 0.9, c = o.line ?? [0.16, 0.24, 0.55];
  const m = glossy(ctx, { color: '#ffffff', roughness: 0.16, metalness: 0.35, env: 0.9, side: DoubleSide }, { key: `mirror-${FS}-${star}-${c}-${o.dim ?? 1}`,
    head: 'float gGlint = 0.0; vec3 mh(vec3 p) { return fract(sin(vec3(dot(p, vec3(12.99, 78.23, 3.71)), dot(p, vec3(39.35, 11.13, 7.13)), dot(p, vec3(73.1, 27.9, 1.93)))) * 43758.55); }',
    color: `{
      vec3 nw = inDir(inverseTransformDirection(normalize(vNormal), viewMatrix)); float an = floor(atan(nw.z, nw.x) / 0.3927 + 0.47) * 0.3927; vec2 p = abs(nw.y) > 0.62 ? vIn.xz : vec2(dot(vIn.xz, vec2(-sin(an), cos(an))), vIn.y);      // the glass lies along the wall, to the nearest 22.5 degrees
      float fw = length(fwidth(p)), lv = max(0.0, floor(log2(max(fw * 3.2 / ${f(FS)}, 1.0)))), fs = ${f(FS)} * exp2(lv); vec2 q = p / fs, i = floor(q), r = q - i;
      vec3 h = mh(vec3(i + 0.5, (mod(i.x + i.y, 2.0) < 0.5 ? step(r.x, r.y) : step(1.0, r.x + r.y)) * 7.0 + lv * 13.0));
      h = mix(h, vec3(0.55), smoothstep(1.5, 4.0, lv));      // seen edge-on or from afar: an even shimmer, no great plates
      float sw = fract(h.x * 7.0 + dot(normalize(vViewPosition), vec3(2.3, 3.1, 2.7)) * (1.0 + h.y) + dot(cameraPosition, vec3(0.31, 0.2, 0.27))); gGlint = smoothstep(0.86, 1.0, sw) * (0.35 + 0.65 * h.z);
      vec3 col = mix(vec3(0.46, 0.48, 0.52), vec3(1.04, 1.06, 1.08), h.z * h.z * 0.75 + 0.25 * h.y) * (0.92 + 0.16 * sin(p.x * 1.9 + sin(p.y * 1.3)) * sin(p.y * 1.6));
      ${star ? `{ vec2 s = p / ${f(star)}, t = fract(s) - 0.5; float a = atan(t.y, t.x), d = length(t), w = fwidth(d) * 1.5 + 0.012, k = 1.0 - smoothstep(0.06, 0.3, fwidth(s.x) + fwidth(s.y)), e = 0.30 + 0.075 * cos(a * 8.0); float ln = (1.0 - smoothstep(0.0, w, abs(d - e))) + (1.0 - smoothstep(0.0, w, min(abs(t.x + t.y), abs(t.x - t.y)))) * step(e, d); col = mix(col, vec3(${c.map(f).join()}), min(ln, 1.0) * k * 0.75); gGlint *= 1.0 - min(ln, 1.0) * k; col = mix(col, vec3(0.62, 0.42, 0.14), (1.0 - smoothstep(0.05, 0.05 + w, d)) * k * 0.8); }` : ''}
      float warm = exp(-dot(vIn.xz, vIn.xz) / 46.0); diffuseColor.rgb = col * mix(vec3(1.0), vec3(1.16, 0.93, 0.62), warm * 0.8) * ${f(o.dim ?? 1)};
    }`, end: `totalEmissiveRadiance += gGlint * mix(vec3(1.0, 1.0, 0.98), vec3(1.25, 0.95, 0.55), exp(-dot(vIn.xz, vIn.xz) / 46.0)) * 0.95 * ${f(o.dim ?? 1)};` });
  return m;
}
