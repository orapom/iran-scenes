// Packed writing for everything that takes the older form { FORMS, LINES }: draw() and bandSheet() of ink.js (a sheet of your own) and letters() of relief.js (real geometry).
//   import front from './letters/front.js'; const T = lines(front); draw(g, T, 'nur', ...); letters(T, 'nur', { depth: 0.01 });      // the other pens: 'nur-teal', 'nur-gold'
import { core } from './core.js';
const DONE = new WeakMap(); let C = null;
export function lines(pack) {
  let T = DONE.get(pack); if (T) return T; C ||= core(); T = { FORMS: [], LINES: {} };
  const area = (r) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), turn = (r, s) => (area(r) * s < 0 ? [...r].reverse() : r);
  for (const [id, t] of Object.entries(pack)) {
    const o = C.open(t), k = t.h / 8000, f = (r) => r.map(([x, y]) => `${Math.round(x / k)} ${Math.round((t.h - y) / k)}`).join(' ');
    o.pens.forEach((pen, i) => {      // each shape as it is stored, its holes the other way round; bake/areas.mjs compares the ink drawn with the ink stored
      const g = []; for (const S of C.rings(o, i)) { g.push(T.FORMS.length, 0, 0); T.FORMS.push(S.map((r, j) => f(turn(r, j ? -1 : 1))).join('/')); }
      T.LINES[i ? `${id}-${pen}` : id] = { w: t.w, h: t.h, k: [k * 1e6, k * 1e6], g };
    });
  }
  DONE.set(pack, T); return T;
}
