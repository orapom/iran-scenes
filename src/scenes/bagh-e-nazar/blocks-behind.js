// The three blocks of flats behind the painted wall (shapur-1, -2, -4): a buff one of fine brick with a strip of navy tiles, its big barred windows one over
// the other in it, few and small ones beside it, a jutting pale band under the roof, a round balcony at its corner; a dark red one with pale-framed windows and a
// balcony with a rail on each floor; across the side street a pale stone one, balconies at its corner beside a strip of grey tiles, windows under tilted white shades. Heights
// and the hidden sides are guesses (D); their places: NOTES.md, "The statue's pool, solved".
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';

export const meta = {
  id: 'bagh-e-nazar/blocks-behind', name: { fa: 'ساختمان‌های پشت دیوار نقاشی', en: 'Blocks of flats behind the painted wall' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 70, d: 30, h: 14.5 }, sources: ['places/bagh-e-nazar/NOTES.md#the-statues-pool-solved-23-dec-2026'], budget: { tris: 9000 },
};
// [middle x, z, half of the lesser side]: the ground they take from the town's other houses
export const LOTS = [[97.6, -29.4, 8], [83.4, -15.6, 8], [138, -22, 10.5]];
const F = 3.2;                                                   // one storey
export function build(ctx) {
  const S = shared(ctx), G = new Group(), W = new Mould(), T = new Mould(), P = new Mould();
  // a wall's own frame: u to the right of one who looks at it from outside, y up, o out of it
  const face = (x, z, dx, dz) => { const at = (u, y, o) => [x + dx * u - dz * o, y, z + dz * u + dx * o], q = (M, u0, u1, y0, y1, o, c) => M.quad(at(u0, y0, o), at(u1, y0, o), at(u1, y1, o), at(u0, y1, o), c, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]]), box = (M, u0, u1, y0, y1, o0, o1, c) => { q(M, u0, u1, y0, y1, o1, c); M.quad(at(u0, y1, o1), at(u1, y1, o1), at(u1, y1, o0), at(u0, y1, o0), c).quad(at(u0, y0, o0), at(u1, y0, o0), at(u1, y0, o1), at(u0, y0, o1), c).quad(at(u0, y0, o0), at(u0, y0, o1), at(u0, y1, o1), at(u0, y1, o0), c).quad(at(u1, y0, o1), at(u1, y0, o0), at(u1, y1, o0), at(u1, y1, o1), c); };
    // a window: frame, dark panes, bars; n uprights, m rails
    const win = (u, y, w, h, { frame = '#e9e4d6', b = 0.12, n = 1, m = 1, pane = '#39464d' } = {}) => { box(T, u - b, u + w + b, y - b, y + h + b, 0, 0.07, frame); q(P, u, u + w, y, y + h, 0.085, pane); for (let i = 1; i <= n; i++) box(T, u + w * i / (n + 1) - 0.03, u + w * i / (n + 1) + 0.03, y, y + h, 0.08, 0.11, '#dfe0dc'); for (let i = 1; i <= m; i++) box(T, u, u + w, y + h * i / (m + 1) - 0.03, y + h * i / (m + 1) + 0.03, 0.08, 0.11, '#dfe0dc'); };
    const balcony = (u, y, w, c = '#dcdcd6', depth = 0.12) => { q(P, u, u + w, y + 0.05, y + 2.35, 0.03, '#2a2d2f'); box(T, u - 0.1, u + w + 0.1, y - 0.14, y + 0.04, 0, depth + 0.25, '#cfc8b8'); box(T, u, u + w, y + 0.98, y + 1.05, depth + 0.12, depth + 0.18, c); for (let i = 0; i <= w / 0.2; i++) box(T, u + i * 0.2, u + i * 0.2 + 0.035, y, y + 1, depth + 0.13, depth + 0.165, c); };
    const ac = (u, y) => { box(T, u, u + 0.85, y, y + 0.62, 0, 0.42, '#c9c9c2'); q(P, u + 0.08, u + 0.6, y + 0.08, y + 0.54, 0.425, '#5a5d5c'); };
    return { at, q, box, win, balcony, ac }; };
  const block = (x0, x1, z0, z1, h, c, roof = '#a59c8c') => { const f = [face(x1, z0, -1, 0), face(x1, z1, 0, -1), face(x0, z1, 1, 0), face(x0, z0, 0, 1)], w = [x1 - x0, z1 - z0, x1 - x0, z1 - z0]; f.forEach((a, i) => a.q(W, 0, w[i], -0.3, h, 0, c)); W.quad([x0, h - 0.4, z1], [x1, h - 0.4, z1], [x1, h - 0.4, z0], [x0, h - 0.4, z0], roof); return f; };
  // the buff one: x 88.8..106.4, its front at z -36.7; seen from the pool its left end is the eastern one
  { const h = 13.3, [a, l, , r] = block(88.8, 106.4, -36.7, -22.1, h, [0.80, 0.66, 0.42]); for (const [f, w] of [[a, 17.6], [r, 14.6], [l, 14.6]]) f.box(T, -0.35, w + 0.35, h - 0.85, h + 0.35, 0, 0.4, '#d8c6a0');
    a.box(T, 6, 8.8, 0, h + 1.1, 0, 0.16, '#16243c'); for (let k = 0; k < 9; k++) a.box(T, 6, 8.8, 0.6 + k * 1.5, 0.63 + k * 1.5, 0.15, 0.17, '#0c1526'); for (let k = 0; k < 4; k++) { const y = 0.9 + k * F; a.box(T, 6.45, 8.35, y - 0.28, y + 2.06, 0.1, 0.2, '#d9c49a'); a.q(P, 6.62, 8.18, y - 0.1, y + 1.9, 0.215, '#5c6d76'); for (let i = 0; i < 4; i++) a.box(T, 6.6 + i * 0.52, 6.66 + i * 0.52, y - 0.1, y + 1.9, 0.2, 0.25, '#eceae2'); for (let i = 0; i < 4; i++) a.box(T, 6.6, 8.22, y - 0.13 + i * 0.66, y - 0.07 + i * 0.66, 0.2, 0.25, '#eceae2'); }
    for (let k = 1; k < 4; k++) { const y = 0.7 + k * F; a.win(2.6, y + 0.7, 0.95, 0.95, { frame: '#cdb98f', b: 0.06 }); a.ac(4.5, y + 0.2); if (k > 1) a.win(4.4, y + 0.95, 0.9, 0.8, { frame: '#cdb98f', b: 0.06 }); a.win(10.6, y + 0.9, 0.85, 0.75, { frame: '#e8e2d2', b: 0.06 }); a.win(13.4, y + 0.6, 0.75, 1.2, { frame: '#e8e2d2', b: 0.06 }); a.ac(12.1, y + 1.2); }
    // its right end (shapur-3): a galvanised duct bent over the roof's edge, loose cables down the wall, a small aerial; the side wall clad in pale ribbed sheet
    a.box(T, 15.1, 16.05, h - 2.1, h + 0.6, 0.02, 0.9, '#aab1b4'); for (const y of [-1.5, -0.8, -0.1]) a.box(T, 15.06, 16.09, h + y - 0.03, h + y + 0.03, 0.02, 0.94, '#8b9396'); a.box(T, 15.0, 16.15, h + 0.6, h + 0.78, -1.6, 1.0, '#4f7da0'); a.win(15.5, h - 4.3, 0.7, 1.3, { frame: '#e8e2d2', b: 0.06 });
    for (const [u, y, R, c] of [[16.45, 5.4, 0.018, '#2a2a28'], [16.65, 7.2, 0.014, '#33312c'], [16.9, 8, 0.02, '#26262a']]) T.tube(Array.from({ length: 12 }, (_, i) => [...a.at(u + 0.07 * Math.sin(i * 0.9 + u * 7), h + 0.36 - y * i / 11, i ? 0.05 + 0.03 * Math.sin(i * 1.7) : 0.42), R]), 5, c); T.tube([[...a.at(16.9, h + 0.36, 0.42), 0.03], [...a.at(16.75, h - 1.2, 0.07), 0.03], [...a.at(16.4, h - 3.6, 0.07), 0.03], [...a.at(16.1, h - 5.4, 0.07), 0.03]], 6, '#d3cdbd');
    T.tube([[...a.at(17.3, h, 0), 0.02], [...a.at(17.3, h + 2.1, 0), 0.015]], 5, '#6d6f70'); for (let i = 0; i < 5; i++) T.tube([[...a.at(17.0 + i * 0.03, h + 1.5 + i * 0.13, 0), 0.008], [...a.at(17.6 - i * 0.03, h + 1.5 + i * 0.13, 0), 0.008]], 4, '#8d9092');
    r.box(T, 0.05, 14.5, 0.4, h - 0.86, 0, 0.05, '#c9cfd2'); for (let u = 0.3; u < 14.4; u += 0.3) r.box(T, u, u + 0.07, 0.4, h - 0.86, 0.04, 0.085, '#b3babd');
    // the round balconies at the left corner
    for (let k = 1; k < 4; k++) { const y = k * F; T.lathe(106.2, -36.3, [[0.02, y - 0.15], [1.2, y - 0.15], [1.2, y + 0.08], [1.16, y + 0.08], [0.02, y + 0.06]], '#cdbb93', 20); for (let i = 0; i < 26; i++) { const t = i / 26 * 6.283; T.lathe(106.2 + Math.sin(t) * 1.14, -36.3 + Math.cos(t) * 1.14, [[0.016, y + 0.08], [0.016, y + 1.02]], '#2d3032', 4); } T.lathe(106.2, -36.3, [[1.11, y + 1.0], [1.17, y + 1.0], [1.17, y + 1.07], [1.11, y + 1.07]], '#2d3032', 20); }
    T.box(90, 93, h - 0.3, h + 2.2, -30, -26, '#cbb78c').box(91.2, 92.3, h + 2.2, h + 3.1, -29.4, -28.2, '#b9b9b2'); }
  // the red one: x 76.7..90.1, front z -22.8: a small window, a balcony with a rail, three windows on each floor, all framed in cream; pale level grooves
  { const h = 13.4, [a, , , r] = block(76.7, 90.1, -22.8, -8.4, h, [0.42, 0.15, 0.12]); for (const [f, w] of [[a, 13.4], [r, 14.4]]) { for (let y = 0.5; y < h; y += 0.53) f.box(T, 0, w, y, y + 0.035, 0, 0.012, '#8f5a50'); f.box(T, -0.15, w + 0.15, h - 0.12, h + 0.12, 0, 0.16, '#b49a90'); }
    for (let k = 0; k < 4; k++) { const y = 0.85 + k * F, o = { frame: '#e8dfc6', b: 0.16, n: 2, m: 1, pane: '#6a6f73' }; a.win(0.3, y + 0.1, 1.25, 1.45, { ...o, n: 1 }); a.balcony(2.3, y - 0.45, 2.7); a.win(5.9, y, 1.75, 1.45, o); a.win(8.75, y, 1.7, 1.45, o); a.win(11.3, y, 1.65, 1.45, o); for (let i = 0; i < 3; i++) r.win(2 + i * 4.2, y, 1.6, 1.4, o); }
    T.box(77.1, 78, h - 1.6, h + 1.1, -23.35, -22.7, '#aab0ae').box(82, 86, h - 0.3, h + 1.0, -17, -13, '#a07a70').lathe(80, -14, [[0.6, h - 0.3], [0.6, h + 1.1], [0.02, h + 1.3]], '#c9cdd0', 12); }
  // the pale one across the side street: its west side on the street, z -32..-12, its north side seen aslant
  { const h = 14, [n, , , w] = block(130.6, 145.4, -32, -12, h, [0.70, 0.60, 0.47]); for (const [f, l] of [[n, 14.8], [w, 20]]) { for (let k = 1; k < 5; k++) f.box(T, 0, l, k * F + 0.2, k * F + 0.26, 0, 0.03, '#b8a98e'); f.box(T, -0.15, l + 0.15, h - 0.1, h + 0.1, 0, 0.18, '#d8ccb4'); }
    w.box(T, 0, 2.2, 0, h, 0, 0.06, '#8b8d8c'); for (let y = 0.4; y < h; y += 0.4) w.box(T, 0, 2.2, y, y + 0.03, 0.05, 0.07, '#a6a8a6');
    for (let k = 0; k < 4; k++) { const y = 1.1 + k * F; n.balcony(10.6, y - 0.5, 3.6, '#5f6263', 0.3); n.box(T, 10.4, 14.4, y - 0.62, y - 0.1, 0.3, 0.46, '#cabb9e'); for (const u of [2, 4.4, 7.6]) n.win(u, y, 0.8, 1.35, { frame: '#e9ebe8', b: 0.07, m: 0 });
      for (const u of [3.6, 6.2, 9.4, 12.2, 15.2, 17.8]) { w.win(u, y, 1.2, 1.3, { frame: '#d9d4c6', b: 0.08 }); const A = w.at(u - 0.12, y + 1.5, 0.05), B = w.at(u + 1.32, y + 1.5, 0.05), C = w.at(u + 1.32, y + 0.95, 0.62), D = w.at(u - 0.12, y + 0.95, 0.62); T.quad(D, C, B, A, '#ecece6').quad(A, B, C, D, '#b9bab4'); } }
    T.box(135, 139, h - 0.3, h + 2.3, -28, -24, '#bfae90'); }
  const wm = matt(S, 'flats', { grain: 0.14, size: 6, stain: 0.12, map: '{ float c = 0.5 + 0.5 * cos(vUv2.y * 78.5); diffuseColor.rgb *= 1.0 - 0.16 * smoothstep(0.75, 1.0, c) * exp(-fwidth(vUv2.y) * 26.0); }' }), pm = matt(S, 'panes', { grain: 0.12, size: 2, lamp: 0.3, head: 'vec3 paneGlow = vec3(0.0);', map: '{ vec2 id = floor(vUv2 / vec2(2.6, 3.2)); float on = step(0.6, fract(sin(dot(id, vec2(12.9, 78.2)) + floor(vWp.x * 0.05)) * 43758.5)); paneGlow = vec3(1.0, 0.72, 0.4) * on * uNight * 0.6; diffuseColor.rgb = mix(diffuseColor.rgb, uSky * 0.5, 0.35 * (1.0 - uNight)); }' }), k = pm.onBeforeCompile;
  pm.onBeforeCompile = (sh, q) => { k(sh, q); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += paneGlow;\n#include <opaque_fragment>'); };
  G.add(W.mesh(wm, { cast: false, name: 'flats' }), T.mesh(matt(S, 'flats-trim', { grain: 0.12, size: 2 }), { cast: false, name: 'flats-trim' }), P.mesh(pm, { cast: false, name: 'panes' })); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
