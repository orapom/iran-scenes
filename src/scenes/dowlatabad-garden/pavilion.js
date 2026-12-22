// The hashti pavilion of Dowlatabad on its true plan (layout.js): a half-octagon toward the garden, 25.4 m across, a
// 12.6 m front and 9 m chamfers, two storeys of buff kahgel to a parapet at 8.5 m, every arch and panel edged with a
// line of pale plaster. In the middle of the front and of each side the great arch of an orsi; either side of it an open
// bay: a pointed arch behind a lattice balustrade over a flat-topped passage (the ends of the corridors that wrap the
// corner rooms). Each chamfer: one wide arch and opening (its corner room) between narrow bays, blind above, open below,
// one with the steps of the stair. Refs c34, c36, c37, w01, c20; plan: NOTES.md. The inside is inside/*.js.
import { Mesh, Group, MeshStandardMaterial, PlaneGeometry, DoubleSide, LatheGeometry, Vector2, CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { rng } from '../../tex.js';
import { latticeTexture } from './tex.js';
import { kahgelMaterial, litPatch } from './kahgel.js';
import { ZF, HB, PL, F2, FW, CD, CL, SIDE, HX, DEEP, CZ, T, SB, BAY, OR } from './layout.js';
import { archPts, persianArch, shoulder, rect, box, slab, tube, edging, frameLine, finish, flat, merge, WORLD } from './geom.js';
import { shared } from './context.js';
import { build as buildOrsi } from './orsi.js';
import { build as buildTower } from './windcatcher.js';
import { build as buildLantern } from './lantern.js';

export const meta = {
  id: 'dowlatabad-garden/pavilion', name: { fa: 'عمارت هشتی', en: 'The hashti pavilion' }, kind: 'building', place: 'dowlatabad-garden', made: 'code',
  size: { w: 25.4, d: 24.7, h: 8.5 }, sources: ['places/dowlatabad-garden/NOTES.md', 'refs c34, c36, c37, w01, c20'], budget: { tris: 16000 },
};
const s2 = Math.SQRT1_2;
export const FACES = [
  { id: 'front', cx: 0, cz: ZF, nx: 0, nz: 1, L: FW },
  ...[-1, 1].map((s) => ({ id: 'chamfer', s, cx: s * (FW / 2 + CD / 2), cz: ZF - CD / 2, nx: s * s2, nz: s2, L: CL })),
  ...[-1, 1].map((s) => ({ id: 'side', s, cx: s * HX, cz: ZF - CD - SIDE / 2, nx: s, nz: 0, L: SIDE })),
  { id: 'back', cx: 0, cz: ZF - DEEP, nx: 0, nz: -1, L: HX * 2 },
];
export const ORSI_U = (f) => (f.id === 'front' ? 0 : -f.s * 3.15);   // the orsi's axis on a face
export const CH = { w: 3.2, spring: 6.0, rise: 1.45, lo1: 3.35, n: 3.25, nw: 0.95, nlo: 3.15 };   // a chamfer's bays

function onyx() {   // the honey and green onyx slabs under the orsis (w22, c34)
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'), r = rng(66);
  const cols = ['#b99a66', '#c4aa78', '#b8a06c', '#aea078', '#c8b88e', '#b48d58', '#a9a27c', '#cbbb95'];
  let x = 0; while (x < 1024) {
    const w = 60 + r() * 70; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, 0, w, 128);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? '240,225,190' : '110,70,30'},${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 5; g.beginPath(); const y = r() * 128; g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y + r() * 30 - 15, x + w * 0.6, y + r() * 30 - 15, x + w, y + r() * 24 - 12); g.stroke(); }
    g.fillStyle = 'rgba(60,45,28,.8)'; g.fillRect(x, 0, 2, 128); x += w;
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.repeat.set(3 / 6, 3 / 0.76); return t;
}

