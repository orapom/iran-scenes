// Flags of the Qajars, each for its own reign only: the red flag of the foot soldiers and the blue standard of the horse under Fath-Ali Shah, as a French officer who
// served there in 1812-13 had them drawn; the white flag edged in green, with the lion, sword and sun, of Naser al-Din Shah's time. Never in a scene of today.
// The devices are traced from the old prints (traced.js). The line of writing under Fath-Ali Shah's lions cannot be read on the print: it is left out.
import { CanvasTexture, Group, SRGBColorSpace } from 'three';
import { Cloth, flagpole } from '../flags.js';
import { TRACED } from './traced.js';

export const meta = {
  id: 'shared/qajar-flags', name: { fa: 'پرچم‌های قاجار', en: 'Flags of the Qajars' }, kind: 'prop', place: 'shared', made: 'code', generator: 'src/lib/flags/bake/trace.py', size: { w: 8, d: 0.6, h: 5.2 }, budget: { tris: 40000, textures: 3 },
  period: 'Fath-Ali Shah, 1812 to 1813 (red, blue); Naser al-Din Shah, about 1878 to 1896 (white)', grade: 'red and blue: certain (an eyewitness, printed 1825), sizes ours; white: probable (cards of 1878 and 1888: one edges it green, one blue; green is taken)',
  sources: ['plate of 1825: https://commons.wikimedia.org/wiki/File:Drapeau_et_etendard_persans_1797-1848.jpg', 'card of 1888: https://commons.wikimedia.org/wiki/File:Shah_of_Persia,_from_the_Rulers,_Flags,_and_Coats_of_Arms_series_(N126-1)_issued_by_W._Duke,_Sons_%26_Co._MET_DPB873794.jpg', 'card of 1878: https://commons.wikimedia.org/wiki/File:Pavilion_of_Persia_in_Expo_1878,_Paris_2.jpg'],
};
const made = {}, path = (s) => { const p = new Path2D(); for (const r of s.split(';')) { const v = r.split(' '); p.moveTo(+v[0], +v[1]); for (let i = 2; i < v.length; i += 2) p.lineTo(+v[i], +v[i + 1]); p.closePath(); } return p; };
function sheet(k) {
  if (made[k]) return made[k]; const T = TRACED[k], old = k !== 'white', W = 1024, H = Math.round(old ? W * T.size[1] / T.size[0] : W / 1.6), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = { red: '#a81420', blue: '#1b3f8c', white: '#ece8dc' }[k]; g.fillRect(0, 0, W, H); let a = 77; for (let i = 0; i < H; i += 2) { a = (a * 48271) % 2147483647; g.fillStyle = `rgba(0,0,0,${0.035 * a / 2147483647})`; g.fillRect(0, i, W, 2); }
  const lay = (n, col) => { g.fillStyle = col; g.fill(path(T[n]), 'evenodd'); };
  if (old) { const [w, h] = T.size; g.save(); g.scale(W / w, H / h); lay('gold', '#d8a63a'); lay('dark', '#5b3a12'); g.restore(); }
  else { const e = H * 0.13, s = H * 0.62 / T.size[1]; g.fillStyle = '#1f7a45'; g.fillRect(0, 0, W, e); g.fillRect(0, H - e, W, e); g.fillRect(W - e, 0, e, H); g.save(); g.translate((W - e) / 2 - T.size[0] * s / 2, H / 2 - T.size[1] * s * 0.48); g.scale(s, s); lay('ray', '#c9982f'); lay('whole', '#b5782f'); lay('ray', '#c9982f'); lay('sun', '#e9ae2b'); lay('dark', '#3a2412'); g.restore(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.userData.shared = true; return (made[k] = t);
}
const old = (k) => ({ ratio: TRACED[k].size[0] / TRACED[k].size[1], look: () => ({ map: sheet(k), back: 'through', thru: 0.3, hoist: 0, hem: 0, hemEnd: 0, fringe: 0.05, fringeOn: 'all', thread: '#c9a03a', sheen: 1, roughness: 0.55 }), cloth: { mass: 0.17 } });
export const FOOT = old('red'), HORSE = old('blue'), WHITE = { ratio: 1.6, look: () => ({ map: sheet('white'), back: 'through', thru: 0.45, hoist: 0.03 }) };
// the ribbons tied under the finial
function ribbons(ctx, at, color, o) { const c = new Cloth(ctx, { hang: 'pole', w: 0.7, h: 0.05, grid: [16, 4], near: 1, pole: 0.02, items: at.flatMap(([x, y, z]) => [{ at: [x, y, z], color }, { at: [x, y - 0.05, z], scale: 0.8, color }]), look: { hem: 0, hemEnd: 0, fringe: 0.02, fringeOn: 'end', thread: '#d9b45a', crease: 0.1 }, ...o }); return c.object; }
function carried(ctx, design, w, pole, ribbon, { at = [[0, 0, 0]], ...o }) { const p = { rope: false, kind: 'wood', r: 0.02, ...pole, ...o.pole }, G = flagpole(ctx, { design, w, at, gap: 0.1, ...o, pole: p }); G.add(ribbons(ctx, at.map(([x, y, z]) => [x, y + p.h - 0.04, z]), ribbon, { still: o.still, wind: o.wind, calm: o.calm })); return G; }
export const qajarFoot = (ctx, o = {}) => carried(ctx, FOOT, 1.4, { h: 3.4, color: '#8c1c22', finial: 'hand', finialSize: 0.24, finialColor: '#c9ccd0' }, '#e6e2d6', o);
export const qajarHorse = (ctx, o = {}) => carried(ctx, HORSE, 0.95, { h: 2.9, color: '#1f3f86', finial: 'spear', finialSize: 0.24 }, '#a92025', o);
export const qajarWhite = (ctx, o = {}) => flagpole(ctx, { design: WHITE, w: 2.4, ...o, pole: { h: 5, kind: 'wood', finial: 'ball', ...o.pole } });
export function build(ctx) { const G = new Group(), L = [qajarFoot(ctx), qajarHorse(ctx), qajarWhite(ctx)]; L.forEach((q, i) => { q.position.x = [-4, -1.6, 0.8][i]; G.add(q); }); return G; }
