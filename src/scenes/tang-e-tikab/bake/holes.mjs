// The single holes of the south wall, from their places in two photos, tange-tikab-of-kazerun-1.jpg (the opening view, 1280 x 960, focal length
// 471 px) and, for what lies outside it, mount-tange-tikab-of-kazerun-3.jpg (1280 x 1707, 1183 px), through their solved cameras onto the wall: writes ../holes.js, [x, y, z, half width, half height].
import { writeFileSync } from 'node:fs';
import { baseHeight } from '../field.js';
const DEG = Math.PI / 180;
// camera [x, y, z, heading, degrees down, focal length, picture's middle], and what it saw: [px, py, width, height in px]
const PHOTOS = [
  { cam: [31, 46.1, -44.4, 180.1, 4.73, 471, 640, 480], seen: [[507, 344, 34, 12], [460, 283, 34, 14], [214, 108, 26, 13], [100, 52, 26, 13], [287, 510, 88, 36], [226, 522, 34, 22], [127, 463, 30, 44], [277, 428, 20, 36], [165, 418, 22, 26], [342, 432, 16, 18], [96, 500, 16, 22], [208, 440, 22, 20], [712, 466, 20, 16], [395, 300, 20, 8]] },
  { cam: [7.2, 51.1, -42.1, 135.4, 7.5, 1183, 640, 853.5], seen: [[212, 212, 96, 38], [377, 65, 46, 24], [150, 705, 66, 30], [122, 768, 66, 100], [42, 936, 70, 26], [140, 898, 40, 20], [1180, 575, 60, 40], [330, 316, 40, 20], [270, 676, 44, 26], [690, 575, 20, 14], [90, 350, 26, 14]] },
];
const out = [];
for (const { cam: [cx, cy, cz, hd, pt, F, mx, my], seen } of PHOTOS) for (const [u, v, w, h] of seen) {
  const CAM = [cx, cy, cz], H = hd * DEG, P = pt * DEG, X = (u - mx) / F, Y = -(v - my) / F, fwd = Math.cos(P) + Y * Math.sin(P), up = -Math.sin(P) + Y * Math.cos(P);
  const d = [fwd * Math.sin(H) + X * Math.cos(H), up, -fwd * Math.cos(H) + X * Math.sin(H)], l = Math.hypot(...d); d.forEach((_, i) => (d[i] /= l));
  let t = 45; while (t < 260 && CAM[1] + d[1] * t > baseHeight(CAM[0] + d[0] * t, CAM[2] + d[2] * t)) t += 0.2;
  if (t >= 260) { console.log('miss', u, v); continue; }
  const s = t / F, r = [w * s / 2, h * s / 2]; t += 0.4;
  out.push([CAM[0] + d[0] * t, CAM[1] + d[1] * t, CAM[2] + d[2] * t, Math.max(0.5, r[0]), Math.max(0.35, r[1])].map((n) => +n.toFixed(2))); console.log(u, v, 't', t.toFixed(0), out.at(-1));
}
writeFileSync(new URL('../holes.js', import.meta.url), `// Single holes in the south wall [x, y, z, half width, half height], made by bake/holes.mjs from two solved photos\nexport const HOLES = ${JSON.stringify(out)};\n`);
