// The rock round relief II: the grey brow that hangs over it, the cheek of raw rock curling in at the right, the pier at the left and the pale trodden shelf at its foot. Within about a metre and a
// half of the carving its shape was measured in ten visitors' photos (../reliefs/measured/rock.py); farther out it runs into a plain profile of our own, and into the cliff. The stone's
// fine grain is the shared rock's skin (src/lib/rock/), its colours are laid on by hand after rel2-hk39, rel2-hk40, rel2-hd5, rel2-hd6. The same in both states: nobody knows how the brow looked in 270.
import { sheets } from './rock-sheet.js';
import { tone, stains, mottle, rough, pits } from './relief-5-rock.js';
import { n3, f3 } from './rock-form.js';
import { sm, mix } from './plan.js';

export const meta = {
  id: 'bishapur/relief-2-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ دوم', en: 'Brow and shelf of relief II' }, kind: 'terrain', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/measured/rock.py', size: { w: 21, d: 6, h: 12 },
  sources: ['places/bishapur/NOTES.md#relief-ii', 'rel2-hk39', 'rel2-hk40', 'rel2-hd5', 'rel2-hd6', 'rel2-sa', 'f159', 'f163'], budget: { tris: 190000 },
};
const GREY = [0.72, 0.76, 0.84], PALE = [1.30, 1.30, 1.28], DARK = [0.30, 0.33, 0.38], OCHRE = [1.10, 0.92, 0.70], SHELF = [1.40, 1.38, 1.34], SOIL = [1.02, 1.00, 0.94];
let FIELD = null;
const field = async () => (FIELD ??= import('../reliefs/measured/relief-2-surround.js').then((D) => {
  const [w, h] = D.size, s = atob(D.depth), T = new Float32Array(w * h), [lo, hi] = D.range; for (let i = 0; i < T.length; i++) T[i] = lo + (hi - lo) * (s.charCodeAt(i * 2) + 256 * s.charCodeAt(i * 2 + 1)) / 65535;
  const [x0, x1, y0, y1] = D.view, E = D.eye, K = D.scale;
  return (a, b) => { const x = Math.min(w - 1.001, a * (w - 1)), y = Math.min(h - 1.001, (1 - b) * (h - 1)), i = x | 0, j = y | 0, p = x - i, q = y - j, o = j * w + i, t = (T[o] * (1 - p) + T[o + 1] * p) * (1 - q) + (T[o + w] * (1 - p) + T[o + w + 1] * p) * q; return [(E[0] + mix(x0, x1, a) * t) * K, (E[1] + mix(y0, y1, b) * t) * K, (E[2] - t) * K]; };
}));
// at(u, v, d), right, out: as in rock-sheet.js; base: the ground before it over the panel's foot; ground(x, z): its height there
export async function rock(frame, bounce, base = -0.7, ground = null) {
  const at = await field(), { G, sheet } = await sheets(frame, { bounce, sun: -1, name: 'relief-2-rock', skin: 1 });
  sheet(460, 264, (a, b) => {
    let [u, v, d] = at(a, b);
    d = Math.max(d, -1 + 1.48 * Math.max(sm(0.05, -0.05, v), sm(4.45, 4.55, v), sm(0.02, -0.08, u), sm(12.44, 12.54, u)));   // (over the lip the cliff keeps round its opening)
    const rim = Math.min(sm(0, 0.06, a), sm(1, 0.94, a), sm(1, 0.92, b)), inside = sm(0, 0.12, Math.min(u + 0.02, 12.48 - u, v + 0.02, 4.54 - v)) * sm(0.2, 0.05, d); d = mix(-1.2, d, rim);
    const brk = (1 - inside) * sm(0.15, 0.6, d), hole = pits(u, v, d) * brk * sm(4.8, 5.4, v), up = sm(4.3, 4.9, v), under = up * sm(1.7, 1.0, d), low = sm(0.25, -0.05, v), side = (1 - up) * (1 - low), n = ((f3(u * 0.7, v * 0.9, d + 3, 4) - 0.5) * 0.34 * sm(5.9, 6.8, v) + (f3(u * 2.1, v * 2.4, d * 2, 3) - 0.5) * 0.09 * (1 - 0.6 * low)) * (1 - inside) + rough(u, v, d) * brk * mix(0.42, 0.72, sm(5.0, 6.2, v));
    // stains: grey face with white lime and dark lichen drawn down it, ochre under the brow, the shelf washed pale
    const w = u + (f3(u * 0.7, v * 0.9, d + 71, 4) - 0.5) * 1.8, run = sm(0.50, 0.72, n3(w * 1.5, v * 0.3, 9) * 0.6 + n3(w * 4.6, v * 0.6, 4) * 0.4), drip = sm(0.54, 0.72, n3(w * 1.1 + 7, v * 0.35, 29) * 0.75 + n3(w * 3.7, v * 0.5, 31) * 0.25), st = stains(u, v, 5), warm = sm(0.46, 0.68, n3(u * 0.5, v * 0.6, 33));
    let c = tone(tone(tone(GREY, OCHRE, warm * 0.55), DARK, Math.max(st * 0.6, drip * 0.8 * up)), PALE, run * 0.8 * (up + side * sm(1.0, -0.2, u))); c = tone(c, OCHRE, under * 0.75); c = tone(c, DARK, under * mix(0.25, 0.8, drip));
    c = tone(c, SHELF, low * 0.9); c = tone(c, DARK, low * sm(0.62, 0.72, n3(u * 0.6, d * 0.8, 61)) * 0.7);
    return { u: u + n * 0.1, v: v + n * 0.35, d: d + n - hole, c: mottle(c, u, v, d), m: [u + 8, v + d * 0.7 + 3], ao: (1 - 0.68 * under) * (1 - 0.3 * sm(0.5, 0.1, d) * side) * (1 - hole * 3) };
  }, false, 'relief-2-surround', 0.8);
  if (ground) sheet(130, 56, (a, b) => {   // the trodden pale ground before it, falling away into the road's own gravel
    const u = -3.6 + a * 19.7, d = 1.7 + b * 6.2, p = frame.at(u, 0, d), e = sm(0, 0.10, a) * sm(1, 0.90, a) * sm(1, 0.72, b), v = Math.min(ground(p[0], p[2]), base); return { u, d, v: v - 0.10 + e * (0.19 + (f3(u * 0.8, d * 0.8, 12, 4) - 0.5) * 0.12), c: mottle(SOIL, u, d, 1), m: [u + 8, d], ao: 0.95 };
  }, true, 'relief-2-ground', 0.6);
  return G;
}
export async function build() {   // by itself: the frame of an empty panel
  return rock({ at: (u, v, d) => [u - 6.23, v + 0.7, d], right: [1, 0], out: [0, 1] }, { value: new (await import('three')).Color(0, 0, 0) });
}
