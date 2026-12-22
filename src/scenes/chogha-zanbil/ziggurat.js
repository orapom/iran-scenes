// The ziggurat of Dur-Untash (Chogha Zanbil), as it stands today, in its own frame: x and z run along its sides
// (the corners point to the compass), y up, the centre of the base at the origin.
//
// A square of 105 m a side. What is left is ~25 m of the original ~50: the first stage, restored, a ring of fired
// brick walls ~6.8 m high, its faces broken into flat buttress panels with narrow recesses, on a low pale base
// course; a central gate on each side between two taller towers, with a round-arched doorway and steps up from the
// paved court; behind it the second, third and fourth stages stepping in, their fired-brick facing standing in
// ragged stretches and fallen in others, where the sun-dried mud-brick core has slumped into eroded buff slopes
// with heaps of broken brick at their feet; the tall surviving corner of the upper temple's brick walls; and the
// broad, gullied mound of the mud-brick core beside it.
//
//   makeLayout()  → H(x, z): the height of the mud-brick core and its eroded slopes; E(level, x, z): how eroded
//                   a stage is there (0 standing facing .. 1 slumped)
//   wallGeometry(L) → the fired-brick walls, towers, gates, stairs and base course, as one geometry
//   mudMesh(L, tex) → the core as a height field, vertex-coloured
//   rubbleMesh(L)   → broken brick heaped at the feet of the broken walls
//   brickMaterial(tex) / mud material: colour, brick courses, weathering, and the floodlights by night.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Color, Uint32BufferAttribute,
  InstancedMesh, IcosahedronGeometry, Object3D,
} from 'three';
import { simplex2, fbm2, ridged, smooth } from './noise.js';
import { HEAD, addUniforms, hazeFrag } from './shade.js';
import { addGateStair, stairY } from './gate-stair.js';

// tops and half-widths (m) of the base course and the four stages that still show (measured from the photos taken
// square on: the stage tops stand at about a quarter, a half and two thirds of the surviving height)
export const LV = [
  { top: 1.3, half: 54.4 },   // base course (half = its outer face)
  { top: 6.8, half: 52.6 },   // stage 1: restored, all standing
  { top: 12.4, half: 43.6 },  // stage 2
  { top: 17.2, half: 35.2 },  // stage 3
  { top: 20.6, half: 27.4 },  // stage 4: mostly slumped, a stretch of facing by the temple
];
const ERODE = [0, 0, 0.26, 0.4, 0.8];
// the tall surviving corner of the upper temple's walls, left of the middle as seen from the plain
export const TEMPLE = { x0: -28, x1: -11, z0: 5, z1: 22.5, t: 2.6, y0: 17.0, top: 26.6 };
export const P1 = (2 * LV[1].half) / 19;   // stage-1 panel pitch (restored, regular); the lamps stand one per panel
export const LAMP_D = LV[1].half + 1.2;    // the lamps stand on the base course, 1.2 m in front of the stage-1 face
const C = 0.105;                           // one course of brick
const q = (y) => Math.round(y / C) * C;

