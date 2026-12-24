// The mosaic of the court in 270 (report II pp. 78-82, plan V, plates XVII-XX): one running border (a braid between two rows of stepped merlons, 0.19 m) follows the wall and steps out round every half-column's base; inside it,
// on a dark ground strewn with white and green leaves, winged genii fly towards one another with a garland; a bird over a round flower, a man's head and a plant were found as well. It stopped after the last column at either end,
// closed by a small panel of cubes. How far it reached into the court is not known (the excavator thinks a band along the walls): 1.45 m here, closed by the same border (D). The order of the motifs from bay to bay is ours.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial } from 'three';
import { COURT_COLS as K } from './plan.js';
import { board, lay, texture, panel, C } from './mosaic/stones.js';
import { border, BORDER as B, cubes } from './mosaic/patterns.js';
import { genius, leaves, bigBird } from './mosaic/figures.js';
import { head } from './mosaic/heads.js';

export const meta = {
  id: 'bishapur/palace-court-mosaic', name: { fa: 'موزاییک حیاط در ۲۷۰ م', en: 'The court\'s mosaic in AD 270' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 1.45, d: 21.5, h: 0.01 },
  sources: ['g2-plan5-court', 'g2-pl17-court', 'g2-pl18-court', 'g2-pl19-court', 'g2-pl20-court', 'places/bishapur/NOTES.md#the-main-dig-reports-against-the-scene'], budget: { tris: 60 },
};
const W = 1.45, L = 3.5, bx = 0.385, bd = 0.42, GROUND = '#77766d';
// one bay from column to column: x along the wall, y out from it
function bay(kind) {
  const [c, g] = board(L, W), turn = (x, y0, y1, side) => { g.save(); g.translate(x, y0); g.rotate(Math.PI / 2); if (side) g.scale(1, -1); border(g, 0, y1 - y0); g.restore(); };
  g.fillStyle = GROUND; g.fillRect(0, 0, L, W); border(g, bx, L - bx); turn(bx, B, bd, 1); turn(L - bx, B, bd, 0); border2(0, bd, bx + B); border2(L - bx - B, bd, L); border2(0, W - B, L);
  function border2(x0, y, x1) { g.save(); g.translate(0, y); border(g, x0, x1); g.restore(); }
  g.save(); g.beginPath(); g.rect(bx + B, B, L - 2 * (bx + B), W - 2 * B); g.rect(0, bd + B, L, W - bd - 2 * B); g.clip();
  if (kind === 0) { big(1.0, 0.83, 1.2); big(2.5, 0.83, -1.2); leaves(g, 1.35, 0.45, 0.8, 9); leaves(g, 0.1, 1.14, 3.3, 26); wreathAt(1.75, 0.76); }
  else if (kind === 1) { birdAt(0.95, 0.82, 1.9); birdAt(2.55, 0.82, -1.9); plant(1.75, 1.2); leaves(g, 0.7, 0.36, 2.1, 16); leaves(g, 0.1, 1.14, 3.3, 20); }
  else { head(g, 1.75, 0.76, 0.56, { profile: true, turn: -1, hair: 'red', style: 'long' }); leaves(g, 0.7, 0.34, 2.1, 18); leaves(g, 0.15, 1.14, 1.3, 12); leaves(g, 2.1, 1.14, 1.3, 12); big(0.85, 0.84, -1); big(2.65, 0.84, 1); }
  g.restore(); lay(c, 700 + kind); return texture(c);
  function big(x, y, k) { g.save(); g.translate(x, y); g.scale(Math.abs(k), Math.abs(k)); genius(g, 0, 0, Math.sign(k)); g.restore(); }
  function birdAt(x, y, k) { g.save(); g.translate(x, y); g.scale(Math.abs(k), Math.abs(k)); bigBird(g, 0, 0, Math.sign(k)); g.restore(); }
  function wreathAt(x, y) { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; g.fillStyle = [C.white, C.green, C.red, C.leaf][i % 4]; g.beginPath(); g.ellipse(x + Math.cos(a) * 0.14, y + Math.sin(a) * 0.14, 0.036, 0.018, a + 1.2, 0, 7); g.fill(); } }
  function plant(x, y) { g.strokeStyle = C.green; g.lineWidth = 0.02; for (const [u, v] of [[-0.24, -0.5], [0, -0.75], [0.24, -0.5]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + u * 0.2, y + v * 0.7, x + u, y + v); g.stroke(); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? C.white : C.leaf; g.beginPath(); g.ellipse(x + u * (i / 5) + 0.04 * (i % 2 ? 1 : -1), y + v * (0.2 + i * 0.15), 0.045, 0.016, i % 2 ? -0.6 : 0.6, 0, 7); g.fill(); } for (let i = 0; i < 8; i++) { g.fillStyle = [C.red, C.rose, C.mauve][i % 3]; g.beginPath(); g.arc(x + u + Math.cos(i * 0.785) * 0.055, y + v + Math.sin(i * 0.785) * 0.055, 0.03, 0, 7); g.fill(); } g.fillStyle = C.white; g.beginPath(); g.arc(x + u, y + v, 0.028, 0, 7); g.fill(); } }
}
export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-court-mosaic'; let mats = [], last = null; const paint = () => {
  mats = [0, 1, 2].map((k) => { const t = bay(k); return new MeshStandardMaterial({ map: t, roughness: 0.6, color: 0xf6ead8, emissive: 0xfff2e0, emissiveMap: t, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); });
  const [ec, eg] = board(0.62, W); panel(eg, 0, 0, 0.62, 0.61, [[C.white, 2], [C.black, 1]], (g, w, h) => cubes(g, w, h, 4, 3)); panel(eg, 0, 0.61, 0.62, W - 0.61, [[C.white, 2], [C.black, 2], [C.white, 2]], (g, w, h) => { g.fillStyle = GROUND; g.fillRect(0, 0, w, h); leaves(g, 0.08, h * 0.3, w * 0.8, 5); leaves(g, 0.08, h * 0.7, w * 0.8, 5); }); lay(ec, 731); { const t = texture(ec); mats.push(new MeshStandardMaterial({ map: t, roughness: 0.6, color: 0xf6ead8, emissive: 0xfff2e0, emissiveMap: t, emissiveIntensity: 0 })); }
  const D = mats.map(() => [[], []]), quad = (k, x, d, a, b, flip) => { const P = (u, y) => [x + d * y, 0.012, a + (b - a) * u], uv = (u, y) => [flip ? 1 - u : u, 1 - y], q = [[0, 0], [0, 1], [1, 1], [1, 0]], o = (b - a) * d > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; for (const i of o) { D[k][0].push(...P(q[i][0], q[i][1] * W)); D[k][1].push(...uv(...q[i])); } };
  for (const [list, x, d] of [[K.ne, K.xne, -1], [K.sw, K.xsw, 1]]) { for (let i = 0; i < 6; i++) { const a = d > 0 ? list[i + 1] : list[i], b = d > 0 ? list[i] : list[i + 1]; quad((i * 2 + (d > 0 ? 1 : 0)) % 3 === 0 ? 0 : i % 2 ? 1 : 2, x, d, a, b, false); } quad(3, x, d, list[0] - 0.62, list[0], false); quad(3, x, d, list[6], list[6] + 0.62, false); }
  D.forEach(([p, u], k) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.computeVertexNormals(); const m = new Mesh(g, mats[k]); m.receiveShadow = true; m.name = 'court-mosaic'; m.userData.noCollide = true; G.add(m); });
  if (last) G.userData.applyColors(...last); };
  G.userData.applyColors = (col, night) => { last = [col, night]; for (const m of mats) m.emissiveIntensity = 0.26 * (1 - night); };   // (what the pale walls and floor throw back)
  G.userData.jobs = [paint]; if (!ctx.defer) G.userData.jobs.pop()();   // (drawn when a visitor comes near, as in mosaic-floor.js)
  return G;
}
