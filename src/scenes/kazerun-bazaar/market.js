// The Sang-farsh fruit and vegetable market on the south-west side of Shohada Square: a wide gable of blue sheet metal on blue
// steel posts, open to the square under a red board with the market's name, a narrower gable beside it and low blue canopies
// (com-sang-farsh-fruit-and-vegetable-market, com-view-of-kazerun-18). Its plan is traced on the satellite image; how the
// stalls stand inside was not seen and is inferred.
import { Group, BufferGeometry, Float32BufferAttribute, InstancedMesh, InstancedBufferAttribute, IcosahedronGeometry, MeshLambertMaterial, Matrix4, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { Bufs } from './geo.js';
import { mats, patch } from './mats.js';
import { car, COLS } from './car.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/market', name: { fa: 'بازار میوه و تره‌بار سنگ‌فرش', en: 'Sang-farsh fruit and vegetable market' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 51, d: 52, h: 6.2 }, sources: ['places/kazerun-bazaar/NOTES.md#sang-farsh-market'], budget: { tris: 260000 },
};
// local frame: x to the right as seen from the square (north-west), z towards the square
export const MARKET = { x: -140.5, z: -20, yaw: Math.atan2(0.716, -0.698), L: 50, W: 16 };
const S = Math.sin(MARKET.yaw), C = Math.cos(MARKET.yaw), local = (x, z) => { const a = x - MARKET.x, b = z - MARKET.z; return [a * C - b * S, a * S + b * C]; };
export const inMarket = (x, z, pad = 0) => { const [a, b] = local(x, z); return (Math.abs(a) < 8 + pad && b < 1 + pad && b > -50 - pad) || (a > 8 && a < 19 + pad && b < -14 && b > -50 - pad) || (a > 8 && a < 43 + pad && b < 1 + pad && b > -14.5 - pad) || (a > 24.5 - pad && a < 41.5 + pad && b < 0 && b > -30.5 - pad); };
const BLUE = [0.05, 0.17, 0.36], SHEET = [0.32, 0.6, 0.95], UNDER = [0.5, 0.56, 0.62];
const FRUIT = [['#d9731a', 0.045], ['#b3261c', 0.042], ['#d8b81f', 0.04], ['#4c7a22', 0.05], ['#7a1f3a', 0.03], ['#e8a53a', 0.048], ['#8a5a3a', 0.04], ['#c8371f', 0.036]];

