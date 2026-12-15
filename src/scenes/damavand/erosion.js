// Droplet erosion on a raster of the foothills, run once at start-up: thousands of raindrops roll downhill, pick up
// soil on steep runs and drop it where they slow, carving branching gullies and laying scree fans at their feet, so
// the hills read as weathered rock instead of noise lumps. Returns the height change, sampled bilinearly.
import { rng } from '../../tex.js';

export function erode(heightAt, { x0, z0, cell, nx, nz, drops = 26000, seed = 7 }) {
  const H = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = heightAt(x0 + i * cell, z0 + j * cell);
  const H0 = H.slice();
  const r = rng(seed);
  const inertia = 0.1, capK = 3, minCap = 0.02, depK = 0.3, eroK = 0.25, evap = 0.03, grav = 6, life = 48;
  const grad = (px, pz) => {
    const ix = Math.floor(px), iz = Math.floor(pz), u = px - ix, v = pz - iz, k = iz * nx + ix;
    const a = H[k], b = H[k + 1], c = H[k + nx], d = H[k + nx + 1];
    return [(b - a) * (1 - v) + (d - c) * v, (c - a) * (1 - u) + (d - b) * u, a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v];
  };
  for (let n = 0; n < drops; n++) {
    let px = 1 + r() * (nx - 3), pz = 1 + r() * (nz - 3), dx = 0, dz = 0, sp = 1, w = 1, sed = 0;
    for (let s = 0; s < life; s++) {
      const ix = Math.floor(px), iz = Math.floor(pz), u = px - ix, v = pz - iz, k = iz * nx + ix;
      const [gx, gz, h] = grad(px, pz);
      dx = dx * inertia - gx * (1 - inertia); dz = dz * inertia - gz * (1 - inertia);
      const l = Math.hypot(dx, dz); if (l < 1e-6) break;
      dx /= l; dz /= l; px += dx; pz += dz;
      if (px < 1 || pz < 1 || px >= nx - 2 || pz >= nz - 2) break;
      const dh = grad(px, pz)[2] - h;
      const cap = Math.max(-dh * sp * w * capK, minCap);
      if (sed > cap || dh > 0) {
        const amt = dh > 0 ? Math.min(dh, sed) : (sed - cap) * depK;
        sed -= amt;
        H[k] += amt * (1 - u) * (1 - v); H[k + 1] += amt * u * (1 - v); H[k + nx] += amt * (1 - u) * v; H[k + nx + 1] += amt * u * v;
      } else {
        const amt = Math.min((cap - sed) * eroK, -dh);
        // take from a 2x2 footprint plus its ring, so gullies are a few cells wide and smooth
        for (let oz = -1; oz <= 2; oz++) for (let ox = -1; ox <= 2; ox++) {
          const wgt = (ox === 0 || ox === 1) && (oz === 0 || oz === 1) ? 0.18 : 0.0233;
          H[k + oz * nx + ox] -= amt * wgt;
        }
        sed += amt;
      }
      sp = Math.sqrt(Math.max(0, sp * sp - dh * grav)); w *= 1 - evap;
    }
  }
  const D = new Float32Array(nx * nz);
  for (let i = 0; i < D.length; i++) D[i] = H[i] - H0[i];
  // light blur so single-cell pits don't show as spikes
  const B = D.slice();
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i;
    B[k] = D[k] * 0.4 + (D[k - 1] + D[k + 1] + D[k - nx] + D[k + nx]) * 0.15;
  }
  return (x, z) => {
    const fx = (x - x0) / cell, fz = (z - z0) / cell;
    if (fx < 0 || fz < 0 || fx >= nx - 1 || fz >= nz - 1) return 0;
    const ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, k = iz * nx + ix;
    return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + nx] * (1 - u) + B[k + nx + 1] * u) * v;
  };
}
