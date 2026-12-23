// Paint on the columns as built. Attested on Persepolis' columns: red on the tongue and the nostrils of a capital's beast (the Apadana's eastern portico), blue over a guardian bull's body at the Hall of a Hundred
// Columns; at Susa red pigment and gold about a capital bull's eye. For the leaves, scrolls and rings no trace is published: their colours here are a judgement (A), thin and worn, the stone telling through.
// A wrapper for any stone material that has vWp (the world place); bands: [{ y0, y1 (metres over the floor), a, b (sRGB hex), n (how many leaves round, alternating; 0: one colour), k (strength) }].
import { Color } from 'three';
import { TURN } from './frame.js';

const f = (x) => Number(x).toFixed(4), col = (h) => { const c = new Color(h); return `vec3(${f(c.r)}, ${f(c.g)}, ${f(c.b)})`; };
// cx, cz, y: the hall's frame in the terrace's; centre: GLSL that gives `vec2 cc`, the nearest column's centre, from `vec2 q`; tag: one name per setting
export function columnPaint(m, { cx, cz, y, centre, bands, tag }) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r); const s = sh.fragmentShader, A = '#include <roughnessmap_fragment>'; if (!s.includes(A)) throw new Error('column-paint: no place for the paint');
    sh.fragmentShader = s.replace(A, `{ vec2 q = vec2(vWp.x * ${f(Math.cos(TURN))} - vWp.z * ${f(Math.sin(TURN))} - ${f(cx)}, vWp.x * ${f(Math.sin(TURN))} + vWp.z * ${f(Math.cos(TURN))} - ${f(cz)}); float h = vWp.y - ${f(y)}; vec2 cc = vec2(0.0); ${centre}
        float an = atan(q.y - cc.y, q.x - cc.x) / 6.283185 + 0.5, wr = 0.88 + 0.07 * sin(vWp.x * 2.3 + 1.7 * sin(vWp.y * 1.9)) * sin(vWp.z * 2.1 + vWp.y * 1.3) + 0.09 * sin(vWp.x * 23.0 + 4.0 * sin(vWp.y * 17.0)) * sin(vWp.z * 19.0 + 3.0 * sin(vWp.y * 13.0 + vWp.x * 5.0)); vec3 pc = vec3(0.0); float pk = 0.0, ew = max(fwidth(h), 0.004);
        ${bands.map((b) => `{ float w = smoothstep(${f(b.y0)} - ew, ${f(b.y0)} + ew, h) * (1.0 - smoothstep(${f(b.y1)} - ew, ${f(b.y1)} + ew, h)); pc = mix(pc, ${b.n ? `mix(${col(b.a)}, ${col(b.b)}, step(0.5, fract(an * ${f(b.n / 2)})))` : col(b.a)}, w); pk = mix(pk, ${f(b.k)}, w); }`).join('\n        ')}
        float lm = clamp(dot(diffuseColor.rgb, vec3(0.4)), 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, pc * (0.75 + 0.6 * lm), pk * wr); }
      ${A}`);
  };
  m.customProgramCacheKey = () => (ck ? ck.call(m) : '') + '-cp' + tag; return m;
}
// a regular grid of columns: centres at (i + ou) * su, (j + ov) * sv
export const gridAt = (su, ou, sv, ov) => `cc = vec2((floor(q.x / ${f(su)} - ${f(ou)} + 0.5) + ${f(ou)}) * ${f(su)}, (floor(q.y / ${f(sv)} - ${f(ov)} + 0.5) + ${f(ov)}) * ${f(sv)});`;
export const BLUE = '#48699a', RED = '#a34a38', GREEN = '#6d8a68', OCHRE = '#c09a58', WHITE = '#e6dfcb';
// the composite capital (drooping leaves, rising leaves, scrolls) and the beasts on it, from their heights over the floor
export const capitalBands = ({ head, droop, risen, vol, unit = 1.6 }) => [{ y0: head - 0.12, y1: head - 0.02, a: RED, k: 0.6 }, { y0: head, y1: head + droop, a: BLUE, b: GREEN, n: 16, k: 0.42 }, { y0: head + droop, y1: head + droop + risen, a: RED, b: OCHRE, n: 16, k: 0.4 }, { y0: head + droop + risen, y1: head + droop + risen + vol, a: WHITE, b: BLUE, n: 8, k: 0.34 }, { y0: head + droop + risen + vol, y1: head + droop + risen + vol + unit, a: BLUE, k: 0.38 }];
export const meta = {
  id: 'persepolis-site/column-paint', name: { fa: 'رنگ ستون‌ها', en: 'The paint of the columns' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'],
};
export async function build() { const { MeshStandardMaterial } = await import('three'); return new MeshStandardMaterial({ color: BLUE, roughness: 0.9 }); }
