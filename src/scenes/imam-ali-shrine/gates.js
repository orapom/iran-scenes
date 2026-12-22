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
import { faceGeometry, boxGeometry, ribbon, doorPts, passageUv, lattice } from './arcade.js';
import { archPts, rectPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';
import { arab, band, shamsa, vase } from '../../lib/shrine/ornament.js';
import { muqarnasHood } from '../../lib/shrine/muqarnas.js';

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
  fill(rect(0, 0, g.w, g.h), '#2f8f98'); for (let x = 0; x < g.w; x += g.w / 7) { const v = 190 + P.R() * 26; fill(rect(x + 0.006, 0, x + g.w / 7 - 0.006, 1.3), `rgb(${v},${v - 4},${v - 14})`); }
  for (const s of [0, 1]) [[1.4, 4.5, 'vase'], [4.62, 5.75, 'disc'], [5.87, 8.9, 'vase'], [9.02, top - 0.1, 'disc']].forEach(([a, b, kind], i) => {
    const x0 = s ? cx + o + 0.3 : 0.12, x1 = s ? g.w - 0.12 : cx - o - 0.3, m = (x0 + x1) / 2, w = x1 - x0; if (w < 0.4) return;
    fill(rect(x0 - 0.04, a - 0.04, x1 + 0.04, b + 0.04), OCHRE); arab(P, rect(x0, a, x1, b), { ground: i % 2 ? '#2f8f98' : '#2b4488', line: CREAM, cols: [OCHRE, TILE.pink, TILE.turqL], rep: 0.36 });
    if (kind === 'vase') { const A = archPts(x0 + 0.07, x1 - 0.07, a + 0.07, b - w * 0.75, b - 0.12, 10); arab(P, rect(x0, a, x1, b), { ground: i ? '#b08f3c' : '#31509a', line: i ? '#2b3560' : CREAM, cols: [CREAM, TILE.turqL, TILE.pink], rep: 0.4, pts: A }); P.outline(A, CREAM, 0.03); vase(P, m, a + 0.25, Math.min(1.7, w * 1.9), { col: '#3f9fae', cols: ['#c98a8a', CREAM, '#e0b860'] }); }
    else shamsa(P, m, (a + b) / 2, w * 0.27, Math.min(w, b - a) * 0.3, { ground: '#26306e', line: OCHRE, edge: CREAM, rep: 0.3, core: '#8f3f38' });
  });
  const sp = g.apex - 2.7, F = rect(cx - o - 0.16, sp - 0.4, cx + o + 0.16, top - 0.1); arab(P, F, { ground: '#8f8a52', line: '#26306e', line2: '#d9c48a', cols: [CREAM, OCHRE, TILE.turqL], rep: 0.7 });
  band(P, rect(0.05, top, g.w - 0.05, g.h - 0.38), { ground: '#262f6c', guard: 0.12, rep: 0.52, weight: 1.6 }); for (const x of [cx - o - 0.24, cx + o + 0.24]) fill(rect(x - 0.05, 1.3, x + 0.05, top), CREAM);
  fill(rect(0, g.h - 0.34, g.w, g.h), '#a08a62'); return P;
}

