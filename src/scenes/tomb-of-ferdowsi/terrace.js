// The terrace the tomb stands on, at its true plan: 29 m square and 1.65 m high, a flight of eleven steps on all four
// sides (11.4 m wide on the pool side, 6.3 m on the others) between sloping walls, a coped parapet all round, and
// inside it a platform two steps up with its own parapet, open in the middle of each side. Two turquoise pools lie
// either side of the north stair; along the west wall two sunken stairs go down to the hall under the terrace; low
// barred windows in the east and west walls light that hall. (OSM ways 966196561-604, r034, r139, r213, r074, r080, s8.)
import { Mesh, Group, MeshStandardMaterial, Vector2, CanvasTexture, SRGBColorSpace, RepeatWrapping, CylinderGeometry, MeshPhysicalMaterial, Color } from 'three';
import { rng } from '../../tex.js';
import { MARBLE_M, normalCanvas } from './tex.js';
import { box, flat, planar, slab, merge } from './shapes.js';
import { tombPatch } from './stone.js';
import { shared, nightHook } from './context.js';
import { TER, WELL, FLOOR, HALL } from './plan.js';

export const meta = {
  id: 'tomb-of-ferdowsi/terrace', name: { fa: 'صفه و پله‌های چهارگانه', en: 'Terrace and its four stairs' },
  kind: 'building-part', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 35.6, d: 35.6, h: 6.7 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#site-plan', 'places/tomb-of-ferdowsi/NOTES.md#terrace'], budget: { tris: 12000 },
};

// the terrace's floor: hexagonal slabs of pale marble, 0.62 m across the flats (s8, r034); the tile holds 4 x 7 of them
function hexTexture() {
  const f = 0.62, W = 4 * f, H = 4 * f * Math.sqrt(3), P = 256, cw = Math.round(W * P), ch = Math.round(H * P), r = rng(66);
  const mk = () => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return c; };
  const ca = mk(), cd = mk(), a = ca.getContext('2d'), d = cd.getContext('2d');
  a.fillStyle = '#8f897c'; a.fillRect(0, 0, cw, ch); d.fillStyle = 'rgb(0,0,60)'; d.fillRect(0, 0, cw, ch);
  const R0 = f / Math.sqrt(3), dy = R0 * 1.5;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
    const L = 196 + r() * 34, t = r(), col = t < 0.2 ? [L + 4, L - 6, L - 18] : t < 0.4 ? [L - 14, L - 12, L - 12] : [L, L - 4, L - 12], seed = [r(), r(), r(), r(), r(), r()];
    for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) {
      const x = ((i + (j % 2) / 2) * f + ox) * P, y = (j * dy + oy) * P; if (x < -P || y < -P || x > cw + P || y > ch + P) continue;
      for (const [g, st] of [[a, `rgb(${col.map(Math.round).join(',')})`], [d, 'rgb(0,0,200)']]) { g.fillStyle = st; g.beginPath(); for (let k = 0; k < 6; k++) { const q = Math.PI / 6 + k * Math.PI / 3; g.lineTo(x + Math.cos(q) * (R0 - 0.008) * P, y + Math.sin(q) * (R0 - 0.008) * P); } g.closePath(); g.fill(); }
      a.save(); a.clip(); a.strokeStyle = `rgba(110,106,100,${0.12 + seed[0] * 0.2})`; a.lineWidth = 1 + seed[1] * 1.6;
      for (let v = 0; v < 2; v++) { a.beginPath(); a.moveTo(x - 0.35 * P, y + (seed[2 + v] - 0.5) * 0.5 * P); a.bezierCurveTo(x - 0.1 * P, y + (seed[3] - 0.5) * 0.4 * P, x + 0.1 * P, y + (seed[4] - 0.5) * 0.5 * P, x + 0.35 * P, y + (seed[5] - 0.5) * 0.6 * P); a.stroke(); }
      a.restore();
    }
  }
  const T = (c, srgb) => { const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.repeat.set(1 / W, 1 / H); if (srgb) t.colorSpace = SRGBColorSpace; return t; };
  return { map: T(ca, true), normalMap: T(normalCanvas(cd, 1.4)) };
}

