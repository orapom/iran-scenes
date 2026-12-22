// The garden loggia's round column: a pink stone base (one wide torus), a plain shaft with a slight taper, a capital of
// a fluted neck between two fillets with a ring of small tongues below, a round plate and a square abacus
// (white-palace-168, crop at 130,215; 166). Turned in code from the measured profile; ~6.2 m high, 0.70 m thick at the foot.
import { Soup } from './geo.js';
import { materials } from './stone.js';

export const meta = {
  id: 'saadabad-palace/white-palace-column', name: { fa: 'ستون گرد ایوان باغ', en: 'White Palace: loggia column' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 0.98, d: 0.98, h: 6.18 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (166, 168)'], budget: { tris: 2600 },
};
// H: from the floor to the underside of the beam. Returns { shaft, base } soups at the origin
export function columnSoups(H = 6.18) {
  const s = new Soup(), b = new Soup(), r0 = 0.35, r1 = 0.315, c = H - 0.6, seg = 36; s.wash = 1; b.ao = 0.85;
  b.lathe(0, 0, [[0.47, 0], [0.47, 0.03], [0.485, 0.06], [0.485, 0.11], [0.46, 0.15], [0.4, 0.17], [0.36, 0.175]], seg);
  s.lathe(0, 0, [[r0 + 0.02, 0.172], [r0 + 0.02, 0.2], [r0, 0.23], [r0, 1.4], [r1, c - 0.03]], seg);
  s.lathe(0, 0, [[r1, c - 0.03], [r1 + 0.012, c - 0.02], [r1 + 0.012, c + 0.1], [r1 + 0.035, c + 0.11], [r1 + 0.035, c + 0.14], [r1 + 0.012, c + 0.15], [r1 + 0.012, c + 0.36], [r1 + 0.05, c + 0.38], [r1 + 0.1, c + 0.42], [r1 + 0.1, c + 0.45]], seg);
  // the flutes' ribs and the tongues below them
  const at = (a, R) => (u, v, d) => [Math.cos(a) * (R + d) - Math.sin(a) * u, v, Math.sin(a) * (R + d) + Math.cos(a) * u];
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; s.ao = 0.95; for (const [w, v0, v1, d] of [[0.032, c + 0.15, c + 0.36, 0.045], [0.034, c - 0.01, c + 0.1, 0.032]]) { const f = at(a, r1); s.slab((u, v, q) => f(-u, v, q), -w, w, v0, v1, 0, d); } }
  s.ao = 0.9; s.box(-0.47, H - 0.15, -0.47, 0.47, H, 0.47, 'Y'); return { shaft: s, base: b };
}
export function build() { const { shaft, base } = columnSoups(), M = materials(), m = shaft.mesh(M.trim, 'wp-column'); m.add(base.mesh(M.pink, 'wp-column-base')); return m; }
