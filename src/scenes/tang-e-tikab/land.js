// The ground that is not rock: the valley floor under the grove and the lawns (from field.js), and round the baked gorge
// the mountain from the elevation model.
import { Group, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial } from 'three';
import { baseHeight, surface, dem, floorY, onLine, polyDist } from './field.js';
import { GRAVEL } from './site.js';
import { YARD_WALL, SQUARE, GARDEN } from './west-plan.js';
import { patch, shared } from './light.js';
import { TRI_GLSL } from './rock-material.js';
import { vn3, smooth } from './noise.js';

export const meta = {
  id: 'tang-e-tikab/land', name: { fa: 'زمین دره و کوه', en: 'Valley floor and mountain' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 1480, d: 1240, h: 420 }, sources: ['places/tang-e-tikab/NOTES.md#plan', 'src/scenes/tang-e-tikab/dem.js'], budget: { tris: 120000 },
};
const BAKE = { x0: -128, x1: 240, z0: -112, z1: 112 };

function sheet(x0, z0, nx, nz, s, height, keep) {
  const P = new Float32Array(nx * nz * 3), R = new Float32Array(nx * nz), I = [], c = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * s, z = z0 + j * s, k = j * nx + i, r = height(x, z); P[k * 3] = x; P[k * 3 + 1] = r[0]; P[k * 3 + 2] = z; R[k] = r[1]; c[k] = keep(x, z, r); }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1; if (!(c[a] || c[b] || c[d] || c[e])) continue; if ((i + j) & 1) I.push(a, d, b, b, d, e); else I.push(a, d, e, a, e, b); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('aRock', new BufferAttribute(R, 1)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function groundMaterial(ctx) {
  shared(ctx);
  return patch(new MeshLambertMaterial({ color: 0xffffff }), {
    key: 'land', fine: true, vHead: 'attribute float aRock; varying float vR; varying vec3 vN;', vert: 'vR = aRock; vN = normal;',
    head: `varying float vR; varying vec3 vN; ${TRI_GLSL} vec4 gD1, gD2; float gR; vec2 gBd;`,
    color: /* glsl */`{
      vec3 n = normalize(vN), w = n * n; w *= w; w /= w.x + w.y + w.z; float a1, a2, dist = length(vViewPosition);
      gD1 = tri(vWP, w, dist > 260.0 ? 0.035 : 0.13, a1); gD2 = tri(vWP, w, dist > 260.0 ? 0.011 : 0.71, a2);
      float p1 = texture2D(uTile, vWP.xz * 0.017).a, p2 = texture2D(uTile, vWP.xz * 0.09 + 0.3).a;
      gR = max(vR, 0.0); float lush = smoothstep(1.2, 1.7, -vR), dry = clamp(-vR, 0.0, 1.0) * (1.0 - lush);
      vec3 grass = mix(vec3(0.085, 0.115, 0.035), vec3(0.19, 0.235, 0.075), a2 * 0.6 + p2 * 0.4), soil = mix(vec3(0.27, 0.205, 0.135), vec3(0.40, 0.32, 0.225), a1);
      vec3 c = mix(grass, soil, smoothstep(0.50, 0.66, p1 * 0.5 + p2 * 0.35 + a1 * 0.2) * (1.0 - 0.85 * lush)); c = mix(c, mix(vec3(0.42, 0.335, 0.225), vec3(0.58, 0.485, 0.35), a1 * 0.5 + p2 * 0.5), smoothstep(0.0, 0.5, dry - 0.35 * smoothstep(0.55, 0.7, p1 * 0.6 + a2 * 0.4))); c *= mix(0.86, 1.08, gD2.w);
      if (dist < 34.0) { float gb = texture2D(uTile, vWP.xz * 2.3).b; c *= mix(1.0, 0.52 + 0.96 * gb, smoothstep(34.0, 9.0, dist)); }
      vec3 rock = mix(vec3(0.44, 0.375, 0.285), vec3(0.62, 0.55, 0.45), a1 * 0.7 + p2 * 0.35) * mix(0.55, 1.12, smoothstep(0.2, 0.62, gD1.w));
      vec3 bn = vec3(-0.242, 0.94, 0.242); vec4 bt = texture2D(uBeds, vec2(dot(vWP.xz, vec2(0.92, 0.39)) / 26.0, (dot(vWP, bn) + 2.0 * (p2 - 0.5)) / 13.0)); float cutb = smoothstep(0.02, 0.2, 1.0 - abs(dot(n, bn))); rock *= mix(1.0, mix(0.3, 1.2, smoothstep(0.1, 0.52, bt.b)), cutb); rock = mix(rock, vec3(0.35, 0.335, 0.285), 0.5 * smoothstep(0.42, 0.6, p2)); gBd = (bt.xy - 0.5) * cutb * gR;
      float led = smoothstep(0.42, 0.66, p2 * 0.6 + gD1.w * 0.0 + a1 * 0.45) * smoothstep(0.6, 0.86, n.y);
      rock = mix(rock, vec3(0.255, 0.26, 0.125), led * 0.55); rock *= mix(1.0, mix(0.55, 1.2, smoothstep(0.25, 0.6, gD2.w)), step(260.0, dist)); if (dist > 260.0) rock = mix(rock, vec3(0.10, 0.11, 0.05), 0.7 * smoothstep(0.62, 0.72, texture2D(uTile, mat2(0.86, 0.51, -0.51, 0.86) * vWP.xz * 0.043 + 2.6 * texture2D(uTile, vWP.xz * 0.0037).rg + 1.1 * texture2D(uTile, vWP.xz * 0.0113 + 0.4).ba).a));
      diffuseColor.rgb = mix(c, rock, gR);
    }`,
    normal: /* glsl */`{ vec3 g = gD1.xyz * mix(0.5, 3.4, gR) + gD2.xyz * mix(0.5, 3.0, gR) + vec3(-0.242, 0.94, 0.242) * gBd.y * 6.0 + vec3(0.6, 0.0, 0.3) * gBd.x * 4.0; wn = normalize(wn - (g - wn * dot(g, wn))); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }`,
    light: 'reflectedLight.indirectDiffuse *= mix(0.7, 1.0, smoothstep(0.15, 0.5, gD2.w));',
  });
}

export function build(ctx) {
  const g = new Group(), mat = groundMaterial(ctx), c = {};
  const inB = (x, z, m) => x > BAKE.x0 + m && x < BAKE.x1 - m && z > BAKE.z0 + m && z < BAKE.z1 - m;
  const hill = (x, z) => { const near = x > -260 && x < 300 && z > -160 && z < 200, y = near ? baseHeight(x, z) : dem(x, z), r = smooth(17, 30, y); return [y + r * (vn3(x * 0.03, 1, z * 0.03) * 3 + vn3(x * 0.09, 4, z * 0.09) * 1.6) - (inB(x, z, 0) ? 7 : 0), r]; };
  const Y = (x, z) => { if (x < BAKE.x0 + 4) { const h = hill(x, z), b = surface(x, z, c).H, w = smooth(BAKE.x0 + 1, BAKE.x0 - 12, x); return [Math.min(b, c.rock > 0.01 ? 1e9 : b) + w * (h[0] - baseHeight(x, z)) - smooth(BAKE.x0 - 1, BAKE.x0 + 4, x) * 1.2 * c.rock, c.rock]; } surface(x, z, c); return [Math.min(c.H, floorY(x, z) + (c.rock > 0.01 ? 0.1 : 20)) + (1 - c.rock) * 0.05 * vn3(x * 0.4, 2, z * 0.4) + 0.3 * smooth(0, 0.4, c.rock) - (c.dS > 1.6 || c.dN > 1.6 ? 0.9 : 0), Math.max(c.rock, x > 20 && x < 66 && z < 0 && z > -26 ? 0.62 * smooth(4.5, 2, Math.abs(onLine(GRAVEL, x, z, gv).d)) : 0)]; }, gv = {};
  const floor = sheet(-129, -30, 211, 143, 1, Y, (x, z, r) => r[1] < 0.9999 || (c.dS > 0 && c.dS < 4) || (c.dN > 0 && c.dN < 4) || x < BAKE.x0 + 4);
  // west and south of the baked rock: car park, boulevard, square, and the hills' feet behind them; at its rim it meets the coarse sheet
  // bare earth beyond the yard wall and round the square; green under the trees
  const wl = {}, bare = (x, z) => (polyDist(GARDEN, x, z) < 0 ? 2 : z > 40 && x < -150 ? smooth(-7, -3, -onLine(YARD_WALL, x, z, wl).d) : z > 176 ? smooth(0, 6, z - 176) * smooth(0.5, 3, polyDist(SQUARE, x, z)) : x < -205 ? smooth(-205, -222, x) * 0.8 : 0) - 0.001;
  const W = (x, z) => { surface(x, z, c); const r = c.rock, h = c.H, e = Math.max(smooth(-254, -264, x), smooth(-50, -60, z), smooth(212, 220, z), smooth(-24, -16, x)); let y = h + r * (vn3(x * 0.03, 1, z * 0.03) * 3 + vn3(x * 0.09, 4, z * 0.09) * 1.6 + vn3(x * 0.31, 2, z * 0.31) * 0.7) + (1 - r) * 0.05 * vn3(x * 0.4, 2, z * 0.4); if (e > 0) { const q = hill(x, z); y += (q[0] - y) * e; } if (inB(x, z, 0)) y -= 1.2 + 2 * r; return [y, r > 0 ? r : -bare(x, z) * (1 - e) - 0.001 * e]; };
  const west = sheet(-264, -60, 70, 141, 2, W, () => true), south = sheet(-128, 110, 57, 56, 2, W, () => true);
  const outer = sheet(-640, -700, 186, 156, 8, hill, (x, z) => !inB(x, z, 6) && !(x >= -264 && x <= -120 && z >= -60 && z <= 220) && !(x >= -128 && x <= -16 && z >= 108 && z <= 220));
  for (const q of [floor, outer, west, south]) { const m = new Mesh(q, mat); m.receiveShadow = true; m.renderOrder = 0.5; g.add(m); }
  g.children[0].name = 'floor'; return g;
}