// a wall's face along z at x = xw (sign s: the way it looks), from y0 to y1, z0 to z1, with a row of openings
// [za, zb, ya, yb], each a recess `deep` m back; returns the wall's boxes
function pierced(xw, s, y0, y1, z0, z1, holes, t = 0.4) {
  const L = [], x1 = xw - s * t, bx = (ya, yb, za, zb) => { if (yb - ya > 1e-3 && zb - za > 1e-3) L.push(box(Math.min(xw, x1), Math.max(xw, x1), ya, yb, za, zb)); };
  let z = z0; for (const [za, zb, ya, yb] of holes.slice().sort((p, q) => p[0] - q[0])) { bx(y0, y1, z, za); bx(y0, ya, za, zb); bx(yb, y1, za, zb); z = zb; } bx(y0, y1, z, z1); return L;
}

// the windows of one wing (z from the stair to the corner): a narrow one at the corner end, then four wide ones
export const WINDOWS = [[5.2, 6.65], [7.15, 8.6], [9.1, 10.55], [11.05, 12.5], [13.1, 13.55]], WIN_Y = [0.24, 0.8];

export function build(ctx) {
  const S = shared(ctx), { U, marble } = S, g = new Group(), H = TER.h, h = TER.half, top = H + TER.para, w = TER.wall;
  const stone = new MeshStandardMaterial({ map: marble.map, normalMap: marble.normalMap, roughness: 0.62, metalness: 0, normalScale: new Vector2(0.8, 0.8) });
  tombPatch(stone, U, 'terrace', { bases: [0, H + 0.01], k: 0.85 });
  const W = [], C = [];   // walls, copings
  const mir = [-1, 1];

  // ---- the outer walls with their parapet, and a coping proud of it by 4 cm
  const run = (side, a, b) => {   // side: 0 south, 1 north, 2 east, 3 west; from a to b along it
    const s = side % 2 ? -1 : 1, lo = s * (h - w), hi = s * h;
    const B = (y0, y1, p, q, o0 = 0, o1 = 0) => (side < 2 ? box(p, q, y0, y1, Math.min(lo - s * o0, hi + s * o1), Math.max(lo - s * o0, hi + s * o1)) : box(Math.min(lo - s * o0, hi + s * o1), Math.max(lo - s * o0, hi + s * o1), y0, y1, p, q));
    if (side < 2) W.push(B(0, top - 0.12, a, b)); else {
      W.push(B(H - 0.01, top - 0.12, a, b));
      const z0 = Math.min(a, b), z1 = Math.max(a, b), m = z0 < 0 ? -1 : 1;
      const holes = WINDOWS.map(([p, q]) => (m > 0 ? [p, q, ...WIN_Y] : [-q, -p, ...WIN_Y]));
      W.push(...pierced(s * h, s, 0, H - 0.01, z0, z1, holes));
    }
    C.push(B(top - 0.12, top, a, b, 0.04, 0.05));
    if (side === 0) W.push(B(0, 0.3, a, b, 0, 0.06));   // the plinth course on the pool side
  };
  run(0, -h, -TER.south - TER.cheek); run(0, TER.south + TER.cheek, h);
  for (const side of [1, 2, 3]) { run(side, -h, -TER.side - TER.cheek); run(side, TER.side + TER.cheek, h); }

  // ---- the four stairs and the sloping walls beside them
  const ST = [], WS = [], n = TER.steps, foot = n * TER.tread;
  for (let side = 0; side < 4; side++) {
    const hw = side === 0 ? TER.south : TER.side, s = side % 2 ? -1 : 1, ax = side < 2 ? 'z' : 'x';
    const B = (u0, u1, y0, y1, d0, d1) => { const p = s * (h + d0), q = s * (h + d1), a = Math.min(p, q), b = Math.max(p, q); return side < 2 ? box(u0, u1, y0, y1, a, b) : box(a, b, y0, y1, u0, u1); };
    for (let i = 0; i < n - 1; i++) {   // the terrace's own edge is the eleventh step
      const y1 = (i + 1) * TER.rise, d0 = (n - 2 - i) * TER.tread + (0), wide = i === 0 ? TER.cheek + 0.25 : 0;
      ST.push(B(-hw - wide, hw + wide, y1 - TER.rise - 0.01, y1 - 0.045, 0, d0 + TER.tread), B(-hw - wide, hw + wide, y1 - 0.045, y1, d0 > 0 ? d0 - 0.02 : 0, d0 + TER.tread + 0.03));
    }
    ST.push(B(-hw, hw, H - TER.rise - 0.02, H - 0.045, -0.4, 0), B(-hw, hw, H - 0.045, H + 0.003, -0.4, 0.03));   // the eleventh: the terrace's own edge
    for (const m of mir) {
      const t0 = m * hw, t1 = m * (hw + TER.cheek), e = s * h, q = (d) => e + s * d;
      W.push(slab([[q(-w), 0], [q(-w), top - 0.1], [q(0.15), top - 0.1], [q(foot - 0.1), 0.86], [q(foot + 0.1), 0.86], [q(foot + 0.1), 0]], t0, t1, ax));
      C.push(slab([[q(-w), top - 0.1], [q(-w), top + 0.02], [q(0.18), top + 0.02], [q(foot - 0.08), 0.98], [q(foot + 0.15), 0.98], [q(foot + 0.15), 0.86], [q(foot - 0.1), 0.86], [q(0.15), top - 0.1]].slice(0, 4), t0 - m * 0.04, t1 + m * 0.04, ax),
        slab([[q(foot - 0.1), 0.86], [q(foot - 0.08), 0.98], [q(foot + 0.15), 0.98], [q(foot + 0.15), 0.86]], t0 - m * 0.04, t1 + m * 0.04, ax),
        slab([[q(0.15), top - 0.1], [q(0.18), top + 0.02], [q(foot - 0.08), 0.98], [q(foot - 0.1), 0.86]], t0 - m * 0.04, t1 + m * 0.04, ax));
      // where the wall turns into the opening: the inner face of the parapet down to the terrace's floor is part of the slab above
    }
  }

  // ---- the inner platform: two steps in each opening, a parapet whose ends slope down to a short post
  const pi = TER.in, pt = H + TER.inH, ph = pt + TER.inPara, iw = TER.inWall;
  for (let side = 0; side < 4; side++) {
    const s = side % 2 ? -1 : 1, ax = side < 2 ? 'x' : 'z', lo = s * (pi - iw), hi = s * pi;
    const B = (u0, u1, y0, y1, a, b) => { const p = Math.min(a, b), q = Math.max(a, b); return side < 2 ? box(u0, u1, y0, y1, p, q) : box(p, q, y0, y1, u0, u1); };
    ST.push(B(-TER.gap, TER.gap, H, H + 0.15, s * (pi - 0.3), s * (pi + 0.32)), B(-TER.gap, TER.gap, H + 0.15, pt, s * (pi - 0.3), hi));
    for (const m of mir) {
      const e = m * (side < 2 ? pi : pi - iw), g0 = m * TER.gap;
      W.push(slab([[e, H], [e, ph - 0.1], [g0 + m * 0.85, ph - 0.1], [g0 + m * 0.35, H + 0.62], [g0, H + 0.62], [g0, H]], lo, hi, ax));
      C.push(slab([[e, ph - 0.1], [e, ph], [g0 + m * 0.83, ph], [g0 + m * 0.85, ph - 0.1]], lo - s * 0.03, hi + s * 0.03, ax),
        slab([[g0 + m * 0.85, ph - 0.1], [g0 + m * 0.83, ph], [g0 + m * 0.33, H + 0.72], [g0 + m * 0.35, H + 0.62]], lo - s * 0.03, hi + s * 0.03, ax),
        slab([[g0 + m * 0.35, H + 0.62], [g0 + m * 0.33, H + 0.72], [g0 - m * 0.03, H + 0.72], [g0 - m * 0.03, H + 0.62]], lo - s * 0.03, hi + s * 0.03, ax));
    }
  }

  // ---- the green pools either side of the north stair: a low wall round them, the water a hand below its coping
  for (const m of mir) {
    const x0 = m * (TER.side + TER.cheek), x1 = m * TER.poolX, z1 = -h - foot - 0.1, a = Math.min(x0, x1), b = Math.max(x0, x1);
    W.push(box(a, b, 0, TER.poolH - 0.1, z1, z1 + 0.4), box(Math.min(x1, x1 - m * 0.4), Math.max(x1, x1 - m * 0.4), 0, TER.poolH - 0.1, z1 + 0.4, -h));
    C.push(box(a, b, TER.poolH - 0.1, TER.poolH, z1 - 0.04, z1 + 0.44), box(Math.min(x1 + m * 0.04, x1 - m * 0.44), Math.max(x1 + m * 0.04, x1 - m * 0.44), TER.poolH - 0.1, TER.poolH, z1 + 0.44, -h));
  }

  // ---- the sunken stairs along the west wall
  const wx = WELL.x1, wo = WELL.x0;
  for (const m of mir) {
    const Z = (z) => m * z, B = (xa, xb, ya, yb, za, zb) => box(xa, xb, ya, yb, Math.min(Z(za), Z(zb)), Math.max(Z(za), Z(zb)));
    const tr = (WELL.z1 - WELL.land) / WELL.steps, ri = -FLOOR / WELL.steps;
    for (let i = 0; i < WELL.steps; i++) WS.push(B(wo, wx, FLOOR + i * ri - 0.3, FLOOR + (i + 1) * ri, WELL.land + i * tr, WELL.land + (i + 1) * tr + (i === WELL.steps - 1 ? 0.4 : 0.02)));
    WS.push(B(wo, wx + 0.01, FLOOR - 0.2, FLOOR, WELL.z0, WELL.land + 0.02));
    // the terrace wall carried down to the hall's floor, with the way in; the outer wall; the end wall under the stair's side
    const [d0, d1] = WELL.door, holes = [m > 0 ? [d0, d1, FLOOR, FLOOR + WELL.doorH] : [-d1, -d0, FLOOR, FLOOR + WELL.doorH]];
    W.push(...pierced(wx, -1, FLOOR, 0, Math.min(Z(WELL.z0 - 0.4), Z(WELL.z1 + 0.6)), Math.max(Z(WELL.z0 - 0.4), Z(WELL.z1 + 0.6)), holes));
    W.push(B(wo - WELL.wall, wo, FLOOR, WELL.para - 0.1, WELL.z0 - 0.4, WELL.wallZ), B(wo - WELL.wall, wo, FLOOR, -0.02, WELL.wallZ, WELL.z1 + 0.4), B(wo, wx, FLOOR, 0, WELL.z0 - 0.4, WELL.z0));
    C.push(B(wo - WELL.wall - 0.04, wo + 0.04, WELL.para - 0.1, WELL.para, WELL.z0 - 0.05, WELL.wallZ + 0.04));
  }

  const uv = (L) => planar(merge(L, ['position', 'normal']), 1 / MARBLE_M);
  const add = (geo, mat, cast = true) => { const o = new Mesh(geo, mat); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
  const walls = add(uv(W), stone);
  const copeMat = stone.clone(); copeMat.color = new Color(1.06, 1.05, 1.03); tombPatch(copeMat, U, 'terrace-cope', { bases: [0, H + 0.01], k: 0.85, top: 0.75 });
  const coping = add(planar(merge(C, ['position', 'normal']), 1 / 160, 40, 40), copeMat);
  const stairMat = stone.clone(); tombPatch(stairMat, U, 'terrace-stair', { bases: [0], k: 0.6 });
  const stairs = add(planar(merge(ST, ['position', 'normal']), 1 / 160, 20, 20), stairMat);

  const wellStairs = add(planar(merge(WS, ['position', 'normal']), 1 / 160, 20, 20), stairMat);

  // ---- the floors: hexagonal slabs, with a hole for the tomb's own floor
  const hx = hexTexture(), floorMat = new MeshStandardMaterial({ map: hx.map, normalMap: hx.normalMap, roughness: 0.7, metalness: 0, normalScale: new Vector2(0.5, 0.5) });
  tombPatch(floorMat, U, 'terrace-floor', { bases: [0], k: 0.5 });
  const q = pi - iw, r0 = HALL.galHalf;
  const floors = [flat(-h, h, pi - 0.2, h, H), flat(-h, h, -h, -pi + 0.2, H), flat(-h, -pi + 0.2, -pi + 0.2, pi - 0.2, H), flat(pi - 0.2, h, -pi + 0.2, pi - 0.2, H),
    flat(-q, q, r0, q, pt), flat(-q, q, -q, -r0, pt), flat(-q, -r0, -r0, r0, pt), flat(r0, q, -r0, r0, pt)];
  const floor = add(planar(merge(floors, ['position', 'normal']), 1), floorMat, false);

  // ---- the windows: dark glass set back in the wall, behind bars
  const glass = new MeshStandardMaterial({ color: 0x141b22, roughness: 0.15, metalness: 0.1, emissive: 0xffc98a, emissiveIntensity: 0 });
  const iron = new MeshStandardMaterial({ color: 0x202326, roughness: 0.6, metalness: 0.5 });
  { const G = [], I = [];
    for (const s of mir) for (const m of mir) for (const [a, b] of WINDOWS) {
      const za = Math.min(m * a, m * b), zb = Math.max(m * a, m * b), x = s * (h - 0.3);
      G.push(box(x - 0.01, x + 0.01, WIN_Y[0], WIN_Y[1], za, zb));
      for (let z = za + 0.14; z < zb - 0.05; z += 0.15) I.push(box(s * (h - 0.12) - 0.012, s * (h - 0.12) + 0.012, WIN_Y[0], WIN_Y[1], z - 0.012, z + 0.012));
      I.push(box(s * (h - 0.12) - 0.012, s * (h - 0.12) + 0.012, 0.51, 0.535, za, zb));
    }
    // the handrail at the head of each sunken stair, and one down its outer wall
    for (const m of mir) { const rod = (x, y0, y1, z0, z1) => { const L = Math.hypot(y1 - y0, z1 - z0), c = new CylinderGeometry(0.022, 0.022, L, 8); c.rotateX(Math.atan2(z1 - z0, y1 - y0)); c.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); return c; };
      I.push(rod(wo + 0.12, FLOOR + 0.95, 0.95, m * WELL.land, m * WELL.z1), rod(wo + 0.12, 0, 0.95, m * WELL.z1, m * WELL.z1), rod(wo + 0.12, -0.75, 0.15, m * (WELL.z1 - 1.35), m * (WELL.z1 - 1.35))); }
    const gm = add(merge(G, ['position', 'normal']), glass, false); gm.userData.noCollide = true;
    const im = add(merge(I, ['position', 'normal']), iron, false); im.userData.noCollide = true; }

  // ---- the turquoise water: still, glazed tile under it
  const water = new MeshPhysicalMaterial({ color: 0x1f9c86, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, normalMap: marble.normalMap, normalScale: new Vector2(0.05, 0.05), emissive: 0x0c6a58, emissiveIntensity: 0.12 });
  { const L = []; for (const m of mir) L.push(flat(Math.min(m * (TER.side + 0.2), m * (TER.poolX - 0.2)), Math.max(m * (TER.side + 0.2), m * (TER.poolX - 0.2)), -h - foot, -h + 0.1, TER.poolWater)); add(planar(merge(L, ['position', 'normal']), 0.4), water, false); }

  g.userData.walk = [walls, coping, stairs, wellStairs, floor];
  g.userData.wellStairs = wellStairs; g.userData.walls = walls;
  g.userData.applyColors = nightHook(S, (l) => { glass.emissiveIntensity = 0.9 * l; water.emissiveIntensity = 0.12 + 0.5 * l; });
  return g;
}
