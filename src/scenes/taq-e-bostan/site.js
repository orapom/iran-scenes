// The site's measured frame, shared by every part: metres, x along the cliff to the right, y up, z toward the pond; the
// walk is y = 0, the rock bench the iwans stand on is y = YB, the big iwan's front is the plane z = 0 with its axis at
// x = 0. The camera looks north-east (bearing 41°, from the plan of the iwans in OpenStreetMap: the front runs 25-28° off a grid at 16°).
export const YB = 1.5;
export const HEADING = 41;
export const SITE = {
  big: { x: 0, w: 11.9, h: 10.6, ow: 7.7, spring: 4.95, dado: 4.32, merlonH: 1.55, depth: 7.6, z: 0 },
  small: { x: 9.9, ow: 5.9, spring: 2.45, dado: 2.3, depth: 3.8, z: 0.85 },
  panel: { x: 26, w: 5.0, h: 4.6, y: 1.5, z: 1.25 },
  bench: { x0: -8.9, x1: 19, z: 3.0 },
  channel: { x0: -21, x1: 40, z0: 2.9, z1: 7.0, water: -0.42 },
  walk: { z0: 7.6, z1: 15.8 },
  pond: { x0: -62, x1: 88, z0: 19, z1: 79.5, water: -0.42 },
};
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lin = (c) => Math.pow(c, 2.2);
export const hex = (h) => [lin(((h >> 16) & 255) / 255), lin(((h >> 8) & 255) / 255), lin((h & 255) / 255)];
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// the bench's height along x: level before the iwans, running down as broken rock past the small iwan (it is how one
// climbs up from the strip before the relief panel)
export const benchY = (x) => YB + (0.05 - YB) * sm(14.2, 19, x);
// an arched opening (axis cx, width ow, springing height above the bench): how far (x, y) lies inside it (< 0 outside),
// and the nearest point of its outline
export const arch = ({ x: cx, ow, spring }) => {
  const r = ow / 2, ys = YB + spring;
  const depth = (x, y) => (y < ys ? r - Math.abs(x - cx) : r - Math.hypot(x - cx, y - ys));
  const edge = (x, y) => { const d = x - cx; if (y < ys) return [cx + Math.sign(d || 1) * r, y]; const l = Math.hypot(d, y - ys) || 1; return [cx + d / l * r, ys + (y - ys) / l * r]; };
  return { depth, edge, r, ys, top: ys + r };
};
