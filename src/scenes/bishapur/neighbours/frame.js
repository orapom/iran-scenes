// Small helpers of the palace's neighbours, apart from their plans so that every plan can use them: curves, and a frame on the ground.
export const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const along = (pts, u) => { if (u <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + (q - p) * (u - a) / (b - a); } return pts[pts.length - 1][1]; };
// a frame on the ground: origin, the way of its first axis (unit x, z); the second axis lies 90 degrees clockwise of it (seen from above, north up)
export const frame = (O, a) => { const l = Math.hypot(...a), c = a[0] / l, s = a[1] / l; return { O, c, s, at: (u, v) => [O[0] + c * u - s * v, O[1] + s * u + c * v], to: (x, z) => [(x - O[0]) * c + (z - O[1]) * s, -(x - O[0]) * s + (z - O[1]) * c] }; };
