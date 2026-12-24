// The writing on the shaft of the north-east votive column, on the side towards the statue's place: 16 lines in Middle Persian, under them the same in Parthian (AD 266: Apasay, the
// scribe, set up a statue of Shapur I). The signs and their order are those of the first edition (1936), found again word by word on a photo of the shaft unrolled; the letters are drawn by us after the
// shaft, none from a font (NOTES.md, "Inscriptions"). Today what is worn is shallow, line 14 is eaten away and the lowest Parthian lines are under modern mortar; in 270 all stands that the edition gives.
import { CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { cutMap, read, written } from './strokes.js';

export const meta = {
  id: 'bishapur/shapur-text', name: { fa: 'سنگ‌نوشتهٔ اپسای دبیر بر ستون یادبود', en: 'The inscription of Apasay the scribe on the votive column' },
  kind: 'inscription', place: 'bishapur', made: 'code', size: { w: 0.74, d: 0.64, h: 1.4 }, sources: ['places/bishapur/NOTES.md#inscriptions', 'c51', 'c52', 'c53', 'c54', 'c62'], budget: { tris: 1, textures: '1 x 1040x3939 RG' },
};
// on the shaft: the middle of the text looks FACE (radians in the shaft's own frame, from its +x towards +z), line 1 stands TOP metres over the shaft's foot, R the shaft's radius there
export const FACE = Math.PI / 2 - 0.07, TOP = 4.25, R = 0.33, FIELD = [-0.4, -1.08, 0.4, 1.95];
const noise = (i) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

const sway = (v) => { const i = Math.floor(v), t = v - i, k = t * t * (3 - 2 * t); return noise(i) * (1 - k) + noise(i + 1) * k; };

export async function map(era) {
  const today = era !== 'complete', S = read((await import('./column-strokes.js')).default);
  return cutMap(S, FIELD, { px: 1300, nib: today ? 0.007 : 0.0062, worn: (s) => (today ? (s.k ? 0.22 + 0.78 * s.k ** 1.8 : 0) : 1),
    marks: today ? (g) => {          // the mortar over the lower lines, its upper edge as on the photo
      const up = [[-0.42, 1.33], [-0.3, 1.32], [-0.11, 1.325], [0.02, 1.33], [0.11, 1.4], [0.19, 1.44], [0.42, 1.5]], at = (x) => { let i = 1; while (i < up.length - 1 && up[i][0] < x) i++; const [a, b] = [up[i - 1], up[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
      for (let i = 0; i < 9; i++) { const v = 28 * (i + 1), d = 0.0012 * i; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); for (let x = -0.42; x <= 0.42; x += 0.003) g.lineTo(x, at(x) + d + (sway(x * 42 + 9) - 0.5) * 0.02 + (sway(x * 210) - 0.5) * 0.006); for (let x = 0.42; x >= -0.42; x -= 0.003) g.lineTo(x, 1.555 - d + (sway(x * 30 + 70) - 0.5) * 0.05 + (sway(x * 190 + 5) - 0.5) * 0.008); g.fill();
        g.beginPath(); for (let y = 1.5; y <= 1.9; y += 0.004) g.lineTo(-0.035 + d - 0.03 * (y - 1.5) + (sway(y * 45) - 0.5) * 0.03, y); for (let y = 1.9; y >= 1.5; y -= 0.004) g.lineTo(0.045 - d + (sway(y * 40 + 30) - 0.5) * 0.035, y); g.fill(); }   // its upper edge and the tongue down to the hole (c51, c53)
    } : null,
    rub: today ? (g) => {            // the row of line 14, eaten away: pits and hollows, no letters; and the long crack down from the socket (c51)
      const spot = (x, y, rx, ry, v) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${v},${v},${v},.9)`); q.addColorStop(0.5, `rgba(${v},${v},${v},.6)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 6.3); g.fill(); g.restore(); };
      g.globalCompositeOperation = 'lighten';
      for (let i = 0; i < 520; i++) { const x = -0.38 + 0.76 * noise(i), t = noise(i + 400) + noise(i + 500) + noise(i + 600) - 1.5, r = 0.002 + 0.0085 * noise(i + 1300) ** 2; spot(x, 0.797 + t * 0.024 - (x < -0.1 ? 0.028 * noise(i + 77) : 0), r * 1.3, r * 0.8, 50 + 170 * noise(i + 1700) | 0); }
      const C = [[548, -1200], [562, -1040], [541, -860], [556, -640], [538, -420], [552, -230], [545, -30], [548, 60], [562, 150], [533, 285], [478, 545], [462, 640], [458, 800], [441, 905], [468, 960], [481, 1015], [456, 1090], [466, 1180], [480, 1290], [476, 1440], [466, 1545], [432, 1620], [428, 1690]].map(([x, y]) => [(2 * x - 1188) / 3000, (2 * y - 165) / 3000 * 1.22]);
      for (let i = 1; i < C.length; i++) { const [a, b] = [C[i - 1], C[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.0009); for (let k = 0; k < n; k++) { const t = k / n, y = a[1] + (b[1] - a[1]) * t, w = (sway(y * 38) - 0.5) * 0.013 + (sway(y * 170 + 50) - 0.5) * 0.005, z = i * 997 + k; spot(a[0] + (b[0] - a[0]) * t + w, y, 0.0011 + 0.0016 * noise(Math.floor(y * 160)) + 0.004 * noise(z) ** 9, 0.0016, 235); } }
      spot(-0.075, 1.17, 0.022, 0.016, 200); spot(-0.055, 1.2, 0.016, 0.02, 220);
    } : null });
}
// the shaft's stone with the text on it; the map comes a moment later, painted once
export function stone(mat, era, done) {
  const f = (v) => v.toFixed(4), w = written(mat, { field: FIELD, key: 'shapur', rim: era === 'complete' ? 0.35 : 0.4, depth: era === 'complete' ? 0.004 : 0.0045, tone: era === 'complete' ? [0.74, 0.66, 0.56] : [0.5, 0.41, 0.31], mark: [0.88, 0.825, 0.72], even: era === 'complete' ? 0.3 : 0.6, grain: era === 'complete' ? 0.25 : 1,
    where: `float wA = ${f(FACE)} - atan(vWP.z, vWP.x); wA -= 6.2831853 * floor(wA / 6.2831853 + 0.5); wS = wA * ${f(R)}; wY = ${f(TOP)} - vWP.y; wOn = step(abs(wA), 1.4) * step(0.2, length(vWP.xz));`,
    side: 'normalize(vec3(position.z, 0.0, -position.x) + vec3(1e-5, 0.0, 0.0))' });
  w.ready = map(era).then((t) => { w.set(t); done?.(); }); return w;
}
export function build(ctx = {}) {     // alone: the stretch of the shaft that bears it
  const G = new Group(), base = ctx.mat ?? new MeshStandardMaterial({ color: 0xe3d3b4, roughness: 0.92 }), w = stone(base, ctx.era), g = new CylinderGeometry(R - 0.008, R + 0.008, 1.8, 96, 1); g.translate(0, TOP - 0.75, 0);
  const m = new Mesh(g, w.material); m.rotation.y = FACE - Math.PI / 2; m.position.y = -(TOP - 1.65); G.add(m); G.userData.ready = w.ready; return G;
}
