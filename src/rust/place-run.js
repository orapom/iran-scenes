// The measured way through the shrine, the same on both sides: where the eye is depends on the clock alone. Standing before the iwan; the first minute on foot (at a run) across the court, through a gate, the next court,
// the halls round the tomb; three jumps to places not seen before; a flight; then standing and the same way once more, when everything has come.
export const VIEW = { wide: [[-12.6, 1.6, 50], [-3, 15.8, 0], 52], tall: [[-6.6, 1.6, 59], [-4.5, 17, 0], 80] };
const WAY = [[-12.6, 50], [-6, 22], [-30, 18], [-50, 28], [-72, 28], [-108, 30], [-110, 4], [-100, -14], [-72, -23.5], [-54, -23.5], [-46, -26], [-38, -29], [-30, -29], [-22, -30.5], [-18, -26.5], [-14, -24], [-14, -18], [-22, -14], [-32, -15]];
export const PLAN = [['stand', 6], ['walk', 60], ['turn', 8], ['jump1', 7], ['jump2', 7], ['jump3', 7], ['fly', 14], ['stand2', 5], ['walk2', 30], ['turn2', 6]];
const L = [0]; for (let i = 1; i < WAY.length; i++) L.push(L[i - 1] + Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]));
const on = (s) => { s = Math.min(Math.max(s, 0), L[L.length - 1] - 1e-6); let i = 1; while (L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1]); return [WAY[i - 1][0] + (WAY[i][0] - WAY[i - 1][0]) * k, WAY[i - 1][1] + (WAY[i][1] - WAY[i - 1][1]) * k]; };
const JUMP = { jump1: [[1, 1.6, -80], [0.05, 0.12, -1]], jump2: [[-60, 1.6, -300], [1, 0.08, 0.35]], jump3: [[-80, 1.6, -110], [-0.1, 0.1, -1]] };
export function pose(name, t, tall) {   // t: 0 to 1 -> [eye, direction, fov]
  const fov = tall ? 74 : 60, k = name.replace('2', name.startsWith('jump') ? '2' : ''); if (k === 'stand') { const [e, l, f] = VIEW[tall ? 'tall' : 'wide']; return [e, l.map((v, i) => v - e[i]), f]; }
  if (k === 'walk') { const all = L[L.length - 1], s = t * all, a = on(s), b = on(Math.min(all, s + 5)), c = on(Math.max(0, s - 0.01)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.5 ? [b[0] - a[0], b[1] - a[1]] : [a[0] - c[0], a[1] - c[1]], n = Math.hypot(...d) || 1; return [[a[0], 1.6, a[1]], [d[0] / n, 0.09, d[1] / n], fov]; }
  if (k === 'turn') { const a = t * Math.PI * 2; return [[-10, 1.6, 30], [Math.sin(a), 0.06, -Math.cos(a)], fov]; } if (JUMP[k]) { const [e, d] = JUMP[k], a = 0.25 * Math.sin(t * 6); return [e, [d[0] * Math.cos(a) - d[2] * Math.sin(a), d[1], d[0] * Math.sin(a) + d[2] * Math.cos(a)], fov]; }
  const a = t * Math.PI * 1.4 + 0.6; return [[Math.sin(a) * 95 - 20, 34 + 26 * Math.sin(t * Math.PI), Math.cos(a) * 95 - 30], [-Math.sin(a), -0.38, -Math.cos(a)], fov];
}
