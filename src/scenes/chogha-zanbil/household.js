// The life of a house of the finished city, out of doors: upper rooms and gear on the flat roofs, work and water in the open
// courts. That roofs were lived on, that corn was ground and cloth woven in courts is known from towns of this age and region;
// what stood where in these palaces is inferred (README.md, evidence table).
import { Mason, M } from './mason.js';
import { jar } from './vessels.js';
import { rng } from '../../tex.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/household', name: { fa: 'زندگی روی بام‌ها و در حیاط‌ها', en: 'Life on the roofs and in the courts' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 8, d: 6, h: 3.4 }, sources: ['README.md'], budget: { tris: 60000 },
};
const quietly = (m, f) => { const q = m.quiet; m.quiet = true; f(); m.quiet = q; };
const rod = (m, x, z, y0, y1, r) => m.turned(x, z, [[r, y0], [r * 0.9, (y0 + y1) / 2], [r * 0.8, y1], [0, y1]], { mat: M.wood, seg: 7, solid: false });

// a small room on the roof with a doorway on its long side, crenels round its own top, a mat hung in the door
export function upperRoom(m, x0, z0, x1, z1, y, h, R) {
  const t = 0.5, c = x0 + (x1 - x0) * (0.3 + R() * 0.4), a = c - 0.5, b = c + 0.5, o = { mat: M.plaster, foot: y };
  quietly(m, () => {
    m.box(x0, x1, y, y + h, z0, z0 + t, { ...o, faces: 'EWSN' }); m.box(x0, x0 + t, y, y + h, z0 + t, z1 - t, { ...o, faces: 'EW' }); m.box(x1 - t, x1, y, y + h, z0 + t, z1 - t, { ...o, faces: 'EW' });
    m.box(x0, a, y, y + h, z1 - t, z1, { ...o, faces: 'EWSN' }); m.box(b, x1, y, y + h, z1 - t, z1, { ...o, faces: 'EWSN' }); m.box(a, b, y + 1.9, y + h, z1 - t, z1, { ...o, faces: 'SNu' }); m.box(x0, x1, y + h - 0.1, y + h, z0, z1, { ...o, faces: 'tu' });
    m.box(a - 0.1, b + 0.1, y + 1.9, y + 2.04, z1 - 0.1, z1 + 0.07, { mat: M.wood, faces: 'EWSut' }); m.box(a, b, y + 0.55, y + 1.9, z1 - 0.2, z1 - 0.17, { mat: M.reed, faces: 'SNu', ao: 0.8 });
    m.crenels(x0, x1, y + h, z0, z1, { pitch: 1.1, mat: M.plaster, solid: false });
  });
}
export function ladder(m, x, z, y0, y1, lean = 0.7) {   // its foot at z, its head at z - lean
  quietly(m, () => { for (const s of [-0.22, 0.22]) m.quad([[x + s - 0.03, y0, z], [x + s + 0.03, y0, z], [x + s + 0.03, y1, z - lean], [x + s - 0.03, y1, z - lean]], [0, 0.2, 0.98], [[0, 0], [0.06, 0], [0.06, 3], [0, 3]], { mat: M.wood });
    const n = Math.floor((y1 - y0) / 0.32); for (let i = 1; i < n; i++) { const t = i / n, y = y0 + (y1 - y0) * t, c = z - lean * t; m.box(x - 0.26, x + 0.26, y - 0.02, y + 0.02, c - 0.02, c + 0.03, { mat: M.wood }); } });
}
function shelter(m, x, z, y, w, d) {   // reed mats on four poles
  quietly(m, () => { for (const a of [0.1, w - 0.1]) for (const b of [0.1, d - 0.1]) m.turned(x + a, z + b, [[0.05, y], [0.045, y + 2.0], [0, y + 2.0]], { mat: M.wood, seg: 7, solid: false }); for (let i = 0; i <= 4; i++) m.box(x - 0.1, x + w + 0.1, y + 2, y + 2.05, z + d * i / 4 - 0.025, z + d * i / 4 + 0.025, { mat: M.wood }); m.box(x - 0.15, x + w + 0.15, y + 2.05, y + 2.1, z - 0.2, z + d + 0.2, { mat: M.reed }); });
}
const mat = (m, x, z, y, w, d) => m.box(x, x + w, y, y + 0.03, z, z + d, { mat: M.reed, faces: 'EWSNt' });
const heap = (m, x, z, y, r, h, mt) => m.turned(x, z, [[r, y], [r * 0.8, y + h * 0.4], [r * 0.42, y + h * 0.82], [0, y + h]], { mat: mt, seg: 14, solid: false });