function gable(B, x0, x1, z0, z1, eave, ridge) {
  const m = (x0 + x1) / 2, r = B.of('mk-sheet'), p = B.of('paint'), n = Math.round((z0 - z1) / 5), hw = (x1 - x0) / 2;
  for (const e of [-1, 1]) {
    const a = m + e * (hw + 0.5), up = [[a, eave - 0.06, z0 + 0.4], [a, eave - 0.06, z1 - 0.2], [m, ridge, z1 - 0.2], [m, ridge, z0 + 0.4]], uv = [[0, 0], [z0 - z1, 0], [z0 - z1, hw], [0, hw]], q = e > 0 ? up : [...up].reverse(), v = e > 0 ? uv : [...uv].reverse();
    r.quad(...q, { col: SHEET, sky: 1, lamp: 0.1, uv: v }); const dn = [...q].reverse().map(([x, y, z]) => [x, y - 0.05, z]); r.quad(...dn, { col: UNDER, sky: 0.35, lamp: 0.4, uv: [...v].reverse() });
    for (const v of [0.05, 0.35, 0.65, 0.95]) p.bar([m + e * hw * (1 - v), eave + (ridge - eave) * v - 0.1, z0], [m + e * hw * (1 - v), eave + (ridge - eave) * v - 0.1, z1], 0.07, { col: BLUE, sky: 0.45, lamp: 0.35 });
  }
  for (let i = 0; i <= n; i++) {
    const z = z0 - i * (z0 - z1) / n, o = { col: BLUE, sky: 0.55, lamp: 0.4 }, b = (a, c, d, e, k = 0.08) => p.bar([a, c, z], [d, e, z], k, o); b(x0, eave - 0.15, x1, eave - 0.15, 0.1); b(x0, eave - 0.15, m, ridge - 0.1, 0.1); b(x1, eave - 0.15, m, ridge - 0.1, 0.1); b(m, eave - 0.15, m, ridge - 0.1);
    for (const e of [-1, 1]) { p.box(m + e * hw, 0, z, 0.16, eave - 0.1, 0.16, { col: BLUE, sky: 0.6, lamp: 0.4 }); b(m + e * hw / 2, eave - 0.15, m + e * hw / 2, (eave + ridge) / 2 - 0.1); b(m + e * hw / 2, eave - 0.15, m, ridge - 0.1); b(m + e * hw, eave - 1, m + e * (hw - 0.9), eave - 0.15); }
    if (i < n) B.of('glow').bar([m - 0.7, eave - 0.3, z - 2.5], [m + 0.7, eave - 0.3, z - 2.5], 0.06, { col: [1, 1, 1] });
  }
}
export function market(B, heaps = []) {
  const p = B.of('paint'), r = rng(19), E = 4.6, FL = { col: [0.72, 0.7, 0.68], sky: 0.5, lamp: 0.5 }, floor = (x0, x1, z0, z1, o = FL) => B.of('paver').quad([x0, 0.012, z0], [x1, 0.012, z0], [x1, 0.012, z1], [x0, 0.012, z1], o);
  floor(-8, 8, 1, -50); floor(8, 19, -14, -50); floor(8, 43, 1, -14.5); floor(24.5, 41.5, -14.5, -30.5);
  gable(B, -8, 8, 0, -50, E, 6.1); gable(B, 10.4, 18.6, -14.5, -50, 4.1, 5.2); gable(B, 25, 41, -16, -30, 4.5, 6.4);
  for (const [x0, x1, y, c] of [[8.7, 14.5, 3.9, SHEET], [14.7, 18.5, 4, [1, 1, 1]], [18.7, 28.6, 3.8, SHEET], [28.8, 31.8, 3.9, [1, 1, 1]], [32, 43, 3.6, SHEET]]) {   // the low canopies along the square
    for (const [a, k] of [[0, 1], [1, 0.35]]) { const q = [[x0, y - a * 0.06, 0.4], [x1, y - a * 0.06, 0.4], [x1, y + 0.3 - a * 0.06, -13.8], [x0, y + 0.3 - a * 0.06, -13.8]]; if (a) q.reverse(); B.of('mk-sheet').quad(...q, { col: a ? UNDER : c, sky: k, lamp: 0.3, uv: [[0, 0], [x1 - x0, 0], [x1 - x0, 14], [0, 14]] }); }
    for (const z of [0, -6.9, -13.6]) for (const x of [x0 + 0.1, x1 - 0.1]) p.box(x, 0, z, 0.1, y, 0.1, { col: BLUE, sky: 0.6, lamp: 0.4 });
  }
  for (const [a, b, c, d] of [[43, -1, 43, -14.5], [41.5, -14.5, 41.5, -30.5], [41.5, -30.5, 24.5, -30.5], [24.5, -30.5, 24.5, -14.5], [24.5, -14.5, 19, -14.5], [19, -14.5, 19, -50], [19, -50, -8, -50], [-8, -50, -8, -1]]) {   // the walls round it
    const L = Math.hypot(c - a, d - b), W = B.of('limed'), n = Math.ceil(L / 4); for (let i = 0; i < n; i++) { const P = (t, y) => [a + (c - a) * t, y, b + (d - b) * t], q = [P(i / n, 0), P((i + 1) / n, 0), P((i + 1) / n, 3.4), P(i / n, 3.4)], uv = [[i * 4, 0], [i * 4 + 4, 0], [i * 4 + 4, 3.4], [i * 4, 3.4]], o = { col: [0.72, 0.68, 0.6], sky: 0.5, lamp: 0.4, uv }; W.quad(...q, o); W.quad(...[...q].reverse(), { ...o, uv: [...uv].reverse(), sky: 0.9 }); }
  }
  // the red board under the front gable, the shuttered kiosk behind it with its red stripes
  const wq = (m, x0, y0, x1, y1, z, col, o = {}) => B.of(m).quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { col, sky: 0.45, lamp: 0.55, uv: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ...o }), PIER = [0.6, 0.58, 0.55];
  for (const [x0, x1, z] of [[-5.7, -4, -4.6], [-3.7, -1.9, -4], [-1.6, 0.3, -3.4], [0.6, 3.6, -4]]) {   // a shutter each between plain piers, the middle bay forward
    wq('shutter', x0, 0.25, x1, 2.55, z, [0.8, 0.8, 0.8]); for (const y of [0.55, 0.72, 0.89]) wq('white', x0, y, x1, y + 0.08, z + 0.02, [0.55, 0.04, 0.05]);
    for (const x of [x0 - 0.15, x1 + 0.15]) B.of('white').box(x, 0, z - 0.2, 0.3, 2.7, 0.5, { col: PIER, sky: 0.45, lamp: 0.5 }); B.of('white').box((x0 + x1) / 2, 0, z - 0.2, x1 - x0, 0.25, 0.5, { col: PIER, sky: 0.45, lamp: 0.5 });
    p.box((x0 + x1) / 2, 2.56, z + 0.02, x1 - x0 + 0.6, 0.12, 0.3, { col: [0.45, 0.03, 0.05], sky: 0.5, lamp: 0.5 }); p.box((x0 + x1) / 2, 2.68, z + 0.03, x1 - x0 + 0.6, 0.12, 0.32, { col: [0.03, 0.05, 0.12], sky: 0.5, lamp: 0.5 }); B.of('white').box((x0 + x1) / 2, 2.8, z + 0.05, x1 - x0 + 0.6, 0.85, 0.5, { col: [0.62, 0.62, 0.6], sky: 0.5, lamp: 0.5 });
  }
  B.of('white').box(-0.9, 0, -9.5, 9.8, 3.4, 5, { col: PIER, sky: 0.4, lamp: 0.4 });   // the shop's body
  // stalls: tables of plastic crates in rows, a scale, sacks of onions and potatoes, awnings folded away
  const stall = (x, z, yaw) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], o = { yaw, sky: 0.45, lamp: 0.75 };
    for (let j = 0; j < 2; j++) { const t = P(0, 0.55 - j * 0.62); p.box(t[0], 0, t[1], 3.2, 0.5 + j * 0.28, 0.58, { ...o, col: [0.16, 0.25, 0.17] }); for (let i = 0; i < 6; i++) { const q = P(-1.33 + i * 0.53, 0.55 - j * 0.62), y = 0.5 + j * 0.28, col = [[0.03, 0.2, 0.07], [0.45, 0.04, 0.03], [0.05, 0.12, 0.4], [0.1, 0.1, 0.1]][Math.floor(r() * 4)]; p.box(q[0], y, q[1], 0.5, 0.17, 0.54, { ...o, col }); heaps.push([q[0], y + 0.17, q[1], yaw, Math.floor(r() * FRUIT.length)]); } }
    const k2 = P(1.9, -0.4); B.of('metal').box(k2[0], 0.9, k2[1], 0.34, 0.12, 0.3, { ...o, col: [0.6, 0.6, 0.6] }); p.box(k2[0], 0, k2[1], 0.5, 0.9, 0.45, { ...o, col: [0.45, 0.42, 0.36] });
    for (let i = 0; i < 3; i++) { const q = P(-1.2 + i * 0.6, -0.75); B.of('cloth').box(q[0], 0, q[1], 0.5, 0.65 + r() * 0.25, 0.4, { ...o, col: [[0.5, 0.2, 0.08], [0.45, 0.36, 0.2], [0.55, 0.5, 0.4]][Math.floor(r() * 3)] }); }
  };
  for (let i = 0; i < 9; i++) { const z = -12.5 - i * 4.2; stall(-6.6, z, Math.PI / 2); stall(6.6, z, -Math.PI / 2); if (i % 2 === 0) { stall(-1, z - 2, -Math.PI / 2); stall(1, z - 2, Math.PI / 2); } if (i > 0) stall(17.4, z - 0.6, -Math.PI / 2); }
  for (const x of [40, 35, 30, 24, 17, 11.5]) stall(x, -4, 0); for (const z of [-19, -23.5]) for (const x of [28, 33, 38]) stall(x, z, 0);
}
function board() {   // the market's own name, as on the real board
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 133; x.fillStyle = '#b01023'; x.fillRect(0, 0, 1024, 133); x.globalAlpha = 0.12; x.fillStyle = '#300'; for (let i = 0; i < 9; i++) x.fillRect(i * 118 + 30, 0, 3, 133); x.globalAlpha = 1; x.fillStyle = '#f4efe6'; x.font = 'bold 50px Tahoma, "Geeza Pro", "Noto Naskh Arabic", sans-serif'; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('بازار میوه و تره بار سنگ فرش', 512, 90);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function dome(k) {   // a fruit without its underside, which the crate hides
  const g = new IcosahedronGeometry(1, k), p = g.attributes.position.array, n = g.attributes.normal.array, P = [], N = []; for (let i = 0; i < p.length; i += 9) if (p[i + 1] + p[i + 4] + p[i + 7] > -0.9) { P.push(...p.slice(i, i + 9)); N.push(...(k ? n : p).slice(i, i + 9)); }
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setAttribute('normal', new Float32BufferAttribute(N, 3)); o.setAttribute('aLight', new Float32BufferAttribute(P.flatMap((_, i) => (i % 3 ? [] : [0.5, 0.8])), 2)); return o;
}
function ribs() {   // clean ribbed sheet, 1 m of it: the colour comes from the vertices
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 128; c.height = 8; for (let i = 0; i < 128; i++) { const v = 205 + 40 * Math.sin(i / 128 * Math.PI * 10); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 8); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = 1000; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// cars drawn up before the market (com-sang-farsh-fruit-and-vegetable-market)
function parked(B) { for (const [x, z, yaw, k] of [[-5.5, 7.5, 2.9, 5], [-2.2, 7.2, 3.05, 0], [3.4, 7.6, 3.3, 2], [7.2, 8.4, 2.5, 1], [14, 7.4, 3.1, 3], [20.5, 7.8, 3.2, 1], [27, 7.3, 3.0, 6]]) car(B, x, z, yaw, COLS[k]); }
export function marketAt(M) {
  M['mk-board'] ||= patch(new MeshLambertMaterial({ map: board(), vertexColors: true })); M['mk-sheet'] ||= patch(new MeshLambertMaterial({ map: ribs(), vertexColors: true }));
  const B = new Bufs(), g = new Group(), H = [], r = rng(5); market(B, H); parked(B); B.meshes(M, g); g.name = 'market';
  const s = new Bufs(), sg = new Group(), hy = (x) => 5.98 - Math.abs(x) / 7.9 * 1.42, q = s.of('mk-board'), uv = (x, y) => [(x + 7.9) / 15.8, (y - 3.95) / 2.05];   // the red board fills the front gable up to the roof
  for (const [x0, x1] of [[-7.9, 0], [0, 7.9]]) q.quad([x0, 3.95, 0.2], [x1, 3.95, 0.2], [x1, hy(x1), 0.2], [x0, hy(x0), 0.2], { uv: [uv(x0, 3.95), uv(x1, 3.95), uv(x1, hy(x1)), uv(x0, hy(x0))], sky: 1, lamp: 0.7 }); s.meshes(M, sg); g.add(sg);
  // fruit: per crate 26 pieces; round ones in the crates close by, coarse ones elsewhere
  const N = 26, mat = patch(new MeshLambertMaterial()), im = [1, 0].map((k) => new InstancedMesh(dome(k), mat, H.length * N)), T = new Float32Array(H.length * N * 16), K = new Float32Array(H.length * N * 3), m = new Matrix4(), c = new Color(); let n = 0;
  for (const [x, y, z, yaw, k] of H) for (let i = 0; i < N; i++) { const [col, q] = FRUIT[k], a = (i % 5 - 2) * 0.092 + (r() - 0.5) * 0.03, b = (Math.floor(i / 5) - 2.3) * 0.088 + (r() - 0.5) * 0.03, h = 0.09 * (1 - (a * a + b * b) * 7), co = Math.cos(yaw), si = Math.sin(yaw); m.makeScale(q, q * 0.95, q).setPosition(x + a * co + b * si, y + Math.max(0, h) + q * 0.3, z - a * si + b * co).toArray(T, n * 16); c.set(col).multiplyScalar(0.55 + r() * 0.35).toArray(K, n++ * 3); }
  for (const o of im) { o.instanceColor = new InstancedBufferAttribute(new Float32Array(K.length), 3); o.frustumCulled = false; o.userData.noCollide = true; o.visible = false; o.name = 'fruit'; g.add(o); }
  g.position.set(MARKET.x, 0, MARKET.z); g.rotation.y = MARKET.yaw; g.updateMatrixWorld(true); let at = null;
  g.userData.place = (p) => {
    const on = Math.hypot(p.x - MARKET.x, p.z - MARKET.z) < 75; for (const o of im) o.visible = on; const [u, v] = local(p.x, p.z); if (!on || (at && Math.hypot(u - at[0], v - at[1]) < 1.5)) return; at = [u, v]; const w = [0, 0];
    H.forEach((h, i) => { const k = Math.hypot(h[0] - u, h[2] - v) < 8 ? 0 : 1, a = i * N, b = a + N; im[k].instanceMatrix.array.set(T.subarray(a * 16, b * 16), w[k] * 16); im[k].instanceColor.array.set(K.subarray(a * 3, b * 3), w[k] * 3); w[k] += N; });
    im.forEach((o, k) => { o.count = w[k]; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; });
  }; return g;
}
export function build(ctx) { const g = marketAt(mats(ctx)); g.position.set(0, 0, 0); g.rotation.y = 0; g.userData.place({ x: MARKET.x, z: MARKET.z }); const o = new Group(); o.add(g); return o; }
