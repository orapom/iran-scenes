// The Temple of Anahita: a square court 14 m a side sunk ~6 m into the ground, walled in dry-laid ashlar of pale
// limestone (courses ~0.45-0.55 m, blocks 0.6-1.9 m, fine joints, no mortar: b042, f104, f272). The walls are 3.2 m
// thick (the corridors run inside them, seen only through the doors); their tops stand at a level shoulder ~7.2 m over
// the court floor, broken in places, and the SW wall rises in the middle in a stepped gable, eight courses over the
// shoulder (f272, f340, b078 inside; b009, b044, f188, f203, f244 outside; no photo shows a second gable). Its court
// face is whole; outside, its SE half has lost its facing down to the rubble core, the worn bull capital on top (b009).
// A door centred in each side of the court, framed by monolithic jambs under a lintel and a moulded cornice (sculta);
// a low bench round the wall foot and a raised band of paving round the court's field (f104, b088). Outside, the
// walls stand ~3.8 m over a walk round them (f244's visitor) in a pit whose sides rise to the field (site.js); an open
// stair trench along the SE wall goes down to a door into the corridors (f038, f111). Turned with the palace grid.
// Frame: the court floor's centre is the origin; x towards the NE wall, z towards the SE wall.
// The temple is ~530 m from the camera and below the shadow map's reach, so the sun's shadow in the court is baked
// into the vertex colours (sunShade).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, Matrix4, Vector3, MeshStandardMaterial, Color } from 'three';
import { ANAHITA, GRID, TPIT } from './site.js';
import { loadTempleSculta, scultaGeometry } from './sculta/load.js';

await loadTempleSculta();

const IN = 7, WT = 3.2, OUT = IN + WT, TER = TPIT.walk;
const DOOR = { w: 1.14, h: 2.5, y: 0.3, fw: 1.27, jw: 0.95, band: 2.47, top: 3.52 };   // opening, sill on the bench line, frame half width, cornice top over the sill
const BENCH = { d: 0.45, h: 0.3 }, BAND = 5.35;
// the sun (and by night the moon) in the temple's frame: SUN_DIR of the scene turned back by the grid angle
const LS = new Vector3(0.65, 0.301, 0.697).normalize();

function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const vn = (x, k) => { const i = Math.floor(x), f = x - i, h = (n) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };

// ---- the courses: one set for the whole temple, so the gables' steps fall on the course lines
const R0 = mulberry(4471);
const COURSES = []; for (let y = 0; y < 13; ) { const h = 0.47 + (R0() - 0.5) * 0.1; COURSES.push([y, h]); y += h; }
let kSH = 0; for (let k = 0; k < COURSES.length; k++) if (Math.abs(COURSES[k][0] - 7.2) < Math.abs(COURSES[kSH][0] - 7.2)) kSH = k;
const SH = COURSES[kSH][0];
const GSTEPS = 8, GW0 = 4.6, GSTEP = 0.46;   // the gable: eight courses, base half width 4.6 m, each 0.46 m in (top ~2.2 m wide, f272)
const gableTop = (u) => { let y = SH; for (let j = 0; j < GSTEPS; j++) if (Math.abs(u) <= GW0 - j * GSTEP) y = COURSES[kSH + j][0] + COURSES[kSH + j][1]; return y; };
const GTOP = gableTop(0);
// the shoulder, broken in places: slow dips of up to ~1.4 m, a course or two missing here and there (b024, f340)
const brokenTop = (u, k) => { const d = Math.max(0, vn(u * 0.22 + 3, k) - 0.58) * 4.2 + (vn(u * 1.3, k + 7) > 0.8 ? 0.5 : 0); return SH - d; };
// the SW gable's broken SE half: the facing gone down to the shoulder, the rubble core sloping from the top
const rubbleTop = (u) => { const t = Math.min(1, Math.max(0, (u - 0.3) / 3.4)); return SH - 0.2 + (GTOP - SH) * (1 - Math.pow(t, 2.6)) + (vn(u * 2.1, 9) - 0.5) * 0.45; };
// each wall's top along its own length (u runs along z for the NE/SW walls, along x for the NW/SE walls)
// (one gable, on the SW wall: no photo shows a second; its court face is whole (f272, b078), its outer face broken)
const WALLS = {
  ne: (u) => brokenTop(u, 1),
  swIn: (u) => (Math.abs(u) <= GW0 ? gableTop(u) : brokenTop(u, 2)),
  sw: (u) => (u > 0.3 && u < GW0 ? SH : Math.abs(u) <= GW0 ? gableTop(u) : brokenTop(u, 2)),
  se: (u) => brokenTop(u, 3),
  nw: (u) => brokenTop(u, 4),
};

