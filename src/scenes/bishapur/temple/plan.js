// The Temple of Anahita's plan and measurements, shared by its parts (court walls, corridor, outer walls, tops, floor,
// stair, carved stone, plants), for both states: «امروز» (the ruin as it stands) and «کامل» (as built under Shapur I,
// ~270 AD). One geometry: the complete state is the plan whole; today is the same plan minus the damage the photos
// show (the broken tops, the SW gable's lost outer face, the rubble core).
// Frame: the court floor's centre is the origin; x towards the NE wall, z towards the SE wall; metres.
// Sources (work folder NOTES.md, places/bishapur/NOTES.md): f266 (published plan, 20 m scale bar), b081, f272, b009,
// b044, f203, f104, f038, f111; Livius (the court open, a shallow pool with walks; stepped "triangles" on two walls
// carrying bull imposts).
import { Vector3 } from 'three';
import { TPIT } from '../site.js';

export const IN = 7, WT = 3.2, OUT = IN + WT, TER = TPIT.walk;
// the double wall (f266: two skins with a corridor between, all round the court; b081: the corridor ~1 m wide, barrel
// vaulted, ~3.3 m to the crown): inner skin 1.0 m, corridor 1.1 m, outer skin 1.1 m
export const DOOR = { w: 1.14, h: 2.5, y: 0.3, fw: 1.27, jw: 0.95, band: 2.47, top: 3.52 };   // opening, sill on the bench line, frame half width, cornice band over the sill
export const BENCH = { d: 0.45, h: 0.3 }, BAND = 5.35;
// the sun (and by night the moon) in the temple's frame: SUN_DIR of the scene turned back by the grid angle
export const LS = new Vector3(0.65, 0.301, 0.697).normalize();

export function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const vn = (x, k) => { const i = Math.floor(x), f = x - i, h = (n) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return h(i) * (1 - u) + h(i + 1) * u; };

// ---- the courses: one set for the whole temple, so the gables' steps and the vault's springing fall on course lines
const R0 = mulberry(4471);
export const COURSES = []; for (let y = 0; y < 13; ) { const h = 0.47 + (R0() - 0.5) * 0.1; COURSES.push([y, h]); y += h; }
const nearest = (y) => { let k = 0; for (let j = 0; j < COURSES.length; j++) if (Math.abs(COURSES[j][0] - y) < Math.abs(COURSES[k][0] - y)) k = j; return k; };
export const kSH = nearest(7.2);
export const SH = COURSES[kSH][0];
// the corridor in the wall: floor on the doors' sill line, walls to the vault's springing on a course line, a
// semicircular barrel vault
const kSP = nearest(2.85);
export const CORR = { a: IN + 1.0, b: OUT - 1.1, floor: DOOR.y, spring: COURSES[kSP][0], r: 0.55 };
CORR.mid = (CORR.a + CORR.b) / 2; CORR.crown = CORR.spring + CORR.r;
// the stair corridor (f266: at right angles to the SE side, a little NE of its centre, towards the cruciform hall;
// f038, f111: open to the sky between ashlar walls, vaulted where it passes under the outer skin): 13 risers from the
// corridor's floor to the walk
export const STAIR = { x: 2.6, w: 1.15, n: 13, run: 0.3, vault: OUT + 0.9 };
STAIR.rise = (TER - CORR.floor) / STAIR.n; STAIR.z0 = OUT + 0.25; STAIR.z1 = STAIR.z0 + STAIR.n * STAIR.run;

// the gable (b081, door as scale: 5 courses over the shoulder, the top ~5-5.7 m wide; f272, b066: the base about two
// thirds of the wall, not all of it; b009: from outside, beyond the rubble the shoulder shows little of the inner steps)
export const GSTEPS = 5, GSTEP = 0.55, GW0 = 2.5 + (GSTEPS - 1) * GSTEP;
export const gableTop = (u) => { let y = SH; for (let j = 0; j < GSTEPS; j++) if (Math.abs(u) <= GW0 - j * GSTEP) y = COURSES[kSH + j][0] + COURSES[kSH + j][1]; return y; };
export const GTOP = gableTop(0);
export const RPEAK = 1.15, RUB1 = 3.1;   // the rubble neck's peak, the end of the rubble towards the S corner

