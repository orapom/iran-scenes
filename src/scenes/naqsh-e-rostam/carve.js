// Rooms cut in the rock (or built of stone), from the inside: flat walls and floors with openings, curved surfaces,
// lids; then the light that comes in at the door worked out once per vertex. Local frame: x along the facade, y up from
// the door's sill, z out of the rock (the rooms lie at negative z).
import { BufferGeometry, Float32BufferAttribute, ExtrudeGeometry, Shape, Matrix4, Euler, Vector3, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise2, fbm } from '../../tex.js';
import { run, sm, hex, mix3, clamp } from './util.js';

const nA = noise2(8601, 64), nB = noise2(8602, 128);
const C = { stone: hex(0xb9aa95), warm: hex(0xa58d73), smoke: hex(0x37322e), lime: hex(0xe2d9c8), dust: hex(0xcdb999) };

// the floors alone (what faces up), unseen: the ground for explore mode, which looks at it from straight above
export function floorsOf(g) {
  const P = g.attributes.position.array, N = g.attributes.normal, o = [];
  for (let i = 0; i < N.count; i += 3) if (N.getY(i) > 0.7) for (let k = i * 3; k < i * 3 + 9; k++) o.push(P[k]);
  const f = new BufferGeometry(); f.setAttribute('position', new Float32BufferAttribute(o, 3)); return unseen(f);
}
export function unseen(g) { const m = new Mesh(g, new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.userData.noCollide = true; return m; }

export function carving() {
  const G = [];
  const add = (P, I) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); G.push(g); return g; };
  return {
    G,
    // a flat W x H piece from o along eu and ev (unit vectors), its openings [u0, v0, u1, v1] left out
    plane(o, eu, ev, W, H, holes = [], step = 0.3) {
      const cut = (n, a, b) => run([...new Set([0, ...holes.flatMap((h) => [h[a], h[b]]).filter((q) => q > 0.001 && q < n - 0.001), n])].sort((p, q) => p - q), step);
      const us = cut(W, 0, 2), vs = cut(H, 1, 3), P = [], I = [], nu = us.length;
      for (const v of vs) for (const u of us) P.push(o[0] + eu[0] * u + ev[0] * v, o[1] + eu[1] * u + ev[1] * v, o[2] + eu[2] * u + ev[2] * v);
      for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < nu - 1; i++) {
        const u = (us[i] + us[i + 1]) / 2, v = (vs[j] + vs[j + 1]) / 2; if (holes.some((h) => u > h[0] && u < h[2] && v > h[1] && v < h[3])) continue;
        const a = j * nu + i; I.push(a, a + 1, a + nu + 1, a, a + nu + 1, a + nu);
      }
      return add(P, I);
    },
    // any surface f(u, v), u and v 0..1
    surf(f, nu, nv) { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } return add(P, I); },
    // a pit sunk in a floor: walls and bottom
    cist(x0, x1, z0, z1, y, d) { const w = x1 - x0, l = z1 - z0; this.plane([x0, y - d, z0], [1, 0, 0], [0, 1, 0], w, d); this.plane([x1, y - d, z1], [-1, 0, 0], [0, 1, 0], w, d); this.plane([x0, y - d, z1], [0, 0, -1], [0, 1, 0], l, d); this.plane([x1, y - d, z0], [0, 0, 1], [0, 1, 0], l, d); this.plane([x0, y - d, z1], [1, 0, 0], [0, 0, -1], w, l); },
    // a lid len long and wid wide with a low gable or a rounded back; at p, turned by rot [x, y, z]
    lid(len, wid, p, rot = [0, 0, 0], round = false) {
      const s = new Shape(), h = wid / 2; s.moveTo(-h, 0); s.lineTo(h, 0); s.lineTo(h, 0.17); if (round) for (let i = 1; i < 10; i++) { const a = i / 10 * Math.PI; s.lineTo(Math.cos(a) * h, 0.17 + Math.sin(a) * 0.24); } else s.lineTo(0, 0.38); s.lineTo(-h, 0.17); s.closePath();
      const g = new ExtrudeGeometry(s, { depth: len, bevelEnabled: false, steps: 8 }); g.translate(0, 0, -len / 2); g.rotateY(Math.PI / 2); g.deleteAttribute('uv');
      g.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler(...rot))); g.translate(...p); G.push(g); return g;
    },
    // merge, colour and light: lights = [{ p: [x, y, z], k, dir: [x, y, z] | null, see(x, y, z) }], amb the least light
    finish(lights, amb = 0.12, smoke = 0.6) {
      const g = mergeGeometries(G.map((q) => (q.index ? q.toNonIndexed() : q))), P = g.attributes.position, N = g.attributes.normal, n = P.count, Co = new Float32Array(n * 3), Li = new Float32Array(n * 3), p = new Vector3(), nn = new Vector3();
      for (let i = 0; i < n; i++) {
        p.fromBufferAttribute(P, i); nn.fromBufferAttribute(N, i); const h = p.x + p.z, wall = 1 - Math.abs(nn.y);
        let c = mix3(C.stone, C.warm, sm(0.4, 0.7, fbm(nA, h * 0.5, p.y * 0.4, 3)) * 0.6);
        c = mix3(c, C.smoke, clamp(sm(0.36, 0.66, fbm(nA, h * 0.35 + 9, p.y * 0.3 + p.z * 0.2, 3)) * smoke * (nn.y > 0.5 ? 0.25 : 0.6 + 0.4 * sm(0.5, 3, p.y)), 0, 0.85));
        c = mix3(c, C.lime, sm(0.58, 0.72, fbm(nB, h * 2.6, p.y * 0.12, 3)) * 0.55 * wall);        // lime washed down the walls
        if (nn.y > 0.7) c = mix3(c, C.dust, 0.5);
        const t = 0.9 + (fbm(nB, h * 1.7, p.y * 1.7, 2) - 0.5) * 0.3; Co[i * 3] = c[0] * t; Co[i * 3 + 1] = c[1] * t; Co[i * 3 + 2] = c[2] * t;
        let r = amb, gr = amb * 0.95, b = amb * 0.9;
        for (const l of lights) {
          const dx = l.p[0] - p.x, dy = l.p[1] - p.y, dz = l.p[2] - p.z, d = Math.hypot(dx, dy, dz) || 1e-3, w = l.c || [1, 0.97, 0.9];
          const beam = l.dir ? Math.max(0.05, -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d) : 1, k = l.k * beam * (0.22 + 0.78 * Math.max(0, (dx * nn.x + dy * nn.y + dz * nn.z) / d)) / (1 + d * d * 0.22) * (l.see ? l.see(p.x, p.y, p.z) : 1);
          r += w[0] * k; gr += w[1] * k; b += w[2] * k;
        }
        Li[i * 3] = r; Li[i * 3 + 1] = gr; Li[i * 3 + 2] = b;
      }
      g.setAttribute('color', new Float32BufferAttribute(Co, 3)); g.setAttribute('inL', new Float32BufferAttribute(Li, 3)); g.setAttribute('nightL', new Float32BufferAttribute(new Float32Array(n * 3), 3));
      return g;
    },
  };
}
