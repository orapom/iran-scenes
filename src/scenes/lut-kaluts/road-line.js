// The Shahdad - Nehbandan road's true line past the Kaluts (traced from the satellite picture, scene metres), and
// how far a point lies from it. `level(s)` is filled in by setLevels(): the road runs smoothly over the land.
const L = [[1100, -1122], [961, -861], [822, -600], [676, -389], [522, -178], [435, -28], [344, 133], [250, 285], [144, 422], [5, 580], [-144, 733], [-300, 890], [-456, 1044], [-672, 1268], [-900, 1500], [-1160, 1768], [-1420, 2030], [-1700, 2310]];
const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
const len = S[S.length - 1], STEP = 25; let lv = null; const r = { d: 1e9, s: 0 };
export const road = {
  line: L, len, width: 7.4,
  at(x, z) {
    r.d = 1e9;
    // far off by its bounding diagonal: skip the exact work
    if (Math.abs((x * 0.72 + z * 0.69) - 330) > 420) return r;
    for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], dx = L[i][0] - ax, dz = L[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < r.d) { r.d = d; r.s = S[i - 1] + (S[i] - S[i - 1]) * t; } }
    return r;
  },
  point(s) { let i = 1; while (i < L.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1]); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t]; },
  level(s) { if (!lv) return undefined; const q = Math.min(lv.length - 1.001, Math.max(0, s / STEP)), i = Math.floor(q), f = q - i; return lv[i] * (1 - f) + lv[i + 1] * f; },
  setLevels(ground) { const n = Math.ceil(len / STEP) + 1, a = Array.from({ length: n }, (_, i) => ground(...road.point(Math.min(len, i * STEP)))); lv = a.map((_, i) => { let s = 0, w = 0; for (let k = -4; k <= 4; k++) { const j = i + k; if (j >= 0 && j < n) { s += a[j]; w++; } } return s / w + 0.7; }); },
};
