// Seeded chance and noise, with nothing of three.js: what a worker needs to draw a sheet (src/beside.js) without fetching the engine.
// (src/tex.js gives them on, as ever.)
export function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Value noise on a lattice that wraps every `period` cells (so textures tile), smooth-stepped. The dearest sum of nearly every scene's build: the four corners are
// found with one remainder each way (it was sixteen), which gives the same bits in 40 % of the time.
export function noise2(seed, period = 256) {
  const r = rng(seed), v = new Float32Array(period * period), p = period;
  for (let i = 0; i < v.length; i++) v[i] = r();
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    let i = xi % p, j = yi % p; if (i < 0) i += p; if (j < 0) j += p;
    const i1 = i + 1 === p ? 0 : i + 1, r0 = j * p, r1 = j + 1 === p ? 0 : r0 + p;
    const a = v[r0 + i], b = v[r0 + i1], c = v[r1 + i], d = v[r1 + i1];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
export function fbm(n, x, y, oct = 5, lac = 2, gain = 0.5) {
  let s = 0, a = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); norm += a; a *= gain; f *= lac; }
  return s / norm;
}