// the plan in one state: each wall's top along its own length (u along z for the NE/SW walls, along x for the NW/SE
// walls; swIn and the others the court face, sw and nwOut the outer face where it differs), the top of the cores
export function plan(era) {
  const complete = era === 'complete';
  if (complete) {
    // whole: the shoulder level all round, a stepped gable in the middle of the SW and NE walls, inside and out,
    // each carrying a double-bull capital (Livius: two walls)
    const g = (u) => (Math.abs(u) <= GW0 ? gableTop(u) : SH);
    const WALLS = { ne: g, swIn: g, sw: g, se: () => SH, nw: () => SH, nwOut: () => SH };
    const topAt = (side, u) => WALLS[['ne', 'sw', 'se', 'nw'][side]](u) - 0.2;
    return { era: 'complete', complete, WALLS, topAt, wallTopAt: wallTopAtOf(WALLS), rubbleTop: null };
  }
  // the shoulder, broken in places: slow dips of up to ~1.4 m, a course or two missing here and there (b024, f340);
  // from inside the edges ragged (f272)
  const brokenTop = (u, k) => { const d = Math.max(0, vn(u * 0.22 + 3, k) - 0.58) * 4.2 + (vn(u * 1.3, k + 7) > 0.8 ? 0.5 : 0); return SH - d; };
  // the SW gable's broken SE half: the facing gone down to the shoulder, a narrow neck of mortared rubble rising
  // ~1 m over the gable's top step just beside it with the block perched on it, then falling steeply (b009, b044)
  const rubbleTop = (u) => { const t = Math.min(1, Math.max(0, (u - 1.75) / 1.25)), rise = Math.max(0, 1 - Math.abs(u - RPEAK) / 0.7);
    const y = SH - 0.2 + (GTOP - SH + 0.2) * (1 - Math.pow(t, 1.2)) + 0.75 * rise * rise * (3 - 2 * rise) + (vn(u * 2.1, 9) - 0.5) * 0.3;
    return y; };
  // NW of the gable the outer face is broken down in the gable's own steps, a course per step, to three courses over
  // the walk, and stays low to the W corner (b044, f203, f188, b009); the NW face's outer end rises back from there.
  // At the S corner (SW face meets SE face) the corner block stands a course proud of the top (b009, right of the gable)
  const LOWK = COURSES.findIndex(([y0]) => y0 > TER + 1.3);
  const stepDown = (d) => { const k = Math.max(LOWK, kSH - 1 - Math.floor(d / GSTEP)); return COURSES[k][0] + COURSES[k][1]; };
  const WALLS = {
    ne: (u) => brokenTop(u, 1),
    swIn: (u) => (Math.abs(u) <= GW0 ? gableTop(u) : brokenTop(u, 2)),
    sw: (u) => (u > OUT - 0.8 ? SH + COURSES[kSH][1] : u > 0.3 && u < GW0 ? SH : Math.abs(u) <= GW0 ? gableTop(u) : u < -GW0 ? Math.min(brokenTop(u, 2), stepDown(-GW0 - u)) : brokenTop(u, 2)),
    se: (u) => (u < -OUT + 0.8 ? SH + COURSES[kSH][1] : brokenTop(u, 3)),
    nw: (u) => brokenTop(u, 4),
    nwOut: (u) => Math.min(brokenTop(u, 4), u < -IN + 1 ? stepDown(Math.max(0, 3.6 - (u + IN + WT))) : 99),
  };
  const topAt = (side, u, across) => {
    if (side === 1 && u > 0.3 && u < RUB1) return Math.max(SH, rubbleTop(u)) - 0.04;
    if (side === 1) return (across > IN + WT * 0.45 ? Math.min(WALLS.swIn(u), WALLS.sw(u)) : WALLS.swIn(u)) - 0.2;
    if (side === 3) return (across > IN + WT * 0.45 ? Math.min(WALLS.nw(u), WALLS.nwOut(u)) : WALLS.nw(u)) - 0.2;
    return WALLS[['ne', 'sw', 'se', 'nw'][side]](u) - 0.2;
  };
  return { era: 'today', complete, WALLS, topAt, wallTopAt: wallTopAtOf(WALLS), rubbleTop };
}

function wallTopAtOf(W) {
  return (x, z) => { if (x >= IN - 0.01) return W.ne(z); if (x <= -IN + 0.01) return W.swIn(z); if (z >= IN - 0.01) return W.se(x); return W.nw(x); };
}

// the court walls' shade on the court's floor and faces (the temple is beyond the sun's shadow map, so it is baked)
export function sunShadeOf(P) {
  return (p) => {
    if (Math.abs(p.x) > IN + 0.05 || Math.abs(p.z) > IN + 0.05) return 1;
    const tx = LS.x > 0 ? (IN - p.x) / LS.x : (-IN - p.x) / LS.x, tz = LS.z > 0 ? (IN - p.z) / LS.z : (-IN - p.z) / LS.z;
    const t = Math.max(0, Math.min(tx, tz)); const x = p.x + LS.x * t, z = p.z + LS.z * t, y = p.y + LS.y * t;
    if (t < 0.02) return 1;
    return y < P.wallTopAt(x, z) - 0.05 ? 0.6 : 1;
  };
}

// light in the corridor: from the four court doors and the stair's door, falling off along the passage (b081: dark
// between the openings, a bright floor at each)
const OPEN = [[CORR.mid, 0], [-CORR.mid, 0], [0, CORR.mid], [0, -CORR.mid], [STAIR.x, CORR.mid]];
export function corrLight(p) {
  let d = 1e9; for (const [x, z] of OPEN) d = Math.min(d, Math.hypot(p.x - x, p.z - z));
  // (pass 5: seen through a court door the far wall reads near black, f272, b088, f104: the light falls off fast)
  return 0.014 + 0.085 * Math.exp(-d / 0.8) * (1 - Math.max(0, p.y - 1.5) * 0.15);
}
