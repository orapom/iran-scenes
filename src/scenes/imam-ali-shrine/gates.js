// The courtyard's great iwans (p01, HAYD p.4, TM pp.87-88; b02, a08, c10, c13, e25, n08): in the middle of the east,
// south and north sides a tall tiled portal the full height of the wall, a frame topped by a long band (its text is
// not confirmed: scrolls, no letters) round a deep iwan with a pointed arch edged by a turquoise cable, a muqarnas
// hood, a latticed wooden window over the doorway, and the vaulted passage to the street. Bab al-Sa'a (east) carries
// the clock tower (clock.js); Bab al-Qibla (south) faces the shrine's southern iwan; the northern iwan is open into the
// domed hall behind it (north-halls.js). Bab al-Tusi, Bab Muslim and Bab al-Faraj are bays of arcades.js.
// Built in each gate's own frame (the courtyard face at z = 0, x along the side), placed with plan.js's side frames.
import { Group, Mesh, MeshBasicMaterial, Color, Matrix4, Vector3, TubeGeometry, CatmullRomCurve3, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GATES, ARC_D, WALL_H, sideFrame, gateRun } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, ribbon, doorPts, passageUv, lattice, twisted, bayMatrix } from './arcade.js';
import { allBays } from './arcades.js';
import { archPts, rectPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';
import { arab, band, shamsa, vase } from '../../lib/shrine/ornament.js';
import { chandelier } from './chandelier.js';
import { hoodGeometry } from './hood.js';

export const meta = {
  id: 'imam-ali-shrine/gates', name: { fa: 'درهای صحن', en: 'The courtyard gates' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 7.6, d: 8.4, h: 13 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#gates', 'reference photos b02, b09, n08 (SOURCES.md)'],
  budget: { tris: 40000 },
};

// the painted front of a gate (w x h metres; e25, e27, c10, a11): columns of framed panels either side of the arch, each
// its own thing (an arch with a vase, a roundel, a lobed medallion), scrolls in the spandrels, the broad band on top
function paintGate(g, px) {
  const P = tilePainter({ W: px, H: Math.round(px * g.h / g.w), w: g.w, h: g.h, seed: 90 + Math.round(g.w * 10) }), { rect, fill } = P, cx = g.w / 2, o = g.open / 2, top = g.h - 1.55, CREAM = '#ded4b8', OCHRE = '#c4983e';
  fill(rect(0, 0, g.w, g.h), '#357f88'); for (let x = 0; x < g.w; x += g.w / 7) { const v = 190 + P.R() * 26; fill(rect(x + 0.006, 0, x + g.w / 7 - 0.006, 1.3), `rgb(${v},${v - 4},${v - 14})`); }
  for (const s of [0, 1]) [[1.4, 4.5, 'vase'], [4.62, 5.75, 'disc'], [5.87, 8.9, 'vase'], [9.02, top - 0.1, 'disc']].forEach(([a, b, kind], i) => {
    const x0 = s ? cx + o + 0.3 : 0.12, x1 = s ? g.w - 0.12 : cx - o - 0.3, m = (x0 + x1) / 2, w = x1 - x0; if (w < 0.4) return;
    fill(rect(x0 - 0.04, a - 0.04, x1 + 0.04, b + 0.04), OCHRE); arab(P, rect(x0, a, x1, b), { ground: i % 2 ? '#357f88' : '#33477c', line: CREAM, cols: [OCHRE, TILE.pink, TILE.turqL], rep: 0.24 });
    if (kind === 'vase') { const A = archPts(x0 + 0.07, x1 - 0.07, a + 0.07, b - w * 0.75, b - 0.12, 10); arab(P, rect(x0, a, x1, b), { ground: i ? '#b08f3c' : '#31509a', line: i ? '#2b3560' : CREAM, cols: [CREAM, TILE.turqL, TILE.pink], rep: 0.24, pts: A }); P.outline(A, CREAM, 0.03); vase(P, m, a + 0.3, Math.min(1.25, w * 1.35), { col: '#3f9fae', cols: ['#c98a8a', CREAM, '#e0b860'] }); }
    else shamsa(P, m, (a + b) / 2, w * 0.27, Math.min(w, b - a) * 0.3, { ground: '#26306e', line: OCHRE, edge: CREAM, rep: 0.3, core: '#8f3f38' });
  });
  const sp = g.apex - 2.7, F = rect(cx - o - 0.16, sp - 0.4, cx + o + 0.16, top - 0.1); arab(P, F, { ground: '#8f8a52', line: '#26306e', line2: '#d9c48a', cols: [CREAM, OCHRE, '#7fb0b4'], rep: 0.34 });
  band(P, rect(0.05, top, g.w - 0.05, g.h - 0.38), { ground: '#262f6c', guard: 0.12, rep: 0.34, weight: 1.4 }); for (const x of [cx - o - 0.24, cx + o + 0.24]) fill(rect(x - 0.05, 1.3, x + 0.05, top), CREAM);
  fill(rect(0, g.h - 0.34, g.w, g.h), '#a08a62'); return P;
}

// the wall of timber and glass that closes the great northern iwan (a08, b02; from within d01): a door in the middle, two tall
// windows with rounded heads on each side over panelled sills, a transom, and a taller window over the door
function windowWall(G, o, top, z, dw, dh) {
  const D = rectPts(-dw / 2, dw / 2, 0, dh - 0.9), side = o - dw / 2, W = [], w = side / 2 - 0.14, pane = (cx, w2, y0, y1) => archPts(cx - w2 / 2, cx + w2 / 2, y0, y1 - w2 * 0.5, y1, 8, 2.3);
  for (const s of [-1, 1]) for (const k of [0, 1]) W.push(pane(s * (dw / 2 + (k + 0.5) * side / 2), w, 0.75, 4.6)); W.push(pane(0, dw * 0.62, 3.75, top - 0.25)); for (const s of [-1, 1]) W.push(pane(s * (dw / 2 + side / 2), side * 0.62, 5.0, top - 0.45));
  G.wood.push(faceGeometry(rectPts(-o, o, 0, top), [D, ...W], z)); for (const A of W) { const xs = A.map((p) => p[0]), ys = A.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); G.glass.push(faceGeometry(A, [], z - 0.05)); G.wood.push(ribbon([...A, A[0]], 0.07, z + 0.05), ...lattice(A, z - 0.02, Math.max(3, Math.round((x1 - x0) / 0.24)), Math.round((y1 - y0) / 0.32))); }
  for (const y of [0.62, 3.3, 4.78]) for (const s of [-1, 1]) G.wood.push(boxGeometry(s < 0 ? -o : dw / 2, s < 0 ? -dw / 2 : o, y, y + 0.1, z, z + 0.09)); for (const x of [-dw / 2, dw / 2, -dw / 2 - side / 2, dw / 2 + side / 2]) G.wood.push(boxGeometry(x - 0.07, x + 0.07, 0, 4.8, z, z + 0.12)); G.wood.push(boxGeometry(-o, o, dh - 0.9, dh - 0.78, z - 0.05, z + 0.13));
}

export function gateGeometries(g) {
  const hw = g.w / 2, o = g.open / 2, spring = g.apex - 2.7, depth = g.closed ? 2.95 : ARC_D, G = { face: [], niche: [], hood: [], panel: [], plaster: [], floor: [], roof: [], led: [], dark: [], wood: [], cable: [], glass: [], outer: [], passage: [], rug: [], beads: [] }, d = 2.7, [dw, dh] = g.door;
  G.face.push(faceGeometry(rectPts(-hw, hw, 0, g.h), [archPts(-o, o, 0, spring, g.apex, 16)], 0, (x, y) => [x / g.w + 0.5, y / g.h]));
  const st = spring - 0.5;
  G.niche.push(nicheGeometry({ w: g.open, spring: spring + 0.25, apex: spring + 0.26, d, back: false }));
  G.hood.push(hoodGeometry({ w: g.open, depth: d, spring, apex: g.apex, hood: st, tiers: 6, cell: 0.62, top: 0.45, pow: 2.3, scoops: true, rim: 0.04, dark: 0.35, shade: 0.9 }));
  const D = doorPts(dw, dh), W = archPts(-0.95, 0.95, dh + 0.5, dh + 1.7, dh + 2.4, 8);
  if (g.closed) windowWall(G, o, st + 0.05, -d, dw, dh);
  else G.niche.push(faceGeometry(rectPts(-o, o, 0, st + 0.05), [D, W], -d));
  if (!g.closed) { G.dark.push(faceGeometry(W, [], -d - 0.3)); G.wood.push(...lattice(W, -d - 0.06, 9, 11), ribbon([...W, W[0]], 0.14, -d + 0.04), ribbon([...D], 0.2, -d + 0.05)); }
  if (!g.closed) for (let i = -2; i <= 2; i++) G.wood.push(boxGeometry(i * 0.32 - 0.03, i * 0.32 + 0.03, dh + 0.5, dh + 2.2 - Math.abs(i) * 0.32, -d - 0.1, -d - 0.04));
  if (g.closed) G.floor.push(boxGeometry(-dw / 2, dw / 2, -0.02, 0.02, -depth, -d));   // its door stands open into the domed hall behind (north-halls.js)
  else {
    G.passage.push(passageUv(true, nicheGeometry({ w: dw, spring: dh - dw * 0.42, apex: dh, d: depth - d, back: false })).translate(0, 0, -d));
    G.floor.push(boxGeometry(-dw / 2, dw / 2, -0.02, 0.02, -depth, -d));
    for (const s of [-1, 1]) G.wood.push(boxGeometry(s * dw / 2 - 0.06, s * dw / 2 + 0.06, 0, dh - dw * 0.42, -d - dw / 2, -d - 0.03));
  }
  // the lower walls of the iwan carry the great vase panels over dark red marble (c10): one on each side, a narrow one either side of the door
  if (!g.closed) { const pan = (a, b, geo) => { const uv = geo.attributes.uv; void a; void b; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 0.985 * 4 / 5.2); G.passage.push(geo); }, U = (a, b) => (x, y) => [(x - a) / (b - a), y / 4];
    for (const s of [-1, 1]) { pan(0, 0, faceGeometry(rectPts(0, d, 0, 4), [], 0, U(0, d)).rotateY(-s * Math.PI / 2).translate(s * (o - 0.03), 0, s > 0 ? -d : 0)); const a = s * (dw / 2 + 0.13), b = s * o; pan(0, 0, faceGeometry(rectPts(Math.min(a, b), Math.max(a, b), 0, 4), [], -d + 0.03, U(Math.min(a, b), Math.max(a, b)))); }
    G.rug.push(faceGeometry(rectPts(-dw / 2 + 0.35, dw / 2 - 0.35, 0.4, depth - 0.4), [], 0.03, (x, y) => [(x + dw / 2 - 0.35) / (dw - 0.7), y / 4]).rotateX(-Math.PI / 2)); { const p = G.rug[G.rug.length - 1].attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.03); }   // the red runner through the passage
    for (const s of [-1, 1]) { const a = s * (dw / 2 + 0.13), b = s * o; G.beads.push(ribbon([[Math.min(a, b), 4.06], [Math.max(a, b), 4.06]], 0.05, -d + 0.05), ribbon([[0, 4.06], [d, 4.06]], 0.05, 0).rotateY(-s * Math.PI / 2).translate(s * (o - 0.06), 0, s > 0 ? -d : 0)); } }
  G.floor.push(boxGeometry(-o, o, -0.02, 0.02, -d, 0));
  G.roof.push(boxGeometry(-hw, hw, WALL_H - 0.3, WALL_H, -depth, -0.06), boxGeometry(-hw, hw, g.h - 0.2, g.h, -0.9, 0.1), boxGeometry(-hw, -hw + 0.1, WALL_H, g.h, -0.9, 0), boxGeometry(hw - 0.1, hw, WALL_H, g.h, -0.9, 0), boxGeometry(-hw, hw, WALL_H, g.h, -0.92, -0.86));
  if (!g.closed) G.outer.push(faceGeometry(rectPts(-hw, hw, 0, WALL_H - 0.3), [D], -depth, (x, y) => [x / 5.25, y / WALL_H], true));
  G.led.push(ribbon(archPts(-o - 0.34, o + 0.34, 1.0, spring, g.apex + 0.36, 16).slice(1, -1), 0.08, 0.04));
  G.cable.push(twisted(archPts(-o - 0.1, o + 0.1, 0.1, spring, g.apex + 0.12, 16), 0.12));
  return G;
}

