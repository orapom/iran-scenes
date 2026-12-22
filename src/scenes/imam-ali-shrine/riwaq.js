// The riwaqs: the roofed corridor all round the tomb chamber (p01: 28.5 x 30.7 m inside; HAYD p.2: 30 x 31 m; TM p.95;
// d02, d05, d07, d14, e01, e08): polished white marble floor and dado with long cartouches let into it (e08), then
// mirror mosaic on walls, arches and star vaults, white marble piers under the transverse arches, crystal chandeliers.
// Ways in: from the gold iwan down five steps, three from each of the north and south courts, and the tomb chamber's
// doors on its east, north and south (its west door is closed by a silver grille). The floor is the courtyard's level.
import { ShaderChunk, LatheGeometry, Vector2, InstancedMesh, CylinderGeometry, MeshBasicMaterial, Frustum, Sphere, Group, Mesh, Matrix4, Vector3, DoubleSide, BufferGeometry, Float32BufferAttribute } from 'three';
import { RIWAQ, RAWDA, FRONT, PLATFORM } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, doorPts, meshesOf, ribbon } from './arcade.js';
import { rectPts, archPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { ENTRIES } from './entries.js';
import { chandelier } from './chandelier.js';
import { mirrorMaterial } from '../../lib/shrine/mirror.js';
import { scallops, corniceLines } from '../../lib/shrine/scallops.js';
import { rib } from './mirror-ribs.js';

export const meta = {
  id: 'imam-ali-shrine/riwaq', name: { fa: 'رواق‌های حرم', en: 'The riwaqs (inside)' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 31.5, d: 30.7, h: 9.5 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-riwaqs', 'reference photos p01, d02, d05, d07, d14, e01, e08 (SOURCES.md)'],
  budget: { tris: 120000 },
};
const DADO = 2.2, BAND = 2.75, SPRING = 6.6;

// a star vault over [x0, x1] x [z0, z1]: a pointed cloister vault folded into an eight-point star, in flat facets
export function starVault(x0, x1, z0, z1, y, rise, n = 14) {
  const P = [], uv = [], at = (i, j) => {
    const u = i / n * 2 - 1, v = j / n * 2 - 1, m = Math.max(Math.abs(u), Math.abs(v)), a = Math.atan2(v, u), r = Math.min(1, Math.hypot(u, v));
    return [x0 + (u + 1) / 2 * (x1 - x0), y + rise * (1 - Math.pow(m, 2.2)) + 0.22 * Math.abs(Math.sin(a * 4)) * r * (1 - m) * 2, z0 + (v + 1) / 2 * (z1 - z0)];
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of (i + j) % 2 ? [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] : [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { const p = at(i + a, j + b); P.push(...p); uv.push(p[0], p[2]); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
// the carved capitals: two tiers of pointed leaves, cut as flutes that deepen upward (d02)
const flute = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 2.84 || y > 3.36) continue; const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), t = y < 3.07 ? (y - 2.84) / 0.23 : (y - 3.07) / 0.27, k = 1 - 0.14 * t * Math.pow(Math.abs(Math.sin(a * 5 + (y < 3.07 ? 0 : Math.PI / 2))), 0.6); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
export const basis = (t, n, o) => new Matrix4().makeBasis(new Vector3(t[0], 0, t[1]), new Vector3(0, 1, 0), new Vector3(n[0], 0, n[1])).setPosition(o[0], 0, o[1]);

// a material of the closed rooms: neither sun nor moon reaches it, so their light and its shadow are not worked out at all
const LAMPS_ONLY = ShaderChunk.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', '#if 0');
export function indoor(m) {
  if (!m?.isMeshStandardMaterial || m.userData.indoor) return m; m.userData.indoor = true;
  const own = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { own.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', LAMPS_ONLY); };
  m.customProgramCacheKey = () => `${key}-indoor`; return m;
}
// the marble of the walls without the sun: no window opens on it, only the lamps light it; it follows the base stone's brightness
function lampLit(base) {
  const m = base.clone(), own = base.onBeforeCompile, key = base.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { own.call(m, sh, r); /* the base may carry the sky's grade already, and this material gets its own */ sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uSkyGrade;\n', '').replace('gl_FragColor.rgb *= uSkyGrade;\n', '').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= 0.0; reflectedLight.directSpecular *= 0.0;'); };
  m.customProgramCacheKey = () => `${key}-lamplit`;
  for (const k of ['emissiveIntensity', 'envMapIntensity']) Object.defineProperty(m, k, { get: () => base[k], set() {} });
  return m;
}

// The onyx shafts, drawn only where they can be seen: in the picture, and not behind the tomb chamber's walls (its doorways are
// open). Close up the full lathe with its carved leaves, from 5.5 m a 12-sided one with the same smooth outline; the floor
// mirrors an 8-sided one. The lists are made anew as the eye moves and shown one frame later, when their matrices have reached the GPU.
// The same look at the eye hides the cornices of the walls that face away or stand above a doorway's view.
const PROFILE = [[0.185, 0.32], [0.185, 0.37], [0.165, 0.385], [0.175, 0.41], [0.175, 0.45], [0.15, 0.48], [0.135, 0.5], [0.145, 0.525], [0.145, 0.55], [0.122, 0.575], [0.12, 0.62], [0.115, 2.72], [0.15, 2.74], [0.155, 2.79], [0.125, 2.83], [0.15, 3.0], [0.165, 3.05], [0.14, 3.08], [0.18, 3.26], [0.2, 3.31], [0.17, 3.34], [0.2, 3.38], [0.2, 3.42]];
const FAR = [0, 3, 5, 8, 10, 11, 13, 14, 16, 17, 19, 22];
function shaftSet(at, mat, walls, muqs) {
  const lathe = (P, n) => new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), n), n = at.length, Q = RAWDA.outer, IN = RAWDA.half + RAWDA.recess;
  const near = flute(lathe(PROFILE, 28)), far = lathe(FAR.map((i) => PROFILE[i]), 12), group = new Group(); group.name = 'riwaq-shafts';
  const inst = (g) => { const c = new InstancedMesh(g, mat, n); c.frustumCulled = false; at.forEach((p, i) => c.setMatrixAt(i, new Matrix4().setPosition(p))); return c; };
  const a = inst(near), b = inst(far), mirrored = inst(lathe([1, 5, 10, 11, 14, 17, 19, 22].map((i) => PROFILE[i]), 8)), next = [0, 0, 0]; a.name = 'riwaq-shafts-near'; b.name = 'riwaq-shafts-far'; a.userData.noCollide = b.userData.noCollide = mirrored.userData.noCollide = true; b.count = 0; group.add(a, b);
  // what a walker bumps into: all the shafts, always, as plain posts that are never drawn (the drawn lists change with the eye)
  const posts = new InstancedMesh(new CylinderGeometry(0.17, 0.17, 3.1, 8).translate(0, 1.87, 0), new MeshBasicMaterial({ visible: false }), n); posts.name = 'riwaq-shafts-solid'; posts.instanceMatrix = b.instanceMatrix.clone(); group.add(posts);
  // is the way from the eye e to p free of the tomb chamber's walls? it may cross them only in a doorway
  const free = (e, p) => {
    for (const h of [Q, IN]) for (const k of ['x', 'z']) for (const s of [-1, 1]) {
      const d = p[k] - e[k], t = (s * h - e[k]) / d; if (!(t > 0 && t < 1)) continue;
      const o = k === 'x' ? 'z' : 'x', c = Math.abs(e[o] + (p[o] - e[o]) * t); if (c < h - 0.05 && c > 1.7) return false;
    } return true;
  };
  const eye = new Vector3(), was = new Matrix4(), pv = new Matrix4(), fr = new Frustum(), ball = new Sphere(new Vector3(), 2.2), M4 = new Matrix4(); let shown = null;
  a.onBeforeRender = (r, s, cam) => {
    if (!cam.isPerspectiveCamera || r.getRenderTarget()?.isWebGLCubeRenderTarget) return;
    if (shown) { [a.count, b.count, mirrored.count] = next; }
    pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (shown && pv.equals(was)) return; was.copy(pv); shown = true;
    fr.setFromProjectionMatrix(pv); eye.setFromMatrixPosition(cam.matrixWorld); let i = 0, j = 0, k = 0;
    for (const p of at) { if (!free(eye, p)) continue; M4.setPosition(p); ball.center.set(p.x, -1.9, p.z); if (fr.intersectsSphere(ball)) mirrored.setMatrixAt(k++, M4); ball.center.y = 1.9; if (!fr.intersectsSphere(ball)) continue; if (Math.hypot(p.x - eye.x, p.z - eye.z) < 5.5) a.setMatrixAt(i++, M4); else b.setMatrixAt(j++, M4); }
    next[0] = i; next[1] = j; next[2] = k; a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = mirrored.instanceMatrix.needsUpdate = true;
    const inTomb = Math.max(Math.abs(eye.x), Math.abs(eye.z)) < Q;
    walls.forEach((m, w) => { const E = m.elements, side = (eye.x - E[12]) * E[8] + (eye.z - E[14]) * E[10];
      const gap = Math.min(...[eye.x - Q, -Q - eye.x, eye.z - Q, -Q - eye.z].map(Math.abs)); muqs[w].visible = side > -0.4 && !(inTomb && (eye.y > 3.6 || (3.6 - eye.y) / Math.max(0.1, gap) < (SPRING - 0.55 - eye.y) / side)); });
  };
  return { group, mirrored };
}

// the riwaqs' own mirror glass (d02): silver low on the walls and between the lamps, turning piece by piece to warm gold near each
// chandelier, with many bright points. It follows `base`, the shared mirror, as the eye grows used to the light.
function lampMirror(S, base, o, gain) {
  const m = mirrorMaterial(S, { tint: '#eeebe4', tilt: 0.75, low: 0.5, glow: 0.05, depth: 0.62, glint: 1.5, flash: 1.9, ...o }), lib = m.onBeforeCompile, key = m.customProgramCacheKey();
  Object.defineProperty(m, 'envMapIntensity', { get: () => base.envMapIntensity * gain, set() {} });
  m.onBeforeCompile = (sh, r) => { lib(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `{ vec2 rw = abs(vWp.xz);
        float rl = min(min(min(length(rw - vec2(12.0, 0.0)), length(rw - vec2(0.0, 12.6))), min(length(rw - vec2(12.0, 6.5)), length(rw - vec2(6.5, 12.6)))), length(rw - vec2(12.0, 12.6)));
        float rk = smoothstep(5.6, 1.8, length(vec2(rl, vWp.y - 6.8)));
        diffuseColor.rgb *= mix(vec3(1.0, 1.02, 1.06), vec3(1.3, 1.1, 0.84), smoothstep(0.3, 0.8, rk + (mFac.y - 0.5) * 0.7)) * (0.9 + 0.7 * rk); }
      #include <normal_fragment_maps>`); };
  m.customProgramCacheKey = () => key + '-riwaq'; return m;
}
// the silver glass of the walls; the passage from the gold iwan can wear it too
export const wallGlass = (S, M) => lampMirror(S, M.mirror, { hexTone: 0.74, low: 0.62, glass: 0.036, strap: 0.6, frameW: 0.011, frameCol: '#36426e', depth: 0.22, crisp: 0.62, tilt: 0.6, glint: 0.9 }, 0.92);

export function build(ctx) {
  const { M, I, S } = shared(ctx), glass = wallGlass(S, M), vaultGlass = lampMirror(S, M.mirrorGold, { hexTone: 0.7, glass: 0.06, strap: 0.84, frameW: 0.009, crisp: 0.6, low: 0.66, frameCol: '#6f80ac', depth: 0.2, tint: '#eceef0', glint: 0.9, flash: 1.4 }, 0.85), cut = lampMirror(S, M.mirrorMuq, { glass: 0.05 }, 1.0), low = [], ribs = [], paneA = lampMirror(S, M.mirrorGold, { hexTone: 0.7, strap: 0.42, frameW: 0.013, frameCol: '#4a3c20', crisp: 0.6, glass: 0.03, tilt: 0.6, low: 0.66, depth: 0.15, tint: '#f0eee8', glint: 0.8, flash: 1.4 }, 0.95), paneB = lampMirror(S, M.mirror, { hexTone: 0.55, low: 0.62, glass: 0.036, strap: 0.78, frameW: 0.01, frameCol: '#36426e', depth: 0.2, crisp: 0.62, tilt: 0.6, glint: 0.8 }, 0.95), root = new Group(); root.name = 'riwaq'; cut.vertexColors = true; cut.side = DoubleSide;
  const R = RIWAQ, q = RAWDA.outer, acc = { mirror: [], vault: [], white: [], band: [], floor: [], pier: [], wood: [], silver: [], steps: [], door: [], frieze: [], paneA: [], paneB: [], ribs, vrib: [], names: [] }, shafts = [], walls = [];
  const uvB = (x, y) => [x / 1.6, (y - DADO) / (BAND - DADO)];
  // where a cartouche 2.4 m long stands free between the doorways and the piers of the arches (they stand on every wall at the same places)
  const plaques = (p, q) => { const out = []; let x = p; for (const c of [-9.6, -3.35, 3.35, 9.6, 1e3]) { const e = Math.min(q, c - 0.85); if (e - x > 2.7) out.push((x + e) / 2); x = Math.max(x, c + 0.85); if (x >= q) break; } return out; };
  // a wall from a to b along its own x, doorways [centre, width, height] cut through every layer
  const wall = (a, b, doors, m) => {
    const layer = (y0, y1, key, uv) => {   // the wall between y0 and y1, split round the doorways
      const pts = [[a, y1], [a, y0]]; for (const [c, w, h] of doors) { const D = doorPts(w, h).map(([x, y]) => [x + c, y]).filter(([, y]) => y > y0 && y < y1), hwAt = (y) => { const s = h - w * 0.42; if (y >= h) return -1; return y <= s ? w / 2 : w / 2 * Math.sqrt(Math.max(0, 1 - Math.pow((y - s) / (h - s), 1.6))); }; const h0 = hwAt(y0); if (h0 < 0) continue; const h1 = hwAt(y1); pts.push([c - h0, y0], ...(h1 > 0 ? D.filter(([x]) => x < c) : D)); if (h1 > 0) { pts.push([c - h1, y1]); acc[key].push(faceGeometry(pts.splice(0, pts.length), [], 0, uv).applyMatrix4(m)); pts.push([c + h1, y1], ...[]); const right = D.filter(([x]) => x > c); pts.push(...right, [c + h0, y0]); } else pts.push([c + h0, y0]); }
      pts.push([b, y0], [b, y1]); acc[key].push(faceGeometry(pts, [], 0, uv).applyMatrix4(m));
    };
    { const n = Math.round((b - a) / 0.5); acc[`muq${walls.length}`] = [scallops({ ...corniceLines(a, b, SPRING - 0.55, SPRING + 0.35, 0.34, 3), counts: [n, n + 1, n], seg: 4, rim: 0.02, dark: 0.3, shade: 1.1 }).applyMatrix4(m)]; walls.push(m); }   // a cornice of mirror muqarnas under the vaults (e01)
    layer(0, DADO, 'white'); layer(DADO, SPRING + 2.9, 'mirror');
    // a moulded ledge on the marble, and the cartouches in it wherever 3 m of wall stand free (e08)
    { const E = [a, ...doors.flatMap(([c, w]) => [c - w / 2 - 0.2, c + w / 2 + 0.2]).sort((p, q) => p - q), b]; for (let i = 0; i < E.length; i += 2) { const [p, q] = [E[i], E[i + 1]]; if (q - p < 0.1) continue; acc.pier.push(boxGeometry(p, q, DADO - 0.05, DADO + 0.05, 0, 0.07).applyMatrix4(m), boxGeometry(p, q, 1.18, 1.24, 0, 0.035).applyMatrix4(m)); for (const c of plaques(p, q)) { acc.band.push(faceGeometry([[c - 1.2, 1.7], [c - 1.08, 1.88], [c - 0.92, 1.95], [c + 0.92, 1.95], [c + 1.08, 1.88], [c + 1.2, 1.7], [c + 1.08, 1.52], [c + 0.92, 1.45], [c - 0.92, 1.45], [c - 1.08, 1.52]].reverse(), [], 0.02, (x, y) => [(x - c) / 2.4 + 0.5, (y - 1.45) / 0.5]).applyMatrix4(m)); } } }
    // blind arches of another pattern between the piers, in a raised rib of glass (d05, d02): plain small facets and small stars by turns
    [-12.6, -6.5, 0, 6.5, 12.5].forEach((c, i) => { if (c < a + 1.4 || c > b - 1.2 || doors.some(([x, w]) => Math.abs(x - c) < w / 2 + (Math.abs(c) > 10 ? 1.9 : 2.5))) return; const hw = Math.abs(c) > 10 ? 1.7 : 2.3, P = archPts(c - hw, c + hw, DADO + 0.12, 4.6, 5.9, 12); acc[i % 2 ? 'paneA' : 'paneB'].push(faceGeometry(P, [], 0.014).applyMatrix4(m)); ribs.push(rib([...P, P[0]].map(([x, y]) => [x, y, 0.02]), 0.06, 60).applyMatrix4(m), rib(archPts(c - hw + 0.28, c + hw - 0.28, DADO + 0.4, 4.6, 5.56, 12).map(([x, y]) => [x, y, 0.02]), 0.03, 36).applyMatrix4(m)); });
    for (const [c, w, h] of doors) { const D = doorPts(w, h).map(([x, y]) => [x + c, y]); acc.pier.push(ribbon(D, 0.24, 0.03).applyMatrix4(m)); }
  };
  const inset = (z, n) => ENTRIES.map((x) => [n * x, Math.abs(x) < 1 || x > 10 ? 2.6 : 2.2, Math.abs(x) < 1 ? 3.6 : x > 10 ? 3.7 : 3.4]).sort((p, s) => p[0] - s[0]);
  wall(R.z0, R.z1, [[0, 2.8, 4.4 + PLATFORM.h]], basis([0, 1], [-1, 0], [R.x1, 0]));
  wall(-R.z1, -R.z0, [[0, 2.5, 3.4]], basis([0, -1], [1, 0], [R.x0, 0]));   // into al-Ra's mosque (the doorway's place: grade D)
  wall(R.x0, R.x1, inset(R.z0, 1), basis([1, 0], [0, 1], [0, R.z0]));
  wall(-R.x1, -R.x0, inset(R.z1, -1), basis([-1, 0], [0, -1], [0, R.z1]));
  // the tomb chamber's outer faces: a doorway in the middle of each, the west one behind a silver grille
  const door = [[0, 2.5, 3.6]], th = q - RAWDA.half - RAWDA.recess;
  for (const [t, n, o, open] of [[[0, -1], [1, 0], [q, 0], 1], [[0, 1], [-1, 0], [-q, 0], 0], [[-1, 0], [0, -1], [0, -q], 1], [[1, 0], [0, 1], [0, q], 1]]) {
    const m = basis(t, n, o); wall(-q, q, door, m);
    acc.pier.push(nicheGeometry({ w: 2.5, spring: 3.6 - 2.5 * 0.42, apex: 3.6, d: th + 0.02, back: false }).applyMatrix4(m)); acc.floor.push(boxGeometry(-1.25, 1.25, -0.03, 0.004, -th, 0).applyMatrix4(m));
    if (open) for (const s of [-1, 1]) { const b = boxGeometry(s * 1.2 - 0.04, s * 1.2 + 0.04, 0, 2.75, -th + 0.05, -0.1), uv = b.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.2, uv.getY(i) / 2.75); acc.door.push(b.applyMatrix4(m)); }   // carved timber leaves (d09, d11)
    else for (let i = -8; i <= 8; i++) acc.silver.push(boxGeometry(i * 0.15 - 0.012, i * 0.15 + 0.012, 0, 3.55 - Math.pow(Math.abs(i) / 8, 2) * 0.95, -0.4, -0.37).applyMatrix4(m), ...(i > -8 ? [boxGeometry(-1.25, 1.25, 1.4 + i * 0.17, 1.42 + i * 0.17, -0.4, -0.37).applyMatrix4(m)] : []));
  }
  // the floor ring
  for (const [x0, x1, z0, z1] of [[R.x0, R.x1, R.z0, -q], [R.x0, R.x1, q, R.z1], [R.x0, -q, -q, q], [q, R.x1, -q, q]]) acc.floor.push(boxGeometry(x0, x1, -0.05, 0, z0, z1));
  // the vaults over the sixteen bays, and the arches across the corridor between them on white marble piers
  const X = [R.x0, -q, -3.35, 3.35, q, R.x1], Z = [R.z0, -q, -3.35, 3.35, q, R.z1], lamps = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    if (i > 0 && i < 4 && j > 0 && j < 4) continue;
    acc.vault.push(starVault(X[i], X[i + 1], Z[j], Z[j + 1], SPRING + 0.75, 2.0)); low.push(starVault(X[i], X[i + 1], Z[j], Z[j + 1], SPRING + 0.75, 2.0, 8)); lamps.push([(X[i] + X[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2]);
    // the ribs of the vault: two that cross, two half way between them, and a lobed ring where they meet the crown's field (d05)
    { const y0 = SPRING + 0.75, at = (u, v) => { const m = Math.max(Math.abs(u), Math.abs(v)), q = Math.atan2(v, u), r = Math.min(1, Math.hypot(u, v)); return [X[i] + (u + 1) / 2 * (X[i + 1] - X[i]), y0 + 2.0 * (1 - Math.pow(m, 2.2)) + 0.22 * Math.abs(Math.sin(q * 4)) * r * (1 - m) * 2 - 0.05, Z[j] + (v + 1) / 2 * (Z[j + 1] - Z[j])]; }, L = [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1];
      for (const [a, b] of [[1, 1], [1, -1], [1, 0], [0, 1]]) (a && b ? acc.vrib : ribs).push(rib(L.map((t) => at(t * a, t * b)), a && b ? 0.13 : 0.045, 20)); ribs.push(rib(Array.from({ length: 33 }, (_, k) => { const q = k / 32 * 6.2832, r = 0.5 + 0.07 * Math.cos(q * 8); return at(Math.cos(q) * r, Math.sin(q) * r); }), 0.045, 48)); }
  }
  const across = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0), t = [(x1 - x0) / L, (z1 - z0) / L], m = basis(t, [-t[1], t[0]], [x0, z0]), A = archPts(0.34, L - 0.34, 3.9, 4.6, SPRING + 0.55, 10), top = SPRING + 0.95;
    acc.mirror.push(faceGeometry([[0, 3.9], ...A, [L, 3.9], [L, top], [0, top]], [], 0.3).applyMatrix4(m), faceGeometry([[0, 3.9], ...A, [L, 3.9], [L, top], [0, top]], [], -0.3, null, true).applyMatrix4(m));
    acc.mirror.push(nicheGeometry({ w: L - 0.68, y0: 3.9, spring: 4.6, apex: SPRING + 0.55, d: 0.6, back: false }).translate(L / 2, 0, 0.3).applyMatrix4(m));
    // each pier: three onyx shafts in a cluster on one plinth, flaring carved capitals, a slab, and a cobalt frieze round the
    // impost over it (d02, d05)
    for (const [a, b] of [[0, 0.42], [L - 0.42, L]]) { const c = a ? L - 0.2 : 0.2; for (const [dx, dz] of [[a ? -0.12 : 0.12, 0], [0, -0.27], [0, 0.27]]) shafts.push(new Vector3(c + dx, 0, dz).applyMatrix4(m)); acc.pier.push(boxGeometry(a ? L - 0.12 : 0, a ? L : 0.12, 0.3, 3.5, -0.72, 0.72).applyMatrix4(m), boxGeometry(a ? L - 0.17 : 0, a ? L : 0.17, 0, 0.3, -0.78, 0.78).applyMatrix4(m), boxGeometry(a, b, 0, 0.32, -0.46, 0.46).applyMatrix4(m), boxGeometry(a ? a - 0.05 : a, a ? b : b + 0.05, 3.42, 3.52, -0.5, 0.5).applyMatrix4(m)); acc.frieze.push(boxGeometry(a, b, 3.52, 3.92, -0.44, 0.44).applyMatrix4(m)); }
  };
  for (const z of [-9.6, -3.35, 3.35, 9.6]) { across(R.x0, z, -q, z); across(q, z, R.x1, z); }
  for (const x of [-9.6, -3.35, 3.35, 9.6]) { across(x, R.z0, x, -q); across(x, q, x, R.z1); }
  // the two Names that d02 shows on neighbouring faces of an impost: on the pier by the tomb chamber's north-east door side, seen from the
  // east riwaq (which pier it is: grade D; the others keep their scrolls)
  { const zc = 3.35, x = q + 0.424, uvOf = (g, o, w) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (o + 0.46 + p.getX(i) / w * 0.82) / 1.84, (p.getY(i) - 3.52) / 0.4); return g; };
    acc.names.push(uvOf(faceGeometry(rectPts(-0.44, 0.44, 3.52, 3.92), [], 0), 0, 0.88).applyMatrix4(basis([0, -1], [1, 0], [x, zc])), uvOf(faceGeometry(rectPts(-0.21, 0.21, 3.52, 3.92), [], 0), 0.92, 0.6).applyMatrix4(basis([-1, 0], [0, -1], [q + 0.21, zc - 0.444]))); }
  // five steps down from the gold iwan's level, inside the thickness of the front
  const x1 = FRONT.back - 0.02; for (let i = 0; i < 5; i++) acc.steps.push(boxGeometry(R.x1 + i * 0.45 - (i ? 0 : 0.45), R.x1 + (i + 1) * 0.45 + (i === 4 ? x1 - R.x1 - 2.25 : 0), 0, (i + 1) * 0.2, -1.4, 1.4));
  const out = meshesOf(acc, { mirror: glass, vault: vaultGlass, ...Object.fromEntries(walls.map((_, i) => [`muq${i}`, cut])), white: lampLit(I.white), band: I.plaque, floor: I.floor, pier: I.white, wood: I.wood, door: I.door, frieze: I.frieze, names: I.names, paneA, paneB, ribs: cut, vrib: I.white, silver: M.silver, steps: I.white }, { shadow: [], noCollide: ['vault', 'ribs', 'vrib', 'names', ...walls.map((_, i) => `muq${i}`)], name: 'riwaq' });
  root.add(...Object.values(out)); { const uv = out.frieze.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.92 + 0.5, (uv.getY(i) - 3.52) / 0.4); }
  const muqs = walls.map((_, i) => out[`muq${i}`]), muqG = new Group(); muqG.name = 'riwaq-muq'; muqG.add(...muqs); root.add(muqG);
  const S3 = shaftSet(shafts, I.shaft, walls, muqs); root.add(S3.group);
  for (const [x, z] of lamps) { const c = chandelier(M, 'small', 1.35); c.name = 'chandelier'; c.position.set(x, SPRING + 2.5, z); root.add(c); }
  // the polished floor mirrors the hall (d05): the hall again, upside down under it, seen faintly through the stone
  { const R2 = new Group(); R2.name = 'riwaq-reflection'; R2.scale.y = -1; R2.add(meshesOf({ vault: low }, { vault: M.mirrorFloor }, { name: 'riwaq-mirrored' }).vault); for (const k of ['mirror', 'white', 'band', 'pier', 'frieze', 'door']) if (out[k]) { const m = new Mesh(out[k].geometry, k === 'mirror' ? M.mirrorFloor : out[k].material); m.userData.noCollide = true; R2.add(m); } R2.add(S3.mirrored); for (const [x, z] of lamps) { const l = chandelier(M, 'small', 1.35); l.position.set(x, SPRING + 2.5, z); const small = []; l.traverse((o) => { if (o.isInstancedMesh) small.push(o); }); for (const o of small) o.removeFromParent(); R2.add(l); } R2.traverse((x) => { x.userData.noCollide = true; }); root.add(R2); const F = out.floor.material; F.transparent = true;   // more mirror the flatter one looks
    F.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = mix(0.95, 0.62, pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5));\n#include <opaque_fragment>'); }; F.customProgramCacheKey = () => 'riwaq-floor'; }
  root.userData.fine = root.children.filter((o) => o === muqG || o.name === 'riwaq-shafts' || o.name?.includes('chandelier'));
  out.steps.userData.noCollide = out.floor.userData.noCollide = true;   // walked on, not walked into
  for (const m of [glass, vaultGlass, cut, paneA, paneB, out.white.material]) indoor(m);
  root.userData.floors = [out.floor, out.steps]; void Mesh;
  return root;
}