// ---- the shade of the court's walls on its floor and on the opposite walls (points in the temple's frame)
function wallTopAt(x, z) {
  if (x >= IN - 0.01) return WALLS.ne(z); if (x <= -IN + 0.01) return WALLS.swIn(z);
  if (z >= IN - 0.01) return WALLS.se(x); return WALLS.nw(x);
}
function sunShade(p) {
  if (Math.abs(p.x) > IN + 0.05 || Math.abs(p.z) > IN + 0.05) return 1;
  // where the ray to the sun leaves the court's square
  const tx = LS.x > 0 ? (IN - p.x) / LS.x : (-IN - p.x) / LS.x, tz = LS.z > 0 ? (IN - p.z) / LS.z : (-IN - p.z) / LS.z;
  const t = Math.max(0, Math.min(tx, tz)); const x = p.x + LS.x * t, z = p.z + LS.z * t, y = p.y + LS.y * t;
  if (t < 0.02) return 1;
  return y < wallTopAt(x, z) - 0.05 ? 0.5 : 1;
}

// ---- geometry: non-indexed triangles with flat normals and a colour per vertex
const pos = [], col = [];
const T = new Vector3(), A = new Vector3(), Bv = new Vector3(), Cv = new Vector3();
function tri(a, b, c, ca, cb, cc, nExp) {
  A.subVectors(b, a); Bv.subVectors(c, a); Cv.crossVectors(A, Bv);
  if (Cv.dot(nExp) < 0) { const t = b; b = c; c = t; const s = cb; cb = cc; cc = s; }
  for (const [p, q] of [[a, ca], [b, cb], [c, cc]]) { pos.push(p.x, p.y, p.z); col.push(q[0], q[1], q[2]); }
}
const quad = (a, b, c, d, ca, cb, cc, cd, n) => { tri(a, b, c, ca, cb, cc, n); tri(a, c, d, ca, cc, cd, n); };

// a frame: O origin, U along, V up the face, N out of it
const frame = (O, U, V, N) => ({ O: new Vector3(...O), U: new Vector3(...U), V: new Vector3(...V), N: new Vector3(...N) });
const at = (F, u, v, n) => new Vector3().copy(F.O).addScaledVector(F.U, u).addScaledVector(F.V, v).addScaledVector(F.N, n);
const dirOf = (F, a, b, c) => new Vector3().addScaledVector(F.U, a).addScaledVector(F.V, b).addScaledVector(F.N, c);

