// The two great standards of Nader Shah: one in stripes of red, blue and white, the other of red, blue, white and yellow, without any other ornament, as an English
// merchant who was in the camp in the 1740s describes them. He does not give their shape, the order across the cloth or the size: those are ours.
import { CanvasTexture, Group, SRGBColorSpace } from 'three';
import { flagpole } from '../flags.js';

export const meta = {
  id: 'shared/afsharid-standards', name: { fa: 'درفش‌های نادرشاه', en: 'Standards of Nader Shah' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 8, d: 0.6, h: 7.4 }, budget: { tris: 24000, textures: 2 },
  period: 'Afsharid, 1736 to 1747', grade: 'colours in stripes, no device: certain (an eyewitness, 1753); shape, order of the stripes, size: guess',
  sources: ['An historical account of the British trade over the Caspian Sea, 1753, vol. 1, p. 248, as cited in Encyclopaedia Iranica, Flags i: https://www.iranicaonline.org/articles/flags-i/ (seen through a search page)'],
};
const made = {}, C = { red: '#a5201f', blue: '#24427f', white: '#e6e0d0', yellow: '#d0a12c' };
function sheet(l) { const k = l.join(); if (made[k]) return made[k]; const c = document.createElement('canvas'); c.width = 256; c.height = 480; const g = c.getContext('2d'); l.forEach((q, i) => { g.fillStyle = C[q]; g.fillRect(0, Math.round(i * 480 / l.length), 256, Math.ceil(480 / l.length)); }); let a = 9; for (let i = 0; i < 240; i++) { a = (a * 48271) % 2147483647; g.fillStyle = `rgba(0,0,0,${0.03 * a / 2147483647})`; g.fillRect(0, i * 2, 256, 2); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.userData.shared = true; return (made[k] = t); }
const D = (l) => ({ ratio: 1.6, look: () => ({ map: sheet(l), back: 'same', thru: 0.4, hoist: 0, sheen: 0.8, roughness: 0.6 }) });
export const THREE_COLOURS = D(['red', 'blue', 'white', 'red', 'blue', 'white']), FOUR_COLOURS = D(['red', 'blue', 'white', 'yellow', 'red', 'blue', 'white', 'yellow']);
export const naderStandard = (ctx, { colours = 3, ...o } = {}) => flagpole(ctx, { design: colours === 4 ? FOUR_COLOURS : THREE_COLOURS, w: 3.2, ...o, pole: { h: 7, kind: 'wood', r: 0.05, finial: 'spear', finialSize: 0.4, rope: false, ...o.pole } });
export function build(ctx) { const G = new Group(), a = naderStandard(ctx), b = naderStandard(ctx, { colours: 4 }); a.position.x = -4; b.position.x = 0.4; G.add(a, b); return G; }
