// The rivers of the main page's map (src/map/home-rivers.json) from the 3D map's (site/terrain/rivers.json): turned into the
// flat map's units, thinned, joined, and sorted into five sizes by the land they drain; those dry most of the year apart.
//   node tools/make-home-rivers.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { inv } from '../src/map/albers.js';
import { project } from '../src/map/project.js';

const H = JSON.parse(readFileSync('src/map/home.json', 'utf8')), B = H.box.map((v) => v / H.q), Q = 20;
const R = JSON.parse(readFileSync('site/terrain/rivers.json', 'utf8')), inIran = (x, y) => x > -10 && x < 1010 && y > -10 && y < 910;
const SIZE = [90000, 30000, 12000, 5000, 1800], IRAN = [40000, 14000, 5000, 2200, 900];   // km2 drained; Iran's own rivers count from less
function thin(p, e) {   // Douglas-Peucker
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, n = -1; const [x, y] = p[a], dx = p[b][0] - x, dy = p[b][1] - y, l = Math.hypot(dx, dy); for (let i = a + 1; i < b; i++) { const d = l ? Math.abs((p[i][0] - x) * dy - (p[i][1] - y) * dx) / l : Math.hypot(p[i][0] - x, p[i][1] - y); if (d > m) { m = d; n = i; } } if (m > e) { keep[n] = 1; st.push([a, n], [n, b]); } }
  return p.filter((_, i) => keep[i]);
}
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!*()[]{}<>:;,?@#$%^&+=/|~';   // as in make-home-map.mjs
const num = (v) => { let u = v < 0 ? -2 * v - 1 : 2 * v, s = ''; while (u >= 45) { s += A[45 + (u % 45)]; u = Math.floor(u / 45); } return s + A[u]; }, enc = (l) => l.map(num).join('');
const key = (p) => p.map((v) => Math.round(v * Q)).join(), out = Array.from({ length: 10 }, () => []);
for (const r of R) {
  let x = 0, y = 0; const p = []; for (let i = 0; i < r.p.length; i += 2) { x += r.p[i]; y += r.p[i + 1]; p.push(project(...inv(x / 10, y / 10))); }
  if (!p.some(([a, b]) => a > B[0] && a < B[0] + B[2] && b > B[1] && b < B[1] + B[3])) continue;
  const near = p.some(([a, b]) => inIran(a, b)), a = r.a || 0; let s = (near ? IRAN : SIZE).findIndex((v) => a >= v); if (r.ne && s < 0) s = 2; if (r.ne && a >= 20000) s = Math.min(s, 1);   // (Natural Earth's pieces join the traced ones)
  if (s < 0 || (!near && s > 2)) continue;
  out[s + (r.d ? 5 : 0)].push(p);
}
const res = out.map((L) => {   // pieces end to end become one line
  const start = new Map(); for (const p of L) { const k = key(p[0]); if (!start.has(k)) start.set(k, []); start.get(k).push(p); }
  const used = new Set(), lines = [], ends = new Set(L.map((p) => key(p[p.length - 1])));
  for (const first of [...L.filter((p) => !ends.has(key(p[0]))), ...L]) { if (used.has(first)) continue; let c = first.slice(); used.add(first); for (;;) { const n = (start.get(key(c[c.length - 1])) || []).find((p) => !used.has(p)); if (!n) break; used.add(n); c = c.concat(n.slice(1)); } lines.push(c); }
  return lines.map((l) => { const q = thin(l, 0.12), o = []; let px = 0, py = 0; for (const [x, y] of q) { const a = Math.round(x * Q), b = Math.round(y * Q); o.push(a - px, b - py); px = a; py = b; } return o; }).filter((l) => l.length > 5).map(enc).join(' ');
});
const js = JSON.stringify({ q: Q, wet: res.slice(0, 5), dry: res.slice(5) }); writeFileSync('src/map/home-rivers.json', js);
console.log((js.length / 1024).toFixed(0), 'KB', res.map((r) => r.split(' ').length).join(' '));
