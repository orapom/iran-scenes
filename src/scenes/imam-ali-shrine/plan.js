// The shrine's plan in the scene's frame: every measured size the parts are built from, in one place.
// Frame: metres; +x east, +y up, -z north; the origin at the centre of the tomb chamber (rawda) on the courtyard floor
// (datum: the courtyard paving, y = 0). The axes are the shrine's own: its courtyard runs 1.6 degrees anticlockwise of
// the compass (TURN), which the scene gives to the sky instead of turning every wall.
// Where the numbers come from (grades and working in PLAN.md): the CAD first-floor plan and east section p01 (scaled
// by the courtyard's 83 m; the section then gives the iwan 8.2 x 13.7 m, exactly the shrine's own figure, so its
// heights hold), the tomb chamber drawing p02, and the level photos a08 and b10 with their cameras solved.
export const TURN = 1.6 * Math.PI / 180;

// the courtyard (sahn): inner faces of the two-storey arcades (p01: 75.7 x 83 m; TM 77.75 x 83)
export const COURT = { x0: -24.7, x1: 51.0, z0: -41.7, z1: 41.3 };
export const WALL_H = 12.3;                        // p01 section (12.4), a08: not the 17 m often quoted
export const ARC_D = 8.4;                          // depth of the arcade building: iwan, wall, room (p01)

// the arcade's elevation (p01 section, a08, n13)
export const ARC = {
  pitch: { n: 5.25, s: 5.25, e: 5.3, w: 5.15 },
  dado: 1.0,
  low: { w: 3.8, spring: 3.3, apex: 4.95, d: 2.3 },
  band: [5.35, 5.95],                              // the tile strip between the storeys
  up: { w: 3.8, spring: 8.5, apex: 10.15, d: 2.3, sill: 5.95 },
  frieze: [10.85, 11.75],                          // the upper border (suras, text unconfirmed: a plain band)
  top: WALL_H,
};

// the shrine block round the tomb chamber (p01): its north, south and east outer faces; al-Ra's mosque on the west
export const BLOCK = { x0: -16.7, x1: 17.8, z0: -20.7, z1: 20.7, h: 12.2 };
export const RAWDA = { half: 6.5, outer: 9.94, h: 12.0, axisW: 5.0, recess: 1.75 };   // p02: 19.88 x 19.72 outside, 6.5 inside
export const RIWAQ = { x0: -13.4, x1: 15.1, z0: -15.5, z1: 15.2, h: 9.4 };            // p01: 28.5 x 30.7 (HAYD 30 x 31)
// the gold front: the tiled wings' face at BLOCK.x1, the gold mass between the minarets standing 4.9 m before it
export const FRONT = { x: 22.7, back: 18.1, gold: 10.0, h: 12.2, mid: 6.8, midH: 15.6, zHalf: 20.7 };
export const IWAN = { w: 8.2, apex: 13.7, spring: 10.2, pow: 1.85, hood: 7.5, tiers: 9, depth: 4.6 };   // A: 8.20 x 13.7 m
// the platform before the iwan, 33 m long inside the side halls (A), its wall 0.9 m and silver railing 0.75 m (B)
export const PLATFORM = { x0: 17.8, x1: 30.5, z0: -20.7, z1: 20.7, h: 1.0, wall: 0.55, rail: 0.75 };
// the tiled halls on the platform's north and south ends (p01, a07, n13): x to the platform's edge, 4.8 m high
export const SIDE = { x0: 17.8, x1: 30.5, in: 15.2, out: 20.7, h: 4.6 };

// minarets (A: 2.5-2.75 m across, one balcony; heights from p01 and b10, 29.6 m to the top as the official tour says)
export const MINARET = { x: 22.4, z: 11.85, r: 1.36, foot: 2.4, band: [17.0, 18.35], corbel: 19.75, panel: 21.3, open: 22.4, flange: 22.85, upper: 26.0, cap: 28.0, top: 29.7, rUp: 1.04, rGal: 2.0 };

// the dome (A: 16.6 m across; 18.15 m from the foot of its blue band to the finial's top; profile traced from b10)
export const DOME = { rMax: 8.3, drumR: 8.12, drum: [11.6, 14.5], band: [14.5, 15.96], base: 15.96, tip: 28.11, top: 32.65, windows: 12, win: { w: 2.1, sill: 11.9, h: 2.45 } };
// inside (p02): the drum from 11.61 m, windows 3.5 m high, the inner dome closing at 23.5 m, 13 m across
export const INNER = { ring: 11.61, drumTop: 15.1, top: 23.5, r: 6.5 };
export const ZARIH = { x: 6.35, z: 5.10, h: 4.0 };       // B: 6.35 long (east-west, p01) x 5.10 x 4 m high

// al-Ra's mosque on 24 columns, 6 rows of 4 (p01, TM)
export const MOSQUE = { x0: -44.2, x1: -16.7, z0: -20.0, z1: 20.0, h: 12.0 };

