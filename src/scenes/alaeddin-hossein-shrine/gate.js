// The way in from the street (photos bl10 by day, bl01 by night; places by the satellite picture): two broad stone portals, each a beam on two
// spiral-fluted columns, its inner part carved brown stone that steps down to the plain slab; between them a low stone arch over a
// drinking fountain, two open hands and a bowl in blue; behind them the white railing with its bent tips and two open gates.
// By night the greetings of bl01 stand on the plain slabs in green light, broad and heavy over the whole stone, their letters drawn after it (letters/gate-left.draw, gate-right.draw, gate-notes.txt);
// under them the dark box of a running line, whose red words are caught on the left portal alone. By day bl10 shows bare stone.
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { shared } from './context.js';
import { GATE } from './gate-plan.js';
import { Bag, box, face, reveal } from './kit.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/gate', name: { fa: 'سردرهای سنگی و نردهٔ خیابان', en: 'The stone portals and the street railing' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 60, d: 3, h: 7.1 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-square', 'reference photos bl10, bl01 (SOURCES.md), satellite picture'],
  budget: { tris: 30000, textures: 1 },
};
// one repeat (0.8 m) of the carved stone: small lozenges and eight-pointed stars cut into brown stone
export function carvedSheet() { const S = 256, [c, g] = canvas(S, S), R = rng(31); g.fillStyle = '#7d6040'; g.fillRect(0, 0, S, S); const n = 4, q = S / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) * q, y = (j + 0.5) * q; g.fillStyle = `rgba(${R() < 0.5 ? '190,156,112' : '168,132,92'},0.95)`; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, r = q * (k % 2 ? 0.26 : 0.42); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); g.fillStyle = '#4e3a26'; g.beginPath(); g.arc(x, y, q * 0.1, 0, 7); g.fill(); g.strokeStyle = 'rgba(214,184,140,0.8)'; g.lineWidth = 3; g.strokeRect(i * q + 1.5, j * q + 1.5, q - 3, q - 3); } return tex(c); }
// The words of light: [the slab's outer edge, which way it runs, text, its field w x h in metres, the running line's box: its middle from the outer edge, its breadth]; the fields hang from the slab's top
const WORDS = [[-20.2, 1, 'gate-left', () => import('./letters/gate-left.js'), 4.3, 2.12, 1.28], [0.2, -1, 'gate-right', () => import('./letters/gate-right.js'), 4.17, 2.02, 1.18]], WORDS_H = 2.54;
function lightWords(ctx, U, z) {
  const G = new Group(), ink = new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), box = new MeshBasicMaterial({ color: '#0b0708' }); G.name = 'gate-words';
  for (const [x, s, id, from, w, bx, bw] of WORDS) {
    const b = new Mesh(new PlaneGeometry(bw, 0.21), box); b.position.set(x + s * bx, GATE.step - 2.41, z + 0.012); G.add(b);
    const m = inscription(ctx, { from, id, look: 'painted', material: ink, ground: null, shadow: false, ink: '#62f3a6', under: { pale: '#aefcf0', red: '#ff4a40' }, width: w, height: WORDS_H, frame: [], near: 140 }); m.position.set(x + s * w / 2, GATE.step - WORDS_H / 2, z + 0.02); G.add(m);
  }
  const dusk = () => { const l = U.uLamp.value; G.visible = l > 0.02; ink.opacity = l; G.traverse((o) => { if (o.name.startsWith('inscription ') && o.material) o.material.opacity = l; }); };
  G.visible = false; G.userData.applyColors = dusk; for (const m of G.children) m.userData.ready?.then(dusk); return G;
}
// a column: moulded foot, shaft with spiral flutes, a capital of stepped rows of little niches
function column(B, M, x, z, h) {
  B.add(M.gateStone, box(-0.36, 0.36, 0, 0.12, -0.36, 0.36).translate(x, 0, z)); const g = new LatheGeometry([[0.32, 0.12], [0.33, 0.2], [0.27, 0.3], [0.27, h * 0.25], [0.27, h * 0.5], [0.27, h - 1.0], [0.26, h - 0.72]].map(([a, b]) => new Vector2(a, b)), 48, 0, Math.PI * 2);
  const s = new CylinderGeometry(0.27, 0.28, h - 1.0, 60, 36, true).translate(0, 0.3 + (h - 1.0) / 2, 0), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i), r = 0.272 + 0.02 * Math.cos(a * 12 + y * 7.5); p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r); } s.computeVertexNormals(); void g; B.add(M.gateStone, s.translate(x, 0, z)); B.add(M.gateStone, new CylinderGeometry(0.29, 0.34, 0.2, 24).translate(x, 0.22, z));
  for (let k = 0; k < 3; k++) { const y = h - 0.72 + k * 0.2, r = 0.31 + k * 0.075; B.add(M.gateStone, new CylinderGeometry(r + 0.03, r - 0.02, 0.05, 8, 1).rotateY(Math.PI / 8).translate(x, y + 0.17, z)); for (let i = 0; i < 16; i++) { const a = (i + (k % 2) / 2) / 16 * Math.PI * 2; B.add(M.gateStone, new BoxGeometry(0.075, 0.17, 0.07).rotateY(a).translate(x + Math.sin(a) * r, y + 0.06, z + Math.cos(a) * r)); } B.add(M.gateStone, new CylinderGeometry(r - 0.04, r - 0.08, 0.2, 16).translate(x, y + 0.08, z)); } B.add(M.gateStone, box(-0.52, 0.52, h - 0.12, h + 0.05, -0.42, 0.42).translate(x, 0, z));
}
export function build(ctx) {
  const { M, U } = shared(ctx), B = new Bag('gate'), Q = GATE, G = new Group(); G.name = 'gate';
  Q.frames.forEach(([x0, x1, s]) => {   // s: the carved part lies toward the middle arch (+1: on the right)
    for (const x of [x0 + 0.45, x1 - 0.45]) column(B, M, x, Q.z, Q.col); const [y0, y1] = Q.beam, z0 = Q.z - 0.38, z1 = Q.z + 0.38, w = x1 - x0; B.add(M.gateStone, box(x0, x1, y0, y1 - 0.12, z0 + 0.05, z1 - 0.05));
    // the plain slab, higher on the outer side, its inner edge going down in steps; the carved field beside it
    const out = s > 0 ? x0 : x1, dir = s, P = [[0, y0 - 0.02], [0, Q.step]], n = 5; P.push([w * 0.46, Q.step]); for (let k = 0; k < n; k++) { const a = w * (0.46 + 0.028 * k), y = Q.step - 0.16 - (k + 1) * (Q.step - 0.3 - y0) / n; P.push([a, y], [a + w * 0.028, y]); } P[P.length - 1][1] = y0 - 0.02; P.push([w * (0.46 + 0.028 * (n - 1)), y0 - 0.02]); const O = P.slice(0, -1).map(([a, y]) => [out + dir * a, y]); if (s < 0) O.reverse();
    for (const q of [0, 1]) { const f = face(O); if (q) f.rotateY(Math.PI).translate(2 * (x0 + x1) / 2, 0, 0); const T = q ? face(O.map(([a, y]) => [x0 + x1 - a, y]).reverse()).rotateY(Math.PI).translate(x0 + x1, 0, 0) : f; B.add(M.gateStone, T.translate(0, 0, q ? z0 : z1)); }
    B.add(M.gateStone, box(Math.min(out, out + dir * w * 0.46), Math.max(out, out + dir * w * 0.46), y1 - 0.2, Q.step, z0 + 0.01, z1 - 0.01));
    const a = s > 0 ? x0 + w * 0.42 : x0, b = s > 0 ? x1 : x1 - w * 0.42; B.add(M.carved, box(a, b, y0, y1, z0 + 0.03, z1 - 0.03)); B.add(M.gateStone, box(a, b, y1 - 0.02, y1 + 0.05, z0, z1)); });
  // the low arch between them, over the fountain
  { const x = -10, w = 1.75, h = 3.15, o = [[-1.2, 0], [-1.2, 1.95], [-1.05, 2.2], [-0.7, 2.38], [-0.45, 2.62], [0, 2.74], [0.45, 2.62], [0.7, 2.38], [1.05, 2.2], [1.2, 1.95], [1.2, 0]].map(([a, b]) => [a + x, b]), top = [[-w, 0], [w, 0], [w, 2.75], [0.95, 2.85], [0.55, 3.08], [0, h], [-0.55, 3.08], [-0.95, 2.85], [-w, 2.75]].map(([a, b]) => [a + x, b]);
    for (const [z, r] of [[Q.z + 0.32, 0], [Q.z - 0.32, 1]]) B.add(M.gateStone, r ? face(top.map(([a, b]) => [2 * x - a, b]).reverse(), [o]).rotateY(Math.PI).translate(2 * x, 0, z) : face(top, [o]).translate(0, 0, z)); B.add(M.gateStone, reveal(o, Q.z + 0.32, Q.z - 0.32, false)); { const t = top.slice(1).concat([top[0]]); for (let i = 0; i < t.length - 1; i++) { const [a, b] = t[i], [c, d] = t[i + 1], l = Math.hypot(c - a, d - b); B.add(M.gateStone, new BoxGeometry(l + 0.02, 0.08, 0.72).rotateZ(Math.atan2(d - b, c - a)).translate((a + c) / 2, (b + d) / 2, Q.z)); } }
    B.add(M.brown, new TubeGeometry(new CatmullRomCurve3(o.map(([a, b]) => new Vector3(x + (a - x) * 0.93, b * 0.965, Q.z)), false, 'catmullrom', 0.1), 40, 0.1, 6)); B.add(M.gateStone, box(x - 1.2, x + 1.2, 0, 0.42, Q.z - 0.3, Q.z + 0.3)); for (const s of [-1, 1]) { B.add(M.gateStone, box(x + s * 0.62 - 0.16, x + s * 0.62 + 0.16, 0.42, 1.25, Q.z - 0.22, Q.z + 0.22)); B.add(M.brown, box(x + s * 0.36 - 0.05, x + s * 0.36 + 0.05, 0.42, 1.5, Q.z - 0.05, Q.z + 0.05));
      // an open hand: palm, four fingers, the thumb outward
      const H = (g) => B.add(M.gateBlue, g.translate(x + s * 0.36, 1.5, Q.z + 0.05)); H(new SphereGeometry(0.2, 14, 10).scale(1, 1.15, 0.36).translate(0, 0.2, 0)); for (let k = 0; k < 4; k++) { const l = [0.2, 0.25, 0.24, 0.18][k], fx = (k - 1.5) * 0.085; H(new CylinderGeometry(0.036, 0.042, l, 8).translate(fx, 0.38 + l / 2, 0)); H(new SphereGeometry(0.037, 8, 6).translate(fx, 0.38 + l, 0)); } H(new CylinderGeometry(0.035, 0.045, 0.2, 8).rotateZ(-s * 0.7).translate(s * 0.22, 0.26, 0)); }
    B.add(M.brown, box(x - 0.4, x + 0.4, 1.0, 1.28, Q.z - 0.04, Q.z + 0.04)); B.add(M.gateBlue, new LatheGeometry([[0.02, 0.5], [0.16, 0.54], [0.28, 0.66], [0.32, 0.8], [0.29, 0.8], [0.24, 0.68], [0.02, 0.6]].map(([a, b]) => new Vector2(a, b)), 24).translate(x, 0.1, Q.z + 0.12)); }
  // the white railing: posts, two rails, bars whose tips bend out over the street; two gate leaves stand open at each way in
  const bars = (x0, x1, z, ry = 0, px = x0) => { const U = new Bag(), l = x1 - x0, n = Math.round(l / 0.14); for (const y of [0.18, 1.0, 1.95]) U.add(M.railWhite, box(0, l, y, y + 0.045, -0.02, 0.02)); for (let i = 0; i <= n; i++) { const x = l * i / n, post = i % 18 === 0 || i === n, r = post ? 0.035 : 0.0095; U.add(M.railWhite, box(x - r, x + r, 0, post ? 2.2 : 2.3, -r, r)); if (!post) { U.add(M.railWhite, box(x - r, x + r, 0, 0.24, -r, r).rotateX(0.75).translate(0, 2.29, 0)); } } for (const [m, L2] of U.m) for (const g of L2) B.add(m, g.rotateY(ry).translate(px, 0, z)); };
  const W = 1.7, X = [-27.8, Q.ways[0] - W, Q.ways[0] + W, Q.ways[1] - W, Q.ways[1] + W, 40]; for (let i = 0; i < 6; i += 2) for (let x = X[i]; x < X[i + 1] - 0.01; x += 5.04) bars(x, Math.min(X[i + 1], x + 5.04), Q.fence); for (const c of Q.ways) { bars(0, W - 0.05, Q.fence, -1.45, c - W); bars(0, W - 0.05, Q.fence, Math.PI + 1.45, c + W); }
  // stone bollards before the ways in, a low planter with its cypress and a black tub (bl10)
  for (const x of [-5, -2.6, -17.4, -15]) { B.add(M.gateStone, new CylinderGeometry(0.13, 0.15, 0.62, 12).translate(x, 0.31, 80.7)); B.add(M.gateStone, new SphereGeometry(0.13, 12, 6).translate(x, 0.62, 80.7)); }
  B.add(M.gateStone, box(2.4, 6.6, 0, 0.75, 79.2, 79.5)); B.add(M.gateStone, box(2.4, 6.6, 0, 0.75, 82.7, 83)); B.add(M.gateStone, box(2.4, 2.7, 0, 0.75, 79.2, 83)); B.add(M.gateStone, box(6.3, 6.6, 0, 0.75, 79.2, 83)); B.add(M.soffit, box(2.6, 6.4, 0, 0.62, 79.4, 82.8)); B.add(M.tyre, new CylinderGeometry(0.62, 0.45, 0.85, 20).translate(1.4, 0.425, 82.2));
  G.add(B.group(), lightWords(ctx, U, Q.z + 0.38)); return G;
}
