// Draws a real wall's mirror work once, piece by piece, into one small texture (a quarter of the panel, if it is symmetric): which way each piece of
// glass leans, what glass it is, and how far each point is from its piece's edge. The shader (mirror-drawn.js) makes glass of it. No photo in it: a
// pattern is a list of lines read off a photo laid flat, in millimetres from the panel's middle, x to the right, y down (README, "Draw your own").
//   pattern = { hw, hh,            half the width and height, mm
//     sym: true,                   only the quarter x > 0, y > 0 is drawn, the others are its mirror images (each piece still leans its own way)
//     glass: { clear: [r, g, b], amber: ... }      what the silver behind the glass gives back, linear; 'bar' and 'clear' are needed; at most 16
//     ground: net,                 what fills everything not in a shape
//     shapes: [{ path, net }],     closed outlines, later ones lie over earlier ones
//     bars: [{ path, w, closed }], glass bars along a line, w mm wide, cut into lengths, bevelled
//     balls: [[x, y, r, glass]],   round pieces;  drops: [{ path, glass }], any outline cut from one piece
//   }
// A net is a function (x, y, o) that fills o: { a, b, c } whole numbers that name the piece, d mm to its edge, g glass, tx, ty its lean (a cut face)
import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, NearestFilter, NoColorSpace, RGBAFormat, SRGBColorSpace } from 'three';
import { baking } from './mirror-bake.js';
export { D_MM, LEAN, LOBE, MEDALLION, curve, hexagons, pyramids, rosettes, triangles, turned } from './mirror-bake.js';

const cache = new Map(), keyOf = (P, px) => (P.id ? `${P.id}-${px}` : null);
// at once (about a second at 2048), or in slices of `ms` so that the page goes on: a promise of the same sheet
export function drawSheet(P, { px = 2048 } = {}) { const g = bake(P, px); let r; do r = g.next(); while (!r.done); return r.value; }
export function drawSheetLater(P, { px = 2048, ms = 7 } = {}) { const key = keyOf(P, px) + '-later'; if (P.id && cache.has(key)) return cache.get(key);
  const g = bake(P, px), p = new Promise((ok, no) => { const go = () => { try { const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < ms); if (r.done) ok(r.value); else setTimeout(go, 4); } catch (e) { no(e); } }; setTimeout(go, 0); }); if (P.id) cache.set(key, p); return p; }
function* bake(P, px) { const key = keyOf(P, px); if (key && cache.has(key)) return cache.get(key); const out = dressed(yield* baking(P, px)); if (key) cache.set(key, out); return out; }
// a sheet whose numbers were made elsewhere (in a worker: `baking(P, px)` run to its end): kept, so that whoever asks for it finds it done
export function given(P, px, raw) { const out = dressed(raw); if (P.id) { cache.set(keyOf(P, px), out); cache.set(`${keyOf(P, px)}-later`, Promise.resolve(out)); } return out; }
function dressed({ A, W, H, M, w, h, s, colours, names }) {
  const map = new DataTexture(A, W, H, RGBAFormat); map.colorSpace = NoColorSpace; map.magFilter = map.minFilter = NearestFilter; map.wrapS = map.wrapT = ClampToEdgeWrapping; map.needsUpdate = true;
  const mean = new DataTexture(M, w, h, RGBAFormat); mean.colorSpace = SRGBColorSpace; mean.magFilter = LinearFilter; mean.minFilter = LinearMipmapLinearFilter; mean.generateMipmaps = true; mean.anisotropy = 8; mean.needsUpdate = true;
  return { map, mean, W, H, s, colours, names, bytes: W * H * 4 + w * h * 5.33 };
}
export const made = (P, px) => { const k = keyOf(P, px); return !!k && cache.has(k); };
