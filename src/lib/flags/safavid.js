// A Safavid war pennant: a long red triangle with scattered gold, edged in pale green, under a pierced round finial with a spear point, as a book painting of
// 1586 shows it over the Safavid army of 1578. The gold on the painting is too small to read: here small cloud scrolls, no writing.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { flagpole } from '../flags.js';

export const meta = {
  id: 'shared/safavid-pennant', name: { fa: 'بیرق صفوی', en: 'Safavid pennant' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 3, d: 0.5, h: 4.6 }, budget: { tris: 12000, textures: 1 },
  period: 'Safavid, 1578', grade: 'shape, colours and edge: probable (painted eight years later on the other side of the war); gold pattern and size: guess',
  sources: ['painting in a manuscript of 1586: https://commons.wikimedia.org/wiki/File:Secaatname_0072._Safavid_flag_in_1578._Secaatname_(1586).jpg'],
};
let made = null;
function sheet() {
  if (made) return made; const W = 1024, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#a81c1a'; g.fillRect(0, 0, W, H); let a = 5; const r = () => { a = (a * 48271) % 2147483647; return a / 2147483647; };
  // the sheet narrows to a point, so what is drawn is squeezed upright toward it: the scrolls are drawn the more upright, the nearer to the point
  g.strokeStyle = '#d9a441'; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const u = 0.04 + 0.8 * (i + r() * 0.7) / 46, v = 0.16 + 0.68 * ((i * 0.618) % 1), k = 1 / Math.max(0.2, 1 - u); g.save(); g.translate(u * W, v * H); g.scale(1, k * 0.75); g.lineWidth = 3; g.beginPath(); g.arc(-6, 0, 6, 0.4, 5); g.arc(7, 1, 7, 3, 7.4); g.moveTo(13, 4); g.quadraticCurveTo(22, 8, 26, -1); g.stroke(); g.restore(); }
  g.fillStyle = '#7fc3a6'; for (let x = 0; x < W; x++) { const e = Math.min(H / 2, H * 0.085 / Math.max(0.04, 1 - x / W)); g.fillRect(x, 0, 1, e); g.fillRect(x, H - e, 1, e); }
  made = new CanvasTexture(c); made.colorSpace = SRGBColorSpace; made.anisotropy = 8; made.userData.shared = true; return made;
}
export const DESIGN = { ratio: 2.6, look: () => ({ map: sheet(), back: 'same', thru: 0.35, hoist: 0, hem: 0, hemEnd: 0, sheen: 0.8, roughness: 0.6 }), cloth: { taper: 0.94, mass: 0.1 } };
export const safavidPennant = (ctx, o = {}) => flagpole(ctx, { design: DESIGN, w: 2.7, ...o, pole: { h: 4.2, kind: 'wood', r: 0.02, finial: 'dragon', rope: false, ...o.pole } });
export function build(ctx) { return safavidPennant(ctx); }
