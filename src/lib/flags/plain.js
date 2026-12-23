// Plain coloured cloth: the unlettered flags of shrines, mosques and mourning. One small sheet for each colour, uneven as dyed cloth is.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { flagpole } from '../flags.js';

export const meta = {
  id: 'shared/plain-flags', name: { fa: 'پرچم‌های یک‌رنگ', en: 'Plain coloured flags' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 9, d: 2, h: 5.1 }, budget: { tris: 40000 },
  sources: ['the plain green, red, black and white flags in the photographs of the scenes (src/lib/flags/README.md); the tones are ours, by eye'],
};
export const COLOURS = { red: '#b3121c', green: '#0f7a3e', black: '#141416', white: '#eceae3', yellow: '#dcae22', blue: '#1c5fa3' };
const made = new Map();
export function plainTexture(color) {
  if (made.has(color)) return made.get(color); const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = COLOURS[color] || color; g.fillRect(0, 0, 256, 128);
  let a = 99; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; for (let i = 0; i < 128; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.012 + 0.02 * r()})`; g.fillRect(0, i, 256, 1); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true; made.set(color, t); return t;
}
export function plainLook(color) { return { map: plainTexture(color), back: 'same', thru: color === 'black' ? 0.12 : 0.5, hem: 0.014, hemEnd: 0.02, hoist: 0, thread: COLOURS[color] || color, stitch: 0.4, crease: 0.55 }; }
export function build(ctx) { const G = flagpole(ctx, { design: 'green', w: 1.6, at: [[-3, 0, 0]], pole: { h: 5 } }), U = [G.userData.update]; ['red', 'black', 'white'].forEach((d, i) => { const q = flagpole(ctx, { design: d, w: 1.6, at: [[i * 2 - 1, 0, 0]], pole: { h: 5 } }); G.add(q); U.push(q.userData.update); delete q.userData.update; }); G.userData.update = (...a) => U.forEach((f) => f(...a)); return G; }
