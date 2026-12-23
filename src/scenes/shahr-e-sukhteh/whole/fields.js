// The fields on both banks of the river, about 2500 BC: strips some 34 m wide, cut into plots of 70-110 m, low earth banks between them. What was grown is known (wheat,
// barley, lentils, vine, melons, flax: NOTES.md, "Nature"); where the plots lay is ours. June: the corn is cut or ripe, pulses, vine and melons stand green. One table for
// all: the ground's shader draws the plots per pixel from the texture, `plot` gives the same to whoever plants, reaps or walks there.
import { DataTexture, Mesh, MeshLambertMaterial, NearestFilter, PlaneGeometry } from 'three';
import { noise2 } from '../../../tex.js';
import { river, RIVER } from './land.js';
import { hash } from './mesh.js';
export const meta = { id: 'shahr-e-sukhteh/fields', name: { fa: 'کشتزارهای کنار رود', en: 'Fields by the river' }, kind: 'terrain', place: 'shahr-e-sukhteh', made: 'code', size: { w: 34, d: 90, h: 0.2 }, sources: ['places/shahr-e-sukhteh/NOTES.md#nature'] };
const NI = 256, NJ = 128, S = 34, n = noise2(613, 256), T = new Uint8Array(NI * NJ * 4);
const row = (i) => { const q = ((i + 128) & 255) * 4; return [70 + 40 * T[q + 2] / 255, 60 * T[q + 3] / 255]; };
for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const q = (j * NI + i) * 4; T[q + 2] = 255 * hash(i - 128, 2); T[q + 3] = 255 * hash(i - 128, 4); }
for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) {   // kind: 0 fallow, 1 corn, 2 green, 3 no field
  const q = (j * NI + i) * 4, [w, p] = row(i - 128), u = (i - 127.5) * S, v = (j - 63.5) * w - p, x = u * 0.87 - v * 0.49, z = u * 0.49 + v * 0.87, k = hash(i - 128, j - 64); T[q] = 80 * (n(x * 0.0022, z * 0.0022) < 0.37 ? 3 : k < 0.24 ? 0 : k < 0.76 ? 1 : 2); T[q + 1] = 255 * hash(j - 64, i - 128);
}
export const fieldTable = () => { const t = new DataTexture(T, NI, NJ); t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true; return t; };
// the plot at a point: kind, whether its corn still stands, metres to its nearest edge, number; null outside
export function plot(x, z) {
  const e = river(x, z); if (e < RIVER.w + 16 || e > 420) return null; const u = x * 0.87 + z * 0.49, v = z * 0.87 - x * 0.49, s = u / S + 0.35 * Math.sin(v * 0.011), i = Math.floor(s), [W, p] = row(i), w = (v + p) / W, j = Math.floor(w), q = (((j + 64) & 127) * NI + ((i + 128) & 255)) * 4, k = Math.round(T[q] / 80); if (k === 3) return null;
  return { k, ripe: T[q + 1] < 100, m: Math.min((s - i) * S, (i + 1 - s) * S, (w - j) * W, (j + 1 - w) * W), id: i * 91 + j };
}
export function build() { return new Mesh(new PlaneGeometry(4, 4).rotateX(-Math.PI / 2), new MeshLambertMaterial({ map: fieldTable() })); }   // (the table itself: a pixel is a plot)
export const FIELD_GLSL = `
      float fm = vS.x < 0.3 ? vS.y : 0.0, leaf = 0.0, tilled = 0.0; if (fm > 0.05) {   // the fields: plots, banks and rows per pixel (whole/fields.js)
        vec2 wf = vW.xz + (n3.rg - 0.5) * 1.6; float fu = wf.x * 0.87 + wf.y * 0.49, fv = wf.y * 0.87 - wf.x * 0.49, fs = fu / 34.0 + 0.35 * sin(fv * 0.011), fi = floor(fs); vec4 st = texture2D(tQ, vec2((fi + 128.5) / 256.0, 0.5 / 128.0)); float Wd = 70.0 + 40.0 * st.b, fw = (fv + 60.0 * st.a) / Wd, fj = floor(fw); vec4 pt = texture2D(tQ, vec2((fi + 128.5) / 256.0, (fj + 64.5) / 128.0)); float kd = floor(pt.r * 3.1875 + 0.5);
        float em = min(min(fs - fi, 1.0 - fs + fi) * 34.0, min(fw - fj, 1.0 - fw + fj) * Wd), inn = smoothstep(0.7, 1.5, em + (n2.b - 0.5) * 1.2), rows = mix(0.5, 0.5 + 0.5 * sin(fu * 9.0 + (n3.b - 0.5) * 2.0), 1.0 - smoothstep(12.0, 45.0, far)), own = 0.86 + 0.28 * pt.g;
        vec3 till = cRaw * vec3(0.98, 0.94, 0.88) * (0.72 + 0.35 * g.r + 0.22 * n3.g) * own, fc = till; float worn = smoothstep(0.35, 0.75, n2.g * 0.6 + n3.a * 0.4);
        if (kd > 2.5) inn = 0.0; else if (kd > 1.5) { leaf = inn * clamp(0.25 + 0.55 * rows + 0.5 * (g.g - 0.5) + 0.3 * (n3.a - 0.5) - 0.3 * worn, 0.0, 1.0); fc = mix(till * 0.9, cGreen * (0.62 + 0.4 * g.r + 0.25 * n3.g) * own, leaf); }
        else if (kd > 0.5) { bool ripe = pt.g < 0.392; fc = mix(till, cStraw * (ripe ? 0.92 : 0.98) * (0.62 + 0.42 * g.r + 0.3 * n3.g) * own, ripe ? 0.9 - 0.25 * worn : 0.35 + 0.35 * rows - 0.25 * worn); } else fc = mix(till, cStraw * 0.8, 0.25 * smoothstep(0.55, 0.75, n3.r));
        col = mix(col, mix(till * 1.12, fc, inn), smoothstep(0.35, 0.65, fm + (n2.r - 0.5) * 0.5) * (kd > 2.5 ? 0.0 : 1.0)); tilled = kd > 2.5 ? 0.0 : fm; }
      // grass and sedge by the water: in tufts that thin out into the mud
      float ga = vS.w * 1.02; if (ga > 0.02) { float tuft = smoothstep(0.40, 0.62, ga * 0.92 + (n3.g - 0.5) * 0.75 + (n2.b - 0.5) * 0.6 + (g.r - 0.5) * 0.7); leaf = tuft; col = mix(col, mix(cStraw * 0.92, cGreen, smoothstep(0.35, 0.8, ga + (n3.a - 0.5) * 0.7)) * (0.55 + 0.5 * g.r + 0.35 * n3.g), tuft * 0.88); }
      if (uDark > 0.0) col = mix(col, vec3(dot(col, vec3(0.3, 0.6, 0.1))) * vec3(1.12, 0.96, 0.76), 0.85 * uDark * max(leaf, tilled));   // by the moon leaves have no colour
      `;
