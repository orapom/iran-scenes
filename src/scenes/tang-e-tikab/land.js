// The ground that is not rock: the valley floor under the grove and the lawns (from field.js), and round the baked gorge
// the mountain from the elevation model.
import { Group, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial } from 'three';
import { baseHeight, surface, dem, floorY, onLine, polyDist, swell, ledge } from './field.js';
import { northW, inZone, sunk, acrossN } from './north-field.js';
import { salmanW, salmanSunk } from './salman-field.js';
import { UP, inUp } from './up-field.js';
import { GRAVEL, PLAZA } from './site.js';
import { YARD_WALL, SQUARE, GARDEN } from './west-plan.js';
import { patch, shared } from './light.js';
import { TRI_GLSL, HILL_GLSL } from './rock-material.js';
import { vn3, h01, smooth } from './noise.js';
import { pieces, squares } from './sectors.js';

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

// earth: the red-brown bare earth of the slope's foot in the north-west, where nothing is green unless a lawn is laid on it
export function groundMaterial(ctx, earth = false) {
  shared(ctx);
  return patch(new MeshLambertMaterial({ color: 0xffffff }), {
    key: earth === 'dry' ? 'dry' : earth ? 'earth' : 'land', fine: true, vHead: 'attribute float aRock; varying float vR; varying vec3 vN;', vert: 'vR = aRock; vN = normal;',
    head: `varying float vR; varying vec3 vN; ${TRI_GLSL} ${HILL_GLSL} vec4 gD1, gD2; float gR; vec2 gRough = vec2(0.0);`,
    color: /* glsl */`{
      vec3 n = normalize(vN), w = n * n; w *= w; w /= w.x + w.y + w.z; float a1, a2, dist = length(vViewPosition);
      gD1 = tri(vWP, w, dist > 260.0 ? 0.035 : 0.13, a1); gD2 = tri(vWP, w, dist > 260.0 ? 0.011 : 0.71, a2);
      float p1 = texture2D(uTile, vWP.xz * 0.017).a, p2 = texture2D(uTile, vWP.xz * 0.09 + 0.3).a;
      gR = max(vR, 0.0); ${earth === 'dry' ? 'float lush = 0.0, dry = 1.0;' : 'float lush = smoothstep(1.2, 1.7, -vR), dry = clamp(-vR, 0.0, 1.0) * (1.0 - lush);'}
      vec3 grass = mix(vec3(0.085, 0.115, 0.035), vec3(0.19, 0.235, 0.075), a2 * 0.6 + p2 * 0.4), soil = mix(vec3(0.27, 0.205, 0.135), vec3(0.40, 0.32, 0.225), a1);
      vec3 c = mix(grass, soil, smoothstep(0.55, 0.70, p1 * 0.5 + p2 * 0.35 + a1 * 0.2) * (0.7 - 0.62 * lush)); c = mix(c, mix(vec3(0.42, 0.335, 0.225), vec3(0.58, 0.485, 0.35), a1 * 0.5 + p2 * 0.5), smoothstep(0.0, 0.5, dry - 0.35 * smoothstep(0.55, 0.7, p1 * 0.6 + a2 * 0.4))); c *= mix(0.86, 1.08, gD2.w);
      if (dist < 34.0) { float gb = texture2D(uTile, vWP.xz * 2.3).b; c *= mix(1.0, 0.52 + 0.96 * gb, smoothstep(34.0, 9.0, dist)); }
      ${earth === 'dry' ? 'vec4 gT = texture2D(uTile, vWP.xz * 0.00061); vec2 fl = floor(vWP.xz * mat2(0.94, 0.34, -0.34, 0.94) / vec2(210.0, 130.0)); vec3 field = mix(vec3(0.12, 0.185, 0.045), vec3(0.32, 0.28, 0.17), smoothstep(0.45, 0.75, fract(sin(dot(fl, vec2(12.9, 78.2))) * 43758.5) * 0.75 + gT.a * 0.3)) * (0.8 + 0.4 * texture2D(uTile, vWP.xz * 0.0031).b); c = mix(c, field, max(max(smoothstep(-440.0, -636.0, vWP.x + 60.0 * (p1 - 0.5)), smoothstep(380.0, 536.0, vWP.z + 60.0 * (p1 - 0.5))), smoothstep(640.0, 830.0, vWP.x)) * smoothstep(40.0, 12.0, vWP.y));' : earth ? 'vec3 c0 = c; c = mix(vec3(0.44, 0.305, 0.185), vec3(0.62, 0.47, 0.31), clamp(a1 * 0.45 + p2 * 0.75 - 0.1, 0.0, 1.0)); c = mix(c, vec3(0.50, 0.285, 0.15), smoothstep(0.52, 0.66, p1) * 0.7); c = mix(c, vec3(0.30, 0.29, 0.13), smoothstep(0.62, 0.74, p2 * 0.6 + a2 * 0.4) * 0.6); c *= mix(0.8, 1.1, gD2.w); if (dist < 34.0) c *= mix(1.0, 0.6 + 0.8 * texture2D(uTile, vWP.xz * 2.3).b, smoothstep(34.0, 9.0, dist)); c = mix(c0, c, smoothstep(4.0, 26.0, 0.751 * (vWP.x + 228.0) - 0.66 * (vWP.z - 26.0) + 9.0 * p1) * smoothstep(-198.0, -232.0, vWP.x + 44.0 * (p1 - 0.5) + 18.0 * (p2 - 0.5)));' : ''}
      vec3 rock = c;
      if (gR > 0.02) rock = hillside(vWP, n, gRough);
      diffuseColor.rgb = mix(c, rock, gR);
    }`,
    normal: /* glsl */`{ vec3 g = gD1.xyz * mix(0.5, 3.4, gR) + gD2.xyz * mix(0.5, 3.0, gR) + vec3(-0.5, 0.6, 0.5) * (gRough.x + gRough.y) * 2.2 * gR; wn = normalize(wn - (g - wn * dot(g, wn))); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }`,
    light: 'reflectedLight.indirectDiffuse *= mix(0.7, 1.0, smoothstep(0.15, 0.5, gD2.w));',
  });
}