export function build(ctx) {
  const S = shared(ctx), { U, noise, kah, mat } = S, G = new Group();
  const walls = [], lines = [], rails = [], dado = [], steps = [];
  const top = HB - 0.32;
  // the pieces of one bay, added to a face's holes and lists
  const open = (o, pts, d = T, ao = 0.6, line = true) => { o.holes.push(pts); o.tubes.push([pts, d, ao]); if (line) o.lines.push(edging(pts)); };
  const bay = (o, u) => {   // an open bay beside an orsi
    open(o, archPts(u - SB.w / 2, u + SB.w / 2, SB.up0, SB.spring, 10, 0.1)); open(o, shoulder(u - SB.w / 2, u + SB.w / 2, SB.lo0, SB.lo1));
    o.lines.push(frameLine(u - SB.w / 2 - 0.09, u + SB.w / 2 + 0.09, 0.62, SB.frame));
    o.rails.push([u - SB.w / 2, u + SB.w / 2, SB.up0, 0.72]); o.steps.push(u);
  };
  const orsi = (o, u) => {
    const p = persianArch(u - OR.w / 2, u + OR.w / 2, OR.base, OR.spring, OR.apex - OR.spring);
    open(o, p, T, 0.62); o.lines.push(frameLine(u - OR.w / 2 - 0.12, u + OR.w / 2 + 0.12, 0.76, SB.frame)); o.dado.push([u - OR.w / 2 - 0.75, u + OR.w / 2 + 0.75]);
  };
  for (const f of FACES) {
    const o = { holes: [], tubes: [], lines: [], rails: [], steps: [], sills: [], dado: [] }, L = f.L;
    if (f.id === 'front') { orsi(o, 0); bay(o, -BAY); bay(o, BAY); }
    else if (f.id === 'chamfer') {
      const w = CH.w / 2, up = persianArch(-w, w, F2, CH.spring, CH.rise, 12, 0.1), lo = shoulder(-w, w, PL, CH.lo1, 0.3);
      open(o, up); open(o, lo); o.lines.push(frameLine(-w - 0.12, w + 0.12, PL, SB.frame)); o.rails.push([-w, w, F2, 0.8], [-w, w, PL, 0.75]);
      for (const k of [-1, 1]) {
        const c = k * CH.n, h = CH.nw / 2;
        const bl = archPts(c - h, c + h, F2, 6.6, 8, 0.2); o.holes.push(bl); o.tubes.push([bl, 0.14, 0.86, true]); o.lines.push(edging(bl), frameLine(c - h - 0.1, c + h + 0.1, PL, SB.frame));
        // the narrow opening below: the stair's foot toward the front, a shallow niche toward the side
        const nl = shoulder(c - h, c + h, PL, CH.nlo, 0.15); if (k === -f.s) { open(o, nl); o.sills.push([c - h, c + h]); } else { o.holes.push(nl); o.tubes.push([nl, 0.9, 0.4, true]); o.lines.push(edging(nl)); }
      }
    } else if (f.id === 'side') {
      const c = ORSI_U(f); orsi(o, c); bay(o, c - BAY); bay(o, c + BAY);
      // the back rooms' arch: a deep recess in two storeys (the plan's wide opening behind the corridor)
      const b = f.s * 5.85; for (const p of [archPts(b - 1.3, b + 1.3, F2, 6.35, 10, 0.12), shoulder(b - 1.3, b + 1.3, PL, SB.lo1)]) { o.holes.push(p); o.tubes.push([p, 1.5, 0.45, true]); o.lines.push(edging(p)); }
      o.lines.push(frameLine(b - 1.42, b + 1.42, 0.62, SB.frame)); o.rails.push([b - 1.3, b + 1.3, F2, 0.72]);
    }
    walls.push(finish(slab(rect(-L / 2, L / 2, -0.2, top), o.holes, T), f, (u, y, w) => (w < -0.01 ? 0.7 : 1)));
    for (const [p, d, ao, back] of o.tubes) walls.push(finish(tube(p, 0, -d, { back }), f, (u, y, w) => (d < 0.2 ? ao : ao * (1 - 0.55 * Math.min(1, -w / d))), (u, y, w) => (d > 0.8 && w < -0.5 ? 0.1 : 0)));
    if (o.lines.length) lines.push(finish(merge(o.lines), f, 1));
    for (const r of o.rails) rails.push([r, f]);
    // the brick foot, the coping of two projecting courses and a shadow line under it
    walls.push(finish(box(-L / 2 - 0.05, L / 2 + 0.05, HB - 0.32, HB - 0.2, -T, 0.05), f, 0.72), finish(box(-L / 2 - 0.08, L / 2 + 0.08, HB - 0.2, HB, -T - 0.05, 0.12), f, 1.02));
    for (const [a, b] of o.dado) dado.push(finish(box(a, b, 0, 0.76, 0, 0.07), f, 1));
    for (const [a, b] of o.sills) steps.push(finish(merge([box(a - 0.1, b + 0.1, 0, 0.25, 0, 0.36), box(a, b, 0.1, PL, -T - 0.05, 0)]), f, 0.9));
    for (const u of o.steps) { steps.push(finish(box(u - 1, u + 1, 0.1, PL, -T - 0.05, 0), f, 0.8)); steps.push(finish(merge([box(u - 1, u + 1, 0, 0.17, 0, 0.62), box(u - 1, u + 1, 0.17, 0.34, 0, 0.31)]), f, 1)); }
  }
  // ---- the roof, open over the hall, and the low shell of the hall's dome rising from it to the lantern
  const oct = [[-FW / 2, ZF], [FW / 2, ZF], [HX, ZF - CD], [HX, ZF - DEEP], [-HX, ZF - DEEP], [-HX, ZF - CD]];
  const ring = Array.from({ length: 24 }, (_, i) => [Math.cos(i * Math.PI / 12) * 5.35, CZ + Math.sin(i * Math.PI / 12) * 5.35]);
  const shaft = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [Math.sin(a) * 2.5, ZF - 21.5 + Math.cos(a) * 2.5]; });
  const roof = new Mesh(finish(flat(oct, HB - 0.42, true, [ring, shaft]), WORLD, 1), mat); roof.receiveShadow = roof.castShadow = roof.userData.noCollide = true; G.add(roof);
  const prof = []; for (let i = 0; i <= 10; i++) { const t = i / 10; prof.push(new Vector2(1.85 + (5.4 - 1.85) * Math.cos(t * Math.PI / 2), HB - 0.45 + 1.6 * Math.sin(t * Math.PI / 2))); }
  walls.push(finish(new LatheGeometry(prof, 32).translate(0, 0, CZ), WORLD, 1));

  const add = (list, m, cast = true) => { if (!list.length) return null; const x = new Mesh(merge(list), m); x.castShadow = cast; x.receiveShadow = true; G.add(x); return x; };
  const body = add(walls, mat);
  const lineMat = kahgelMaterial(kah, U, noise, 'dg-line'); lineMat.color.setRGB(2.1, 2.3, 2.7); lineMat.polygonOffset = true; lineMat.polygonOffsetFactor = -1; const edges = add(lines, lineMat, false); edges.userData.noCollide = true;
  const ox = new MeshStandardMaterial({ map: onyx(), roughness: 0.42, metalness: 0 }); litPatch(ox, U, 'onyx', 0.8); add(dado, ox);
  const stepMat = new MeshStandardMaterial({ map: kah.map, normalMap: kah.normalMap, color: 0xe6dccd, roughness: 0.9 }); litPatch(stepMat, U, 'step', 0.7);
  const stepsM = add(steps, stepMat); stepsM.userData.noCollide = true;
  // ---- balustrades: a wooden lattice in a frame between two rails, set back in the opening
  const latMat = new MeshStandardMaterial({ map: latticeTexture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.95, color: 0xbda288 }); litPatch(latMat, U, 'lattice', 0.7);
  const lg = [], rg = [];
  for (const [[a, b, y, h], f] of rails) {
    const g = new PlaneGeometry(b - a, h - 0.1); g.translate((a + b) / 2, y + h / 2, -0.2); const uvs = g.toNonIndexed().attributes.uv.clone(), q = finish(g, f, 1);
    for (let i = 0; i < uvs.count; i++) q.attributes.uv.setXY(i, uvs.getX(i) * (b - a) / 0.5, uvs.getY(i) * h / 0.5); lg.push(q);
    rg.push(finish(merge([box(a, b, y + h - 0.08, y + h, -0.25, -0.15), box(a, b, y, y + 0.06, -0.25, -0.15)]), f, 0.8));
  }
  add(lg, latMat); const railMat = new MeshStandardMaterial({ color: 0x7c6248, roughness: 0.85 }); litPatch(railMat, U, 'rail', 0.6); add(rg, railMat);

  // ---- the three orsis, the lantern over the hall, the windcatcher
  const orsis = buildOrsi(ctx);
  for (const f of FACES.filter((x) => x.id === 'front' || x.id === 'side')) { const u = ORSI_U(f), g = orsis.make(); g.position.set(f.cx + u * f.nz, 0, f.cz - u * f.nx); g.rotation.y = Math.atan2(f.nx, f.nz); G.add(g); }
  const lantern = buildLantern(ctx); G.add(lantern);
  const tower = buildTower(ctx); G.add(tower);
  G.userData.applyColors = orsis.userData.applyColors; Object.assign(G.userData, { steps: stepsM, glass: orsis.glass });
  return G;
}
