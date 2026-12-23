// Buffers for the 3D map: triangles and lines gathered part by part into one mesh, so a whole floor is one draw call.
// Every vertex knows its part (aPart: the area's index, for the pointer) and aH: its height over the thing's foot
// (walls darken toward it), or -1 for flat ground (it takes the baked contact shade), or -2 for water.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { tint, fillOf } from './colours.js';

export function buffer(line = false) {
  const P = [], N = [], T = [], H = [], runs = [];
  let part = -1, role = 'building', fill = null, k = 1, from = 0;
  const end = () => { const n = P.length / 3; if (n > from) runs.push({ from, to: n, role, fill, k, part }); from = n; };
  const B = {
    get empty() { return !P.length; }, get count() { return P.length / 3; },
    pen(p, r, f = null, shade = 1) { end(); part = p; role = r; fill = f; k = shade; return B; },
    v(x, y, z, nx, ny, nz, h) { P.push(x, y, z); if (!line) { N.push(nx, ny, nz); H.push(h); } T.push(part); return B; },
    line(a, b) { P.push(...a, ...b); T.push(part, part); return B; },
    tri(a, b, c, h = [0, 0, 0]) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      B.v(...a, x, y, z, h[0]); B.v(...b, x, y, z, h[1]); B.v(...c, x, y, z, h[2]); return B;
    },
    quad(a, b, c, d, h = [0, 0, 0, 0]) { B.tri(a, b, c, [h[0], h[1], h[2]]); B.tri(a, c, d, [h[0], h[2], h[3]]); return B; },
    make() {
      end(); const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('aPart', new Float32BufferAttribute(T, 1));
      if (!line) { g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('aH', new Float32BufferAttribute(H, 1)); }
      g.computeBoundingSphere(); g.userData.runs = runs; return g;
    },
  };
  return B;
}

// give a mesh its colours for a theme (its triangles or lines were tagged with a role, and perhaps an own fill)
export function paint(g, theme, shell = null) {   // shell: the parts of which only the shell is built, half-toned
  const C = g.attributes.color, c = C.array;
  for (const r of g.userData.runs) { let q = r.fill ? fillOf(theme, r.fill) : tint(theme, r.role); if (shell?.has(r.part)) q = q.clone().lerp(tint(theme, 'none'), 0.5); for (let i = r.from * 3; i < r.to * 3; i += 3) { c[i] = q.r * r.k; c[i + 1] = q.g * r.k; c[i + 2] = q.b * r.k; } }
  C.needsUpdate = true;
}
