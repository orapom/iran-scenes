// The single holes of the south wall, from their places in the photo mount-tange-tikab-of-kazerun-3.jpg (1280 x 1707, focal
// length 1183 px) through its solved camera onto the wall: writes ../holes.js, [x, y, z, half width, half height].
import { writeFileSync } from 'node:fs';
import { baseHeight } from '../field.js';
const CAM = [7.2, 51.1, -42.1], H = 135.4 * Math.PI / 180, P = 7.5 * Math.PI / 180, F = 1183;
// [px, py, width, height in px, name]
const SEEN = [[938, 510, 78, 28], [903, 364, 76, 34], [212, 212, 96, 38], [513, 105, 42, 24], [1250, 250, 42, 24], [377, 65, 46, 24], [372, 868, 150, 76], [150, 705, 66, 30], [122, 768, 66, 100], [380, 716, 32, 62], [42, 936, 70, 26], [140, 898, 40, 20], [1180, 575, 60, 40], [330, 316, 40, 20], [470, 716, 26, 30], [270, 676, 44, 26], [690, 575, 20, 14], [90, 350, 26, 14]];
const out = [];
for (const [u, v, w, h] of SEEN) {
  const X = (u - 640) / F, Y = -(v - 853.5) / F, fwd = Math.cos(P) + Y * Math.sin(P), up = -Math.sin(P) + Y * Math.cos(P);
  const d = [fwd * Math.sin(H) + X * Math.cos(H), up, -fwd * Math.cos(H) + X * Math.sin(H)], l = Math.hypot(...d); d.forEach((_, i) => (d[i] /= l));
  let t = 45; while (t < 260 && CAM[1] + d[1] * t > baseHeight(CAM[0] + d[0] * t, CAM[2] + d[2] * t)) t += 0.2;
  if (t >= 260) { console.log('miss', u, v); continue; }
  const s = t / F, r = [w * s / 2, h * s / 2]; t += 0.4;
  out.push([CAM[0] + d[0] * t, CAM[1] + d[1] * t, CAM[2] + d[2] * t, Math.max(0.5, r[0]), Math.max(0.35, r[1])].map((n) => +n.toFixed(2))); console.log(u, v, 't', t.toFixed(0), out.at(-1));
}
writeFileSync(new URL('../holes.js', import.meta.url), `// Single holes in the south wall [x, y, z, half width, half height], made by bake/holes.mjs from a solved photo\nexport const HOLES = ${JSON.stringify(out)};\n`);
