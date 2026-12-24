// The double man-bulls on the columns of the Tripylon and of the Hundred Columns' northern portico, as built: two bulls' foreparts back to back like the Apadana's (apadana-capital.js), but with a human head on each: a square beard, hair rolled
// at the nape, a bull's ear, the tall crown with its horns, daisies and leaves. Both excavation reports give them by shattered fragments (the 1939 report, p. 93; the 1953 report, pp. 111 and 131: "suggest"); their proportions after the
// report's restored column (ISAC P 60499, 1:40: total height over the foot 2.3 times the saddle's), looked at only; the head is the Gate's own (gate-manbull-head.js), smaller. Frame and foot: as UNIT_BOUNDS' beasts.
import { cap, cut, ell } from './gate-head-carving.js';
import { block, dress, fb, flipX, forepart } from './apadana-capital.js';
import { manBullHeadPrims } from './gate-manbull-head.js';

export const MAN_BOUNDS = [-1.95, -0.02, -0.75, 1.95, 2.42, 0.75];
const K = 0.6, X0 = 1.0, Y0 = 0.47 - 3.1 * K;   // the head's scale and place: the beard's foot 0.47 m, the crown's rim 2.38 m over the unit's foot
const at = (v) => [X0 + K * v[0], Y0 + K * v[1], K * v[2]], many = (a, k = K) => a.map((v) => v * k);
// one of the head's solids, scaled and set down
export function shrink(p) {
  const q = { ...p }; for (const k of ['a', 'b', 'c']) if (q[k]) q[k] = at(q[k]); for (const k of ['k', 'rr', 're', 'ra', 'rb', 'R']) if (typeof q[k] === 'number') q[k] *= K;
  if (q.r !== undefined) q.r = Array.isArray(q.r) ? many(q.r) : q.r * K; if (q.h !== undefined) q.h = Array.isArray(q.h) ? many(q.h) : q.h * K;
  if (q.t === 'loft') { const o = q.ax ? Y0 : X0, u = q.ax ? X0 : Y0; q.st = q.st.map((s) => [o + K * s[0], u + K * s[1], ...many(s.slice(2))]); } if (q.t === 'lat') q.p = q.p.map((v, i) => K * v + (i % 3 === 0 ? X0 : i % 3 === 1 ? Y0 : 0)); return q;
}
// the Gate's locks are a lattice its own shader carves; here, in plain painted stone seen from ten metres below, they are knobs: rows on the beard's front and sides, on the roll at the nape
function locks() {
  const P = [], knob = (x, y, z, r = 0.034) => P.push(ell(at([x, y, z]), [r, r * 0.95, r], 0.006)), L = (y) => y * 1.043 + 0.127, FX = (y) => 0.622 - (y > 3.95 ? (y - 3.95) * 0.3 : 0);
  for (let r = 0; r < 4; r++) for (let j = 0; j < 2; j++) { const y = 4.0 - r * 0.315 - j * 0.105; for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 0.125; knob(FX(y) - 0.18 * u * u, L(y), u); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) knob(0.5 - i * 0.125, L(y), s * 0.385); }
  for (const s of [-1, 1]) for (let j = 0; j < 8; j++) for (let i = 0; i < 5; i++) { const x = 0.06 - i * 0.125, y = 4.48 - j * 0.115; knob(x, L(y), s * (0.785 - 0.25 * (x + 0.2) ** 2 - 0.05 * (j - 3.5) ** 2 / 12), 0.036); }
  // the straight strands between the beard's registers: a groove over and under each
  for (let r = 0; r < 3; r++) for (const d of [0.17, 0.27]) { const y = L(4.02 - r * 0.315 - d) ; P.push(cut(cap(at([0.64, y, -0.4]), at([0.64, y, 0.4]), 0.02, 0.02, 0.006)), ...[-1, 1].map((s) => cut(cap(at([0.6, y, s * 0.4]), at([0.05, y, s * 0.4]), 0.018, 0.018, 0.006)))); }
  return P;
}
let MAN = null;
export function manBullUnit() {
  if (MAN) return MAN; const H = [], neck = [fb(0.95, 1.2, 0.44, 0.45), fb(1.15, 1.24, 0.46, 0.42), fb(1.35, 1.25, 0.54, 0.36), fb(1.5, 1.24, 0.62, 0.3)];
  forepart(H, neck, false); dress(H, 1.02, [1.2, 3]); H.push(ell([0.98, 1.36, 0], [0.3, 0.3, 0.36], 0.08), ...manBullHeadPrims().filter((p) => p.t !== 'lat').map(shrink), ...locks()); return MAN = [...block(), ...H, ...flipX(H)];
}
export const meta = {
  id: 'persepolis-site/manbull-capital', name: { fa: 'سرستون گاو با سر آدمی', en: 'The capital of double man-bulls' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 3.5, d: 1.2, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 90000 },
};
export async function build() { const { Float32BufferAttribute, Mesh } = await import('three'), { sculpt } = await import('./gate-sculpt.js'), { HALL } = await import('./hundred-stone.js'), g = await sculpt({ prims: manBullUnit(), cell: 0.04, bounds: MAN_BOUNDS, noise: 0 }), n = g.attributes.position.count, s = new Float32Array(n * 2).fill(0); for (let i = 0; i < n; i++) s[i * 2] = 0.4; g.setAttribute('aS', new Float32BufferAttribute(s, 2)); return new Mesh(g, HALL.stone({ fresh: true })); }
