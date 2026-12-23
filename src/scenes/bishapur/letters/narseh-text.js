// The text on relief V behind the king: king Narseh (293-302) had his own name set in place of Bahram I's, 11 short lines in Middle Persian. Drawn stroke by stroke after the one
// sharp photo found (NOTES.md, "Inscriptions"); its first line lies in shadow there and is left out, as is whatever else that photo does not show. Today only: in 270 neither the
// relief nor the text was there as they are now (Bahram reigned from 271).
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { cutMap, read, written } from './strokes.js';

export const meta = {
  id: 'bishapur/narseh-text', name: { fa: 'سنگ‌نوشتهٔ نرسی بر نقش‌برجستهٔ پنجم', en: 'Inscription of Narseh on relief V' },
  kind: 'inscription', place: 'bishapur', made: 'code', size: { w: 1.0, d: 0.01, h: 1.2 }, sources: ['places/bishapur/NOTES.md#inscriptions', 'c55', 'c63'], budget: { tris: 0, textures: '1 x 1000x1160 RG' },
};
const FIELD = [-1.02, 0.1, 0.05, 1.26];          // metres from the panel's right edge, and down from the photo's upper edge
const map = async () => cutMap(read((await import('./narseh-strokes.js')).default), FIELD, { px: 950, nib: 0.0075, worn: (s) => 0.5 + 0.5 * s.k });
// mat: the cliff's stone; at: a point of the panel's lower middle [x, z], t: the way along it to the reader's right [x, z], y0: its lower edge, w, h: its size
export function stone(mat, { at, t, y0, w, h }) {
  const f = (v) => v.toFixed(4), k = written(mat, { field: FIELD, key: 'narseh', depth: 0.006, tone: [0.55, 0.48, 0.42], even: 0.45, grain: 0.7,
    where: `wS = dot(vWP.xz - vec2(${f(at[0])}, ${f(at[1])}), vec2(${f(t[0])}, ${f(t[1])})) - ${f(w / 2 - 0.12)}; wY = ${f(y0 + h - 0.53)} - vWP.y; wOn = 1.0;`, side: `vec3(${f(t[0])}, 0.0, ${f(t[1])})` });
  k.ready = map().then((x) => { k.set(x); }); return k;
}
export function build(ctx = {}) { const G = new Group(), w = stone(ctx.mat ?? new MeshStandardMaterial({ color: 0xcbb498, roughness: 0.93 }), { at: [0, 0], t: [1, 0], y0: 0, w: 1.5, h: 2 }), m = new Mesh(new BoxGeometry(1.5, 2, 0.2), w.material); m.position.set(0, 1, -0.1); m.geometry.translate(0, 1, 0); m.position.y = 0; G.add(m); G.userData.ready = w.ready; return G; }
