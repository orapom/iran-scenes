// What people carry and hold: water jars and baskets on the head (as the bronze woman of the site does: nomination file p. 106), baskets, bricks, trays and
// reeds before the body, a pole, a spindle. Each is one shape drawn for all who carry it; they follow their bearers.
import { Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { Stuff, lin } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/loads', name: { fa: 'بارهای مردم', en: 'What people carry' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.5, d: 0.5, h: 0.45 }, sources: ['places/shahr-e-sukhteh/NOTES.md#dress'], budget: { tris: 900 } };
const BUFF = lin([202, 178, 138]), DARK = lin([104, 80, 63]), IN = lin([116, 98, 76]), STRAW = lin([204, 178, 126]), MUD = lin([168, 148, 118]), WOOD = lin([164, 138, 106]), REED = lin([196, 176, 130]), GRAIN = lin([206, 170, 104]), WOOL = lin([226, 216, 196]);
const SHAPE = {   // y = 0: the head's top, or the middle of what the hands hold; +z away from the bearer
  jar(S) { S.lathe(0, 0, 0, [[0.09, -0.01, WOOL], [0.1, 0.02, WOOL], [0.06, 0.035, WOOL]], WOOL, 0.9, { sides: 14, tile: 0.75 }); S.lathe(0, 0.012, 0, [[0.05, 0], [0.12, 0.06], [0.16, 0.16], [0.15, 0.23, DARK], [0.145, 0.245, DARK], [0.09, 0.32], [0.065, 0.36], [0.085, 0.4], [0.078, 0.405], [0.055, 0.36, IN], [0.02, 0.34, IN]], BUFF, 1, { sides: 18, tile: 0.5, wob: 0.01 }); },
  basket(S) { S.lathe(0, 0, 0, [[0.14, 0], [0.18, 0.02], [0.22, 0.11], [0.235, 0.18], [0.22, 0.19], [0.2, 0.14, IN], [0.01, 0.13, GRAIN]], STRAW, 1, { sides: 18, tile: 0.75 }); S.lathe(0, 0.08, 0, [[0.2, 0.05], [0.12, 0.13], [0.01, 0.17]], GRAIN, 1, { sides: 14, tile: 0.25 }); },
  tray(S) { S.lathe(0, 0, 0, [[0.2, -0.02], [0.27, 0.0], [0.3, 0.035], [0.285, 0.04], [0.25, 0.012], [0.01, 0.005]], STRAW, 1, { sides: 20, tile: 0.75 }); S.lathe(0.03, 0.005, 0.02, [[0.18, 0], [0.1, 0.022], [0.01, 0.03]], GRAIN, 1, { sides: 12, tile: 0.25 }); },
  bricks(S) { for (let i = 0; i < 3; i++) S.board((i % 2) * 0.014, -0.05 + i * 0.1, 0.02, 0.4, 0.095, 0.2, i * 0.04, MUD, 0.95 + i * 0.03, 0.25); },
  reeds(S) { for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.03 + 0.012 * (i % 5), x = Math.cos(a) * r, y = Math.sin(a) * r; S.pole([-1.05 - (i % 3) * 0.12, y + 0.1, x], [1.0 + (i % 4) * 0.1, y + 0.1, x * 1.6], 0.012, REED, 0.8 + (i % 4) * 0.08, { sides: 5, cap: 3 }); } },
  pole(S) { S.pole([0, -1.0, 0.03], [0, 1.5, -0.1], 0.02, WOOD, 1, { sides: 7, cap: 3 }); },
  spindle(S) { S.pole([0, -0.12, 0], [0, 0.1, 0], 0.004, WOOD, 1, { sides: 5 }); S.lathe(0, -0.1, 0, [[0.005, -0.008], [0.02, 0], [0.005, 0.01]], BUFF, 1, { sides: 10 }); S.lathe(0, -0.09, 0, [[0.006, 0], [0.018, 0.04], [0.006, 0.09]], WOOL, 1, { sides: 9, tile: 0.75 }); S.pole([0, 0.1, 0], [0.02, 0.34, 0], 0.0015, WOOL, 1, { sides: 4 }); },
};
const HEAD = new Set(['jar', 'basket@head']), P = new Vector3(), Q = new Quaternion(), U = new Vector3(0, 1, 0), S1 = new Vector3(1, 1, 1), M = new Matrix4();
// L: [{ rec (a person's record), load, up? (height of what is held), out? }]
export function loads(L, mat) {
  const G = new Group(), by = new Map(); G.name = 'loads'; for (const e of L) { const k = e.load.split('@')[0]; if (!by.has(k)) by.set(k, []); by.get(k).push(e); } const all = [];
  for (const [k, l] of by) { const S = new Stuff(); SHAPE[k](S); const m = new InstancedMesh(S.geometry(), mat, l.length); m.castShadow = true; m.frustumCulled = false; m.name = 'load-' + k; m.userData.l = l; all.push(m); G.add(m); }
  const write = (m, only) => { let n = 0; m.userData.l.forEach((e, i) => { const r = e.rec; if (only && !r.walking) return; const H = (r.body === 'woman' ? 1.62 : /boy|girl/.test(r.body) ? 1.28 : 1.75) * r.scale, head = HEAD.has(e.load), y = head ? H - 0.02 : e.up ?? H * 0.6, z = head ? -0.01 : e.out ?? 0.32; Q.setFromAxisAngle(U, r.rot + (e.turn || 0)); P.set(r.x + Math.sin(r.rot) * z + Math.cos(r.rot) * (e.side || 0), r.y + y, r.z + Math.cos(r.rot) * z - Math.sin(r.rot) * (e.side || 0)); m.setMatrixAt(i, M.compose(P, Q, S1)); n++; }); if (n) m.instanceMatrix.needsUpdate = true; };
  for (const m of all) write(m); return { group: G, update() { for (const m of all) write(m, true); } };
}
export function build() { const S = new Stuff(), g = new Group(); let i = 0; for (const f of Object.values(SHAPE)) { const s = new Stuff(); f(s); const m = new Mesh(s.geometry(), new MeshLambertMaterial({ vertexColors: true })); m.position.x = i++ * 0.8; g.add(m); } void S; return g; }