export function build(ctx) {
  const { M, S, U, I } = shared(ctx);
  const root = new Group(); root.name = 'gates';
  const phone = Math.min(innerWidth, innerHeight) < 600;
  const cable = new MeshStandardMaterial({ color: '#2f9aa8', roughness: 0.3 });
  const ledM = new MeshBasicMaterial({ color: new Color('#cfd8c8'), toneMapped: false });
  for (const [name, g] of Object.entries(GATES)) {
    if (g.w < 6) continue;          // the others are bays of the arcade
    const f = sideFrame(g.side), run = gateRun(g);
    const m = new Matrix4().makeBasis(new Vector3(f.t[0], 0, f.t[1]), new Vector3(0, 1, 0), new Vector3(f.n[0], 0, f.n[1])).setPosition(f.o[0] + f.t[0] * run, 0, f.o[1] + f.t[1] * run);
    const G = gateGeometries(g);
    const P = paintGate(g, phone ? 512 : 1024);
    const face = tileMaterial(S, P.texture(), null, { rough: 0.4, env: 0.35 });
    face.emissive.set('#ffcf8a'); face.emissiveMap = face.map; face.emissiveIntensity = 0;
    const mats = { face, niche: M.niche, hood: M.nicheAO, cable, wood: M.wood, outer: M.outer, passage: M.passage, plaster: M.plaster, floor: M.marble, roof: M.roof, led: ledM, dark: M.darkStone, glass: M.glass, rug: I.rug, beads: ledM };
    const grp = new Group(); grp.name = 'gate-' + name; grp.matrixAutoUpdate = false; grp.matrix.copy(m);
    for (const [k, list] of Object.entries(G)) {
      if (!list.length) continue;
      const geo = mergeGeometries(list.map((x) => { if (x.attributes.color && k !== 'hood') x.deleteAttribute('color'); return x.index ? x.toNonIndexed() : x; }));
      const mesh = new Mesh(geo, mats[k]); mesh.castShadow = k === 'face' || k === 'roof'; mesh.receiveShadow = true;
      if (k === 'led' || k === 'rug' || k === 'beads') mesh.userData.noCollide = true;
      grp.add(mesh);
    }
    if (!g.closed) { const c = chandelier(M, 'small', 0.35); c.scale.setScalar(0.55); c.position.set(0, g.door[1] - 0.05, -5.6); c.updateMatrix(); grp.add(c); }   // a small crystal chandelier in the vault (c10)
    grp.userData.face = face;
    root.add(grp);
  }
  // the steel shelves that carry the floodlights of lamps.js, three to a shelf, on two brackets let into the wall
  { const L = []; for (const b of allBays()) { const m = bayMatrix(sideFrame(b.side), b.run - b.w / 2); for (const q of [boxGeometry(-0.54, 0.54, WALL_H - 0.04, WALL_H + 0.012, 0, 0.43), ...[-1, 1].map((s) => boxGeometry(s * 0.36 - 0.025, s * 0.36 + 0.025, WALL_H - 0.26, WALL_H - 0.04, 0, 0.36))]) L.push(q.applyMatrix4(m)); }
    const q = new Mesh(mergeGeometries(L), new MeshStandardMaterial({ color: '#6b6a64', roughness: 0.6, metalness: 0.4 })); q.name = 'lamp-shelves'; q.userData.noCollide = true; root.add(q); }
  const green = new Color('#ffeccb'), day = new Color('#c8c4b6');
  root.userData.applyColors = () => {
    const lamp = U.uLamp.value;
    ledM.color.copy(day).lerp(green, lamp).multiplyScalar(0.9 + 0.9 * lamp);
    for (const c of root.children) if (c.userData.face) c.userData.face.emissiveIntensity = 0.3 * lamp;
  };
  return root;
}
