// Udder and scrotum: soft hanging bags between the hind legs. bag(skin, { at: [y, z], r: [x, y, z], n: 1 | 2, teats, hair }, lv)
import { KIND } from './skin.js';
export function bag(skin, b, lv = 0) {
  if (lv > 1) return; const n = lv ? 4 : 9, m = lv ? 6 : 14, [y, z] = b.at, ball = (c, r, down) => skin.net(n, m, (t, u) => { const a = t * Math.PI, s = Math.sin(a), q = -Math.cos(a); return [[c[0] + r[0] * s * Math.cos(u * 6.2832), c[1] - r[1] * q * (q > 0 ? 1 : 1 + down), c[2] + r[2] * s * Math.sin(u * 6.2832)], t, 0, 0.6 + 0.4 * t]; }, { root: [0, y, z], kind: KIND.skin, flip: true, skin: [0.8, 0, 0, b.hair ? 0.4 : 0] });
  for (const s of b.n === 2 ? [-1, 1] : [0]) ball([s * b.r[0] * 0.62, y, z], b.r, b.neck ?? 0.6);
  if (b.teats && !lv) for (const s of [-1, 1]) ball([s * b.r[0] * 0.5, y - b.r[1] * 0.95, z + b.r[2] * 0.1], [b.teats, b.teats * 2.4, b.teats], 0);
}