// the gates (p01): the great iwans in the middle of the south and north sides stand on the shrine's own axis
export const GATES = {
  saa: { side: 'e', at: -0.3, w: 7.4, h: 13.0, open: 5.0, apex: 10.6, door: [3.6, 4.6] },
  muslim: { side: 'e', at: -8.4, w: 5.2, open: 3.3, door: [3.3, 4.0], portal: 4.4 },   // its street portal is narrow, a tiled frame in the brick (c15)
  ulama: { side: 'n', at: 0.2, w: 7.6, h: 12.9, open: 5.2, apex: 10.6, door: [3.0, 4.2], closed: true },
  tusi: { side: 'n', at: 12.2, w: 5.4, open: 3.3, door: [3.3, 4.0], hall: 18.5 },
  qibla: { side: 's', at: 0.2, w: 7.6, h: 12.9, open: 5.2, apex: 10.6, door: [3.48, 4.3] },
  faraj: { side: 'w', at: 33.3, w: 5.1, open: 3.2, door: [3.2, 4.3] },
};
// the clock tower over Bab al-Sa'a: 14 m above the second storey (B), its stages traced from b10
// 5 m of shaft show under the gallery on b10 (scaled by the tower's 4.1 m sides), so the 14 m are read to the dome's top, not the finial's
export const CLOCK = { w: 4.1, shaft: [12.3, 17.6], balcony: 17.6, faces: [17.8, 20.7], cornice: 21.7, lantern: [21.8, 23.8], dome: 26.2, top: 28.5 };

// the northern halls on p01 (north-halls.js): x0, x1 and z0, z1
export const HALLS = {
  domed: { x: [-9.4, 9.1], z: [-62.0, COURT.z0 - 2.95], fa: 'تالار گنبددار شمالی', en: 'Domed northern hall' },
  west: { x: [-42.7, -25.6], z: [-66.8, COURT.z0 - ARC_D - 0.4], fa: 'تالار ستون‌دار شمال‌غربی', en: 'North-western hall of columns' },
  link: { x: [-25.0, -10.0], z: [-60.6, -57.6], fa: 'راهرو', en: 'Corridor' },
  passage: { x: [GATES.tusi.at - 1.9, GATES.tusi.at + 1.9], z: [-68.58, COURT.z0 - ARC_D], fa: 'دالان باب الطوسی', en: 'Passage of Bab al-Tusi' },
  plain: { x: [15.6, 28.5], z: [-66.0, COURT.z0 - ARC_D - 0.4], fa: 'تالار شمالی', en: 'Northern hall' },
  east: { x: [30.7, 54.0], z: [-66.8, COURT.z0 - ARC_D - 0.4], fa: 'تالار ستون‌دار شمال‌شرقی', en: 'North-eastern hall of columns' },
};
// Sahn Fatimah as read off the aerial b07 (sahn-fatimah.js): outline, terrace court, sunken court, levels
export const SF = { x0: -285, x1: -92, z: 71, court: 41, pool: 17, front: -97, terrace: 6.5, top: 12.9, wing: 18.8, floor: 0.6 };

// the bays of each side, in the side's own run (metres from its start), skipping the great gates
export function sideBays(side) {
  const c = COURT, L = side === 'n' || side === 's' ? c.x1 - c.x0 : c.z1 - c.z0, p = ARC.pitch[side], out = [];
  const run = (a, b, n = Math.max(1, Math.round((b - a) / p))) => { const q = (b - a) / n; for (let i = 0; i < n; i++) out.push({ c: a + (i + 0.5) * q, w: q }); };
  if (side === 'w') {   // four bays north and four south of the shrine and al-Ra's mosque
    run(0, c.z1 - BLOCK.z1, 4); run(c.z1 - BLOCK.z0, L, 4);
    return out;
  }
  const cuts = Object.values(GATES).filter((g) => g.side === side && g.w > 6).map((g) => { const m = gateRun(g); return [m - g.w / 2, m + g.w / 2]; }).sort((a, b) => a[0] - b[0]);
  let x = 0;
  for (const [g0, g1] of [...cuts, [L, L]]) { if (g0 - x > 2) run(x, g0); x = g1; }
  return out;
}
// side frames: origin of the side's run, its direction along the run, and its inward normal (into the courtyard)
export function sideFrame(side) {
  const c = COURT;
  switch (side) {
    case 'n': return { o: [c.x0, c.z0], t: [1, 0], n: [0, 1] };
    case 's': return { o: [c.x1, c.z1], t: [-1, 0], n: [0, -1] };
    case 'e': return { o: [c.x1, c.z0], t: [0, 1], n: [-1, 0] };
    default: return { o: [c.x0, c.z1], t: [0, -1], n: [1, 0] };
  }
}
// a gate's run position (metres along its side's run) from its `at` (x for n/s, z for e/w)
export function gateRun(g) {
  const c = COURT;
  if (g.side === 'n') return g.at - c.x0;
  if (g.side === 's') return c.x1 - g.at;
  if (g.side === 'e') return g.at - c.z0;
  return c.z1 - g.at;
}

// the camera of the opening view: the standpoint of a08 as solved (x 51, y 23, dead on the axis), so that the drum's windows
// and the blue band stand clear over the iwan's block as in the photo; the lens a little narrower than its 80 degrees
export const VIEW = { pos: [50.8, 23.0, 0], look: [0, 11.2, 0], fov: 66 };