export function makeLayout(seed = 4411) {
  const n1 = simplex2(seed + 1), n2 = simplex2(seed + 2), n3 = simplex2(seed + 3), n4 = simplex2(seed + 4);
  // erosion along one side of one stage (s runs along the side)
  function eSide(i, side, s) {
    if (i === 1) return 0;
    let e = ERODE[i] + 0.75 * fbm2(n1, s * 0.03 + side * 7.3 + i * 19.1, i * 2.7 + side, 3);
    if (i === 2 && Math.abs(s) < 10) e -= 0.35;             // above the gates the facing still stands
    if (i === 3 && Math.abs(s) < 6) e -= 0.2;
    // r27: across the middle-left of the left-hand face the second stage's facing is gone, a broad shelf of slumped
    // mud and broken brick lies between the first and third stages
    if (i === 2 && side === 3) e += 0.6 * smooth(8, 13, s) * smooth(36, 30, s);
    if (i === 4 && ((side === 3 && s > 4) || (side === 2 && s < -2))) e -= 0.55;   // below the temple corner the facing stands
    return smooth(0.3, 0.72, e);
  }
  // the side a point belongs to, blended across the diagonals so the corners do not crease
  function E(i, x, z) {
    const ax = Math.abs(x), az = Math.abs(z);
    const a = x > 0 ? eSide(i, 0, z) : eSide(i, 2, -z);
    const b = z < 0 ? eSide(i, 1, x) : eSide(i, 3, -x);
    const w = smooth(-2.5, 2.5, ax - az);
    return a * w + b * (1 - w);
  }
  function H(x, z, o) {
    const ax = Math.abs(x), az = Math.abs(z);
    const wn = fbm2(n2, x * 0.05, z * 0.05, 3);
    const d = Math.max(ax, az) + wn * 0.5;
    let h = 0, prev = 0, slope = 0;
    for (let i = 1; i <= 4; i++) {
      const L = LV[i], e = E(i, x, z), dh = L.top - prev;
      const spread = 0.5 + 0.5 * n3(x * 0.045, z * 0.045);
      const inner = L.half - 2.2 - e * (5 + 3 * spread), outer = L.half - 1.2 + e * (2.5 + 3.5 * spread);
      const t = smooth(outer, inner, d);
      h += dh * Math.pow(t, 1 + e * 0.7);
      slope += 4 * t * (1 - t) * e;
      prev = L.top;
    }
    // the core above stage 4: a broad mound slumped in jagged, gullied ridges, highest by the temple corner on the
    // left and falling away to the right
    const qx = x + 4, qz = z - 5;
    const pn = Math.cbrt(Math.abs(qx) ** 3 + Math.abs(qz) ** 3);
    const dome = Math.max(0, 1 - Math.pow(pn / 27, 2.4));
    const lump = fbm2(n3, x * 0.035 + 3, z * 0.035, 4);
    const jag = ridged(n4, x * 0.065 + 5, z * 0.065 - 2, 4);
    const lean = Math.exp(-((x + 12) ** 2 + (z - 12) ** 2) / 260);
    const fall = 1 - 0.32 * smooth(-10, 45, x - z);
    const domeH = dome * Math.max(0, 3.6 + 1.2 * lump + 1.4 * lean + 1.6 * (jag - 0.35)) * fall;
    h += domeH;
    slope += dome * (1 - dome) * 3;
    // inside the temple corner the core stands nearly to the wall tops
    const T = TEMPLE;
    const inT = smooth(T.x0 - 1, T.x0 + 4, x) * smooth(T.x1 + 1, T.x1 - 3, x) * smooth(T.z0 - 1, T.z0 + 4, z) * smooth(T.z1 + 1, T.z1 - 3, z);
    if (inT > 0) h = Math.max(h, h + (21 + 2.6 + 0.8 * lump - h) * inT);
    // rain gullies down every slope, radial, up to a metre and a half deep, and fine lumps everywhere
    const ang = Math.atan2(z, x), r = Math.hypot(x, z);
    const gully = ridged(n4, ang * 26, r * 0.1, 3);
    h -= Math.min(1, slope) * (gully * gully) * 1.6;
    // the mound's crest: broken into knobs and notches by rain cutting back from every side
    const crest = ridged(n1, x * 0.085 + 9, z * 0.085, 3);
    h += dome * smooth(0.0, 0.5, dome) * (crest - 0.45) * 1.1;
    h += fbm2(n4, x * 0.18, z * 0.18, 3) * 0.12 + fbm2(n2, x * 0.9, z * 0.9, 2) * 0.025;
    // the stairway in from each gate: the core is cut down below its steps (their side walls hide the cut)
    { const sx = Math.abs(x) > Math.abs(z), sy = stairY(sx ? Math.abs(x) : Math.abs(z), sx ? z : x); if (sy !== null) h = Math.min(h, sy - 0.15); }
    if (o) { o.slope = Math.min(1, slope); o.gully = gully; o.dome = dome; }
    return h;
  }
  return { H, E, eSide, n1, n2, n3 };
}

// ---------------------------------------------------------------- the fired-brick walls
// geometry builder: non-indexed triangles with a material id per vertex (0 fired brick, 1 pale base course, 2 dark
// doorway); boxes are written in a side's own frame (x out from the ziggurat, s along the side) and turned into place
// (k = 0: x is world x and s is world z; k = 1: s is world x and x is -world z)
export class Builder {
  constructor() { this.p = []; this.n = []; this.m = []; }
  quad(a, b, c, d, nrm, mat) {   // a b c d counter-clockwise seen from outside
    for (const v of [a, b, c, a, c, d]) { this.p.push(v[0], v[1], v[2]); this.n.push(nrm[0], nrm[1], nrm[2]); this.m.push(mat); }
  }
  // box in side frame k: x0..x1 (outward), y0..y1, s0..s1. faces: string of letters o(uter) i(nner) t(op) a(-s end) b(+s end)
  box(k, x0, x1, y0, y1, s0, s1, mat = 0, faces = 'oitab') {
    if (y1 - y0 < 0.02 || x1 <= x0 || s1 <= s0) return;
    const a = k * Math.PI / 2, ca = Math.round(Math.cos(a)), sa = Math.round(Math.sin(a));
    const P = (x, y, s) => [x * ca + s * sa, y, -x * sa + s * ca];
    const N = (x, y, s) => [x * ca + s * sa, y, -x * sa + s * ca];
    if (faces.includes('o')) this.quad(P(x1, y0, s1), P(x1, y0, s0), P(x1, y1, s0), P(x1, y1, s1), N(1, 0, 0), mat);
    if (faces.includes('i')) this.quad(P(x0, y0, s0), P(x0, y0, s1), P(x0, y1, s1), P(x0, y1, s0), N(-1, 0, 0), mat);
    if (faces.includes('t')) this.quad(P(x0, y1, s0), P(x0, y1, s1), P(x1, y1, s1), P(x1, y1, s0), [0, 1, 0], mat);
    if (faces.includes('a')) this.quad(P(x1, y0, s0), P(x0, y0, s0), P(x0, y1, s0), P(x1, y1, s0), N(0, 0, -1), mat);
    if (faces.includes('b')) this.quad(P(x0, y0, s1), P(x1, y0, s1), P(x1, y1, s1), P(x0, y1, s1), N(0, 0, 1), mat);
    if (faces.includes('u')) this.quad(P(x0, y0, s1), P(x0, y0, s0), P(x1, y0, s0), P(x1, y0, s1), [0, -1, 0], mat);
  }
  // a wall whose top is broken: columns 0.35-1.6 m wide, each standing to a different course; where a column's
  // facing has fallen out it stands back. top may be a number or a function of s.
  ragged(k, x0, x1, y0, top, s0, s1, r, rough = 0.5, mat = 0, ws = 1) {
    let s = s0;
    while (s < s1 - 0.03) {
      let w = (0.35 + r() * 1.25) * ws; if (s1 - s - w < 0.3 * ws) w = s1 - s;
      const t0 = typeof top === 'function' ? top(s + w / 2) : top;
      const drop = Math.pow(r(), 2.2) * rough * 2.6 + r() * rough * 0.35;
      const ct = q(Math.max(y0 + 0.15, t0 - drop));
      const xo = r() < rough * 0.3 ? x1 - 0.2 - r() * 0.45 : x1;
      this.box(k, x0, xo, y0, ct, s, Math.min(s1, s + w), mat);
      s += w;
    }
  }
  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('aMat', new Float32BufferAttribute(this.m, 1));
    return g;
  }
}

