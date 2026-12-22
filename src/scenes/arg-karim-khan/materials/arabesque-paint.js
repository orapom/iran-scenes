// The surviving wall painting of the west talar: dark green-black scrolls with rosettes and leaves on the bare plaster,
// worn away in patches (r0416, r0339, r0212). Transparent: laid over the plaster. One tile is 1.2 m.
import { MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/arabesque-paint', name: { fa: 'نقاشی اسلیمی', en: 'Arabesque wall painting' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', sources: ['inventory #35: r0416, r0339, r0212'],
};
// `floral`: the room niches' version, crowded with red and rose flowers among olive leaves (r0254, r0468)
export function arabesque(floral = false) {
  const S = 768, g = canvas(S, S), r = rng(7103), n = noise2(7109, 32), ink = floral ? 'rgb(74,76,50)' : 'rgb(52,48,36)', petal = floral ? ['rgb(150,48,46)', 'rgb(178,84,78)', 'rgb(124,40,44)'] : [ink]; let count = 0;
  g.lineCap = 'round';
  const leaf = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .5, -s * .42, s, 0); g.quadraticCurveTo(s * .5, s * .3, 0, 0); g.fill(); g.restore(); };
  const rose = (x, y, s) => { g.fillStyle = petal[count++ % petal.length]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3; g.beginPath(); g.ellipse(x + s * .55 * Math.cos(a), y + s * .55 * Math.sin(a), s * .46, s * .33, a, 0, 7); g.fill(); } g.fillStyle = 'rgb(150,136,106)'; g.beginPath(); g.arc(x, y, s * .26, 0, 7); g.fill(); };
  // spirals on a staggered net, wrapped at the edges
  for (const [cx, cy, dir] of [[.25, .25, 1], [.75, .25, -1], [.25, .75, -1], [.75, .75, 1]]) for (const ox of [-1, 0, 1]) for (const oy of [-1, 0, 1]) {
    const x0 = (cx + ox) * S, y0 = (cy + oy) * S; g.strokeStyle = ink; g.fillStyle = ink;
    for (const ph of [0, Math.PI]) {
      g.lineWidth = 6; g.beginPath(); const pts = [];
      for (let i = 0; i <= 60; i++) { const t = i / 60, a = ph + dir * t * 5.6, q = 14 + 200 * t; const x = x0 + q * Math.cos(a), y = y0 + q * Math.sin(a) * .98; pts.push([x, y, a]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      for (let i = 8; i < 60; i += 5) { const [x, y, a] = pts[i], s = i % 2 ? 1 : -1; leaf(x, y, a + dir * 1.57 + s * .9, 40 + i * .5); if (i % 15 === 8) rose(x + 24 * Math.cos(a) * s, y + 24 * Math.sin(a) * s, 21 + i * .14); }
    }
    rose(x0, y0, 36);
  }
  const im = g.getImageData(0, 0, S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = (y * S + x) * 4 + 3, w = n(x / 24, y / 24), f = n(x / 6 % 32, y / 6 % 32); im.data[p] *= Math.max(0, Math.min(.92, (w * .75 + f * .45 - .3) * 5)); }
  g.putImageData(im, 0, 0);
  return new MeshStandardMaterial({ map: texture(g), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
export function build() { return arabesque(); }