// plan's roofs at height h: every fourth larger room carries an upper one; the others mats, jars, bundles and drying corn
export function roofLife(m, plan, h, seed = 1) {
  const R = rng(seed * 131 + 7); let k = Math.floor(R() * 3);
  for (const o of plan.rooms) {
    const r = Array.isArray(o) ? o : o.r; if (o.open) continue; const [x0, z0, x1, z1] = r, w = x1 - x0, d = z1 - z0, S = Math.min(w, d), L = Math.max(w, d); if (S < 2.4 || L < 3) continue;
    const y = h + 0.005, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; k++;
    if (k % 4 === 0 && S > 2.6) { const l = Math.min(L, 5.2 + R() * 1.6) / 2, s = S / 2 + 0.35; if (w > d) upperRoom(m, cx - l, cz - s, cx + l, cz + s, y, 2.5 + R() * 0.5, R); else { m.at(cx, cz, 90); upperRoom(m, -l, -s, l, s, y, 2.5 + R() * 0.5, R); m.back(); } continue; }
    quietly(m, () => {
      const n = Math.max(1, Math.floor(L / 6)); for (let i = 0; i < n; i++) { const u = (w > d ? x0 : z0) + (i + 0.25 + R() * 0.5) * L / n, px = w > d ? u : cx, pz = w > d ? cz : u, q = R(); if (q < 0.26) { mat(m, px - 1, pz - 0.9, y, 1.9, 0.8); mat(m, px - 0.9, pz + 0.1, y, 1.9, 0.75); }
        else if (q < 0.44) { mat(m, px - 1.1, pz - 0.8, y, 2.2, 1.6); m.turned(px, pz, [[0.85, y + 0.03], [0.6, y + 0.07], [0, y + 0.085]], { mat: M.reed, seg: 14, solid: false }); }
        else if (q < 0.6) for (let j = 0; j < 7; j++) m.box(px - 1.1 + R() * 0.2, px + 1.0 + R() * 0.2, y + (j > 3 ? 0.17 : 0), y + (j > 3 ? 0.33 : 0.17), pz - 0.42 + (j % 4) * 0.2 + (j > 3 ? 0.1 : 0), pz - 0.25 + (j % 4) * 0.2 + (j > 3 ? 0.1 : 0), { mat: M.reed });
        else if (q < 0.76) { const e = m.dy; m.dy = e + y - 0.1; for (let j = 0; j < 3; j++) jar(m, px - 0.7 + j * 0.6, pz + (R() - 0.5) * 0.3, 0.4 + R() * 0.15); m.dy = e; }
        else if (q < 0.9 && S > 2.6) shelter(m, px - 1.2, pz - 1, y, 2.4, 2); }
    });
  }
}
// an upright loom: two posts, a beam, the cloth begun at its top, warp threads drawn down by a row of clay weights
export function loom(m, x, z) {
  quietly(m, () => { for (const s of [-0.75, 0.75]) rod(m, x + s, z, 0, 1.95, 0.05); m.box(x - 0.9, x + 0.9, 1.84, 1.93, z - 0.05, z + 0.05, { mat: M.wood }); m.box(x - 0.62, x + 0.62, 1.1, 1.84, z - 0.012, z + 0.012, { mat: M.cloth });
    for (let i = 0; i < 16; i++) { const c = x - 0.6 + i * 0.08; m.box(c - 0.004, c + 0.004, 0.32, 1.1, z - 0.004, z + 0.004, { mat: M.gypsum, faces: 'EWSN' }); if (i % 2) m.turned(c, z, [[0.02, 0.2], [0.042, 0.25], [0.03, 0.33], [0, 0.34]], { mat: M.clay, seg: 7, solid: false }); } });
  m.each((g, f) => g.box(f, x - 0.8, x + 0.8, z - 0.08, z + 0.08, 1.9));
}
function quern(m, x, z, R) {   // a saddle stone on its bed of mud, the rubber on it, a bowl for the meal and a sack
  quietly(m, () => { m.turned(x, z, [[0.36, 0], [0.33, 0.14], [0, 0.15]], { mat: M.plaster, seg: 14 }); m.box(x - 0.27, x + 0.27, 0.13, 0.23, z - 0.15, z + 0.15, { mat: M.stone }); m.box(x - 0.05, x + 0.07, 0.23, 0.3, z - 0.18, z + 0.18, { mat: M.stone }); m.turned(x + 0.55, z + 0.1, [[0.1, 0], [0.19, 0.1], [0.17, 0.1], [0, 0.04]], { mat: M.clay, seg: 14 }); mat(m, x - 0.95, z - 0.5, 0.02, 0.6, 0.9); m.turned(x + 0.35, z - 0.5, [[0.2, 0], [0.25, 0.2], [0.2, 0.42], [0.08, 0.52], [0.12, 0.62], [0, 0.58]], { mat: M.gypsum, seg: 12 }); });
}
// an open court w by d: the middle stays free; its corners and the strip two to four metres off the walls carry the day's work
export function courtLife(m, [x0, z0, x1, z1], doors, seed = 1) {
  const R = rng(seed * 53 + 11), w = x1 - x0, d = z1 - z0; if (Math.min(w, d) < 8) return;
  const clear = (x, z, r) => !doors.some((q) => { const cx = (q[0] + q[2]) / 2, cz = (q[1] + q[3]) / 2, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, l = Math.hypot(mx - cx, mz - cz) || 1, t = Math.max(0, Math.min(l, ((x - cx) * (mx - cx) + (z - cz) * (mz - cz)) / l)); return Math.hypot(x - cx - (mx - cx) * t / l, z - cz - (mz - cz) * t / l) < r + 0.8; });
  const things = [(x, z) => loom(m, x, z), (x, z) => quern(m, x, z, R), (x, z) => { heap(m, x, z, 0, 0.9, 0.55, M.reed); heap(m, x + 1.1, z + 0.3, 0, 0.55, 0.32, M.reed); }, (x, z) => { for (let i = 0; i < 4; i++) jar(m, x + (i % 2) * 0.62, z + Math.floor(i / 2) * 0.6, 0.42 + R() * 0.16); },
    (x, z) => quietly(m, () => { mat(m, x - 1.1, z - 0.7, 0.02, 2.2, 1.4); m.turned(x - 0.3, z, [[0.09, 0.05], [0.2, 0.13], [0.17, 0.13], [0, 0.08]], { mat: M.clay, seg: 14 }); m.turned(x + 0.35, z + 0.2, [[0.16, 0.05], [0.2, 0.2], [0.17, 0.32], [0.14, 0.32], [0, 0.22]], { mat: M.reed, seg: 12 }); }), (x, z) => quern(m, x, z, R)];
  let k = seed; for (let tries = 0, n = 0; tries < 60 && n < Math.min(7, w * d / 60); tries++) {
    const side = tries % 4, e = 4.6 + R() * 1.6, x = side < 2 ? (side ? x1 - e : x0 + e) : x0 + 3.5 + R() * (w - 7), z = side < 2 ? z0 + 3.5 + R() * (d - 7) : side === 2 ? z0 + e : z1 - e;
    if (!clear(x, z, 1.4) || Math.hypot(x - (x0 + x1) / 2, z - (z0 + z1) / 2) < 3 || put.some(([a, b]) => Math.hypot(a - x, b - z) < 3.4)) continue; put.push([x, z]); things[k++ % things.length](x, z); n++;
  }
  put.length = 0;
}
const put = [];
export function build() { const m = new Mason({}), R = rng(3); courtLife(m, [0, 0, 20, 18], [[9, -1, 11, 0]], 2); upperRoom(m, 22, 0, 27, 3.4, 0, 2.7, R); ladder(m, 28, 2, 0, 3); return m.mesh(masonry({ age: 0 })); }
