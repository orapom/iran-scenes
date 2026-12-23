// A drawn sheet for mirror work: the net of six-pointed stars and hexagons as in e02 (SOURCES.md), every piece one flat tone, thin dark cames
// between. It is a `map` for mirrorMaterial({ glass, contrast, calm, pieces, edge }): seamless, 4 stars wide and 4 rows high.
//   const m = mirrorMaterial(S, { ...DRAWN }); m.map = mirrorNet({ star: 0.3 });      on a mesh whose uv are metres; else t.repeat
//   mirrorNet({ px, star, amber, amberK, came, seed })   amberK (0.25): the share of coloured stars, 0 for silver only; star: metres from star to star; the texture repeats every [4 * star, 3.4641 * star] metres
import { BoxGeometry, CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';
import { shrineShared } from './context.js';
import { mirrorMaterial } from './mirror.js';

export const meta = {
  id: 'shared/mirror-net', name: { fa: 'آینه‌کاری گره شش', en: 'Mirror work, six-pointed net' }, kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 2.6, d: 0.08, h: 3 }, sources: ['src/lib/shrine/SOURCES.md'], budget: { tris: 60, textures: 1 },
};
export const DRAWN = { glass: 0.03, tint: '#efebe2', low: 0.8, salt: 0.1, tilt: 0.5, glint: 0.7, flash: 1.2, glow: 0.05, env: 1.5, envNight: 1.5, contrast: 1.7, calm: 0.7, pieces: 1, mirrors: 1, edge: 0.8 };
export function mirrorNet(o = {}) {
  const N = o.px ?? 1024, W = N, H = Math.round(N * 0.8660254), a = N / 4, sy = H / (N * 0.8660254), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), R = rng(o.seed ?? 41), came = o.came ?? '#1b231d', amber = o.amber ?? ['#f2b24a', '#dd9736'];
  g.fillStyle = '#999'; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; const grey = () => { const v = R() < 0.16 ? 95 + R() * 50 : 165 + R() * 88; return `rgb(${v | 0},${Math.min(255, v * 1.0) | 0},${Math.min(255, v * (0.93 + R() * 0.09)) | 0})`; };
  const poly = (P, x, y, fill, w) => { for (const X of [x - W, x, x + W]) for (const Y of [y - H, y, y + H]) { if (X < -a || X > W + a || Y < -a || Y > H + a) continue; g.beginPath(); P.forEach(([r, t], i) => g[i ? 'lineTo' : 'moveTo'](X + Math.cos(t) * r * a, Y + Math.sin(t) * r * a * sy)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.strokeStyle = came; g.lineWidth = w; g.stroke(); } } };
  const k = Math.PI / 6, q = 0.2886751, thick = N / 300, hair = N / 1100, ring = (r, n = 6, t0 = 0) => Array.from({ length: n }, (_, i) => [r, t0 + i * 2 * Math.PI / n]);
  const stars = [], hexes = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = (i + (j % 2) / 2) * a, y = j * a * 0.8660254 * sy; stars.push([x, y]); for (const t of [k, 3 * k]) hexes.push([x + Math.cos(t) * a * 0.5773503, y + Math.sin(t) * a * 0.5773503 * sy]); }
  for (const [x, y] of hexes) { if (R() < 0.45) { for (let i = 0; i < 6; i++) poly([[q, i * 2 * k + k], [q, i * 2 * k + 3 * k], [q * 0.62, i * 2 * k + 3 * k], [q * 0.62, i * 2 * k + k]], x, y, grey(), hair); poly(ring(q * 0.62, 6, k), x, y, grey(), hair); }   // one flat pane with a bevelled rim
    else for (let i = 0; i < 6; i++) poly([[0, 0], [q, i * 2 * k + k], [q, i * 2 * k + 3 * k]], x, y, grey(), hair); poly(ring(q, 6, k), x, y, null, thick); }
  for (const [x, y] of stars) { const gold = R() < (o.amberK ?? 0.25); for (let i = 0; i < 12; i++) poly([[0, 0], i % 2 ? [q, i * k] : [0.5, i * k], i % 2 ? [0.5, (i + 1) * k] : [q, (i + 1) * k]], x, y, gold ? amber[i % 2] : grey(), hair);
    poly(ring(q, 6, k), x, y, null, hair); poly(Array.from({ length: 12 }, (_, i) => [i % 2 ? q : 0.5, i * k]), x, y, null, thick); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; const s = o.star ?? 0.3; t.repeat.set(1 / (4 * s), 1 / (3.4641016 * s)); return t;
}
// alone in the part viewer: a bay of a hall in a gilded moulding
export function build(ctx) {
  const S = shrineShared(ctx), G = new Group(), m = mirrorMaterial(S, { ...DRAWN, ...(ctx.mirror || {}) }), geo = new PlaneGeometry(2.4, 2.8), uv = geo.attributes.uv; m.map = mirrorNet();
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.4, uv.getY(i) * 2.8); const wall = new Mesh(geo, m); wall.position.set(0, 1.5, 0); G.add(wall);
  const gold = new MeshStandardMaterial({ color: '#c99a4c', metalness: 1, roughness: 0.35, envMap: S.env.room }); for (const [w, h, x, y] of [[2.6, 0.1, 0, 0.05], [2.6, 0.1, 0, 2.95], [0.1, 2.8, -1.25, 1.5], [0.1, 2.8, 1.25, 1.5]]) { const b = new Mesh(new BoxGeometry(w, h, 0.08), gold); b.position.set(x, y, 0); G.add(b); }
  const back = new Mesh(new BoxGeometry(2.4, 2.8, 0.03), new MeshStandardMaterial({ color: '#cfc8ba' })); back.position.set(0, 1.5, -0.025); G.add(back);
  G.userData.applyColors = (c, night) => S.setNight(night); return G;
}