const GATE = 7.6;   // half-width of a gate (its two towers) on stage 1
export const sideToWorld = (k, xo, s) => { const a = k * Math.PI / 2, ca = Math.round(Math.cos(a)), sa = Math.round(Math.sin(a)); return [xo * ca + s * sa, -xo * sa + s * ca]; };

export function wallGeometry(L, seed = 77) {
  const b = new Builder(), over = new Builder();   // over: what hangs over a hollow (arches, vaults)
  const r = (() => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  for (let k = 0; k < 4; k++) {
    // base course: a low, pale skirt of large modern-restored bricks all round, broken by the gate steps
    const B0 = LV[1].half, B1 = LV[0].half;
    b.box(k, B0 - 0.3, B1, 0, LV[0].top, -B1, -GATE, 1, 'ota');
    b.box(k, B0 - 0.3, B1, 0, LV[0].top, GATE, B1, 1, 'otb');
    for (let i = 1; i <= 4; i++) {
      const Hh = LV[i].half, top = LV[i].top, y0 = i === 1 ? 0 : LV[i - 1].top - 0.6, dh = top - (i === 1 ? LV[0].top : LV[i - 1].top);
      const thick = i === 1 ? 2.4 : 2.0, rec = 0.65;
      // panel widths: regular on the restored first stage, irregular above
      const count = i === 1 ? 19 : Math.max(3, Math.round((2 * Hh) / 5.6));
      const ws = []; for (let j = 0; j < count; j++) ws.push(i === 1 ? 1 : 0.75 + r() * 0.5);
      const wsum = ws.reduce((a, c) => a + c, 0);
      let sCur = -Hh, prevTop = top;
      for (let j = 0; j < count; j++) {
        // buttresses stand out little (r27, r38): the faces read as long bands with shallow vertical breaks
        const P = (ws[j] / wsum) * 2 * Hh, proj = i === 1 ? 0.42 : 0.16 + r() * 0.16;
        const s0 = sCur + (j ? rec : -proj), s1 = sCur + P - (j < count - 1 ? rec : -proj);
        sCur += P;
        const sc = (s0 + s1) / 2;
        const e = L.eSide(i, k, sc);
        if (i === 1 && Math.abs(sc) < GATE + 1) { // the gate replaces these panels
          if (s1 > -GATE && s0 < GATE) {
            if (s0 < -GATE) b.ragged(k, Hh - thick, Hh + proj, y0, top, s0, -GATE, r, 0.05);
            if (s1 > GATE) b.ragged(k, Hh - thick, Hh + proj, y0, top, GATE, s1, r, 0.05);
            continue;
          }
        }
        if (i === 2 && s0 < 1.75 && s1 > -1.75) {  // the stairway up the middle of the second stage (gate-stair.js): a gap in the facing
          if (s0 < -1.75) b.ragged(k, Hh - thick, Hh + proj, y0, top - 0.3, s0, -1.6, r, 0.15);
          if (s1 > 1.75) b.ragged(k, Hh - thick, Hh + proj, y0, top - 0.3, 1.6, s1, r, 0.15);
          prevTop = top - 0.3; continue;
        }
        const [mx, mz] = sideToWorld(k, Hh - thick - 0.8, sc);
        const mudBehind = L.H(mx, mz);
        let pt = top + (i === 1 ? (r() < 0.15 ? -0.4 : (r() - 0.5) * 0.3) : (r() - 0.5) * 0.3);
        if (i > 1) pt = Math.min(pt - e * dh * 0.9, Math.max(y0 + 0.4, mudBehind + 0.3 + r() * 0.8));
        if (e > 0.8) {
          // gone but for a half-buried stump, the mud slumped over it
          if (r() < 0.6) b.ragged(k, Hh - thick, Hh + proj * 0.5, y0, y0 + 0.4 + r() * 1.3, s0, s1, r, 0.9);
          prevTop = y0; continue;
        }
        // tops: mostly level along a panel, broken by a few deep notches and a crumbled, rounded skyline
        const rough = i === 1 ? 0.06 : 0.06 + e * 0.45;
        const ws2 = i === 1 ? 1 : 1.8;
        if (i > 1 && r() < 0.3 + e * 0.4 && s1 - s0 > 3) {   // a notch where the facing has broken away a metre or two
          const nw = 0.8 + r() * 1.8, ns = s0 + 0.4 + r() * (s1 - s0 - nw - 0.8);
          const nt = Math.max(y0 + 0.3, pt - 0.6 - r() * 1.8);
          b.ragged(k, Hh - thick, Hh + proj, y0, pt, s0, ns, r, rough, 0, ws2);
          b.ragged(k, Hh - thick, Hh + proj - 0.1, y0, (s) => nt + 0.5 * Math.abs((s - ns) / nw - 0.5), ns, ns + nw, r, 0.3, 0, 0.6);
          b.ragged(k, Hh - thick, Hh + proj, y0, pt, ns + nw, s1, r, rough, 0, ws2);
        } else b.ragged(k, Hh - thick, Hh + proj, y0, pt, s0, s1, r, rough, 0, ws2);
        // the recess after this panel: the wall stands back, a little lower than the panels on both sides
        if (j < count - 1) {
          const nt = Math.min(pt, prevTop) - (i === 1 ? 0.12 : 0.1 + r() * 0.3);
          b.ragged(k, Hh - thick, Hh, y0, Math.max(y0 + 0.3, nt), s1, s1 + 2 * rec, r, i === 1 ? 0.03 : 0.15 + e * 0.5);
        }
        prevTop = pt;
      }
    }
    // the gate of stage 1: two towers, between them a recessed front with a round-arched door, steps up from the court
    const Hh = LV[1].half, tw = 8.5, out = 3.2;
    for (const sg of [-1, 1]) {
      const sA = sg < 0 ? -GATE : 2.2, sB = sg < 0 ? -2.2 : GATE;
      b.ragged(k, Hh - 2.4, Hh + out, 0, tw + (r() - 0.5) * 0.4, sA, sB, r, 0.15);
      b.box(k, Hh + out - 0.25, Hh + out + 0.25, 0, 1.6, sA, sB, 1, 'otab'); // the plinth in front of a tower
    }
    const fx = Hh + 0.9, dw = 1.15, spring = 3.4;
    b.box(k, Hh - 2.4, fx, 0, LV[1].top + 0.2, -2.2, -dw, 0, 'otb');
    b.box(k, Hh - 2.4, fx, 0, LV[1].top + 0.2, dw, 2.2, 0, 'ota');
    // the arch: stepped courses closing over the door (each course corbels in a little), then the wall above
    const steps = 7;
    for (let qq = 0; qq < steps; qq++) {
      const a0 = (qq / steps) * Math.PI / 2, a1 = ((qq + 1) / steps) * Math.PI / 2;
      const yA = spring + Math.sin(a0) * dw, yB = spring + Math.sin(a1) * dw, half = Math.cos(a1) * dw;
      over.box(k, Hh - 0.4, fx, yA, yB, -dw, -half, 0, 'obu');
      over.box(k, Hh - 0.4, fx, yA, yB, half, dw, 0, 'oau');
    }
    over.box(k, Hh - 0.4, fx, spring + dw, LV[1].top + 0.2, -dw, dw, 0, 'otu');
    addGateStair(b, over, k);                                                  // the vaulted stair in through the gate
    b.box(k, Hh - 0.4, fx, 0.95, 1.0, -dw, dw, 1, 't');                        // the threshold
    const n = 5, run = (out - 0.9) / n;
    for (let qq = 0; qq < n; qq++) b.box(k, fx, fx + (n - qq) * run, 0, (qq + 1) * (1.0 / n), -2.2, 2.2, 1, 'ot');
  }
  // the upper temple's surviving corner: two thick walls meeting at the front-right corner (seen from the plain),
  // tallest at the corner and stepping down raggedly along each wall into the mud
  {
    const T = TEMPLE, cx = T.x1, cz = T.z1;
    // front wall (along x, its face toward +z): k = 1 frame, s = world x, x = -world z
    b.ragged(1, -cz, -cz + T.t, T.y0, (s) => T.top - Math.pow(Math.max(0, cx - s) / (cx - T.x0), 1.6) * 3.0, T.x0, cx, r, 0.3);
    // side wall (along z, its face toward +x): k = 0 frame
    b.ragged(0, cx - T.t, cx, T.y0, (s) => T.top - 0.3 - Math.pow(Math.max(0, cz - s) / (cz - T.z0), 1.4) * 3.6, T.z0, cz - T.t, r, 0.35);
    // a buttress at the corner and one along the front, as the temple walls had
    b.ragged(1, -cz - 0.4, -cz + 0.6, T.y0, T.top - 0.2, cx - 2.6, cx + 0.4, r, 0.2);
    b.ragged(1, -cz - 0.4, -cz + 0.6, T.y0, T.top - 1.6, cx - 8.6, cx - 6.2, r, 0.5);
  }
  const g = b.geometry(); g.userData.over = over.geometry();
  return g;
}

// ---------------------------------------------------------------- broken brick: heaps at the feet of broken walls
export function rubbleMesh(L, extra = [], seed = 911) {
  const r = (() => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const pts = [];   // [x, y, z, size]
  for (let k = 0; k < 4; k++) for (let i = 2; i <= 4; i++) {
    const Hh = LV[i].half;
    for (let t = 0; t < 1100; t++) {
      const s = (r() * 2 - 1) * Hh, e = L.eSide(i, k, s);
      if (r() > 0.12 + e * 0.9) continue;
      const xo = Hh + 0.6 + Math.pow(r(), 1.8) * (1.8 + 4 * e) * (r() < 0.25 ? -0.6 : 1);
      const [x, z] = sideToWorld(k, xo, s);
      pts.push([x, L.H(x, z), z, 0.5 + r() * 0.6]);
    }
  }
  // at the foot of the temple corner and along the top of the core
  const T = TEMPLE;
  for (let t = 0; t < 1400; t++) {
    const x = T.x0 + r() * (T.x1 - T.x0 + 6), z = T.z0 + r() * (T.z1 - T.z0 + 5);
    if (x < T.x1 && z < T.z1) continue;
    pts.push([x, L.H(x, z), z, 0.45 + r() * 0.6]);
  }
  for (const p of extra) pts.push(p);
  // a worn lump: broken brick and pebbles alike are rounded by wind and half sunk in dust
  const geo = new IcosahedronGeometry(0.25, 0); geo.scale(0.8, 0.5, 0.7);
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  mat.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`));
  };
  mat.customProgramCacheKey = () => 'cz-rubble';
  const m = new InstancedMesh(geo, mat, pts.length), o = new Object3D(), c = new Color();
  pts.forEach(([x, y, z, sz, kind], i) => {
    o.position.set(x, y + 0.01, z);
    o.rotation.set((r() - 0.5) * 1.4, r() * 6.28, (r() - 0.5) * 1.4);
    if (kind) {                                          // a pebble: squat, rounded by its size alone
      o.scale.set(sz * (0.6 + r() * 0.5), sz * (1.2 + r()), sz * (0.5 + r() * 0.5));
      c.setRGB(...(kind === 1 ? [0.44, 0.40, 0.35] : [0.50, 0.40, 0.31])).multiplyScalar(0.75 + r() * 0.3);
    } else {
      const f = r() < 0.6 ? 0.35 + r() * 0.5 : 1;       // most are broken pieces
      o.scale.set(sz * f * (0.6 + r() * 0.6), sz * (0.8 + r() * 0.8), sz * (0.4 + r() * 0.7));
      const pale = r() < 0.2;
      c.setRGB(0.50, 0.36, 0.26).lerp(new Color(0.58, 0.50, 0.40), pale ? 0.8 : 0.25 + r() * 0.35).multiplyScalar(0.72 + r() * 0.28);
    }
    o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c);
  });
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------------------------------------------------------------- materials
const BRICK = {
  fired: new Color('#bb8052'), base: new Color('#d0b088'), dark: new Color('#20160f'),
  dust: new Color('#cdb08b'), salt: new Color('#e2d8c6'), flood: new Color('#ffb066'),
};

// the floodlights (r18, f71): a row of lamps at the foot of every standing stage, one per stage-1 panel pitch, on
// the base course and on each terrace, aimed up the wall above it, so each stage shows a band of warm pools; the
// gate has a lamp before each tower. Gives the light arriving at a point (local = world coordinates) whose outward
// normal is no. The mud above, out of the lamps' reach, stays dark.
export const LAMPS = `
  float lampAt(vec3 p, vec3 no) {
    float ax = abs(p.x), az = abs(p.z), d = max(ax, az);
    bool sx = ax > az;
    vec2 od = sx ? vec2(sign(p.x), 0.0) : vec2(0.0, sign(p.z));
    float sAlong = sx ? p.z : p.x;
    // the wall this point belongs to: the innermost stage whose face is at or outside it
    float half_ = ${LV[1].half.toFixed(2)}, ly = 1.35, gain = 9.0, wide = 0.45;
    if (d < ${(LV[4].half + 0.7).toFixed(2)}) { half_ = ${LV[4].half.toFixed(2)}; ly = ${(LV[3].top + 0.1).toFixed(2)}; gain = 5.0; wide = 0.9; }
    else if (d < ${(LV[3].half + 0.7).toFixed(2)}) { half_ = ${LV[3].half.toFixed(2)}; ly = ${(LV[2].top + 0.1).toFixed(2)}; gain = 6.0; wide = 0.8; }
    else if (d < ${(LV[2].half + 0.7).toFixed(2)}) { half_ = ${LV[2].half.toFixed(2)}; ly = ${(LV[1].top + 0.1).toFixed(2)}; gain = 7.0; wide = 0.7; }
    float dOut = half_ + 1.2 - d;
    float pitch = ${P1.toFixed(4)};
    float sl = mod(sAlong + half_, pitch) - pitch * 0.5;
    if (half_ > 50.0 && abs(sAlong) < 8.5) { sl = abs(sAlong) - 4.9; dOut += 3.6; ly = 0.2; }   // the gate: a lamp before each tower
    float hgt = max(p.y - ly, 0.0);
    float r2 = sl * sl + hgt * hgt + dOut * dOut;
    float cone = exp(-pow(sl / (wide + 0.42 * hgt + 0.3 * abs(dOut)), 2.0));
    float facing = clamp(dot(no.xz, od), 0.0, 1.0) * 0.92 + 0.08 * clamp(no.y, 0.0, 1.0);
    float up = smoothstep(-0.2, 0.6, p.y - ly);
    // a faint amber wash over the whole face from the row of lamps together (r18), fading up the wall
    float wash = 0.05 * facing * step(0.0, dOut) * exp(-hgt / 6.0) * step(d, 56.0);
    return gain / (r2 + 1.0) * cone * facing * up * step(0.0, dOut) + wash;
  }`;

export function brickMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, cFired: { value: BRICK.fired }, cBase: { value: BRICK.base },
    cDark: { value: BRICK.dark }, cDust: { value: BRICK.dust }, cSalt: { value: BRICK.salt }, cFlood: { value: BRICK.flood } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aMat; varying float vMat; varying vec3 vL; varying vec3 vNo; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vMat = aMat; vL = position; vNo = normal;
        vDist = length((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${HEAD}
        ${LAMPS}
        uniform sampler2D uDetail; uniform sampler2D uDetailN;
        uniform vec3 cFired, cBase, cDark, cDust, cSalt, cFlood;
        varying float vMat; varying vec3 vL; varying vec3 vNo; varying float vDist;
        vec2 gSt; float gFace; float gJoint; vec2 gJn; float gHole;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 no = normalize(vNo);
        float horiz = step(0.7, abs(no.y));
        gSt = horiz > 0.5 ? vL.xz : (abs(no.x) > abs(no.z) ? vec2(vL.z, vL.y) : vec2(vL.x, vL.y));
        vec2 st = gSt;
        float isBase = step(0.5, vMat) * (1.0 - step(1.5, vMat)), isDark = step(1.5, vMat) * (1.0 - step(2.5, vMat)), isRuin = step(2.5, vMat);
        vec3 c = mix(cFired, cBase, isBase);
        // courses of square fired bricks (~39 cm, ~10.5 cm courses), stretcher-bonded; inscribed bricks every 11th course
        float ch = isBase > 0.5 ? 0.16 : 0.105, bw = isBase > 0.5 ? 0.62 : 0.39;
        float cy = st.y / ch, row = floor(cy);
        float u = st.x / bw + 0.5 * mod(row, 2.0), col = floor(u);
        if (horiz > 0.5) { cy = vL.z / bw; row = floor(cy); u = vL.x / bw + 0.5 * mod(row, 2.0); col = floor(u); }
        vec2 f = vec2(fract(u), fract(cy));
        float fw = max(fwidth(cy), fwidth(u) * bw / ch);
        float vis = 1.0 - smoothstep(0.4, 1.0, fw);
        float visT = 1.0 - smoothstep(0.35, 0.9, fw);     // a brick's own tone still reads a little farther
        float jd = min(min(f.x, 1.0 - f.x) * bw, min(f.y, 1.0 - f.y) * (horiz > 0.5 ? bw : ch));
        gJoint = (1.0 - smoothstep(0.011, 0.026 + fw * 0.02, jd)) * vis;
        float h = hash12(vec2(col, row) + vMat * 17.0);
        float h2 = hash12(vec2(row, col) * 1.37 + 5.0);
        // original Elamite brick and modern repair: large ragged areas whose edges follow the bricks; the old bricks
        // are darker, redder, more varied and worn, the new ones paler and even
        vec2 cellP = vec2((col - 0.5 * mod(row, 2.0)) * bw, row * ch);
        float pr = texture2D(uDetail, cellP * 0.022 + vec2(0.17, vL.x * 0.002 + vL.z * 0.003)).a;
        float orig = max(isRuin, smoothstep(0.5, 0.53, pr + 0.06 * (h - 0.5) + 0.18 * smoothstep(7.0, 14.0, vL.y) - 0.1 * isBase));
        c *= mix(vec3(1.06, 1.04, 1.0), vec3(0.84, 0.75, 0.66), orig);
        float var = mix(0.16, 0.34, orig);
        float tone = 1.0 + var * (h - 0.5);
        tone *= 1.0 - 0.22 * step(0.94, h) * orig + 0.1 * step(h, 0.04);
        vec3 bc = vec3(tone) * mix(vec3(1.0), vec3(1.06, 0.97, 0.88), step(0.8, h2) * orig);   // some burnt redder
        float ins = 1.0 - step(0.5, abs(mod(row, 11.0) - 5.0));
        bc *= mix(vec3(1.0), vec3(1.04, 1.03, 0.95), ins * (1.0 - horiz));
        bc = mix(bc, vec3(0.62, 0.58, 0.53) * mix(1.0, 0.7, orig) * (1.0 - 0.35 * isRuin), gJoint);
        c *= mix(vec3(mix(0.97, 0.94, orig)), bc, visT);
        // brick edges rounded by wind and rain: the normal tilts at the joints
        float ex = 1.0 - smoothstep(0.0, mix(0.08, 0.22, orig), min(f.x, 1.0 - f.x));
        float ey = 1.0 - smoothstep(0.0, mix(0.12, 0.3, orig), min(f.y, 1.0 - f.y));
        gJn = vec2((f.x < 0.5 ? -1.0 : 1.0) * ex, (f.y < 0.5 ? -1.0 : 1.0) * ey) * vis * (1.0 - horiz);
        // weathering: broad patches, rain streaks down the faces, sand settled on every ledge and top
        vec4 dA = texture2D(uDetail, st * 0.055 + vec2(vL.y * 0.01, 0.0));
        c *= 0.86 + 0.28 * dA.a;
        float streak = texture2D(uDetail, vec2(st.x * 0.21, st.y * 0.016)).g;
        c *= mix(1.0, 0.92 + 0.13 * streak, 1.0 - horiz);
        float band = hash12(vec2(floor(vL.y / 0.42), floor(st.x / 7.0)));
        c *= mix(1.0, 0.9 + 0.18 * band, 1.0 - horiz);
        c = mix(c, cDust * (0.9 + 0.2 * dA.r), horiz * 0.6);
        // the low ruined walls: half their bricks crumbled to mud, dust caked on them, darker toward the ground
        float crumb = isRuin * smoothstep(0.35, 0.7, texture2D(uDetail, st * 0.31 + 0.2).a + 0.25 * (h - 0.5));
        c = mix(c, vec3(0.62, 0.52, 0.42) * (0.85 + 0.3 * dA.r), crumb * 0.75);
        gJoint *= 1.0 - crumb; gJn *= 1.0 - crumb * 0.8;
        c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(1.06, 0.98, 0.9), isRuin * 0.4);
        c *= 1.0 - isRuin * 0.22 * (1.0 - smoothstep(0.0, 0.5, vL.y)) * (1.0 - horiz);
        // the foot of each wall: eaten back and darkened by damp, with white salt bloom above it
        float d0 = max(abs(vL.x), abs(vL.z));
        float base = d0 > 50.0 ? 0.0 : (d0 > 41.0 ? 6.8 : (d0 > 32.5 ? 12.4 : (d0 > 25.0 ? 17.2 : 20.2)));
        if (d0 > 60.0) base = 0.0;
        float rel = vL.y - base;
        float damp = (1.0 - smoothstep(0.25, 0.55 + 0.5 * dA.r, rel)) * (1.0 - horiz);
        c *= 1.0 - damp * 0.3;
        c = mix(c, c * vec3(0.92, 0.86, 0.8), damp * 0.5);
        float salt = (1.0 - smoothstep(0.4, 1.4 + 1.0 * dA.r, rel)) * (1.0 - horiz) * smoothstep(0.45, 0.75, dA.g + 0.25 * texture2D(uDetail, st * 0.4).r);
        salt *= smoothstep(0.55, 0.8, texture2D(uDetail, vec2(st.x * 0.03, vL.y * 0.05) + 0.71).a);   // only in irregular patches
        c = mix(c, cSalt, salt * 0.45 * (1.0 - damp * 0.6));
        // putlog holes: small dark square holes left by the builders' scaffolding, scattered on the faces
        vec2 pc = vec2(st.x / 2.9, vL.y / 2.1); vec2 pi = floor(pc), pf = fract(pc);
        vec2 pp = vec2(0.25 + 0.5 * hash12(pi + 7.7), 0.55);
        vec2 dd = abs(pf - pp) * vec2(2.9, 2.1);
        vec2 aw = fwidth(st) * 0.7;
        gHole = step(hash12(pi + 3.1), 0.17) * (1.0 - smoothstep(0.12, 0.12 + aw.x, dd.x)) * (1.0 - smoothstep(0.09, 0.09 + aw.y, dd.y)) * (1.0 - horiz) * step(1.0, rel) * (1.0 - isBase);
        c = mix(c, vec3(0.06, 0.045, 0.035), gHole);
        c = mix(c, cDark, isDark);
        gFace = rel;
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(0.95, 0.9, 0.85), 0.3 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 dn = texture2D(uDetailN, gSt * 0.7).xyz * 2.0 - 1.0;
          float k = (1.0 - smoothstep(80.0, 260.0, vDist)) * 0.35;
          normal = normalize(normal + vec3(dn.xy * k * 0.3, 0.0));
          vec3 nw = normalize(vNo);
          vec3 tw = abs(nw.x) > abs(nw.z) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
          vec3 upV = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, tV = (viewMatrix * vec4(tw, 0.0)).xyz;
          normal = normalize(normal + (tV * gJn.x * 0.55 + upV * gJn.y * 0.7));
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(0.9, 1.0, gJoint);`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= 1.0 - gHole * 0.9 - gJoint * 0.25;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uNight * cFlood * diffuseColor.rgb * (lampAt(vL, normalize(vNo)) * (1.0 - gHole) + 0.004);`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader);
  };
  m.customProgramCacheKey = () => 'cz-brick';
  return m;
}

// ---------------------------------------------------------------- the mud-brick core
const MUD = {
  buff: new Color('#b8946a'), pale: new Color('#c4a47a'), brown: new Color('#9a7453'), dark: new Color('#7c5c40'),
  grass: new Color('#a49a62'), green: new Color('#8d965a'), rubble: new Color('#a87a58'),
};

export function mudMesh(L, tex, { N = 340, half = 52.3 } = {}) {
  const V = (N + 1) * (N + 1), pos = new Float32Array(V * 3), info = new Float32Array(V * 3), o = {};
  for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) {
    const x = -half + (2 * half * i) / N, z = -half + (2 * half * j) / N;
    pos[k * 3] = x; pos[k * 3 + 1] = L.H(x, z, o); pos[k * 3 + 2] = z;
    info[k * 3] = o.slope; info[k * 3 + 1] = o.gully; info[k * 3 + 2] = o.dome;
  }
  const idx = new Uint32Array(N * N * 6); let n = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
    idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1));
  g.computeVertexNormals();
  const nor = g.attributes.normal.array, col = new Float32Array(V * 3), c = new Color(), gn = L.n2;
  for (let k = 0; k < V; k++) {
    const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], ny = nor[k * 3 + 1];
    const steep = smooth(0.95, 0.6, ny), sl = info[k * 3], gu = info[k * 3 + 1];
    const v = fbm2(gn, x * 0.04 + 11, z * 0.04, 3) * 0.5 + 0.5;
    c.copy(MUD.buff).lerp(MUD.pale, smooth(16, 24, y) * 0.8 + v * 0.2);
    c.lerp(MUD.brown, steep * 0.4 * (0.6 + 0.4 * v));
    c.lerp(MUD.dark, sl * gu * gu * 0.5);                                   // shadowed, damp gully floors
    // broken fired brick strewn over the slopes below the walls: a redder, darker tone in drifts
    const d = Math.max(Math.abs(x), Math.abs(z));
    let near = 0; for (let i = 2; i <= 4; i++) near = Math.max(near, smooth(6.5, 0.5, Math.abs(d - LV[i].half - 1)));
    const rb = near * smooth(0.0, 0.5, fbm2(gn, x * 0.15 + 3, z * 0.15, 3) + 0.15) * (y < 20 ? 1 : 0.3);
    c.lerp(MUD.rubble, rb * 0.75);
    // dry grass and a little spring green on the flat terraces, in patches
    const gr = smooth(0.15, 0.55, fbm2(gn, x * 0.09, z * 0.09 + 7, 3)) * smooth(0.93, 0.99, ny) * smooth(16, 7, y);
    c.lerp(MUD.grass, gr * 0.5).lerp(MUD.green, gr * gr * 0.25);
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  const mesh = new Mesh(g, mudMaterial(tex));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function mudMaterial(tex) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, cFlood: { value: BRICK.flood } };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vL; varying vec3 vNo; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vL = position; vNo = normal; vDist = length((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${HEAD}
        ${LAMPS}
        uniform sampler2D uDetail; uniform sampler2D uDetailN; uniform vec3 cFlood;
        varying vec3 vL; varying vec3 vNo; varying float vDist; float gSteep; vec2 gUV;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 no = normalize(vNo);
        gSteep = smoothstep(0.85, 0.45, no.y);
        float ax = abs(no.x) / (abs(no.x) + abs(no.z) + 1e-4);
        float hc = mix(vL.x, vL.z, 1.0 - ax);
        gUV = mix(vL.xz, vec2(hc, vL.y), gSteep);
        vec3 c = diffuseColor.rgb;
        vec4 dA = texture2D(uDetail, gUV * 0.07), dB = texture2D(uDetail, gUV * 0.6 + 0.3);
        c *= 0.84 + 0.3 * dA.a;
        c *= mix(1.0, 0.88 + 0.24 * dB.r, 1.0 - smoothstep(60.0, 220.0, vDist));
        // on the cut faces of the core: the courses of sun-dried brick, rain-runnels down them, darker cracks
        float crs = texture2D(uDetail, vec2(hc * 0.02, vL.y * 0.9)).r;
        float runnel = texture2D(uDetail, vec2(hc * 0.35, vL.y * 0.03)).g;
        c *= mix(1.0, (0.9 + 0.2 * crs) * (0.8 + 0.32 * runnel), gSteep);
        // brick rubble and sherds on the flats
        c = mix(c, c * vec3(0.84, 0.70, 0.62), smoothstep(0.7, 0.92, dB.b) * (1.0 - gSteep) * 0.7);
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(0.9, 0.88, 0.86), 0.35 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 dn = texture2D(uDetailN, gUV * 0.25).xyz * 2.0 - 1.0;
          vec3 dn2 = texture2D(uDetailN, gUV * 1.1 + 0.5).xyz * 2.0 - 1.0;
          normal = normalize(normal + vec3(dn.xy * 0.22 + dn2.xy * 0.12 * (1.0 - smoothstep(80.0, 220.0, vDist)), 0.0));
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uNight * cFlood * diffuseColor.rgb * lampAt(vL, normalize(vNo));`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader);
  };
  m.customProgramCacheKey = () => 'cz-mud';
  return m;
}

// the walls as two meshes: `walls` stand on the ground (walked on in explore mode), `over` hangs over hollows
export function wallMesh(L, tex) {
  const geo = wallGeometry(L), mat = brickMaterial(tex);
  const walls = new Mesh(geo, mat), over = new Mesh(geo.userData.over, mat);
  for (const m of [walls, over]) m.castShadow = m.receiveShadow = true;
  return { walls, over };
}
