// The rhythm of the three wing fronts (west, north, south) from the conservation study's Figure 4 plan (12.67 px/m along
// the court, 12.43 px/m across) with openings and piers measured on r0110 and r0479. Shared by the Sculta generator and
// the runtime parts. `u` runs along the face from the talar's middle, as in parts/ranges.js. From each talar outwards a
// narrow door bay alternates with a wide window bay; past the last bay the wall goes on blind to the corner.
export const FLOOR = 1.1;                     // the talar and room floors above the court (r0479, r0112)
export const DOOR = { w: 2.9, spring: 5.35, rise: 1.65, cell: 4.0 };
export const WIDE = { w: 4.2, spring: 5.05, rise: 2.25, cell: 5.3 };
export const LINTEL = 7.93;                    // underside of the talar lintel
// Inside a talar, back from the court face: where the side walls start, the front of the back wall, the side doors.
export const TALAR = { front: .3, back: 5.095, door: [3.05, 4.35] };

// talar: half its opening; alcove: half the shahneshin's width; column: half the column spacing; first: middle of the first door bay; pitch: bay to bay
const range = (talar, alcove, column, first, pitch, L, plus, minus, glass) => {
  const k = pitch / 4.65, bays = [], blind = [], end = {};
  for (const [s, n] of [[1, plus], [-1, minus]]) {
    for (let j = 0; j < n; j++) {
      const kind = j % 2 ? 'wide' : 'door', half = (j % 2 ? WIDE : DOOR).cell / 2 * k, u = first + j * pitch;
      bays.push({ u: s * u, s, j, kind, k, half, sash: j === glass ? 'glass' : 'lattice' });
      end[s] = u + half;
    }
    // blind bays keep the rhythm to the corner
    const room = L - end[s], kinds = room > 11 ? ['door', 'wide', 'door'] : room > 7 ? ['wide', 'door'] : ['door'];
    const f = room / kinds.reduce((a, t) => a + (t === 'wide' ? WIDE : DOOR).cell, 0);
    let at = end[s];
    for (const kind of kinds) { const h = (kind === 'wide' ? WIDE : DOOR).cell / 2 * f; blind.push({ u: s * (at + h), s, kind, k: f, half: h }); at += 2 * h; }
  }
  return { talar, alcove, column, L, k, bays, blind, end };
};
export const WINGS = {
  north: range(4.65, 1.89, 2.35, 6.95, 4.67, 46.8, 6, 6, 5),
  south: range(4.65, 1.89, 2.35, 6.95, 4.67, 46.8, 6, 6, 5),
  west: range(5.1, 2.14, 2.8, 7.4, 4.45, 36.4, 5, 6, -1),
};

// The corners of the plan (Fig. 4). Beyond the last wide room each wing goes on as a plain hall behind the blind bays;
// `door`: which blind bay opens to the court; `e`, `l`: the openings [width, height] in the wall toward the last room
// and in the wall toward the corner (null: closed).
export const HALLS = {
  north: { '-1': { door: 2, e: null, l: [2.4, 3.4] }, 1: { door: 1, e: null, l: [1.24, 2.2] } },
  south: { '-1': { door: 1, e: null, l: [1.24, 2.2] }, 1: { door: -1, e: [1.24, 2.2], l: [1.24, 2.2] } },
  west: { 1: { door: -1, e: null, l: [2.4, 3.4] }, '-1': { door: -1, e: [1.24, 2.2], l: null } },
};
for (const [k, w] of Object.entries(WINGS)) for (const s of [1, -1]) { const b = w.blind.filter((q) => q.s === s)[HALLS[k][s].door]; if (b) b.open = true; }
// The east range keeps the same rhythm of blind bays, starting from a wide one round the inner gate (r0101, r0328);
// the last bay on the south (+u) side holds the bath door and is built with the bath.
export const EAST = (() => {
  const k = 36.4 / 34.55, bays = [];
  for (let j = 0; j < 8; j++) for (const s of j ? [1, -1] : [1]) bays.push({ u: s * j * 4.65 * k, s, j, k, kind: j % 2 ? 'door' : 'wide', half: (j % 2 ? DOOR : WIDE).cell / 2 * k });
  return { L: 36.4, k, bays, gate: { half: 1.25, h: 2.75 } };
})();

// height of the arch head above a point x from its middle (the same curve as arch() in sculta/build.mjs)
export function archPoints({ w, spring, rise }, inset = 0, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = w / 2 - inset, h = rise - inset * .8;
    out.push([a * (1 - .95 * t * t - .05 * t), spring + h * (1.45 * t - .45 * t * t)]);
  }
  return out;   // from the springing at +x up to the point
}
export function archY(arch, x, inset = 0) {
  const p = archPoints(arch, inset, 40), a = Math.abs(x);
  for (let i = 1; i < p.length; i++) if (p[i][0] <= a) { const f = (p[i - 1][0] - a) / (p[i - 1][0] - p[i][0]); return p[i - 1][1] + f * (p[i][1] - p[i - 1][1]); }
  return p[p.length - 1][1];
}
