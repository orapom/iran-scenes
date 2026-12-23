// Packed writing for everything that takes the older form { FORMS, LINES }: draw() and bandSheet() of ink.js (a sheet of your own) and letters() of relief.js (real geometry).
//   import front from './letters/front.js'; const T = lines(front); draw(g, T, 'nur', ...); letters(T, 'nur', { depth: 0.01 });      // the other pens: 'nur-teal', 'nur-gold'
import { core } from './core.js';
const DONE = new WeakMap(); let C = null;
export function lines(pack) {
  let T = DONE.get(pack); if (T) return T; C ||= core(); T = { FORMS: [], LINES: {} };
  const area = (r) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), within = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  for (const [id, t] of Object.entries(pack)) {
    const o = C.open(t); o.pens.forEach((pen, i) => {
      const R = C.loops(o, i).map((r) => ({ r, a: area(r), h: [] })), big = R.reduce((m, q) => (Math.abs(q.a) > Math.abs(m) ? q.a : m), 0), out = R.filter((q) => q.a * big > 0), g = [];
      for (const q of R) if (q.a * big < 0) out.filter((b) => within(q.r[0], b.r)).sort((a, b) => Math.abs(a.a) - Math.abs(b.a))[0]?.h.push(q.r);
      const k = t.h / 8000, f = (r) => r.map(([x, y]) => `${Math.round(x / k)} ${Math.round((t.h - y) / k)}`).join(' '); for (const q of out) { g.push(T.FORMS.length, 0, 0); T.FORMS.push([q.r, ...q.h].map(f).join('/')); }
      T.LINES[i ? `${id}-${pen}` : id] = { w: t.w, h: t.h, k: [k * 1e6, k * 1e6], g };
    });
  }
  DONE.set(pack, T); return T;
}
