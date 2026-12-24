// The mirror panel of the tomb chamber's side walls in the shrine of Sayyid Ala al-Din Husayn, Shiraz, drawn after the wall itself: a star of seven
// twelve-petalled rosettes, twelve leaves round it by turns green and blue, a scroll in each corner, a frame of cut lozenges. Read off photos laid flat
// on one another (SOURCES.md, "The drawn panel"); millimetres from the panel's middle, y down. The drawing is the same in all four quarters.
import { Group, Mesh, BoxGeometry, MeshStandardMaterial } from 'three';
import { LOBE, curve, hexagons, rosettes, triangles, turned } from './mirror-draw.js';
import { drawnMirror } from './mirror-drawn.js';
import { shrineShared } from './context.js';

export const meta = {
  id: 'shared/mirror-scroll', name: { fa: 'قاب آینه‌کاری اسلیمی', en: 'Mirror panel with star and leaves' }, kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 1.66, d: 0.05, h: 1.71 }, sources: ['src/lib/shrine/SOURCES.md'], budget: { tris: 40, textures: 3 },
};
const HW = 670, HH = 694, F = [13, 37, 45, 120, 129, 155, 162], W = 11.5, R60 = Math.PI / 6;   // the inner field; the frame's lines outward from it; a bar's width
// one half of each leaf, its axis down the page, as it stands below the star
const G = {   // the green leaf: a curl on each side, a four-lobed amber heart, a tip of two balls
  curl: [[-8, 354], [-13, 338], [-27, 326], [-49, 320], [-71, 326], [-86, 343], [-94, 364], [-94, 387], [-86, 409], [-71, 423], [-59, 428, 1], [-62, 443], [-59, 462], [-47, 481], [-25, 494], [-11, 510], [-6, 528]],
  heart: [[-8, 354, 1], [-11, 375], [-23, 386], [-37, 389, 1], [-46, 400], [-46, 411], [-36, 422], [-27, 424, 1], [-25, 439], [-15, 450], [0, 453]], balls: [[-42, 377, 9], [-11, 535, 9]],
};
const B = {   // the blue leaf: a bulb with a level bar, a wide lobe with a hook, a three-lobed amber heart
  bulb: [[64, 324], [76, 329], [89, 322], [98, 309], [101, 293], [95, 276], [80, 263], [60, 258], [40, 260], [24, 269], [14, 283], [10, 300], [11, 318], [17, 332], [30, 349], [48, 363], [65, 374], [82, 387], [97, 407], [106, 430], [105, 450], [96, 471], [78, 487], [55, 493], [35, 489], [18, 477], [7, 462], [5, 452]],
  hook: [[84, 389], [70, 380], [56, 377], [45, 382]], level: [[12, 318], [56, 318]], heart: [[0, 364, 1], [8, 375], [19, 387], [26, 400], [27, 412, 1], [37, 417], [43, 428], [38, 440], [27, 446], [14, 445], [0, 442, 1]], balls: [[63, 313, 9.5], [49, 389, 10.5], [14, 456, 7.5]],
};
const LOW = { edge: [[50, 509], [55, 501], [66, 496], [80, 496], [98, 504], [109, 519], [113, 537], [110, 554], [100, 569], [85, 579], [66, 584, 1], [64, 598], [57, 616], [43, 634], [26, 651], [11, 666], [0, 680]], ball: [56, 511, 10] };   // under the blue leaf on the upright axis
// corner: millimetres from the corner of the field, x inward, y upward; the green arch stands on both sides
const ARCH = [[366, 0], [352, 22], [335, 44], [318, 59], [300, 71], [289, 75, 1], [287, 90], [276, 102], [262, 105], [246, 97], [233, 80], [227, 60], [221, 30], [219, 0]];
const C = {
  run: [[225, 56], [208, 65], [190, 67], [168, 60], [147, 41], [125, 24], [100, 18], [76, 27], [60, 47], [51, 66], [37, 77], [27, 95], [25, 118], [34, 137], [53, 146], [72, 139], [81, 124]],
  back: [[95, 18], [118, 24], [133, 42], [139, 62], [134, 82], [122, 94]], vine: [[82, 102], [100, 106], [118, 114], [142, 116], [166, 109], [184, 101], [196, 108], [195, 122]],
  bud: [[100, 108], [97, 132], [99, 160], [92, 185], [80, 198], [98, 211], [122, 215], [150, 211], [174, 198], [190, 178], [194, 157], [188, 135], [196, 120]], balls: [[72, 116, 10], [111, 83, 9.5], [83, 190, 8], [189, 122, 7.5]],
  heart: [[37, 77], [27, 95], [25, 118], [34, 137], [53, 146], [72, 139], [81, 124], [80, 104], [98, 98], [122, 94], [134, 82], [139, 62], [133, 42], [118, 24], [100, 18], [76, 27], [60, 47], [51, 66]],
};
const flip = ([x, y, k]) => [-x, y, k], both = (P) => [...P, ...P.slice(0, -1).reverse().map(flip)], corner = ([x, y, k]) => [HW - x, HH - y, k], swap = ([x, y, k]) => [y, x, k];
export const GLASS = { clear: [0.86, 0.9, 0.88], bar: [0.84, 0.9, 0.88], amber: [1, 0.56, 0.04], gilt: [0.66, 0.42, 0.1], green: [0.02, 0.24, 0.05], blue: [0.02, 0.2, 0.32], tint: [0.02, 0.24, 0.06], teal: [0.012, 0.15, 0.19], sea: [0.025, 0.17, 0.32] };