export function gateGeometries(g) {
  const hw = g.w / 2, o = g.open / 2, spring = g.apex - 2.7, depth = g.closed ? 2.95 : ARC_D, G = { face: [], niche: [], hood: [], panel: [], plaster: [], floor: [], roof: [], led: [], dark: [], wood: [], cable: [], outer: [], passage: [] }, d = 2.7, [dw, dh] = g.door;
  G.face.push(faceGeometry(rectPts(-hw, hw, 0, g.h), [archPts(-o, o, 0, spring, g.apex, 16)], 0, (x, y) => [x / g.w + 0.5, y / g.h]));
  const st = spring - 0.5;
  G.niche.push(nicheGeometry({ w: g.open, spring: spring + 0.25, apex: spring + 0.26, d, back: false }));
  G.hood.push(muqarnasHood({ W: g.open, D: d, zs: spring, zt: g.apex, start: st, tiers: 5, cell: 0.85, phi: 6, psi: 3 }));
  const D = doorPts(dw, dh), W = archPts(-0.95, 0.95, dh + 0.5, dh + 1.7, dh + 2.4, 8);
  G.niche.push(faceGeometry(rectPts(-o, o, 0, st + 0.05), [D, W], -d));
  G.dark.push(faceGeometry(W, [], -d - 0.3)); G.wood.push(...lattice(W, -d - 0.06, 9, 11), ribbon([...W, W[0]], 0.14, -d + 0.04), ribbon([...D], 0.2, -d + 0.05));
  for (let i = -2; i <= 2; i++) G.wood.push(boxGeometry(i * 0.32 - 0.03, i * 0.32 + 0.03, dh + 0.5, dh + 2.2 - Math.abs(i) * 0.32, -d - 0.1, -d - 0.04));
  if (g.closed) G.floor.push(boxGeometry(-dw / 2, dw / 2, -0.02, 0.02, -depth, -d));   // its door stands open into the domed hall behind (north-halls.js)
  else {
    G.passage.push(passageUv(true, nicheGeometry({ w: dw, spring: dh - dw * 0.42, apex: dh, d: depth - d, back: false })).translate(0, 0, -d));
    G.floor.push(boxGeometry(-dw / 2, dw / 2, -0.02, 0.02, -depth, -d));
    for (const s of [-1, 1]) G.wood.push(boxGeometry(s * dw / 2 - 0.06, s * dw / 2 + 0.06, 0, dh - dw * 0.42, -d - dw / 2, -d - 0.03));
  }
  G.floor.push(boxGeometry(-o, o, -0.02, 0.02, -d, 0));
  G.roof.push(boxGeometry(-hw, hw, WALL_H - 0.3, WALL_H, -depth, 0), boxGeometry(-hw, hw, g.h - 0.2, g.h, -0.9, 0.1), boxGeometry(-hw, -hw + 0.1, WALL_H, g.h, -0.9, 0), boxGeometry(hw - 0.1, hw, WALL_H, g.h, -0.9, 0), boxGeometry(-hw, hw, WALL_H, g.h, -0.92, -0.86));
  if (!g.closed) G.outer.push(faceGeometry(rectPts(-hw, hw, 0, WALL_H - 0.3), [D], -depth, (x, y) => [x / 5.25, y / WALL_H], true));
  G.led.push(ribbon(archPts(-o - 0.34, o + 0.34, 1.0, spring, g.apex + 0.36, 16).slice(1, -1), 0.08, 0.04));
  G.cable.push(new TubeGeometry(new CatmullRomCurve3(archPts(-o - 0.1, o + 0.1, 0.1, spring, g.apex + 0.12, 16).map(([x, y]) => new Vector3(x, y, 0.05)), false, 'catmullrom', 0.02), 120, 0.11, 8, false));
  return G;
}

export function build(ctx) {
  const { M, S, U } = shared(ctx);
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
    const mats = { face, niche: M.niche, hood: M.niche, cable, wood: M.wood, outer: M.outer, passage: M.passage, plaster: M.plaster, floor: M.marble, roof: M.roof, led: ledM, dark: M.darkStone };
    const grp = new Group(); grp.name = 'gate-' + name; grp.matrixAutoUpdate = false; grp.matrix.copy(m);
    for (const [k, list] of Object.entries(G)) {
      if (!list.length) continue;
      const geo = mergeGeometries(list.map((x) => { if (x.attributes.color) x.deleteAttribute('color'); return x.index ? x.toNonIndexed() : x; }));
      const mesh = new Mesh(geo, mats[k]); mesh.castShadow = k === 'face' || k === 'roof'; mesh.receiveShadow = true;
      if (k === 'led') mesh.userData.noCollide = true;
      grp.add(mesh);
    }
    grp.userData.face = face;
    root.add(grp);
  }
  const green = new Color('#ffeccb'), day = new Color('#c8c4b6');
  root.userData.applyColors = () => {
    const lamp = U.uLamp.value;
    ledM.color.copy(day).lerp(green, lamp).multiplyScalar(0.9 + 0.9 * lamp);
    for (const c of root.children) if (c.userData.face) c.userData.face.emissiveIntensity = 0.3 * lamp;
  };
  return root;
}