// a dressed block: the front at n = pr, its edges chamfered by a little more at each corner (chips), the back at -d;
// colour c, darker on its sides; shade(p) bakes the court's shadow
function block(F, u0, u1, v0, v1, d, pr, c, o = {}) {
  const r = o.rnd, ch = o.ch ?? 0.022;
  const cs = [0, 1, 2, 3].map(() => ch * (0.6 + r() * 0.9) + (r() < (o.chip ?? 0.08) ? 0.025 + r() * 0.06 : 0));
  const cd = Math.min(Math.max(...cs) * 0.7 + 0.006, d * 0.5), w = [0, 1, 2, 3].map(() => (r() - 0.5) * 0.005);
  const F0 = at(F, u0 + cs[0], v0 + cs[0], pr + w[0]), F1 = at(F, u1 - cs[1], v0 + cs[1], pr + w[1]), F2 = at(F, u1 - cs[2], v1 - cs[2], pr + w[2]), F3 = at(F, u0 + cs[3], v1 - cs[3], pr + w[3]);
  const Rn = pr - cd, R0 = at(F, u0, v0, Rn), R1 = at(F, u1, v0, Rn), R2 = at(F, u1, v1, Rn), R3 = at(F, u0, v1, Rn);
  const Bn = pr - d, B0 = at(F, u0, v0, Bn), B1 = at(F, u1, v0, Bn), B2 = at(F, u1, v1, Bn), B3 = at(F, u0, v1, Bn);
  const sh = (p, k) => { const s = o.shade ? o.shade(p) : 1, t = (o.vgrad ? o.vgrad(p) : 1) * k * s; return [c[0] * t, c[1] * t, c[2] * t]; };
  const fc = [F0, F1, F2, F3].map((p, i) => sh(p, 1 + (r() - 0.5) * 0.06 - (cs[i] > 0.04 ? 0.05 : 0)));
  const rc = [R0, R1, R2, R3].map((p) => sh(p, 0.93)), bc = [B0, B1, B2, B3].map((p) => sh(p, 0.7));
  quad(F0, F1, F2, F3, fc[0], fc[1], fc[2], fc[3], F.N);
  quad(F0, F1, R1, R0, fc[0], fc[1], rc[1], rc[0], dirOf(F, 0, -1, 1));
  quad(F1, F2, R2, R1, fc[1], fc[2], rc[2], rc[1], dirOf(F, 1, 0, 1));
  quad(F2, F3, R3, R2, fc[2], fc[3], rc[3], rc[2], dirOf(F, 0, 1, 1));
  quad(F3, F0, R0, R3, fc[3], fc[0], rc[0], rc[3], dirOf(F, -1, 0, 1));
  if (o.sides !== false) {
    quad(R0, R1, B1, B0, rc[0], rc[1], bc[1], bc[0], dirOf(F, 0, -1, 0));
    quad(R1, R2, B2, B1, rc[1], rc[2], bc[2], bc[1], dirOf(F, 1, 0, 0));
    quad(R2, R3, B3, B2, rc[2], rc[3], bc[3], bc[2], dirOf(F, 0, 1, 0));
    quad(R3, R0, B0, B3, rc[3], rc[0], bc[0], bc[3], dirOf(F, -1, 0, 0));
  }
}

// a plain box (cores, recesses): only the faces named in 'faces' (px nx py ny pz nz)
function box(x0, y0, z0, x1, y1, z1, c, faces = 'pxnxpypznz') {
  const P = (x, y, z) => new Vector3(x, y, z), cc = [c, c, c, c];
  if (faces.includes('px')) quad(P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1), ...cc, P(1, 0, 0));
  if (faces.includes('nx')) quad(P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1), ...cc, P(-1, 0, 0));
  if (faces.includes('py')) quad(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), ...cc, P(0, 1, 0));
  if (faces.includes('pz')) quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), ...cc, P(0, 0, 1));
  if (faces.includes('nz')) quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), ...cc, P(0, 0, -1));
}