export function build(ctx) { const it = steps(ctx); for (;;) { const r = it.next(); if (r.done) return r.value; } }
build.steps = steps;
function* steps(ctx) {   // a stop after each sheet
  const g = new Group(), mat = groundMaterial(ctx), c = {};
  const north = (x, z) => { surface(x, z, c); const r = c.rock; return [c.H + r * (swell(x, z) + 0.8 * smooth(0.3, 1, r) * ledge(x, c.H, z, 2.4, 8)) + (1 - r) * 0.05 * vn3(x * 0.4, 2, z * 0.4) - sunk(x, z), r > 0.01 ? r : -1]; };
  const inB = (x, z, m) => x > BAKE.x0 + m && x < BAKE.x1 - m && z > BAKE.z0 + m && z < BAKE.z1 - m;
  const hill = (x, z) => { if (x < -200 && northW(x, z) > 0.5) return north(x, z); const near = x > -260 && x < 470 && z > -176 && z < 200, y = (near || salmanW(x, z) > 0 ? baseHeight(x, z) : dem(x, z)) - salmanSunk(x, z); let r = smooth(17, 30, y); if (x > 226 && inUp(Math.max(x, UP.x0), z)) return [y - 0.4 * r, r]; if (x < -200 && acrossN(x, z) < 70) r = -0.8; return [y + Math.max(0, r) * (vn3(x * 0.03, 1, z * 0.03) * 3 + vn3(x * 0.09, 4, z * 0.09) * 2.2 + (h01(Math.round(x), 3, Math.round(z)) - 0.5) * 1.6) - (inB(x, z, 0) ? 7 : 0), r]; };
  const Y = (x, z) => { if (x < BAKE.x0 + 4) { const h = hill(x, z), b = surface(x, z, c).H, w = smooth(BAKE.x0 + 1, BAKE.x0 - 12, x); return [Math.min(b, c.rock > 0.01 ? 1e9 : b) + w * (h[0] - baseHeight(x, z)) - smooth(BAKE.x0 - 1, BAKE.x0 + 4, x) * 1.2 * c.rock, c.rock]; } surface(x, z, c); return [Math.min(c.H, floorY(x, z) + (c.rock > 0.01 ? 0.1 : 20)) + (1 - c.rock) * (0.05 * vn3(x * 0.4, 2, z * 0.4) + (x < -20 && z > 40 ? 0.12 : 0)) + 0.3 * smooth(0, 0.4, c.rock) - (c.dS > 1.6 || c.dN > 1.6 ? 0.9 : 0), Math.max(c.rock, x > 66 && z < -9 && polyDist(PLAZA, x, z) > 0.8 ? 0.7 * smooth(69.5, 76.5, x + 1.8 * vn3(x * 0.5, 7, z * 0.5)) : 0, x > 20 && x < 66 && z < 0 && z > -26 && polyDist(PLAZA, x, z) > 1.6 ? 0.62 * smooth(4.5, 2, Math.abs(onLine(GRAVEL, x, z, gv).d)) : 0)]; }, gv = {};
  const floor = sheet(-129, -30, 211, 143, 1, Y, (x, z, r) => r[1] < 0.9999 || (c.dS > 0 && c.dS < 4) || (c.dN > 0 && c.dN < 4) || x < BAKE.x0 + 4); yield;
  // west and south of the baked rock: car park, boulevard, square, and the hills' feet behind them; at its rim it meets the coarse sheet
  // bare earth beyond the yard wall and round the square; green under the trees
  const wl = {}, bare = (x, z) => (polyDist(GARDEN, x, z) < 0 ? 2 : z > 40 && x < -150 ? smooth(-7, -3, -onLine(YARD_WALL, x, z, wl).d) : z > 176 ? smooth(0, 6, z - 176) * smooth(0.5, 3, polyDist(SQUARE, x, z)) : x > -90 && z > 104 ? smooth(-84, -68, x + 9 * vn3(x * 0.08, 3, z * 0.08)) * smooth(106, 124, z + 9 * vn3(x * 0.08, 5, z * 0.08)) : x < -188 ? smooth(-192, -222, x + 16 * vn3(x * 0.05, 3, z * 0.05)) * 0.95 : 0) - 0.001;
  // along its rim a corner between two of the coarse land's corners lies on the straight line between them: no slit of sky between the two sheets
  const rim = (x, z) => { const px = ((x + 640) % 8 + 8) % 8, pz = ((z + 700) % 8 + 8) % 8; if ((z === -60 && !inZone(x - px + 4, -64)) || z === 220) { if (!px) return hill(x, z); const a = hill(x - px, z), b = hill(x - px + 8, z), t = px / 8; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } if (x === -16 && z > 108) { if (!pz) return hill(x, z); const a = hill(x, z - pz), b = hill(x, z - pz + 8), t = pz / 8; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } return z === -60 ? hill(x, z) : null; };
  const W = (x, z) => { const E = rim(x, z); if (E) return E; surface(x, z, c); const r = c.rock, h = c.H, e = Math.max(smooth(-254, -264, x), smooth(-50, -60, z), smooth(212, 220, z), smooth(-24, -16, x)); let y = h + r * (vn3(x * 0.03, 1, z * 0.03) * 3 + vn3(x * 0.09, 4, z * 0.09) * 1.6 + vn3(x * 0.31, 2, z * 0.31) * 0.7) + (1 - r) * 0.05 * vn3(x * 0.4, 2, z * 0.4); if (e > 0) { const q = hill(x, z); y += (q[0] - y) * e; } if (inB(x, z, 0)) y -= 1.2 + 2 * r; if (x < -212) y -= sunk(x, z); if (e === 0) y -= salmanSunk(x, z); return [y, r > 0 ? r : -Math.max(bare(x, z), e)]; };
  const west = sheet(-264, -60, 70, 141, 2, W, () => true); yield; const south = sheet(-128, 110, 57, 56, 2, W, () => true); yield;
  // the park's north-west half is drawn from its own finer sheet when one comes near; until then these squares belong to the coarse land
  const outer = sheet(-640, -700, 186, 156, 8, hill, (x, z) => !inB(x, z, 6) && !(x >= -264 && x <= -120 && z >= -60 && z <= 220) && !(x >= -128 && x <= -16 && z >= 108 && z <= 220)); yield;
  const dryM = groundMaterial(ctx, 'dry'); for (const q of [floor, outer, west, south]) { const m = new Mesh(q, q === outer ? dryM : mat); m.receiveShadow = true; m.renderOrder = 0.5; g.add(m); }
  // behind the corner where three sheets and the baked rock meet: a lower layer, so that no sky shows through the joint
  { const under = new Mesh(sheet(-152, -84, 6, 9, 8, (x, z) => { const q = hill(Math.min(x, -128.01), z); return [q[0] - (x > -128 ? 0.5 : 1.1), q[1]]; }, () => true), mat); under.name = 'joint'; under.renderOrder = 0.5; g.add(under); }
  g.children[0].name = 'floor'; const westM = g.children[2];
  // where the two baked rocks meet (x 240) they overlap: once both stand, no coarse square is wanted there, on either side; it would stick out of the gorge's walls
  const seam = (z) => z > BAKE.z0 + 4 && z < BAKE.z1 - 4;
  const I = outer.index.array, P = outer.attributes.position.array, A = [], B = [], E = []; for (let i = 0; i < I.length; i += 6) { let mx = 0, mz = 0; for (let k = 0; k < 6; k++) { mx += P[I[i + k] * 3] / 6; mz += P[I[i + k] * 3 + 2] / 6; } const L = inZone(mx, mz) ? B : mx > UP.x0 - 8 && inUp(Math.max(mx, UP.x0), mz) && (mx > UP.x0 || seam(mz)) ? E : A; for (let k = 0; k < 6; k++) L.push(I[i + k]); }
  outer.setIndex(A); const cg = new BufferGeometry(); for (const k in outer.attributes) cg.setAttribute(k, outer.attributes[k]); cg.setIndex(B); const coarse = new Mesh(cg, dryM); coarse.receiveShadow = true; coarse.renderOrder = 0.5; coarse.name = 'north-coarse'; g.add(coarse);
  // the valley upstream: these squares stand for it until its own rock has come (rock.js); then only their rim stays, sunk under it
  const ug = new BufferGeometry(); for (const k in outer.attributes) ug.setAttribute(k, k === 'position' ? outer.attributes[k].clone() : outer.attributes[k]); ug.setIndex(E); const rough = new Mesh(ug, dryM); rough.receiveShadow = true; rough.renderOrder = 0.5; rough.name = 'up-coarse'; g.add(rough);
  const settle = () => { const U = ug.attributes.position, m = (x, z) => Math.min(x - UP.x0, UP.x1 - x, z - UP.z0, UP.z1 - z), keep = [], sq = (i, k) => (P[E[i] * 3 + k] + P[E[i + 1] * 3 + k] + P[E[i + 2] * 3 + k]) / 3; for (let i = 0; i < E.length; i += 3) if (!(sq(i, 0) < UP.x0 + 8 && seam(sq(i, 2))) && !(m(P[E[i] * 3], P[E[i] * 3 + 2]) > 6 && m(P[E[i + 1] * 3], P[E[i + 1] * 3 + 2]) > 6 && m(P[E[i + 2] * 3], P[E[i + 2] * 3 + 2]) > 6)) keep.push(E[i], E[i + 1], E[i + 2]); for (const i of new Set(E)) if (m(P[i * 3], P[i * 3 + 2]) > 0.5) U.setY(i, U.getY(i) - 7); U.needsUpdate = true; ug.setIndex(keep); };
  let settled = false; rough.userData.update = () => { if (!settled && g.parent?.getObjectByName('rock-up')?.userData.ready) { settled = true; settle(); } };
  let fine = null; g.userData.update = (t, dt, cam) => { const p = cam?.position; if (fine || !p || p.x > -60 || Math.hypot(Math.max(0, p.x + 262), p.z + 60) > 230 && p.x > -262) return; fine = new Mesh(finer(north, hill), groundMaterial(ctx, true)); fine.receiveShadow = true; fine.renderOrder = 0.5; fine.name = 'north-fine'; g.add(fine); coarse.visible = false; westM.material = fine.material; }; g.userData.makeNorth = () => g.userData.update(0, 0, { position: { x: -300, z: -100 } });
  // the two widest sheets by squares: only what lies in the picture is drawn
  for (const [m, s] of [[g.children[0], 48], [g.children[1], 260]]) { g.remove(m); g.add(...pieces(m, squares(s))); }
  return g;
}
// the 8 m squares of the zone cut into 2 m ones; along the zone's rim the corners lie on the coarse land's edges, so that nothing gapes
function finer(north, hill) {
  const P = [], R = [], I = [], id = new Map(), H = new Map(), S = 8, at = (x, z) => { const k = x + ',' + z; let v = H.get(k); if (!v) H.set(k, v = hill(x, z)); return v; };
  const west = (x, z) => x >= -264 && z >= -60, z8 = (x, z) => inZone(x, z), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const height = (x, z) => { const fx = ((x + 640) % S + S) % S, fz = ((z + 700) % S + S) % S, out = (a, b) => !z8(a, b) && !west(a, b); if (fx && fz) return north(x, z); if (west(x - 1, z + 1) || west(x + 1, z + 1)) return hill(x, z);
    if (!fx) { const z0 = z - fz, m = z0 + 4; if (fz ? out(x - 4, m) || out(x + 4, m) : [-4, 4].some((a) => [-4, 4].some((b) => out(x + a, z + b)))) return fz ? mix(at(x, z0), at(x, z0 + S), fz / S) : at(x, z); } if (!fz && fx) { const x0 = x - fx, m = x0 + 4; if (out(m, z - 4) || out(m, z + 4)) return mix(at(x0, z), at(x0 + S, z), fx / S); } return north(x, z); };
  const v = (x, z) => { const k = x * 4096 + z; let i = id.get(k); if (i === undefined) { const h = height(x, z); i = P.length / 3; P.push(x, h[0], z); R.push(h[1]); id.set(k, i); } return i; };
  for (let x = -640; x < -200; x += S) for (let z = -700; z < 140; z += S) { if (!z8(x + 4, z + 4)) continue; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = x + i * 2, Z = z + j * 2, a = v(X, Z), b = v(X + 2, Z), d = v(X, Z + 2), e = v(X + 2, Z + 2); if ((i + j) & 1) I.push(a, d, b, b, d, e); else I.push(a, d, e, a, e, b); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aRock', new BufferAttribute(new Float32Array(R), 1)); g.setIndex(I); g.computeVertexNormals(); return g;
}
