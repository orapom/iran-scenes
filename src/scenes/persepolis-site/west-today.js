// What stands west of the terrace today besides the tent city: the hotel in its walled garden with its pool, the visitors' buildings round a court under a white four-peaked cloth, the ticket office, the car park, the raked seats of the evening
// show, the small house among the pines, fences. Outlines: OpenStreetMap and the satellite (±2 m); heights and faces after their like in photographs (A). As built: nothing of it.
import { terraceGroup } from './frame.js';
import { rnd } from './tachara-geo.js';
import { Kit, landY } from './kit.js';

export function westToday(era = 'today') {
  const site = terraceGroup('west-today'); if (era === 'complete') return site; const k = new Kit(), r = rnd(8.2);
  // the hotel: a wing along the garden, two wings back from it, a round-fronted hall between, a gallery on slim posts toward the pool
  k.house([[-236.1, -106.8], [-179.4, -106.4], [-180.4, -92.6], [-235.6, -94.2]], { h: 7.2, wall: 0xe2dccd, roof: 0xd6d1c4, bay: 3.8 }); k.house([[-234.4, -122.8], [-219.6, -121], [-218.4, -106], [-233.4, -106.4]], { h: 5.6, wall: 0xe2dccd, roof: 0xd6d1c4 }); k.house([[-198.6, -121.6], [-184.4, -121.4], [-181.6, -106], [-197, -106]], { h: 5.6, wall: 0xe2dccd, roof: 0xd6d1c4 });
  for (let i = 0; i < 9; i++) { const t = Math.PI * (i + 0.5) / 9, x = -207.8 + Math.cos(t) * 8, z = -107 - Math.sin(t) * 8; k.box(x, landY(x, z) - 0.2, z, 2.9, 5.4, 0.3, Math.PI / 2 - t + 0, i % 2 ? 0xe2dccd : 0x3a4a50, false); } k.box(-207.8, landY(-207.8, -110) + 5.2, -110.5, 15, 0.2, 8, 0, 0xd6d1c4);
  for (let x = -234; x <= -181; x += 4.4) { const y = landY(x, -90.5); k.rod([x, y, -90.4], [x, y + 3.6, -90.4], 0.09, 0xeee9dc); } k.box(-207.5, landY(-207, -92) + 3.6, -91.9, 55, 0.2, 3.6, -0.02, 0xe6e0d2);
  { const y = landY(-205, -80); k.box(-204.8, y - 0.4, -80.2, 21.5, 0.55, 9, -0.05, 0xd9d2c2); k.box(-204.8, y - 0.35, -80.2, 19, 0.56, 6.6, -0.05, 0x2f7c74); }
  k.wall([[-243.5, -182.6], [-182, -180.4], [-164.2, -11.4], [-203, -13.6]], 2.1, 0.3, 0xc6b492, { cap: 0xb5a27e, step: 6 }); k.wall([[-212, -14.2], [-246.7, -16.4], [-243.5, -182.6]], 2.1, 0.3, 0xc6b492, { cap: 0xb5a27e, step: 6 }); k.house([[-186, -36], [-172, -35], [-172.8, -24.6], [-186.8, -25.6]], { h: 3.2, wall: 0xd7ccb4 }); k.house([[-228, -170], [-210, -169.4], [-210.4, -160], [-228.4, -160.6]], { h: 3.2, wall: 0xd7ccb4, roof: 0xbfb58f }); k.house([[-206, -172], [-194, -171.6], [-194.2, -164], [-206.2, -164.4]], { h: 3, wall: 0xd7ccb4, roof: 0x8fb0c0 });
  // the visitors' court: low buildings on four sides, the cloth over its middle on four masts
  k.house([[-306, -80.9], [-282.1, -76.8], [-284.8, -61.5], [-308.8, -65.4]], { h: 3.4, wall: 0xd9cdb2, roof: 0xe1ddd2 }); k.house([[-283.6, -74], [-268, -71.6], [-271.4, -51], [-287, -53.4]], { h: 3.4, wall: 0xd9cdb2, roof: 0xdad6ca }); k.house([[-305, -36], [-284, -33.6], [-286, -18], [-307, -20.4]], { h: 3.4, wall: 0xd9cdb2, roof: 0xe1ddd2 }); k.house([[-268.5, -34], [-262, -33.4], [-262.8, -26], [-269.2, -26.6]], { h: 2.6, wall: 0xe5dcc8 });
  { const c = [-294.5, -48.6], y = landY(...c), T = [c[0], y + 8.6, c[1]], P = [[-309.6, -60.5], [-277.2, -57.6], [-283.2, -36.6], [-308.6, -35.2]].map(([x, z]) => [x, y + 4.1, z]); P.forEach((p, i) => { const q = P[(i + 1) % 4], m = [(p[0] + q[0]) / 2 * 0.72 + c[0] * 0.28, y + 4.7, (p[2] + q[2]) / 2 * 0.72 + c[1] * 0.28]; k.tri(T, p, m, 0xf2f1ec); k.tri(T, m, q, 0xe9e8e2); k.rod([p[0] + (p[0] - c[0]) * 0.04, y - 0.3, p[2] + (p[2] - c[1]) * 0.04], p, 0.11, 0xd6d6d2, 8); }); k.rod([c[0], y, c[1]], T, 0.14, 0xd6d6d2, 8); for (let i = 0; i < 9; i++) k.box(c[0] - 8 + i % 3 * 7, y, c[1] - 6 + Math.floor(i / 3) * 5, 1.8, 0.45, 0.6, 0.3, 0x8a6b48); }
  // the ticket office by the road, its barrier
  k.house([[-409, 48], [-391, 49.6], [-393.5, 78], [-411.5, 76.4]], { h: 3.6, wall: 0xcfc2a5, roof: 0xc9c4b6 });
  // the small house among the pines, on its paved square
  { const y = landY(-328, 60); k.box(-328, y - 0.3, 60.2, 24, 0.42, 21, 0, 0xb6ab98); k.house([[-336.2, 53.8], [-318.8, 54.2], [-319.6, 66.8], [-337.2, 66.4]], { h: 3.6, wall: 0xe0d8c6, roof: 0xd5cfc0, y: y + 0.1 }); }
  // the seats of the evening show: ten rows of white shells on a low bank, facing the terrace
  for (let j = 0; j < 9; j++) { const x = -109 + j * 0.92, h = 0.12 + (8 - j) * 0.16; for (let q = 0; q < 6; q++) { const z = -140 + q * 16.2; k.box(x, landY(x, z) - 0.2, z + 0.1, 0.9, 0.2 + h, 15.4, 0, 0xa9a59c); for (let s = 0; s < 22; s++) { const zz = z - 7.4 + s * 0.7; if (r() < 0.05) continue; k.box(x, landY(x, z) + h, zz, 0.42, 0.4, 0.5, 0, j % 2 ? 0xdfe3e6 : 0xd3d9de); k.box(x - 0.2, landY(x, z) + h + 0.4, zz, 0.06, 0.34, 0.5, 0, 0xc9d1d7); } } }
  // cars in the car park along the garden's western wall
  for (let i = 0; i < 34; i++) { if (r() < 0.35) continue; const x = -254.5 + r() * 0.8, z = -168 + i * 2.9, y = landY(x, z) + 0.28, c = [0xe9e9e6, 0xd9d9d5, 0x9da3a7, 0x34383c, 0xb8bcc0, 0x7f2c28, 0x24425e][Math.floor(r() * 7)]; k.box(x, y, z, 4.2, 0.62, 1.7, 0, c); k.box(x + 0.2, y + 0.6, z, 2.2, 0.55, 1.5, 0, 0x23292d); for (const u of [-1.3, 1.3]) for (const v of [-0.8, 0.8]) k.box(x + u, y - 0.3, z + v, 0.62, 0.6, 0.2, 0, 0x151515); }
  // a wire fence between the plain and the pines
  for (const L of [[[-118, 24], [-117, 95], [-121, 186], [-122, 259], [-134, 330], [-150, 385]]]) for (let q = 1; q < L.length; q++) { const [a, b] = [L[q - 1], L[q]], D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(D / 5); for (let i = 0; i < n; i++) { const P = (t) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, landY(x, z), z]; }, p = P(i / n), e = P((i + 1) / n); k.rod(p, [p[0], p[1] + 1.8, p[2]], 0.035, 0x8b8f8d, 4); for (const h of [0.7, 1.2, 1.7]) k.rod([p[0], p[1] + h, p[2]], [e[0], e[1] + h, e[2]], 0.008, 0x8b8f8d, 3); } }
  return k.build(site, 'west-buildings');
}
export const meta = {
  id: 'persepolis-site/west-today', name: { fa: 'مهمان‌سرا، ساختمان‌های بازدید و جایگاه نور و صدا', en: 'The hotel, the visitors\' buildings and the seats of the evening show' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 320, d: 560, h: 9 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return westToday(ctx.era); }