// ---- the stone's tones (b009, f104, f272): cream, pale grey, warm ochre, a few fresh white and grey weathered
function tone(r) {
  const q = r(); let c;
  if (q < 0.45) c = [0.94, 0.9, 0.81]; else if (q < 0.72) c = [0.88, 0.87, 0.83]; else if (q < 0.8) c = [0.92, 0.82, 0.66];
  else if (q < 0.87) c = [0.97, 0.95, 0.89]; else if (q < 0.95) c = [0.74, 0.73, 0.69]; else c = [0.64, 0.62, 0.57];
  const b = 0.9 + r() * 0.14; return [c[0] * b, c[1] * b, c[2] * b];
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const GREY = [0.66, 0.65, 0.62];

// ---- a face of coursed ashlar: course by course, the runs of u where the wall stands (top(u) over the course,
// low(u) under it, hole(u, y0, y1) not true), filled with blocks of random length; ends(k) gives the face's span per
// course (alternating at the outer corners, so the blocks bond round them)
function layFace(F, o) {
  const r = o.rnd, d = o.depth ?? 0.55;
  for (let k = 0; k < COURSES.length; k++) {
    const [y0, h] = COURSES[k], y1 = y0 + h;
    if (y0 > 12.5) break;
    const [uA, uB] = o.ends(k); let run = null; const runs = [];
    for (let u = uA; u <= uB + 1e-6; u += 0.05) {
      const ok = o.top(u) >= y1 - 0.02 && (o.low ? o.low(u) <= y0 + 0.02 : true) && !(o.hole && o.hole(u, y0, y1));
      if (ok && !run) run = [u, u]; else if (ok) run[1] = u; else if (run) { runs.push(run); run = null; }
    }
    if (run) runs.push(run);
    for (const [a0, b0] of runs) {
      const a = Math.max(uA, a0 - 0.025), b = Math.min(uB, b0 + 0.025);
      if (b - a < 0.12) continue;
      let u = a + 0; let first = true;
      while (u < b - 0.05) {
        let L = r() < 0.16 ? 1.35 + r() * 0.55 : 0.6 + r() * 0.75;
        if (first) { L *= 0.35 + r() * 0.65; first = false; }
        if (b - u < L + 0.3) L = b - u;
        const jl = 0.006 + r() * 0.012, jv = 0.005 + r() * 0.006;
        const c0 = o.colour(u, y0, k, r);
        block(F, u + jl, u + L - jl, y0 + jv, y1 - jv, d, (r() - 0.5) * 0.035, c0, { rnd: r, shade: o.shade, chip: o.chip, sides: o.sides });
        u += L;
      }
    }
  }
}

function colourFor(kind, r) {
  return (u, y0, k, rr) => {
    let c = tone(rr);
    const fromTop = (kind.top ? kind.top(u) : SH) - y0;
    if (fromTop < 1.0) c = mix(c, GREY, 0.25 * rr());                      // the exposed top courses greyer
    if (kind.outer && y0 < TER + 0.6) c = mix(c, [0.62, 0.56, 0.47], 0.3);   // the dirt band at the walk
    if (!kind.outer && y0 < 0.6) c = mix(c, [0.7, 0.64, 0.54], 0.25);        // and at the court's floor
    if (rr() < 0.04) c = mix(c, [0.42, 0.42, 0.38], 0.5);                     // lichen-dark blocks
    return c;
  };
}

export function temple(mat) {
  const G = new Group(); G.position.set(ANAHITA.x, ANAHITA.floor, ANAHITA.z); G.rotation.y = GRID;
  pos.length = 0; col.length = 0;
  const r = mulberry(9123);
  // the door's frame: the jambs and lintel ±0.95 m, the cornice ±1.25 m over the band 2.47-3.52 m over the sill
  const bandBot = DOOR.y + DOOR.band, bandTop = DOOR.y + DOOR.top;
  const doorHole = (u, y0, y1) => y0 < bandTop - 0.02 && (Math.abs(u) < DOOR.jw || (Math.abs(u) < DOOR.fw && y1 > bandBot + 0.02));
  // ---- inner faces: NE (x = 7), SW (x = -7), SE (z = 7), NW (z = -7), each facing into the court
  const inner = [
    [frame([IN, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), WALLS.ne], [frame([-IN, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), WALLS.swIn],
    [frame([0, 0, IN], [1, 0, 0], [0, 1, 0], [0, 0, -1]), WALLS.se], [frame([0, 0, -IN], [1, 0, 0], [0, 1, 0], [0, 0, 1]), WALLS.nw],
  ];
  for (const [F, top] of inner) {
    layFace(F, { rnd: r, ends: () => [-IN, IN], top, hole: doorHole, colour: colourFor({ top }, r), shade: sunShade, depth: 0.55 });
    // over the cornice, the rest of its course in one long block
    const k = COURSES.findIndex(([y0, h]) => y0 < DOOR.y + DOOR.top && y0 + h > DOOR.y + DOOR.top);
    const [y0, h] = COURSES[k];
    block(F, -DOOR.fw + 0.01, DOOR.fw - 0.01, DOOR.y + DOOR.top + 0.01, y0 + h - 0.006, 0.55, -0.01, tone(r), { rnd: r, shade: sunShade });
    // beside the jambs, under the cornice, the part of the course the cornice's band cut away
    { const kb = COURSES.findIndex(([y0, h]) => y0 < bandBot && y0 + h > bandBot + 0.02);
      if (kb >= 0) for (const sg of [-1, 1]) { const a = sg * DOOR.jw, b = sg * DOOR.fw; block(F, Math.min(a, b) + 0.006, Math.max(a, b) - 0.006, COURSES[kb][0] + 0.005, bandBot - 0.005, 0.55, 0, tone(r), { rnd: r, shade: sunShade }); } }
    // under the frame's foot (the bench line), a sill course
    block(F, -DOOR.jw, DOOR.jw, 0.004, DOOR.y - 0.004, 0.55, 0.0, mix(tone(r), [0.7, 0.64, 0.54], 0.25), { rnd: r, shade: sunShade });
    // the dark passage behind the opening: the corridor's walls seen through it
    const dk = [0.045, 0.04, 0.036], w2 = DOOR.w / 2, y1 = DOOR.y + DOOR.h;
    const back = at(F, -w2 - 0.6, DOOR.y, -1.35), p2 = at(F, w2 + 0.6, y1, -1.35);
    const s1 = at(F, -w2, DOOR.y, -0.02), s2 = at(F, -w2, y1, -1.35), s3 = at(F, w2, DOOR.y, -0.02), s4 = at(F, w2, y1, -1.35);
    const bx = (a, b) => box(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.y, b.y), Math.max(a.z, b.z), dk, 'pxnxpypznz');
    bx(back, p2); bx(s1, s2); bx(s3, s4);
    bx(at(F, -w2, y1 - 0.01, -0.02), at(F, w2, y1 + 0.2, -1.35));   // the passage's ceiling
    bx(at(F, -w2, DOOR.y - 0.2, -0.02), at(F, w2, DOOR.y + 0.005, -1.35));   // its floor
  }
  // ---- outer faces: the corners bond, the NE/SW faces running through on even courses, the others on odd ones
  const OD = 0.6, lowOut = (u) => TER - 0.45;
  const outer = [
    [frame([OUT, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), WALLS.ne, 0], [frame([-OUT, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), WALLS.sw, 0],
    [frame([0, 0, OUT], [1, 0, 0], [0, 1, 0], [0, 0, 1]), WALLS.se, 1], [frame([0, 0, -OUT], [1, 0, 0], [0, 1, 0], [0, 0, -1]), WALLS.nw, 1],
  ];
  const STAIR = { x0: 2.0, x1: 9.0, z0: OUT, z1: OUT + 1.4, door: [2.45, 3.6], dh: 2.25 };
  for (const [F, top, par] of outer) {
    const isSE = par === 1 && F.N.z > 0;
    layFace(F, {
      rnd: r, depth: OD, top, colour: colourFor({ top, outer: true }, r),
      ends: (k) => (k % 2 === par ? [-OUT, OUT] : [-OUT + OD, OUT - OD]),
      low: isSE ? (u) => (u > STAIR.x0 - 0.1 && u < STAIR.x1 + 0.1 ? 0 : lowOut(u)) : lowOut,
      hole: isSE ? (u, y0) => u > STAIR.door[0] && u < STAIR.door[1] && y0 < STAIR.dh - 0.02 : null,
    });
  }
  // ---- the cores between the faces: their tops a little under the faces' and rough (b066); the SW gable's broken
  // half shows its rubble core, sloping from the top down to the shoulder (b009, b044, f203)
  const coreC = [0.6, 0.57, 0.5], seg = 0.4;
  for (let u = -OUT; u < OUT - 1e-6; u += seg) {
    const um = u + seg / 2;
    for (const [key, sgn] of [['ne', 1], ['sw', -1]]) {
      let t = WALLS[key](um) - 0.18 - r() * 0.12;
      let xa = sgn > 0 ? IN + 0.3 : -OUT + 0.35; const xb = sgn > 0 ? OUT - 0.35 : -IN - 0.3;
      if (key === 'sw' && um > 0.3 && um < GW0 + 0.3) {   // the rubble mass over the shoulder, standing out to the old face
        const rt = Math.max(SH, rubbleTop(um));
        box(-OUT - 0.05 + r() * 0.2, SH - 0.25, u, xb, rt, u + seg, mix([0.6, 0.58, 0.52], [0.72, 0.68, 0.6], r()), 'pxnxpypznz');
      }
      else if (key === 'sw') t = WALLS.swIn(um) - 0.18 - r() * 0.12;
      box(xa, TER - 0.5, u, xb, t, u + seg, mix(coreC, [0.7, 0.66, 0.58], r() * 0.6), 'pxnxpypznz');
    }
    if (um > -IN && um < IN) for (const [key, sgn] of [['se', 1], ['nw', -1]]) {
      const t = WALLS[key](um) - 0.18 - r() * 0.12;
      const za = sgn > 0 ? IN + 0.3 : -OUT + 0.35, zb = sgn > 0 ? OUT - 0.35 : -IN - 0.3;
      box(u, TER - 0.5, za, u + seg, t, zb, mix(coreC, [0.7, 0.66, 0.58], r() * 0.6), 'pxnxpypznz');
    }
  }
  // the wall tops: worn slabs over part of the core (most gone, b066)
  const topF = (x, z) => frame([x, 0, z], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  for (let i = 0; i < 70; i++) {
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (side < 2 ? OUT - 0.8 : IN - 0.5), across = IN + 0.4 + r() * (WT - 0.8);
    const x = side === 0 ? across : side === 1 ? -across : along, z = side < 2 ? along : side === 2 ? across : -across;
    const key = ['ne', 'sw', 'se', 'nw'][side], u = side < 2 ? z : x;
    if (key === 'sw' && u > 0.2 && u < GW0 + 0.4) continue;
    if (Math.abs(u) < GW0 + 0.3 && side < 2) continue;
    const t = WALLS[key](u) - 0.2, L = 0.5 + r() * 0.7, W = 0.4 + r() * 0.5;
    block(topF(x, z), -L / 2, L / 2, -W / 2, W / 2, 0.25, t + 0.06, mix(tone(r), GREY, 0.3), { rnd: r, chip: 0.3 });
  }
  // the rubble core's stones: on its sloping top and its two broken faces
  for (let i = 0; i < 520; i++) {
    const u = 0.3 + r() * (GW0 + 0.1), t = Math.max(SH, rubbleTop(u));
    const onTop = r() < 0.4, face = -1;
    const x = onTop ? -OUT + 0.1 + r() * (WT - 0.6) : -OUT - 0.02, y = onTop ? t - 0.05 : SH - 0.3 + r() * Math.max(0.1, t - SH + 0.2);
    const s1 = 0.2 + r() * 0.4, s2 = 0.15 + r() * 0.3, s3 = 0.16 + r() * 0.26;
    const F = onTop ? topF(x, u) : frame([x, 0, u], [0, 0, 1], [0, 1, 0], [face, 0, 0]);
    const c = mix(tone(r), [0.58, 0.56, 0.5], 0.55 + r() * 0.35);
    if (onTop) block(F, -s1 / 2, s1 / 2, -s2 / 2, s2 / 2, s3 * 0.6, y + s3 * 0.4, c, { rnd: r, chip: 0.7, ch: 0.04 });
    else block(F, -s1 / 2, s1 / 2, y - s2 / 2, y + s2 / 2, 0.35, 0.0 + r() * 0.16, c, { rnd: r, chip: 0.7, ch: 0.05 });
  }
  // ---- the court's floor: a low bench round the wall foot, a raised band of slabs, the field of paving (f104, b088)
  const flC = (rr) => mix(tone(rr), [0.84, 0.8, 0.72], 0.4);
  const benchF = [
    frame([IN - BENCH.d, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), frame([-IN + BENCH.d, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]),
    frame([0, 0, IN - BENCH.d], [1, 0, 0], [0, 1, 0], [0, 0, -1]), frame([0, 0, -IN + BENCH.d], [1, 0, 0], [0, 1, 0], [0, 0, 1]),
  ];
  for (const [i, F] of benchF.entries()) {
    const e = i < 2 ? IN : IN - BENCH.d;
    for (let u = -e; u < e - 0.05; ) { const L = Math.min(e - u, 0.7 + r() * 0.8); block(F, u + 0.006, u + L - 0.006, 0, BENCH.h, BENCH.d, 0, flC(r), { rnd: r, shade: sunShade, chip: 0.25 }); u += L; }
  }
  const lay = (x0, x1, z0, z1, top, rowW) => {   // rows along x of slabs along z
    for (let x = x0; x < x1 - 0.05; ) {
      const W = Math.min(x1 - x, rowW[0] + r() * rowW[1]);
      for (let z = z0 + (r() - 0.5) * 0; z < z1 - 0.05; ) {
        const L = Math.min(z1 - z, 0.8 + r() * 0.8);
        block(topF(0, 0), x + 0.006, x + W - 0.006, z + 0.006, z + L - 0.006, 0.15, top + (r() - 0.5) * 0.012, flC(r), { rnd: r, shade: sunShade, chip: 0.2, sides: true });
        z += L;
      }
      x += W;
    }
  };
  const E = IN - BENCH.d;
  lay(-E, E, -E, -BAND, 0.07, [0.6, 0.5]); lay(-E, E, BAND, E, 0.07, [0.6, 0.5]);
  lay(-E, -BAND, -BAND, BAND, 0.07, [0.6, 0.5]); lay(BAND, E, -BAND, BAND, 0.07, [0.6, 0.5]);
  lay(-BAND, BAND, -BAND, BAND, 0.0, [0.7, 0.35]);
  // ---- the stair trench along the SE wall: 14 steps down from the walk to a landing and the door (f038, f111)
  const NST = 14, rise = TER / NST, run = 0.3, sx0 = STAIR.x1 - NST * run;
  for (let i = 0; i < NST; i++) {
    const x = sx0 + i * run, F = frame([x, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), half = (STAIR.z0 + STAIR.z1) / 2;
    for (const [a, b] of [[STAIR.z0 + 0.01, half], [half, STAIR.z1 - 0.01]]) block(F, a + 0.005, b - 0.005, 0, (i + 1) * rise, STAIR.x1 - x, 0, mix(tone(r), [0.8, 0.76, 0.68], 0.3), { rnd: r, chip: 0.4 });
  }
  lay(STAIR.x0, sx0, STAIR.z0, STAIR.z1, 0.0, [0.6, 0.4]);
  // its retaining wall and end wall, coursed like the temple's own
  layFace(frame([0, 0, STAIR.z1], [1, 0, 0], [0, 1, 0], [0, 0, -1]), { rnd: r, depth: 1.1, ends: () => [STAIR.x0, STAIR.x1], top: () => TER + 0.05, colour: colourFor({ top: () => TER }, r) });
  layFace(frame([STAIR.x0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), { rnd: r, depth: 1.1, ends: () => [STAIR.z0, STAIR.z1 + 1.1], top: () => TER + 0.05, colour: colourFor({ top: () => TER }, r) });
  { // the door at the landing: a lintel and the dark corridor behind
    const F = outer[2][0], [a, b] = STAIR.door;
    block(F, a - 0.35, b + 0.35, STAIR.dh, STAIR.dh + 0.55, 0.6, 0.02, tone(r), { rnd: r });
    box(a, 0, OUT - 1.6, b, STAIR.dh, OUT - 1.5, [0.08, 0.075, 0.07], 'pz');
    box(a, 0, OUT - 1.6, a + 0.01, STAIR.dh, OUT, [0.12, 0.11, 0.1], 'px'); box(b - 0.01, 0, OUT - 1.6, b, STAIR.dh, OUT, [0.12, 0.11, 0.1], 'nx');
    box(a, STAIR.dh - 0.01, OUT - 1.6, b, STAIR.dh, OUT, [0.1, 0.09, 0.08], 'ny');
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m);

  // ---- the carved stone (sculta): the four door frames, the bull capital on the SW gable, the NE gable's stumps
  const M = new Matrix4(), place = (geo, F, u, v, n, rotY = 0) => {
    const B = new Matrix4().makeBasis(F.U, F.V, F.N); const p = at(F, u, v, n);
    B.setPosition(p); if (rotY) B.multiply(new Matrix4().makeRotationY(rotY));
    const gg = geo.clone().applyMatrix4(B); const mm = new Mesh(gg, mat); mm.castShadow = mm.receiveShadow = true; G.add(mm); return mm;
  };
  const doorG = scultaGeometry('door', { aoMin: 0.35, tint: [0.9, 0.86, 0.78] });
  for (const [F] of inner) place(doorG, F, 0, DOOR.y, 0);
  const bullG = scultaGeometry('bull', { aoMin: 0.3, aoPow: 1.4, tint: [0.78, 0.75, 0.7] });
  place(bullG, frame([-IN - WT / 2, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), -0.1, GTOP + 0.02, 0.05, 0.12).scale.setScalar(1.0);
  M.identity();

  G.add(plants(r));
  return G;
}

// ---- plants: grass and weeds on the wall tops and the gable steps, caper bushes hanging from the court's walls'
// upper joints (f272, b078, f340), tufts along the outer walls' foot on the walk (b009)
function plants(r) {
  const P = [], C = [];
  const tuft = (x, y, z, s, c, hang = 0) => {
    const n = 5 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, l = s * (0.5 + r() * 0.7), w = s * 0.18, dx = Math.cos(a), dz = Math.sin(a);
      const tip = [x + dx * l * 0.6, y + l * (hang ? -0.4 : 0.9), z + dz * l * 0.6];
      const b1 = [x - dz * w, y, z + dx * w], b2 = [x + dz * w, y, z - dx * w];
      P.push(...b1, ...b2, ...tip, ...b2, ...b1, ...tip);
      const k = 0.75 + r() * 0.4, cc = [c[0] * k, c[1] * k, c[2] * k], cb = [cc[0] * 0.55, cc[1] * 0.55, cc[2] * 0.55];
      C.push(...cb, ...cb, ...cc, ...cb, ...cb, ...cc);
    }
  };
  const green = [0.3, 0.42, 0.16], dry = [0.62, 0.56, 0.34];
  for (let i = 0; i < 160; i++) {   // the tops
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (side < 2 ? OUT - 0.3 : IN), across = IN + 0.3 + r() * (WT - 0.6);
    const x = side === 0 ? across : side === 1 ? -across : along, z = side < 2 ? along : side === 2 ? across : -across;
    const u = side < 2 ? z : x; let t = WALLS[['ne', 'sw', 'se', 'nw'][side]](u) - 0.2;
    if (side === 1 && u > 0.3 && u < GW0 + 0.3) t = rubbleTop(u);
    tuft(x, t, z, 0.25 + r() * 0.35, r() < 0.6 ? green : dry);
  }
  for (let i = 0; i < 45; i++) {   // caper bushes in the court walls' upper courses
    const side = Math.floor(r() * 4), u = (r() * 2 - 1) * (IN - 0.4), y = 3.6 + r() * (SH - 4.2);
    const x = side === 0 ? IN - 0.05 : side === 1 ? -IN + 0.05 : u, z = side < 2 ? u : side === 2 ? IN - 0.05 : -IN + 0.05;
    for (let j = 0; j < 3; j++) tuft(x + (r() - 0.5) * 0.3, y + (r() - 0.5) * 0.3, z + (r() - 0.5) * 0.3, 0.3 + r() * 0.3, [0.24, 0.38, 0.15], 1);
  }
  for (let i = 0; i < 220; i++) {   // the walk at the outer walls' foot
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * OUT, off = OUT + 0.05 + Math.pow(r(), 2) * 1.6;
    const x = side === 0 ? off : side === 1 ? -off : along, z = side < 2 ? along : side === 2 ? off : -off;
    if (side === 2 && along > 1.6 && along < 9.4) continue;   // the stair trench
    tuft(x, TER - 0.02, z, 0.2 + r() * 0.3, r() < 0.7 ? green : dry);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const m = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: 2, color: new Color(1, 1, 1) }));
  return m;
}
