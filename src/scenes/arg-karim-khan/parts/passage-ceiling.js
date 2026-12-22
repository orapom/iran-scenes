// The flat plaster ceilings of the entrance passages: pecked all over for a later coat of plaster, with a painted toranj
// medallion in the middle and fragments of smaller ones on its long axis (r0472, r0480).
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from '../materials/canvas.js';
import { roomDepth } from './room-vault.js';
import { CEILING } from './room-walls.js';
import { merge } from './window-kit.js';
import { RANGES, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/passage-ceiling', name: { fa: 'سقف و ترنج نقاشی‌شده', en: 'Passage ceiling with painted medallion' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 3.5, d: 6, h: .02 },
  sources: ['inventory #42: r0472 (the medallion, close), r0480 (the pecked ceiling and fragments)'], budget: { tris: 100 },
};
// one ceiling, 3.6 x 6 m: x across, y along the room
function ceiling(painted) {
  const W = 640, H = 1068, g = canvas(W, H), r = rng(9301), n = noise2(9307, 32), m = 178;       // px per metre
  g.fillStyle = 'rgb(236,220,188)'; g.fillRect(0, 0, W, H);
  // a lobed pointed shape: half length a (along y), half width b
  const toranj = (cx, cy, a, b, k) => { g.beginPath(); for (let i = 0; i <= 160; i++) { const t = i / 160 * 6.2832, c = Math.cos(t), s = Math.sin(t), q = 1 + .035 * Math.abs(Math.sin(t * 13)), tip = Math.pow(Math.abs(c), 14) * .3; g.lineTo(cx + b * k * q * s * (1 - .25 * Math.pow(Math.abs(c), 3)), cy + a * k * c * (q * .92 + tip)); } g.closePath(); };
  const medallion = (cx, cy, a, b) => {
    toranj(cx, cy, a, b, 1); g.fillStyle = 'rgb(70,72,72)'; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgb(176,126,58)'; g.stroke();
    g.save(); toranj(cx, cy, a, b, .95); g.clip(); g.lineWidth = 4; g.strokeStyle = 'rgb(202,154,74)';
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy); g.bezierCurveTo(cx + sx * b * .9, cy + sy * a * .1, cx + sx * b * .8, cy + sy * a * .75, cx + sx * b * .22, cy + sy * a * .62); g.bezierCurveTo(cx - sx * b * .1, cy + sy * a * .5, cx + sx * b * .25, cy + sy * a * .32, cx + sx * b * .4, cy + sy * a * .45); g.stroke();
      for (let i = 0; i < 26; i++) { g.fillStyle = r() < .5 ? 'rgb(196,178,150)' : 'rgb(120,124,112)'; g.beginPath(); g.ellipse(cx + sx * b * r() * .9, cy + sy * a * r() * .85, 3 + 5 * r(), 2 + 3 * r(), r() * 3, 0, 7); g.fill(); } }
    for (const [x, y, s] of [[0, -.45, 1], [0, .45, 1], [-.5, 0, .8], [.5, 0, .8]]) { g.fillStyle = 'rgb(122,38,36)'; g.beginPath(); const X = cx + x * b, Y = cy + y * a, q = b * .27 * s; g.moveTo(X, Y - q * 1.2); g.quadraticCurveTo(X + q * 1.2, Y - q * .3, X + q * .6, Y + q * .7); g.lineTo(X, Y + q * 1.1); g.lineTo(X - q * .6, Y + q * .7); g.quadraticCurveTo(X - q * 1.2, Y - q * .3, X, Y - q * 1.2); g.fill(); g.lineWidth = 2.5; g.stroke(); g.fillStyle = 'rgb(202,154,74)'; g.beginPath(); g.arc(X, Y, q * .28, 0, 7); g.fill(); }
    g.restore();
  };
  if (painted) { medallion(W / 2, H / 2, .72 * m, .44 * m); medallion(W / 2, H / 2 - 1.12 * m, .17 * m, .13 * m); medallion(W / 2, H / 2 + 1.12 * m, .17 * m, .13 * m); }
  // worn paint, then the peck marks in crossing rows: a dark hole with a lit edge
  const im = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4, w = Math.max(0, Math.min(1, (n(x / 11 % 32, y / 11 % 32) - .6) * 9)), l = .92 + .14 * n(x / 40, y / 40) + .04 * (r() - .5); for (let c = 0; c < 3; c++) im.data[p + c] = (im.data[p + c] * (1 - w) + [238, 220, 194][c] * w) * l; }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * H, a = .6 + .5 * r(), s = 2.4 + 2 * r(); if (n(x / 60, y / 60) < .3) continue; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(255,246,224,.6)'; g.beginPath(); g.ellipse(1, 1.6, s * 1.5, s * .7, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(104,78,50,.75)'; g.beginPath(); g.ellipse(0, 0, s * 1.4, s * .6, 0, 0, 7); g.fill(); g.restore(); }
  return texture(g);
}
export function build(ctx, wings = null, M = {}) {
  const root = new Group(); root.name = 'Passage ceilings'; const sets = [[], []];
  const list = wings ? Object.entries(wings).flatMap(([k, w]) => w.bays.filter((b) => b.kind === 'door').map((b) => [k, b])) : [['west', { u: 0, half: 2 }]];
  for (const [k, b] of list) { const [v0, v1] = roomDepth(k); sets[k === 'west' && b.j === 0 || !wings ? 0 : 1].push(new PlaneGeometry(2 * b.half - .46, v1 - v0).rotateX(Math.PI / 2).translate(0, CEILING - .006, -(v0 + v1) / 2).toNonIndexed().applyMatrix4(basis(wings ? RANGES[k] : { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, b.u))); }
  sets.forEach((l, i) => { if (!l.length) return; const mat = new MeshStandardMaterial({ map: ceiling(i === 0), roughness: 1 }), m = new Mesh(merge(l), M.finish ? M.finish('limeCeiling', mat) : mat); m.name = i ? 'pecked ceilings' : 'painted ceilings'; m.receiveShadow = true; m.userData.noCollide = true; root.add(m); });
  return root;
}