// the frame: `e` mm outside the field, `l` mm along it
const frame = (x, y, o) => {
  const ex = x - HW, ey = y - HH, side = ex > ey, e = side ? ex : ey, l = (side ? y : x); o.tx = o.ty = 0; o.g = 'clear'; let tl = 0, te = 0; const k = F.findIndex((f) => e < f); o.b = 900 + k + (side ? 20 : 0);
  if (k === 1 || k === 5) {            // a row of lozenges, each cut to a low point, amber between them
    const m = (F[k] + F[k - 1]) / 2, h = (F[k] - F[k - 1]) / 2, w = 9.8, i = Math.round(l / (2 * w)), u = (l - i * 2 * w) / w, v = (e - m) / h, z = 1.12 - Math.abs(u) - Math.abs(v); o.a = i * 8; const n = Math.hypot(1 / w, 1 / h);
    if (z > 0) { o.c = (u > 0 ? 1 : 0) + (v > 0 ? 2 : 0); tl = Math.sign(u) * 0.17; te = Math.sign(v) * 0.12; o.d = Math.min(z / n, Math.abs(u) * w + 0.2, Math.abs(v) * h + 0.25); } else { o.g = 'gilt'; o.a += 100000 * Math.sign(u); o.c = v > 0 ? 5 : 6; o.d = Math.min(-z / n, (1 - Math.abs(v)) * h); }
  } else if (k === 3) {                // two rows of upright panes with amber points on their four sides, cut stars between
    const w = 19, h = (F[3] - F[2]) / 4, r = Math.floor((e - F[2]) / (2 * h)), i = Math.round(l / (2 * w)), u = l - i * 2 * w, v = e - F[2] - h - r * 2 * h, U = Math.abs(u), V = Math.abs(v), a = 10.2, b = 11.8; o.a = i * 8 + r; o.b += r * 40;
    if (U < a && V < b) { const d = Math.min(a - U, b - V); if (d > 3.4) { o.c = 1; o.d = d - 3.4; } else { const s = a - U < b - V; o.c = s ? (u > 0 ? 2 : 3) : v > 0 ? 4 : 5; if (s) tl = Math.sign(u) * 0.2; else te = Math.sign(v) * 0.16; o.d = Math.min(d, 3.4 - d, Math.abs(a - U - b + V) * 0.7); } }
    else { const p = (U - a) / (w - a) + V / b, q = (V - b) / (h - b) + U / a, dp = 1 / Math.hypot(1 / (w - a), 1 / b), dq = 1 / Math.hypot(1 / (h - b), 1 / a), e1 = Math.min(U > a ? 99 : a - U, 99);
      if (U > a && p < 1) { o.g = 'gilt'; o.c = u > 0 ? 6 : 7; o.d = Math.min(U - a, (1 - p) * dp); } else if (V > b && q < 1) { o.g = 'gilt'; o.c = v > 0 ? 8 : 9; o.d = Math.min(V - b, (1 - q) * dq); }
      else { const s = (w - U) / w < (h - V) / h; o.c = 10 + (u > 0 ? 1 : 0) + (v > 0 ? 2 : 0) + (s ? 4 : 0); tl = Math.sign(u) * (s ? -0.14 : 0.06); te = Math.sign(v) * (s ? 0.06 : -0.12); o.d = Math.min(Math.abs(p - 1) * dp, Math.abs(q - 1) * dq, Math.abs((w - U) / w - (h - V) / h) * 12, w - U, h - V, e1); } }
  } else { o.g = 'bar'; const i = Math.floor(l / 180 + k * 0.37); o.a = i; o.c = 0; const a = k ? F[k - 1] : 0; o.d = Math.min(e - a, F[k] - e); }
  if (side) { o.tx = te; o.ty = tl; } else { o.tx = tl; o.ty = te; }
};
export function scrollPattern() {
  const shapes = [], bars = [], balls = [], drops = [], bar = (P, w = W, closed) => bars.push({ path: curve(P, closed), w });
  const star = []; for (let k = 0; k < 6; k++) for (const [r, a] of [[311, 0], [208, 17], [268, 30], [208, 43]]) star.push([r * Math.cos(k * 2 * R60 + a * Math.PI / 180), r * Math.sin(k * 2 * R60 + a * Math.PI / 180), 1]);
  shapes.push({ path: curve(star, true), net: rosettes({ a: 147 }) }); bars.push({ path: curve([...star, star[0]]), w: 9 });
  const place = (P, a, close) => { const Q = both(P); return turned(close ? [...Q] : Q, a); };
  for (const a of [0, -2 * R60, -3 * R60, -R60]) {              // the axis down, at 60, 30 and 0 degrees from the level; every other leaf is green
    const green = a === -R60 || a === -3 * R60, L = green ? G : B, net = (hex) => { const n = hexagons({ hex, tri: green ? 'green' : 'blue', turn: a }); return n; };
    const add = (P, w) => { for (const f of [false, true]) bar(turned(P, a, f), w); };
    if (green) {
      shapes.push({ path: curve(place([...G.curl.slice(0, 16), [0, 530, 1]], a), true), net: net('clear') }, { path: curve(place([[0, 352, 1], ...G.heart], a), true), net: net('amber') }); add(G.curl); add(G.heart.slice(0, 4)); add(G.heart.slice(3)); add([[0, 338], [0, 354]], 8);
    } else {
      const b = B.bulb; for (const f of [false, true]) shapes.push({ path: curve(turned([[55, 318, 1], ...b.slice(1, 13), [12, 318, 1]], a, f), true), net: net('clear') });
      shapes.push({ path: curve(place([[0, 300, 1], [11, 318], ...b.slice(13), [0, 452, 1]], a), true), net: net('clear') }, { path: curve(place(B.heart, a), true), net: net('amber') }); add(b); add(B.hook); add(B.level); add(B.heart);
    }
    for (const [x, y, r] of L.balls) for (const f of [1, -1]) { const [q] = turned([[x * f, y]], a); balls.push([q[0], q[1], r]); }
    const s = green ? 311 : 268; drops.push({ glass: 'teal', path: curve(turned([[0, s - 1, 1], [4, s + 6], [8, s + 13], [6.5, s + 20], [0, s + 23], [-6.5, s + 20], [-8, s + 13], [-4, s + 6]], a), true) });
  }
  shapes.push({ path: curve(both([[0, 470, 1], [40, 497], ...LOW.edge]), true), net: rosettes({ a: 98, cy: 558, pieces: LOBE.map((p) => ({ ...p, g: 'sea' })), rays: 0.5, heart: 0.03, heartG: 'clear', hexes: [0.83, 0.1] }) }, { path: curve(both([[0, 440, 1], ...B.bulb.slice(18), [0, 452, 1]]), true), net: hexagons({ hex: 'clear', tri: 'blue' }) }, { path: curve(both(B.heart), true), net: hexagons({ hex: 'amber', tri: 'blue' }) });
  for (const f of [0, 1]) { bar(f ? LOW.edge.map(flip) : LOW.edge); balls.push([LOW.ball[0] * (f ? -1 : 1), LOW.ball[1], LOW.ball[2]]); }
  // the corner
  const cr = (P, s) => P.map((p) => corner(s ? swap(p) : p)), arch = (s) => { const [x, y] = corner(s ? [0, 292 - 0] : [292, 0]); shapes.push({ path: curve(cr(ARCH.map((p, i) => (i === 0 || i === ARCH.length - 1 ? [p[0], p[1], 1] : p)), s), true), net: rosettes({ a: 98, cx: x, cy: y, pieces: LOBE, rays: 0.5, heart: 0.03, heartG: 'clear', hexes: [0.83, 0.1], turn: s ? Math.PI / 2 : 0 }) }); bar(cr(ARCH, s)); };
  shapes.push({ path: curve(cr([...C.bud, ...C.vine.slice().reverse()]), true), net: hexagons({ hex: 'clear', tri: 'blue' }) }); arch(false); arch(true); shapes.push({ path: curve(cr(C.heart), true), net: hexagons({ hex: 'amber', tri: 'clear', cubes: 0.3 }) });
  bar(cr(C.vine), 9); bar(cr(C.bud), 10); bar(cr(C.run), 10.5); bar(cr(C.back), 10.5); for (const [x, y, r] of C.balls) { const [X, Y] = corner([x, y]); balls.push([X, Y, r]); }
  // the frame, and the amber cartouche on each side's middle
  const o = F[6]; shapes.push({ path: [[-50, HH], [HW, HH], [HW, -50], [HW + o + 9, -50], [HW + o + 9, HH + o + 9], [-50, HH + o + 9]], net: frame });
  const K = [[0, 8], [20, 14], [33, 26], [28, 42], [22, 60], [21, 81], [22, 102], [28, 120], [33, 136], [20, 148], [0, 154]]; for (const s of [0, 1]) { const P = both(K).map(([x, y]) => (s ? [HW + y, x] : [x, HH + y])); shapes.push({ path: curve(P, true), net: hexagons({ hex: 'amber', tri: 'amber' }) }); bar(P, 9, true); }
  return { id: 'scroll', hw: HW + F[6], hh: HH + F[6], glass: GLASS, ground: triangles({ h: 10.5 }), shapes, bars, balls, drops };
}
// alone in the part viewer: the panel on its wall, over a strip of the onyx foot
export function build(ctx) {
  const S = shrineShared(ctx), T = new Group(), P = drawnMirror(ctx, S, { pattern: scrollPattern(), ...(ctx.mirror || {}) }), back = new Mesh(new BoxGeometry(P.w, P.h, 0.04), new MeshStandardMaterial({ color: '#b9b09c' }));
  const m = P.mesh(); m.position.set(0, P.h / 2, 0.001); back.position.set(0, P.h / 2, -0.02); T.add(m, back); T.userData.applyColors = (c, night) => { S.setNight(night); P.setNight(night); }; return T;
}
