// What people carry in the complete city: jars and baskets on the head, sacks, baskets, bowls, folded cloth and bricks before the body.
// The way of carrying is common in the reliefs and seals of the age; who carries what where is inferred (README.md, evidence table).
import { Mason, M } from './mason.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/burdens', name: { fa: 'بارهایی که مردم می‌برند', en: 'What people carry' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 0.45, d: 0.45, h: 0.5 }, sources: ['README.md'], budget: { tris: 9000 },
};
const BASKET = [[0.13, 0], [0.17, 0.02], [0.215, 0.12], [0.225, 0.2], [0.24, 0.21], [0.215, 0.215], [0.19, 0.14], [0, 0.13]], AO = { solid: false, seg: 18 };
const on = {   // y = 0 at the underside of the load
  jar(m) { m.turned(0, 0, [[0.09, 0], [0.105, 0.03], [0.07, 0.035], [0, 0.035]], { mat: M.cloth, ...AO }); m.turned(0, 0, [[0.05, 0.02], [0.12, 0.08], [0.165, 0.19], [0.155, 0.28], [0.09, 0.35], [0.06, 0.39], [0.085, 0.42], [0.06, 0.42], [0, 0.38]], { mat: M.clay, ...AO }); },
  basket(m) { m.turned(0, 0, BASKET, { mat: M.reed, ...AO }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 0.12 : 0; m.turned(Math.cos(a) * r, Math.sin(a) * r, [[0.02, 0.12], [0.05, 0.15], [0.052, 0.19], [0.02, 0.225], [0, 0.23]], { mat: i % 3 ? M.clay : M.green, solid: false, seg: 8 }); } },
  sack(m) { m.turned(0, 0, [[0.1, 0], [0.19, 0.05], [0.21, 0.17], [0.16, 0.29], [0.06, 0.35], [0.045, 0.37], [0.08, 0.42], [0, 0.4]], { mat: M.plaster, ...AO }); },
  bowl(m) { m.turned(0, 0, [[0.05, 0], [0.12, 0.03], [0.17, 0.09], [0.155, 0.09], [0.1, 0.045], [0, 0.035]], { mat: M.glazeB, ...AO }); },
  cloth(m) { for (let i = 0; i < 4; i++) m.box(-0.2 + i * 0.006, 0.2 - i * 0.008, i * 0.045, i * 0.045 + 0.043, -0.13, 0.13 - i * 0.005, { mat: i % 2 ? M.cloth : M.plaster, solid: false, faces: 'EWSNtu' }); },
  bricks(m) { for (let i = 0; i < 3; i++) m.box(-0.18 + (i % 2) * 0.015, 0.18 + (i % 2) * 0.015, i * 0.095, i * 0.095 + 0.09, -0.12, 0.12, { mat: i % 2 ? M.raw : M.clay, solid: false, faces: 'EWSNtu' }); },
};
on.headBasket = on.basket;
// people: [{ x, y, z, rot, body, load }]
export function burdens(c, people) {
  const m = new Mason({}); m.quiet = true;
  for (const p of people) {
    const H = p.body === 'woman' ? 1.62 : 1.75, head = p.load === 'jar' || p.load === 'headBasket'; m.at(p.x, p.z, -p.rot * 180 / Math.PI); m.at(0, head ? -0.01 : 0.32 * H / 1.75);
    m.dy = p.y + (head ? H - 0.045 : H * 0.575 - (p.load === 'cloth' || p.load === 'bricks' ? 0.02 : 0.06)); on[p.load](m); m.back(); m.back();
  }
  m.dy = 0; return m.mesh(c.brick, 'burdens');
}
export function build() { const m = new Mason({}); m.quiet = true; Object.values(on).forEach((f, i) => { m.at(i * 0.6, 0); f(m); m.back(); }); return m.mesh(masonry({ age: 0 }), 'burdens'); }
