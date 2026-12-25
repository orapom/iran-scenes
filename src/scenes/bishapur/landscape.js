// The land, from the elevation data in three rings (fine round the camera, 10 m out to the mountains, 40 m for the
// whole 10 km square), with one terrain shader for all of it:
// - the ruin field: dusty khaki soil strewn with pale rubble, dry straw grass with green in the hollows, trodden
//   paths (b010, b089, f234);
// - the two mountains: buff limestone in tilted beds, the bed edges standing out as parallel ledges with dark
//   lines (on the SE mountain they run down to the right, as in b023, b031, f178, b085), gullies, a grey crust
//   high up, vertical fissures on the steep gorge cliffs (b010, b097), sparse dark shrubs dotted over the slopes;
// - the plain beyond: orchards, fields and fallow in a patchwork.
// On the ground near the camera: tufts of dry grass that move in the wind, green weeds, a few yellow flowers and
// thousands of loose stones. Trees: dark dense Christ's thorn (konar) and almond clumps on the field, plane, willow
// and tamarisk along the Shapur river, orchards on the plain. The river itself is a ribbon in its stony bed.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, InstancedMesh, IcosahedronGeometry, CylinderGeometry,
  Object3D, Color, Uint32BufferAttribute, BufferAttribute, DoubleSide, Vector3, Group,
} from 'three';
import { bare, roadside } from './bridges/plan.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { inStreet, digDist, dugLook, heap, digNorth } from './dig.js';
import { growth } from './rooms/turf.js';
import { rubble } from './rooms/rubble-tex.js';
import { groundY, fbm, RIVER, RIVER0, CAM, demAt, mountainMask, bedCoord, TPATCH, PPATCH, FINE, templeHole } from './site.js';
import { DEM } from './dem.js';
import { SHEETS, STEP as SHEET_STEP, relief } from './mountains/relief.js';
import { mountainLook } from './mountains/look.js';
import { weight as gorgeWeight, scree, screeAt, scarpWeight, offScarp } from './gorge/plan.js';
import { gorgeLook } from './gorge/look.js';
import { bankLook, fieldLook, parcel, across, beside, threadAt, WEST, COURSE, share } from './bank/course.js';
import { STATE, inCity, xz as cityXZ } from './outline.js';
import { inHill } from './fortress/plan.js';
import { DONKEYS, CAMELS, WELL } from './city/plan.js';
import { taken } from './neighbours/plan.js';
import { westTaken } from './west/plan.js';
import { uLamp, uLampOn, lampGLSL } from './city/lamplight.js';
import { EAST } from './world/seam.js';

export const LEAFLIT = { value: new Color(0, 0, 0) };   // the light inside the crowns: through the leaves and off the ground, set by day and night
export const GRAVEL = { value: null };   // the river gravel's picture, set when the gorge is built
export const WIND = { value: 0 };   // seconds; the scene's update() sets it

const sat = (v) => Math.min(1, Math.max(0, v));
const sstep = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ paths (trodden, pale) across the field
// the visitors' path from the columns NE towards the palace and a cross path along the street behind the columns
// (real: where today's tracks run by the columns, on the satellite picture; PATHS0: as they were drawn until Dec 2026, kept only so that the shrubs set out clear of them stay where they are)
const PATHS = [
  [[21, -13], [40, -30], [70, -45], [120, -70], [190, -105], [260, -140], [330, -165], [420, -190]],
  [[-60, 71], [-14, 44], [10, 29.5], [33, 17.5], [46, 11], [90, -14]], [[33, 17], [26, 3], [20, -10], [13, -26], [7, -44], [12, -60], [24, -84]],
  [[60, -45], [100, -20], [150, 10], [210, 40], [280, 66]],
], PATHS0 = [
  [[4, -4], [30, -22], [70, -45], [120, -70], [190, -105], [260, -140], [330, -165], [420, -190]],
  [[-30, 40], [-5, 16], [14, -10], [40, -48], [62, -80], [90, -118]],
  [[60, -45], [100, -20], [150, 10], [210, 40], [280, 66]],
];
export function pathDist(x, z, L = PATHS) {
  let best = 1e9;
  for (const P of L) for (let k = 0; k < P.length - 1; k++) {
    const [ax, az] = P[k], [bx, bz] = P[k + 1], dx = bx - ax, dz = bz - az;
    const t = sat(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

// ------------------------------------------------------------------ colours (linear) measured off the photos
const C = {
  dust: new Color(0.28, 0.245, 0.215), straw: new Color(0.38, 0.33, 0.25), green: new Color(0.16, 0.175, 0.09), path: new Color(0.52, 0.45, 0.34),
  orch: new Color(0.055, 0.085, 0.035), farm: new Color(0.16, 0.175, 0.075), fallow: new Color(0.33, 0.27, 0.18), village: new Color(0.36, 0.32, 0.26),
  sage: new Color(0.17, 0.17, 0.12), stony: new Color(0.38, 0.35, 0.31),
  bed: new Color(0.27, 0.235, 0.18), foot: new Color(0.155, 0.14, 0.10), scree: new Color(0.36, 0.33, 0.28),
};
const tmp = new Color();
// the ground's colour at (x, z) (the rock's colour is drawn in the shader), the rock weight and an occlusion
export function groundLook(x, z, y, slope, curv, out) {
  const L = lookOf(x, z, y, slope, curv, out), s = scree(x, z); if (s <= 0) return L;
  // the scree under the S mountain's wall (f138, f156): buff rubble, bushes and grass between, no beds in it
  const n = fbm(x * 0.05, z * 0.02 + 3, 3), m = fbm(x * 0.2, z * 0.12, 2); tmp.setRGB(0.8, 0.62, 0.44).lerp(C.sage, sstep(0.5, 0.66, n) * 0.4).multiplyScalar(0.8 + m * 0.55); if (m > 0.62) tmp.lerp(C.green, 0.5);
  { const [u, D] = screeAt(x, z), run = fbm(u * 5.2, 2 + D * 0.006, 3), foot = sstep(30, 4, D); tmp.lerp(new Color(0.78, 0.56, 0.4), sstep(0.5, 0.62, run) * 0.6).multiplyScalar((0.82 + 0.5 * (run - 0.3)) * (1 - 0.3 * foot)); }   // runs of fresh rubble down the fall line, brownish pink; the wall's shade at its foot
  out.lerp(tmp, s); return { rock: L.rock * (1 - 0.92 * s), ao: L.ao };
}
function lookOf(x, z, y, slope, curv, out) {
  const gw = gorgeWeight(x, z);
  if (gw > 0.5) { const rock = gorgeLook(x, z, slope, fbm, out, STATE.complete), hollow = Math.max(0, curv); return { rock, ao: sat(0.95 + curv * 0.3) * (1 - rock) + sat(1.02 - hollow * 0.8) * rock }; }   // Tang-e Chogan
  if (bankLook(x, z, fbm, out, STATE.complete) >= 0) return { rock: 0, ao: sat(0.95 + curv * 0.3) };   // the river along the city, its banks and the field behind them
  const n = fbm(x * 0.011, z * 0.011, 4), m = fbm(x * 0.06 + 31, z * 0.06 + 17, 3), f = fbm(x * 0.35 + 5, z * 0.35, 2);
  const dCity = Math.hypot((x - 250) / 900, (z + 60) / 650);
  const raw = demAt(x, z), mm = mountainMask(raw); let plain = false;
  const rock = sat(Math.max(mm * 1.1, sstep(0.38, 0.7, slope)) * (1 - sat((1.0 - dCity) * 6)));
  if (STATE.complete && inCity(x, z)) {
    // the living city: trodden earth and gypsum dust, paler along the middle of the streets, damp and dark in places
    out.copy(C.path).lerp(C.dust, sat((m - 0.35) * 2) * 0.5).multiplyScalar(1.25 + f * 0.3); out.b *= 0.78; out.g *= 0.94; fieldLook(x, z, fbm, out, true);
  } else if (!STATE.complete && (dCity < 1.05 || inCity(x, z)) && !across(x, z)) {
    // the ruin field: dust, straw grass in drifts, green where water stays (hollows, lower ground, near the river)
    out.copy(C.dust).lerp(C.straw, sat((m - 0.38) * 2.4) * 0.8);
    const d0 = Math.hypot(x, z);
    out.lerp(C.green, sat((n - 0.55) * 2.5 + Math.min(0.3, curv * 0.6)) * 0.4 * sstep(10, 22, d0));
    // farther out (b010): patches of grey-green low growth and grey stony ground, 10-40 m across
    const pg = fbm(x * 0.028 + 11, z * 0.028 - 4, 3), far = sstep(35, 90, d0);
    out.lerp(C.sage, sat((pg - 0.47) * 3.5) * 0.85 * far);
    out.lerp(C.stony, sat((0.43 - pg) * 4) * 0.6 * far);
    { const w = sstep(-60, -260, z + Math.min(0, x + 60) * 0.55) * (1 - sstep(200, 420, x)); if (w > 0) out.lerp(tmp.setRGB(0.2, 0.275, 0.12), w * sat(0.62 + (m - 0.42) * 1.6 + (n - 0.5) * 0.8) * 0.9); }   // the field's N and W are the greenest (satellite picture)
    out.multiplyScalar(0.9 + f * 0.2); fieldLook(x, z, fbm, out, false);
    const pd = pathDist(x, z); if (pd < 3) out.lerp(C.path, (1 - sstep(0.6, 2.4, pd)) * 0.85);
    { const k = digNorth(x, z); if (k > 0) out.lerp(tmp.setRGB(0.62, 0.55, 0.45).multiplyScalar(0.8 + f * 0.4), k * 0.85); }
    if (d0 < 62) {   // the digs: the court and lanes in pale grey-buff grit, the rooms' floors earth and spring grass, the field round them grassy (b010, b023, b079)
      const k = dugLook(x, z), gr = growth(x, z, k), edge = 1 - sstep(44, 62, d0);
      if (k > 0.5) out.lerp(tmp.setRGB(0.61, 0.525, 0.405).multiplyScalar(0.84 + f * 0.3), sat(k * 1.3)); else if (k > 0) out.lerp(tmp.setRGB(0.42, 0.355, 0.25), 0.7);
      if (slope > 0.45) out.lerp(tmp.setRGB(0.5, 0.4, 0.28).multiplyScalar(0.75 + f * 0.5), sstep(0.45, 0.8, slope) * 0.9);
      out.lerp(tmp.setRGB(0.235, 0.21, 0.085).lerp(C.straw, sat((m - 0.45) * 3) * 0.45), gr * 0.72 * edge * (1 - 0.8 * sstep(0.5, 0.85, slope)) * sat((pd - 0.8) / 2));
      const hp = k <= 0 ? heap(x, z) : 0; if (hp > 0.1) out.lerp(tmp.setRGB(0.5, 0.46, 0.38), sat(hp) * 0.75 * sat((f - 0.2) * 3)); }
  } else if (STATE.complete && beside(x, z)) { out.copy(C.dust).lerp(C.straw, sat((m - 0.38) * 2.4) * 0.8); fieldLook(x, z, fbm, out, true);   // the strip between the wall and the river
  } else {
    plain = true;
    // the plain: fields and orchards in a patchwork turned with the land, fallow strips, villages
    const [h, e] = parcel(x + (n - 0.5) * 60, z + (m - 0.5) * 18);
    out.copy(h < 0.45 ? C.orch : h < 0.66 ? C.farm : C.fallow).multiplyScalar(0.8 + ((h * 37.7) % 1) * 0.55).lerp(C.dust, sat((m - 0.5) * 0.6)); out.lerp(C.foot, sat(1 - e / 0.17) * 0.9);   // (lanes and hedges between them)
  }
  // the foot of the mountains: scree and bare soil in fans
  // (b010, b085): a darker scrubby foothill, grey scree and stones, not a pale sand apron
  const foot = sat(mm * 4.5 + sstep(0.1, 0.3, slope) * 0.8) * (1 - rock);
  tmp.copy(C.foot).lerp(C.scree, sat((m - 0.42) * 2.5) * 0.8).multiplyScalar(0.75 + f * 0.45); out.lerp(tmp, foot * 0.95);
  // occlusion: on the ground the hollows stay light (green, damp); on the rock the clefts and gullies go dark
  return { plain: plain && foot < 0.3, rock, ao: sat(0.92 + curv * 0.45) * (1 - rock) + sat(1.02 - Math.max(0, curv) * 0.95) * rock };
}

// ------------------------------------------------------------------ terrain grids
// in slices of some 7 ms (bishapur.js builds one state while the other is shown)
function* gridArrays(x0, x1, z0, z1, step, drop, heightAt, detail, bare) {
  const nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), rk = new Float32Array(nx * nz * 2), bed = new Float32Array(nx * nz);
  const H = new Float32Array(nx * nz); let t = performance.now(); const late = () => performance.now() - t > 7;
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const x = x0 + i * step, z = z0 + j * step; H[j * nx + i] = heightAt(x, z); } if (late()) { yield; t = performance.now(); } }
  const c = new Color(), at = (i, j) => H[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
  if (detail) {
    // fine detail on the slope of the smooth surface (crags, ribs, thin beds; site.js cragDetail)
    const D = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) { if (late()) { yield; t = performance.now(); } for (let i = 0; i < nx; i++) {
      const slope = Math.min(1, Math.hypot(at(i + 1, j) - at(i - 1, j), at(i, j + 1) - at(i, j - 1)) / (2 * step));
      D[j * nx + i] = detail(x0 + i * step, z0 + j * step, H[j * nx + i], slope);
    } }
    for (let k = 0; k < H.length; k++) H[k] += D[k];
  }
  for (let j = 0; j < nz; j++) { if (late()) { yield; t = performance.now(); } for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = x0 + i * step, z = z0 + j * step, y = H[k];
    const hx = at(i + 1, j) - at(i - 1, j), hz = at(i, j + 1) - at(i, j - 1);
    const slope = Math.min(1, Math.hypot(hx, hz) / (2 * step));
    if (bare && bare[k] && slope > 0.12) { pos[k * 3] = x; pos[k * 3 + 1] = y - drop; pos[k * 3 + 2] = z; col[k * 3] = C.foot.r; col[k * 3 + 1] = C.foot.g; col[k * 3 + 2] = C.foot.b; rk[k * 2] = ROCKY.rock; rk[k * 2 + 1] = ROCKY.ao; continue; }   // (bare mountain: all of its look is the sheet's own picture)
    // concavity over ~3 cells (positive in hollows and gullies, negative on ridges and ledge edges)
    const r = Math.max(1, Math.round(12 / step));
    const curv = Math.max(-1, Math.min(1, ((at(i + r, j) + at(i - r, j) + at(i, j + r) + at(i, j - r)) / 4 - y) / (r * step) * 2.5));
    pos[k * 3] = x; pos[k * 3 + 1] = y - drop; pos[k * 3 + 2] = z;
    const L = detail && slope > 0.12 && isBare(x, z) ? ROCKY : groundLook(x, z, y, slope, curv, c);   // (bare mountain: all of its look is the sheet's own picture)
    if (L === ROCKY) c.copy(C.foot);
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    rk[k * 2] = L.rock; rk[k * 2 + 1] = L.ao; bed[k] = L.rock > 0.01 ? detail ? 0 : bedCoord(x, y + drop * 0, z) : L.plain ? -1 : 0;   // (-1: the plain's fields, drawn in the shader)
  } }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let q = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1;
    idx[q++] = a; idx[q++] = d; idx[q++] = b; idx[q++] = b; idx[q++] = d; idx[q++] = e;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setIndex(new BufferAttribute(idx, 1)); g.computeVertexNormals();
  return { pos, col, rk, bed, idx, nor: g.attributes.normal.array };
}
const isBare = (x, z) => scree(x, z) <= 0 && gorgeWeight(x, z) <= 0 && mountainMask(demAt(x, z)) > 0.96;
function laid({ pos, col, rk, bed, idx, nor }) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('aCol', new BufferAttribute(col, 3));
  g.setAttribute('aRock', new BufferAttribute(rk, 2)); g.setAttribute('aBed', new BufferAttribute(bed, 1));
  g.setAttribute('normal', new BufferAttribute(nor, 3)); g.setIndex(new BufferAttribute(idx, 1));
  return g;
}

const ROCKY = { rock: 1, ao: 1 };
const v3 = (a) => `vec3(${a.map((v) => v.toFixed(4)).join(', ')})`;
// the complete city: the ways people walk about the monument beside the two streets (outline.js's frame): off the cross street, round the platform, to the well and the doors S of it
const WALKS = [[-26, -8, -5.2, -4.8], [-5.2, -4.8, 5, -4.4], [5, -4.4, 16, -2.6], [-5.2, -4.8, -5.4, 4.2], [-5.4, 4.2, 3.5, 9.6], [5, -4.4, 5.6, 3], [5.6, 3, 3.5, 9.6], [3.5, 9.6, 18, 7], [-5.4, 4.2, -24, 7]].map(([a, b, c, d]) => [...cityXZ(a, b), ...cityXZ(c, d)]);
const STRAW = `
        // short straws lying about, one a cell of 17 cm at most, two lays; averaged out once thinner than a pixel
        float strawF(vec2 p, float dens, float px) { float s = 0.0; for (int k = 0; k < 2; k++) { vec2 q = p / 0.17 + float(k) * vec2(0.47, 0.53), i = floor(q); float h = hash2(i + float(k) * 7.3); if (h < dens) { float a = h / dens * 6.2832, c = cos(a), e = sin(a); vec2 d = fract(q) - 0.5; d = vec2(c * d.x + e * d.y, c * d.y - e * d.x); s = max(s, (1.0 - smoothstep(0.007, 0.014 + px, abs(d.y + 0.35 * d.x * d.x))) * (1.0 - smoothstep(0.12 + 0.24 * fract(h * 91.7), 0.16 + 0.24 * fract(h * 91.7), abs(d.x))) * (0.45 + 0.55 * fract(h * 37.1))); } } return mix(s, dens * 0.03, smoothstep(0.08, 0.3, px)); }
        `;
// band: the fine sheet along the river (bank/ground.js), whose aBed says how much of the ground is river gravel
// sheet: { map, box } of one of the two mountains (mountains/relief.js), whose rock is drawn from its own picture
function terrainMaterial(groundTex, noise, band = false, sheet = null) {
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0 });
  const whole = STATE.complete;   // (kept: the shader may be made later, while the other state is being built)
  mat.userData.shade = { value: new Color(1, 1, 1) };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uGravel = GRAVEL; sh.uniforms.uGround = { value: groundTex.map }; sh.uniforms.uGroundN = { value: groundTex.normalMap }; sh.uniforms.uNoise = { value: noise }; sh.uniforms.uShade = mat.userData.shade; if (sheet) sh.uniforms.uMt = { value: sheet.map }; { const r = whole ? null : rubble(); sh.uniforms.uRub = { value: r?.mapB ?? null }; sh.uniforms.uRubN = { value: r?.normalB ?? null }; } if (whole) { sh.uniforms.uLamp = uLamp; sh.uniforms.uLampOn = uLampOn; }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 aCol; attribute vec2 aRock; attribute float aBed;
        varying vec3 vCol; varying vec2 vRock; varying float vBed; varying vec3 vW; varying vec3 vNW; varying float vDist;`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        vCol = aCol; vRock = aRock; vBed = aBed; vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vNW = normalize(mat3(modelMatrix) * objectNormal);
        vDist = -mvPosition.z;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D uGround, uGroundN; uniform sampler2D uNoise; uniform sampler2D uGravel; uniform sampler2D uRub, uRubN;
        varying vec3 vCol; varying vec2 vRock; varying float vBed; varying vec3 vW; varying vec3 vNW; varying float vDist;${sheet ? ' uniform sampler2D uMt;' : ''}
        float hash1(float n) { return fract(sin(n) * 43758.5453); }
        float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float tH; vec2 gSl; uniform vec3 uShade;${whole ? '\n' + lampGLSL + '\n' + STRAW + 'float segD(vec2 p, vec4 s) { vec2 d = s.zw - s.xy; return length(p - s.xy - d * clamp(dot(p - s.xy, d) / dot(d, d), 0.0, 1.0)); }' : ''}`)
      .replace('#include <map_fragment>', `
        vec3 nW0 = normalize(vNW);
        float rock = vRock.x;
        // derivatives first (they must not sit inside the branches below)
        float b = vBed, aa = clamp(fwidth(b) * 2.5, 0.0, 1.0), aa2 = clamp((fwidth(b * 9.0) - 0.12) * 1.6, 0.0, 1.0);
        vec2 cc = vW.xz / 6.5; float pxs = fwidth(cc.x) + 0.0001;
        vec2 gc = vW.xz / 2.6; float gpx = fwidth(gc.x) + 0.0001;
        float fade = smoothstep(260.0, 30.0, vDist); vec2 gdx = dFdx(vW.xz), gdy = dFdy(vW.xz);
        vec3 ground = vCol, rc = vec3(0.0); tH = 0.0; gSl = vec2(0.0);
        if (rock < 0.99) {
          // ---- the ground: the detail texture at two scales, fading with distance
          vec3 gA = texture2D(uGround, vW.xz * 0.125).rgb, gB = texture2D(uGround, vW.xz * 0.029 + vec2(0.31, 0.57)).rgb;
          float inG = ${band ? 'clamp(vBed, 0.0, 1.0)' : `max(smoothstep(662.0, 700.0, vW.x), smoothstep(596.0, 616.0, vW.x) * smoothstep(-372.0, -392.0, vW.z)) * smoothstep(-90.0, -140.0, vW.z) * smoothstep(1600.0, 1500.0, vW.x) * smoothstep(-640.0, -600.0, vW.z)`};   // 1 in Tang-e Chogan: its colours come ready, gravel without grass in it
          vec3 gd = (gA * 0.55 + gB * 0.45) * 1.28; gd = mix(gd, vec3(dot(gd, vec3(0.34))), max(0.8 * inG, 0.9 * smoothstep(0.46, 0.58, dot(vCol, vec3(0.34)))));${whole ? ' gd = mix(gd, vec3(dot(gd, vec3(0.34))), 0.9);' : ''}   // (complete: trodden earth, no green in it)
          ground = vCol * mix(vec3(0.9), gd, 0.25 + 0.6 * fade);
          { // the plain's fields: crooked parcels with hedges and lanes between them, orchards tree by tree in rows (satellite picture; as parcel() in bank/course.js has them)
            float pl = rock < 0.01 ? clamp(-vBed, 0.0, 1.0) : 0.0; if (pl > 0.02) { vec4 w0 = texture2D(uNoise, vW.xz * 0.0021), w9 = texture2D(uNoise, vW.xz * 0.013); vec2 P = vW.xz + (w0.rg - 0.5) * 46.0, q = vec2((P.x * 0.83 + P.y * 0.56) / 82.0, (P.y * 0.83 - P.x * 0.56) / 64.0), i = floor(q); float a = 9.0, bb = 9.0, id = 0.0;
              for (int m = -1; m < 2; m++) for (int n = -1; n < 2; n++) { vec2 c = i + vec2(float(m), float(n)); float h = hash2(c), d = max(abs(q.x - c.x - 0.2 - 0.6 * h), abs(q.y - c.y - 0.2 - 0.6 * hash2(c.yx + 9.0))); if (d < a) { bb = a; a = d; id = h; } else if (d < bb) bb = d; }
              float k = fract(id * 7.13), t = fract(id * 37.7), e = (bb - a) * 70.0, an = id * 6.283, pp = 5.0 + 2.5 * t; vec2 r2 = mat2(cos(an), sin(an), -sin(an), cos(an)) * vW.xz / pp; float px2 = max(gpx * 2.6 / pp, 1e-4), tr = mix(1.0 - smoothstep(0.36 - px2, 0.36 + px2, length(fract(r2) - 0.5)), 0.42, smoothstep(0.25, 0.7, px2));
              vec3 soil = mix(vec3(0.27, 0.2, 0.125), vec3(0.4, 0.32, 0.215), t) * (0.8 + 0.4 * w9.g), f = k < 0.5 ? mix(mix(soil, vec3(0.13, 0.15, 0.06), 0.55), vec3(0.04, 0.07, 0.024) * (0.8 + 0.6 * t), tr) : k < 0.72 ? mix(vec3(0.1, 0.16, 0.045), vec3(0.2, 0.21, 0.095), t) * (0.82 + 0.36 * w9.b) : soil;
              float hd = step(0.4, fract(id * 91.7)); f = mix(hd > 0.5 ? vec3(0.06, 0.075, 0.032) * (0.7 + 0.8 * w9.r) : vec3(0.47, 0.41, 0.32), f, smoothstep(hd * 1.6 + 0.5, hd * 2.2 + 1.4, e + (w9.a - 0.5) * 3.0)); ground = mix(ground, f * mix(vec3(0.95), gd, 0.4 * fade), pl); } }
          vec4 gn0 = texture2D(uNoise, vW.xz * 0.045 + 0.4);
          if (inG > 0.0) { // the gorge's river gravel and gravelled path, stone by stone (gorge/gravel-tex.js), at two sizes, so that no tile shows; its mean tone holds far off
            float gl = dot(vCol, vec3(0.34)), gm = inG * smoothstep(0.27, 0.42, gl), bed = smoothstep(0.6, 0.72, gl); if (gm > 0.0) { mat2 R1 = mat2(0.83, 0.56, -0.56, 0.83); float z1 = 1.0 / mix(1.5, 4.2, step(0.5, bed)), z2 = 1.0 / 12.0;   // (the path: finer)
              vec4 s1 = textureGrad(uGravel, vW.xz * z1, gdx * z1, gdy * z1), s2 = textureGrad(uGravel, R1 * vW.xz * z2, R1 * gdx * z2, R1 * gdy * z2); float big = smoothstep(0.36, 0.66, gB.g * 0.6 + gn0.r * 0.5) * bed; vec4 st = mix(s1, s2, big);
              ground = mix(ground, vCol * mix(0.6 + 0.76 * st.r, 0.42 + 1.12 * st.r, bed) * mix(vec3(0.95, 0.98, 1.04), vec3(1.07, 1.0, 0.9), st.g), gm); gSl = gm * smoothstep(90.0, 10.0, vDist) * mix(s1.ba - 0.5, (s2.ba - 0.5) * R1, big) * 1.5; } }
${whole ? '' : `
          { // today, the fortress's hill: its W slope a carpet of fallen stone, pinkish buff, green in the hollows between (q01, f248); the stones at three sizes, so that some are told apart from the road below too
            float hm = smoothstep(712.0, 770.0, vW.x) * smoothstep(1012.0, 1000.0, vW.x) * smoothstep(-338.0, -318.0, vW.z) * smoothstep(-84.0, -112.0, vW.z) * smoothstep(2.0, 7.0, vW.y);
            if (hm > 0.0) { vec4 w2 = texture2D(uNoise, vW.xz * 0.019 + 0.6), w3 = texture2D(uNoise, vW.xz * 0.11); mat2 R1 = mat2(0.83, 0.56, -0.56, 0.83); vec2 P2 = R1 * vW.xz, G2x = R1 * gdx, G2y = R1 * gdy;
              vec4 s1 = textureGrad(uRub, vW.xz / 2.3, gdx / 2.3, gdy / 2.3), s2 = textureGrad(uRub, P2 / 6.1, G2x / 6.1, G2y / 6.1), s3 = textureGrad(uRub, vW.xz / 15.0 + 0.3, gdx / 15.0, gdy / 15.0); float k3 = smoothstep(70.0, 170.0, vDist), k2 = smoothstep(18.0, 60.0, vDist);
              vec3 st = mix(mix(s1.rgb, s2.rgb, 0.25 + 0.55 * k2), s3.rgb, 0.45 * k3); float cov = smoothstep(0.3, 0.52, w2.g * 0.62 + w3.r * 0.42) * hm; st = max(st + (st - 0.3) * 0.9 * k3, 0.06); st = mix(vec3(dot(st, vec3(0.34))), st, 0.55) * vec3(2.5, 1.84, 1.26) * (0.72 + 0.6 * w2.r);
              ground = mix(ground, mix(vec3(0.17, 0.185, 0.07), vec3(0.34, 0.28, 0.18), smoothstep(0.35, 0.62, w3.g * 0.5 + w2.b * 0.55)) * (0.75 + 0.5 * w3.b), hm * 0.8); ground = mix(ground, st, cov * 0.9);
              gSl += cov * smoothstep(110.0, 12.0, vDist) * ((textureGrad(uRubN, vW.xz / 2.3, gdx / 2.3, gdy / 2.3).xy - 0.5) * 0.9 + (textureGrad(uRubN, P2 / 6.1, G2x / 6.1, G2y / 6.1).xy - 0.5) * R1 * 0.8); } }`}
${whole ? '' : `
          { // today, round the columns: grit and small stones on the trodden court; on the field about it a carpet of rubble with grass between (b010, b023); bare earth full of stones on the cut sides of the digs
            float dc = length(vW.xz); if (dc < 330.0) { vec4 w2 = texture2D(uNoise, vW.xz * 0.033 + 0.1), w3 = texture2D(uNoise, vW.xz * 0.21); float lum = dot(vCol, vec3(0.34)), gy = clamp((vCol.g / max(vCol.r, 0.01) - 0.83) * 9.0, 0.0, 1.0), cut = (1.0 - smoothstep(0.66, 0.84, nW0.y)) * (1.0 - smoothstep(40.0, 60.0, dc)), court = smoothstep(0.34, 0.44, lum) * (1.0 - smoothstep(38.0, 48.0, dc)) * (1.0 - cut);
              mat2 R1 = mat2(0.83, 0.56, -0.56, 0.83); vec2 side = vec2(abs(nW0.x) > abs(nW0.z) ? vW.z : vW.x, vW.y); vec4 s1 = textureGrad(uRub, vW.xz / 2.3, gdx / 2.3, gdy / 2.3), s2 = textureGrad(uRub, R1 * vW.xz / 3.7, R1 * gdx / 3.7, R1 * gdy / 3.7);
              vec2 n1 = textureGrad(uRubN, vW.xz / 2.3, gdx / 2.3, gdy / 2.3).xy - 0.5, n2 = textureGrad(uRubN, R1 * vW.xz / 3.7, R1 * gdx / 3.7, R1 * gdy / 3.7).xy - 0.5; float g1 = dot(s1.rgb, vec3(0.34));
              float grit = smoothstep(0.35, 0.65, w3.g * 0.6 + w2.r * 0.5); ground = mix(ground, vCol * mix(vec3(0.86 + 0.5 * (w3.r - 0.4)), 0.42 + 1.55 * s1.rgb, 0.35 + 0.5 * grit), court * (1.0 - 0.5 * gy)); gSl += court * (0.3 + 0.7 * grit) * smoothstep(40.0, 5.0, vDist) * n1 * 0.7;
              float fm = smoothstep(9.0, 26.0, dc) * (1.0 - smoothstep(220.0, 330.0, dc)) * (1.0 - court) * (1.0 - cut) * (1.0 - smoothstep(0.44, 0.52, lum)), rub = smoothstep(0.42, 0.62, w2.g * 0.7 + w3.r * 0.42), st = smoothstep(0.42, 0.62, s2.a);
              vec3 mat1 = mix(vec3(0.115, 0.14, 0.045), vec3(0.3, 0.27, 0.13), smoothstep(0.3, 0.68, w3.g * 0.65 + g1 * 0.6)); mat1 = mix(mat1, s2.rgb * 0.95, st * (0.03 + 0.5 * rub));
              ground = mix(ground, mat1, fm * 0.75); gSl += fm * st * (0.2 + 0.8 * rub) * smoothstep(80.0, 10.0, vDist) * n2 * R1 * 1.2;
              if (cut > 0.0) ground = mix(ground, texture2D(uRub, side / 3.2).rgb * vec3(0.95, 0.88, 0.8) * (0.7 + 0.5 * w2.r), cut * 0.92); } }`}
          // beyond the grass tufts: the field's mottle of straw, green and bare earth
          vec4 gn = texture2D(uNoise, vW.xz * 0.045);
          ground *= mix(0.78 + 0.4 * gn.b * gn.g * 1.6, 1.0, fade);
${whole ? `
          { // trodden earth: broad soft patches, and paler, smoother ground worn along the walking lines of the square
            float dc = length(vW.xz); vec4 w1 = texture2D(uNoise, vW.xz * 0.021 + 0.2);
            ground *= mix(vec3(1.0), vec3(1.0, 0.95, 0.9) * (0.8 + 0.5 * w1.r), 1.0 - smoothstep(60.0, 110.0, dc));
            if (dc < 34.0) { float wd = 1e3; ${WALKS.map((q) => `wd = min(wd, segD(vW.xz, vec4(${q.map((v) => v.toFixed(1)).join()})));`).join(' ')}
              float wk = (1.0 - smoothstep(0.2, 2.2, wd + (w1.g - 0.5) * 2.2 + (gn.r - 0.5) * 1.6)) * (1.0 - smoothstep(24.0, 34.0, dc));
              ground = mix(ground, vCol * vec3(1.2, 1.16, 1.12) * (0.88 + 0.25 * gA.r), wk * 0.75);
              }
            float mu, su = vW.x * 0.81915 - vW.z * 0.57358, sv = vW.x * 0.57358 + vW.z * 0.81915; mu = 21.8 + 0.034 * sv; float md = min(abs(su - mu), abs(sv + 12.0));
            if (md < 7.0 && dc < 420.0) { // the two main streets: a paler way worn down the middle, two shallow tracks in it, dust swept to the walls, a dark gutter line off the middle
              float al = abs(su - mu) < abs(sv + 12.0) ? sv : su, wob = (texture2D(uNoise, vec2(al * 0.011, 0.3)).r - 0.5) * 2.6, e = md + (w1.g - 0.5) * 1.6 + (gn.r - 0.5) * 0.9, k = 1.0, main = abs(su - mu) < abs(sv + 12.0) ? 1.0 : 0.6;
              float mid = 1.0 - smoothstep(1.4, 3.6, e), sd = abs(su - mu) < abs(sv + 12.0) ? su - mu : sv + 12.0, rt = exp(-pow((abs(sd + wob * 0.35) - 0.72) / 0.15, 2.0)) * smoothstep(0.42, 0.7, gn.b + w1.r * 0.35) + 0.7 * exp(-pow((abs(sd - 1.9 + wob * 0.5) - 0.7) / 0.14, 2.0)) * smoothstep(0.5, 0.75, gn.r + w1.b * 0.35), gt = exp(-pow((sd - 3.1 - wob * 0.25) / 0.16, 2.0));
              ground = mix(ground, vCol * vec3(1.26, 1.2, 1.12) * (0.85 + 0.3 * gA.r), mid * 0.8 * k); rt *= main; ground *= 1.0 - (0.3 * rt * fade + 0.17 * gt * smoothstep(0.35, 0.6, gn.g + w1.r * 0.2)) * k; tH -= (0.02 * rt + 0.02 * gt) * k * fade; }
            if (dc < 60.0) { // where a street runs along the open bay: the line of its fronts goes on in the ground, a low ridge of trodden dust with small stones and litter pushed out of the way
              float wv = (gn.r - 0.5) * 0.9 + (w1.g - 0.5) * 0.8, e1 = abs(sv + 6.5 + wv) + 40.0 * (step(su, -29.0) + step(mu - 5.0, su)), e2 = abs(su - mu + 5.5 + wv) + 40.0 * (step(sv, -6.0) + step(12.0, sv)), ed = min(e1, e2), rd = 1.0 - smoothstep(0.05, 0.75, ed);
              vec2 sq = vW.xz / 0.11 + (vec2(gA.r, gB.g) - 0.4) * 1.6, si = floor(sq), sf = fract(sq) - 0.5; float sh2 = hash2(si + 11.0), sr = 0.1 + 0.24 * hash1(sh2 * 71.0), sa = sh2 * 40.0, lit = dot(sf, vec2(0.75, -0.66)) / sr; sf = vec2(cos(sa) * sf.x + sin(sa) * sf.y, cos(sa) * sf.y - sin(sa) * sf.x) * vec2(0.8, 1.35);
              float pb = sh2 < 0.3 * rd * smoothstep(0.3, 0.6, w1.a + 0.3 * gn.b) + 0.007 ? 1.0 - smoothstep(sr, sr + 0.1 + gpx * 12.0, abs(sf.x) * 0.6 + length(sf) * 0.55) : 0.0;
              float bay = step(-6.5, sv) * step(su, mu - 5.5); ground *= 1.0 - 0.13 * bay * (0.6 + 0.8 * w1.b); ground = mix(ground, vCol * vec3(0.8, 0.74, 0.66), rd * 0.55); ground = mix(ground, vCol * vec3(1.0, 0.95, 0.88) * (0.62 + 0.45 * hash1(sh2 * 13.0)) * (1.0 + 0.4 * clamp(lit, -1.0, 1.0)), pb * 0.85); tH += 0.03 * rd + 0.02 * pb; }
            if (dc < 62.0 || (md < 6.0 && gpx < 0.02)) { // where the animals stand: trampled straw and dung; a few straws everywhere; wet earth round the well
              float hy = 0.0, spx = gpx * 15.3; ${[...DONKEYS, ...CAMELS].map(([x, z]) => `hy = max(hy, 1.0 - smoothstep(0.3, 2.7, length(vW.xz - vec2(${x.toFixed(1)}, ${z.toFixed(1)})) + (w1.a - 0.5) * 2.4 + (gn.r - 0.5) * 1.2));`).join(' ')}
              vec2 wl = vW.xz - vec2(${WELL[0].toFixed(1)}, ${WELL[1].toFixed(1)}); float wet = 1.0 - smoothstep(1.0, 2.5, length(wl) + (gn.r - 0.5) * 1.5 + (w1.g - 0.5) * 1.4);
              ground *= mix(vec3(1.0), vec3(0.5, 0.47, 0.45), wet * 0.85); ground = mix(ground, vCol * vec3(0.95, 0.86, 0.66) * (0.7 + 0.4 * gA.r), hy * 0.5);
              float sw = strawF(vW.xz, 0.02 + 0.05 * smoothstep(0.5, 0.8, w1.b) + 0.7 * hy, spx) * (1.0 - wet); ground = mix(ground, vCol * vec3(2.3, 2.0, 1.35), sw * 0.8); tH += 0.004 * sw;
              vec2 dq = vW.xz / 0.3, di = floor(dq); float dh = hash2(di + 3.7), dp = 0.003 + 0.34 * hy, dr = dh < dp ? 1.0 - smoothstep(0.05, 0.17 + gpx * 4.0, length(fract(dq) - 0.3 - 0.4 * vec2(hash1(dh * 91.0), hash1(dh * 57.0))) + (gA.g - 0.5) * 0.06) : 0.0;
              ground = mix(ground, vec3(0.14, 0.1, 0.055), dr * 0.75); tH += 0.012 * dr; } }` : ''}
          vec2 pq = abs(vW.xz - vec2(510.0, -172.0)) - vec2(78.0, 66.0); float offPal = smoothstep(-6.0, 10.0, max(pq.x, pq.y));   // 0 on the palace quarter's ground, walked on and flown over
          { // its relief from its own picture of slopes (from the screen's own differences it broke into squares of 2 x 2 pixels close by)
            float bk = (1.0 - rock) * smoothstep(60.0, 8.0, vDist) * ${whole ? '0.12' : '0.17'} * mix(0.12, 1.0, offPal) * (1.0 - inG); if (bk > 0.001) gSl -= bk * (textureGrad(uGroundN, vW.xz * 0.125, gdx * 0.125, gdy * 0.125).xy * 2.0 - 1.0); }
          // beyond the tufts and stones near the camera: the field seen from afar is flecked with dark shrubs and
          // pale rubble (b010); one dot per 2.6 m cell at most, averaged out once a dot is smaller than a pixel
          float sp = smoothstep(22.0, 55.0, vDist) * (1.0 - smoothstep(900.0, 1600.0, vDist));
          sp *= 1.0 - clamp(-vBed, 0.0, 1.0); sp *= offPal * (1.0 - inG) * (1.0 - smoothstep(1020.0, 1080.0, vW.x) * smoothstep(1980.0, 1920.0, vW.x) * smoothstep(-330.0, -300.0, vW.z) * smoothstep(150.0, 90.0, vW.z)) * ${whole ? '0.0' : '1.0'};   // (complete: streets, gardens and tilled fields, no wild scrub)
          sp *= smoothstep(${whole ? '58.0, 95.0' : '30.0, 55.0'}, length(vW.xz));   // (round the columns the ground has its own stones and tufts)
          sp *= 1.0 - smoothstep(0.3, 0.7, normalize(cameraPosition - vW).y);   // (from above they stood on the ground like discs)
          { vec2 wq = abs(vW.xz - vec2(-350.0, 533.0)) - vec2(60.0, 50.0); sp *= smoothstep(-2.0, 7.0, max(wq.x, wq.y)) * smoothstep(7.0, 12.0, length(vW.xz - vec2(-274.9, 235.9))) * smoothstep(7.0, 12.0, length(vW.xz - vec2(-442.0, 287.0))); }   // (none in the mosque, the bath, the four arches)
          if (sp > 0.0) {
            vec2 gi = floor(gc); float gh = hash2(gi + 17.0);
            vec2 go = vec2(hash1(gh * 11.3), hash1(gh * 37.9)) * 0.6 + 0.2;
            float gdn = gn.r * 0.7 + texture2D(uNoise, vW.xz * 0.011 + vec2(0.7, 0.1)).g * 0.6;
            float pSh = 0.03 + 0.30 * smoothstep(0.45, 0.85, gdn) + 0.3 * smoothstep(0.03, 0.25, rock) * (1.0 - smoothstep(0.5, 0.9, rock)), pSt = 0.10 + 0.18 * smoothstep(0.55, 0.2, gdn);
            float rS = 0.16 + 0.2 * hash1(gh * 5.1), rT = 0.07 + 0.07 * hash1(gh * 7.7), dd = length(fract(gc) - go);
            float far = smoothstep(0.15, 0.5, gpx);
            float sh = gh < pSh ? 1.0 - smoothstep(rS - gpx, rS + gpx, dd) : 0.0;
            float stn = gh > 1.0 - pSt ? 1.0 - smoothstep(rT - gpx, rT + gpx, dd) : 0.0;
            sh = mix(sh, pSh * 3.14 * rS * rS, far); stn = mix(stn, pSt * 3.14 * rT * rT, far);
            ground = mix(ground, ${v3([0.045, 0.055, 0.03])}, sh * sp * (1.0 - rock));
            ground = mix(ground, ${v3([0.50, 0.46, 0.39])}, stn * sp * (1.0 - rock) * 0.85);
          }
        }
        vec3 nMt = nW0;
${sheet ? mountainLook(sheet.box) : `
        if (rock > 0.01) {
          // ---- the rock: tilted beds, the scarp of each bed a dark line, thin beds inside, grit, fissures, shrubs
          vec4 nB = texture2D(uNoise, vW.xz * 0.0009), nM = texture2D(uNoise, vW.xz * 0.011);
          b += (nM.g - 0.5) * 0.06;
          float fb = fract(b), ib = floor(b), hb = hash1(ib * 1.37 + 3.1);
          // the scarp of each bed: a broad dark band with a ragged upper edge (b031, f178: dark bands a quarter to a
          // third of each bed, pale smooth dip slopes between)
          float rag = (nM.b - 0.5) * 0.12;
          // the band's width varies bed to bed, it runs on to the foot of the scarp and its shadow falls on the next
          // bed; along the strike each band swells and pinches out (f001, f178)
          float w0 = 0.70 + 0.18 * hb, pinch = smoothstep(0.2, 0.5, texture2D(uNoise, vW.xz * 0.0032 + vec2(ib * 0.137, ib * 0.071)).g);
          float scarp = (smoothstep(w0 + rag, w0 + 0.12 + rag, fb) * (1.0 - smoothstep(0.988, 1.0, fb)) + (1.0 - smoothstep(0.0, 0.06 + 0.05 * hb, fb)) * 0.7)
            * (0.25 + 0.75 * step(0.35, hb)) * (0.08 + 0.92 * pinch * smoothstep(0.38, 0.6, texture2D(uNoise, vW.xz * 0.0061 + vec2(ib * 0.31, 0.2)).r));   // (long stretches where the bed is buried in its own scree: b023, b045)
          // the scarps are broken into blocks with gaps between (f178): a blocky noise along the strike
          float blk = texture2D(uNoise, vec2(dot(vW.xz, vec2(0.988, -0.156)) * 0.045, ib * 0.173)).g;
          scarp *= mix(1.0, 0.35 + 0.9 * step(0.42, blk), 1.0 - aa);
          float b2 = b * 9.0 + hb * 5.0 + (nM.r - 0.5) * 1.5, f2 = fract(b2), h2 = hash1(floor(b2) * 0.731 + 1.7);
          // thin beds: no continuous lines (they read as map contours); short broken ledges only where a blocky
          // noise lets them through
          float thin = smoothstep(0.80, 0.93, f2) * smoothstep(0.35, 0.7, h2);
          rc = mix(${v3([0.80, 0.63, 0.42])}, ${v3([0.74, 0.61, 0.46])}, clamp(hb * 0.55 + (nB.a - 0.5) * 1.4 + (vW.y - 250.0) * 0.0012, 0.0, 1.0));
          float wNE = 1.0 - smoothstep(-90.0, 60.0, dot(vW.xz, vec2(0.309, 0.951)));
          float steep = smoothstep(0.35, 0.75, 1.0 - nW0.y);
          vec4 tx = steep > 0.5 ? texture2D(uNoise, vec2(vW.x - vW.z, vW.y) * 0.021) : texture2D(uNoise, vW.xz * 0.021);
          // gullies: streaks down the fall line (seen from the city, down the screen), denser on the dip slopes
          float lat = dot(vW.xz, vec2(0.156, 0.988));
          vec4 gs = texture2D(uNoise, vec2(lat * 0.028, vW.y * 0.0035 + nM.g * 0.08));
          float gully = smoothstep(0.58, 0.8, gs.r) * (1.0 - aa * 0.6);
          rc *= mix(1.0 - scarp * (0.34 + 0.2 * hb), 0.88, aa);
          rc *= mix(1.0 - thin * 0.35 * step(0.55, fract(tx.b * 5.0 + floor(b2) * 0.37)), 0.95, aa2);
          // rubbly dip slopes (f178): small block shadows over the pale rock, averaged out with distance
          vec2 rbc = vW.xz / 3.2; float rpx = fwidth(rbc.x) + 0.0001;
          float rb = texture2D(uNoise, rbc * 0.25).r;
          rc *= mix(1.0 - smoothstep(0.58, 0.66, rb) * 0.35, 0.94, smoothstep(0.2, 0.7, rpx));
          rc *= 1.0 - gully * 0.3;
          rc *= 0.74 + 0.5 * tx.g * (0.75 + 0.5 * tx.b);
          // the NE mountain and the gorge cliffs (b010, b097): grey-brown crags, mottled with darker varnished
          // faces and paler broken rock, no bedding to speak of
          float mot = clamp(nM.b * 0.9 + tx.r * 0.5 + nB.g * 0.4 - 0.55, 0.0, 1.0);
          vec3 neC = mix(${v3([0.47, 0.39, 0.31])}, ${v3([0.82, 0.70, 0.55])}, mot) * (0.8 + 0.4 * tx.g);
          neC *= 1.0 - gully * 0.25;
          // big rock faces (b010): broad pale facets and dark recesses ~150-300 m across with crisp edges, cliff
          // bands as dark broken lines following the contours, seepage streaks down the faces
          vec4 nF = texture2D(uNoise, vW.xz * 0.0006 + vec2(0.4, 0.2)), nF2 = texture2D(uNoise, vec2(vW.x - vW.z, vW.y * 2.0) * 0.0011);
          float facet = smoothstep(0.47, 0.53, nF.r + (nF2.r - 0.5) * 0.5 + (nM.g - 0.5) * 0.15);
          neC *= mix(0.76, 1.18, facet);
          float cb = vW.y / 19.0 + (nF.a - 0.5) * 3.0 + (nM.r - 0.5) * 0.4, fcb = fract(cb);
          float band = smoothstep(0.8, 0.9, fcb) * (1.0 - smoothstep(0.93, 1.0, fcb)) * smoothstep(0.35, 0.6, hash1(floor(cb) * 3.7 + floor(nF.b * 4.0)));
          neC *= 1.0 - band * 0.3 * (1.0 - aa * 0.5);
          float sk = texture2D(uNoise, vec2((vW.x + vW.z) * 0.012, vW.y * 0.004)).b;
          neC *= 1.0 - smoothstep(0.6, 0.8, sk) * 0.25;
          // treads pale, the risers of the cliff bands in their own shadow (b097: crisp dark lines under each ledge)
          float riser = smoothstep(0.5, 0.85, 1.0 - nW0.y);
          neC *= mix(1.1, 0.78, riser);
          // on the steep walls the height grid cannot make ledges: draw them (thin dark lines under each ledge, a
          // pale lip above, broken along the face, dipping a little N; b097)
          float lq = (vW.y + vW.z * 0.16) / 12.0 + (nF.a - 0.5) * 2.2 + (nM.r - 0.5) * 0.25, flq = fract(lq), ilq = floor(lq);
          float lon = step(0.42, fract(tx.a * 3.0 + ilq * 0.37)) * step(0.3, hash1(ilq * 7.13));
          float lpx = clamp(fwidth(lq) * 3.0, 0.0, 1.0);
          float lline = smoothstep(0.55 + 0.15 * hash1(ilq * 3.3), 0.85, flq) * (1.0 - smoothstep(0.94, 0.975, flq)), llip = smoothstep(0.97, 1.0, flq) + (1.0 - smoothstep(0.0, 0.04, flq));
          neC *= mix(1.0 - lline * lon * 0.6 * smoothstep(0.2, 0.6, 1.0 - nW0.y) + llip * lon * 0.12, 0.93, lpx);
          rc = mix(rc, neC, wNE * 0.88);
          // vertical fissures and dark seepage streaks on the steep cliffs
          if (steep > 0.0) {
            float fis = texture2D(uNoise, vec2((vW.x - vW.z) * 0.035, vW.y * 0.0025)).g;
            float ledge = smoothstep(0.7, 0.9, texture2D(uNoise, vec2((vW.x - vW.z) * 0.002, vW.y * 0.06)).b);
            rc *= 1.0 - steep * (smoothstep(0.55, 0.75, fis) * 0.5 + ledge * 0.3);
            rc = mix(rc, rc * ${v3([0.74, 0.69, 0.65])}, steep * 0.4);
          }
          // sparse dark shrubs (wild almond, Christ's thorn) in clusters, mostly along the scarps and in the gullies
          vec2 ci = floor(cc); float hs = hash2(ci);
          vec2 off = vec2(hash1(hs * 13.1), hash1(hs * 71.7)) * 0.5 + 0.25;
          float dens = (0.015 + 0.32 * smoothstep(0.45, 0.8, nB.r * 0.6 + nM.a * 0.6)) * (0.35 + scarp * 1.2 + gully * 0.8) * (1.0 - wNE * 0.8) * (1.0 - steep) * smoothstep(0.2, 0.6, rock);
          float rad = 0.10 + 0.11 * hash1(hs * 5.3);
          float dot1 = hs < dens ? 1.0 - smoothstep(rad - pxs, rad + pxs, length(fract(cc) - off)) : 0.0;
          float shrub = mix(dot1, dens * 3.1416 * rad * rad * 1.2, smoothstep(0.12, 0.4, pxs));
          rc = mix(rc, ${v3([0.05, 0.055, 0.03])}, shrub);
          tH += rock * ((1.0 - aa) * (fb < 0.8 ? fb / 0.8 : (1.0 - fb) / 0.2) * 0.2 * pinch + (1.0 - aa2) * thin * 0.25 + tx.g * 0.6 + shrub * 0.4);
        }`}
        vec3 cF = mix(ground, rc, rock);
        cF *= mix(vec3(1.3), vec3(1.52, 1.4, 1.25), rock);   // (in the photos both the field and the shaded rock are far lighter than bare hemisphere light makes them: b010, b023)
        // the far hills in the gorge and beyond: darker blue-grey with distance (shade sides, aerial haze), not paler
        cF = mix(cF, ${v3([0.10, 0.115, 0.14])}, smoothstep(1500.0, 4200.0, vDist) * ${sheet ? '0.6' : '0.85'} * rock);
        diffuseColor.rgb = cF * vRock.y;`)
      // (complete) the shade on the bare earth keeps the earth's own brown: the sky's blue on it turned it green
      .replace('#include <lights_fragment_end>', whole ? `#include <lights_fragment_end>
        { vec3 al = diffuseColor.rgb / max(0.001, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))); float l = dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.6, 0.1)); reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, l * al * uShade, 0.85 * (1.0 - rock)); }
        if (uLampOn > 0.01 && vDist < 90.0) reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.6, 0.2) * (1.1 * uLampOn * lampLight(vW, normalize(vNW)));   // the oil lamps' pools on the ground` : `#include <lights_fragment_end>
        { float nearC = (1.0 - rock) * (1.0 - smoothstep(60.0, 130.0, min(length(vW.xz), min(length(vW.xz - vec2(-350.0, 533.0)), min(length(vW.xz - vec2(-274.9, 235.9)), length(vW.xz - vec2(-442.0, 287.0))) + 45.0)))); if (nearC > 0.0) { vec3 al = diffuseColor.rgb / max(0.001, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))); float l = dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.6, 0.1)); reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, l * al * uShade, 0.75 * nearC); } }   // (today: round the columns only)`)
      .replace('#include <normal_fragment_maps>', `
        {
          vec3 dpx = dFdx(vW), dpy = dFdy(vW);
          float dhx = dFdx(tH), dhy = dFdy(tH);
          vec3 r1 = cross(dpy, nW0), r2 = cross(nW0, dpx); float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
          vec3 nb = normalize(normalize(abs(det) * nMt - grad * 0.9) - vec3(gSl.x, 0.0, gSl.y));
          normal = normalize((viewMatrix * vec4(nb, 0.0)).xyz);
        }`);
  };
  const key = 'bsp-terrain-26' + (band ? 'b' : '') + (whole ? 'c10' : '') + (sheet ? 'm' + sheet.box.join() : ''); mat.customProgramCacheKey = () => key;
  return mat;
}

// what the land is worked out from: each piece by its name, so that a worker can make them (ahead/): { near(), dig(), mid(), far(), ne(), se(), 'fine-0'() ... },
// generators that give a grid's arrays (ne, se: the smooth land under the two mountains' sheets, whose beds are laid on it on the graphics card)
const inside = (x, z, x0, x1, z0, z1, m) => x > x0 + m && x < x1 - m && z > z0 + m && z < z1 - m;
const NR = [-60, 380, -280, 170], MR = [-900, 3400, -2700, 1700];
// round the columns, today: the digs in a patch of their own, three squares to one of the ring's, its edge on the ring's own lines
const DQ = [-36, 36, -49, 35];
// well under what is seen (before the gorge's S wall the raw data, the wall smeared out over its scree, stands far too high)
const under = (x, z) => demAt(x, z) - 40 - (x > 1000 && x < 2000 && z > -340 && z < 340 ? 160 : 0);
const inCrag = (x, z) => inside(x, z, ...SHEETS.ne, 22) || inside(x, z, ...SHEETS.se, 22);
const FINES = [[TPATCH, 0.5, FINE, templeHole], ...PPATCH.map((B, i) => [B, 2, i < 2 ? FINE : B, null])];
export const landWork = {
  near: () => gridArrays(NR[0], NR[1], NR[2], NR[3], 1.5, 0, groundY),
  dig: () => gridArrays(...DQ, 0.5, 0, (x, z) => {
    const on = (v, a, b) => Math.abs(v - a) < 0.01 || Math.abs(v - b) < 0.01, mix2 = (v, o, F) => { const a = o + Math.floor((v - o) / 1.5 + 1e-4) * 1.5, k = (v - a) / 1.5; return F(a) * (1 - k) + F(a + 1.5) * k; };
    return on(x, DQ[0], DQ[1]) ? mix2(z, NR[2], (q) => groundY(x, q)) : on(z, DQ[2], DQ[3]) ? mix2(x, NR[0], (q) => groundY(q, z)) : groundY(x, z);
  }),
  mid: () => gridArrays(MR[0], MR[1], MR[2], MR[3], 10, 0.3, (x, z) => inside(x, z, NR[0], NR[1], NR[2], NR[3], 12) ? groundY(x, z) - 4 : inCrag(x, z) ? under(x, z) : inside(x, z, ...SHEETS.se, 9) && z < 0 ? groundY(x, z) - 3 : groundY(x, z)),
  far: () => gridArrays(DEM.x0, DEM.x0 + DEM.dx * (DEM.nx - 1), DEM.z0, DEM.z0 + DEM.dz * (DEM.nz - 1), 40, 2.5,
    // (hidden under the mid ring: the raw data well below is enough there)
    (x, z) => inside(x, z, MR[0], MR[1], MR[2], MR[3], 45) ? under(x, z) : groundY(x, z)),
  ne: () => smooth('ne'), se: () => smooth('se'),
  ...Object.fromEntries(FINES.map(([B, step, out, hole], i) => ['fine-' + i, () => fineArrays(B, step, out, hole)])),
};
export const landNames = (whole) => Object.keys(landWork).filter((k) => !(whole && k === 'dig'));
function* smooth(id) {
  const B = SHEETS[id], S = SHEET_STEP, nx = (B[1] - B[0]) / S + 1, nz = (B[3] - B[2]) / S + 1, H = new Float32Array(nx * nz).fill(NaN), at = (i, j) => H[j * nx + i]; let t = performance.now();
  // the land every 10 m, between the points where it is smooth; every 5 m by the gorge, its scarp and the fortress's hill
  const sharp = (x, z) => gorgeWeight(x, z) > 0 || inHill(x, z) || (x > 1000 && x < 1980 && offScarp(x, z) < 1);
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const x = B[0] + i * S, z = B[2] + j * S; if ((!(i & 1) && !(j & 1)) || sharp(x, z)) H[j * nx + i] = groundY(x, z); } if (performance.now() - t > 7) { yield; t = performance.now(); } }
  const four = (a, b, c, d) => (a === a && d === d ? (9 * (b + c) - a - d) / 16 : (b + c) / 2);
  for (let j = 0; j < nz; j += 2) for (let i = 1; i < nx; i += 2) if (at(i, j) !== at(i, j)) H[j * nx + i] = four(i > 2 ? at(i - 3, j) : NaN, at(i - 1, j), at(i + 1, j), i < nx - 3 ? at(i + 3, j) : NaN);
  for (let j = 1; j < nz; j += 2) for (let i = 0; i < nx; i++) if (at(i, j) !== at(i, j)) H[j * nx + i] = four(j > 2 ? at(i, j - 3) : NaN, at(i, j - 1), at(i, j + 1), j < nz - 3 ? at(i, j + 3) : NaN);
  yield; const base = new Float32Array(nx * nz * 2), bare = new Uint8Array(nx * nz); t = performance.now();
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) { const x = B[0] + i * S, z = B[2] + j * S, k = j * nx + i, e = Math.min(x - B[0], B[1] - x, z - B[2], B[3] - z); base[k * 2] = H[k]; base[k * 2 + 1] = sat((e - 26) / 60) * sat(mountainMask(demAt(x, z)) * 9) * offScarp(x, z) * (1 - 0.7 * scree(x, z)); bare[k] = isBare(x, z) ? 1 : 0; } if (performance.now() - t > 7) { yield; t = performance.now(); } }
  return { H, base, bare };
}

// the land but for the two mountains' sheets, which need the graphics card: `mountains(renderer)` of what it gives lays them, in steps too.
// piece(name): a generator that gives a piece's arrays, made in a worker or here (ahead/index.js)
export function* land(groundTex, noise, piece = (k) => landWork[k]()) {
  const mat = terrainMaterial(groundTex, noise), band = terrainMaterial(groundTex, noise, true); if (mat.userData.shade) band.userData.shade = mat.userData.shade;
  const dug = !STATE.complete, inDig = (x, z) => dug && x > DQ[0] + 0.1 && x < DQ[1] - 0.1 && z > DQ[2] + 0.1 && z < DQ[3] - 0.1;
  const near = new Mesh(laid(yield* piece('near')), mat);
  if (dug) { const p = near.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (inDig(p.getX(i), p.getZ(i))) p.setY(i, p.getY(i) - 7); }   // (lowered once its shading is worked out, or the seam shows as a dark line)
  const dig = dug ? new Mesh(laid(yield* piece('dig')), mat) : null;
  // the two mountains seen from the city: sheets of their own with their beds, ravines and shrubs (mountains/)
  const lifts = [];
  function* mountain(renderer, id) {
    const { H, base, bare } = yield* piece(id), B = SHEETS[id], S = SHEET_STEP, nx = (B[1] - B[0]) / S + 1, nz = (B[3] - B[2]) / S + 1;
    yield; const R = yield* relief(renderer, id, base, Math.max(innerWidth, innerHeight) < 1000 ? 1024 : 2048), idx = (x, z) => Math.round((z - B[2]) / S) * nx + Math.round((x - B[0]) / S), m = terrainMaterial(groundTex, noise, false, { map: R.map, box: B }); if (mat.userData.shade) m.userData.shade = mat.userData.shade;
    const lift = (x, z) => { if (x < B[0] || x > B[1] || z < B[2] || z > B[3]) return 0; const u = (x - B[0]) / S, v = (z - B[2]) / S, i = Math.min(nx - 2, Math.floor(u)), j = Math.min(nz - 2, Math.floor(v)), a = u - i, b = v - j, k = j * nx + i, D = R.D; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + nx] * (1 - a) + D[k + nx + 1] * a) * b; }; lifts.push(lift);
    const o = new Mesh(laid(yield* gridArrays(...B, S, 0, (x, z) => H[idx(x, z)], (x, z) => R.D[idx(x, z)], bare)), m); o.name = 'mountain-' + id; o.receiveShadow = true; return o;
  }
  // each coarser ring sinks well under the finer one where they overlap, so it never pokes through on slopes
  // (under the temple's fine patch, temple.js, the nodes inside sink; its edge nodes stay where the patch meets them)
  const inPatch = (x, z) => [FINE, PPATCH[PPATCH.length - 1]].some((B) => x > B[0] + 1 && x < B[1] - 1 && z > B[2] + 1 && z < B[3] - 1);
  const mid = new Mesh(laid(yield* piece('mid')), mat);
  { const p = mid.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (inPatch(p.getX(i), p.getZ(i))) p.setY(i, p.getY(i) - 9); }   // (once its shading is worked out, as at the dig: else the ring's edge was lit as a slope, a straight seam at x 430)
  const far = new Mesh(laid(yield* piece('far')), mat);
  // the rings' land up the valley, E of the seam with the cave's finer land (world/valley.js), is drawn by meshes of its own, so that it can give way
  const east = new Group(); east.name = 'land-east'; for (const m of [mid, far]) east.add(partEast(m, m === far ? 40 : 10));
  const meshes = [near, ...(dig ? [dig] : []), mid, far]; for (const m of [...meshes, ...east.children]) m.receiveShadow = true;
  mid.castShadow = true;
  // the temple's fine patch of ground and the coarser ones beside it
  const fine = []; for (let i = 0; i < FINES.length; i++) { const m = new Mesh(laid(yield* piece('fine-' + i)), mat); m.receiveShadow = true; fine.push(m); }
  function* mountains(renderer) { const crags = []; for (const id of ['ne', 'se']) crags.push(yield* mountain(renderer, id)); meshes.splice(1, 0, ...crags); return crags; }
  return { lift: (x, z) => lifts.reduce((m, f) => m + f(x, z), 0), east, meshes, mountains, fine, mat, band, mid, near, dig, MR, NR, grids: [...fine.map((m, i) => [m, FINES[i][0], FINES[i][1]]), ...(dig ? [[dig, DQ, 0.5]] : []), [near, NR, 1.5]] };   // (grids: the finest first; where one lies, the coarser ones under it are sunk)
}

// takes the cells that the cave's land covers out of a ring and gives them back as a mesh over the same points
function partEast(ring, step) {
  const g = ring.geometry, p = g.attributes.position, I = g.index.array, a = [], b = [], [x0, x1, z0, z1] = EAST;
  for (let t = 0; t < I.length; t += 6) {   // (two triangles, one cell)
    const x = p.getX(I[t]), z = p.getZ(I[t]), e = x >= x0 && x + step <= x1 && z >= z0 && z + step <= z1 ? a : b; for (let k = 0; k < 6; k++) e.push(I[t + k]);
  }
  g.setIndex(new BufferAttribute(new Uint32Array(b), 1)); const h = new BufferGeometry(); for (const [k, v] of Object.entries(g.attributes)) h.setAttribute(k, v); h.setIndex(new BufferAttribute(new Uint32Array(a), 1)); return new Mesh(h, ring.material);
}

// a fine patch of ground (the temple's, with the court and the stair cut out of it) on the middle ring's 10 m nodes: inside it the
// ring sinks; towards the patch's edge its height blends into the ring's own (bilinear on the 10 m nodes, 0.3 m
// lower like the ring) so the seam closes
// OUT: the outline whose edge meets the ring, when several patches lie side by side in one (the seams between them are
// drawn on 2 m steps from both sides, so they close)
// hole(x, z): true where the ground is cut away
function* fineArrays(B, step0, OUT = B, hole = null) {
  const n0 = Math.round((B[1] - B[0]) / step0), step = (B[1] - B[0]) / n0, near = (a, b) => Math.abs(a - b) < 0.02;
  const gy = (x, z) => {
    if (OUT !== B) for (const e of [B[0], B[1]]) if (near(x, e) && !near(e, OUT[0]) && !near(e, OUT[1])) { const a = Math.floor(z / 2 + 1e-4) * 2, k = z / 2 - a / 2; return groundY(e, a) * (1 - k) + groundY(e, a + 2) * k; }
    if (OUT !== B) for (const e of [B[2], B[3]]) if (near(z, e) && !near(e, OUT[2]) && !near(e, OUT[3])) { const a = Math.floor(x / 2 + 1e-4) * 2, k = x / 2 - a / 2; return groundY(a, e) * (1 - k) + groundY(a + 2, e) * k; }
    return groundY(x, z);
  };
  const ring = (x, z) => {
    const i0 = Math.floor((x - B[0]) / 10), j0 = Math.floor((z - B[2]) / 10), u = (x - B[0]) / 10 - i0, v = (z - B[2]) / 10 - j0;
    const X = B[0] + i0 * 10, Z = B[2] + j0 * 10, h = (a, b) => groundY(X + a * 10, Z + b * 10) - 0.3;
    return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v;
  };
  const A = yield* gridArrays(B[0], B[1], B[2], B[3], step, 0, (x, z) => {
    const d = Math.min(x - OUT[0], OUT[1] - x, z - OUT[2], OUT[3] - z), w = Math.min(1, Math.max(0, (d - 0.5) / 7));
    return w >= 1 ? gy(x, z) : ring(x, z) * (1 - w) + gy(x, z) * w;
  });
  if (hole) { const p = A.pos, I = A.idx, o = [], out = new Uint8Array(p.length / 3); for (let i = 0; i < out.length; i++) out[i] = hole(p[i * 3], p[i * 3 + 2]) ? 1 : 0; for (let i = 0; i < I.length; i += 3) if (!out[I[i]] && !out[I[i + 1]] && !out[I[i + 2]]) o.push(I[i], I[i + 1], I[i + 2]); A.idx = new Uint32Array(o); }
  return A;
}

// ------------------------------------------------------------------ the river: a ribbon of water along the bed
export function river() {
  const pts = [];
  for (let k = 0; k < RIVER.length - 1; k++) {
    const [ax, az] = RIVER[k], [bx, bz] = RIVER[k + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 12);
    for (let s = 0; s < n; s++) pts.push([ax + (bx - ax) * s / n, az + (bz - az) * s / n]);
  }
  pts.push(RIVER[RIVER.length - 1]);
  const pos = [], idx = [];
  pts.forEach(([x, z], i) => {
    const [px, pz] = pts[Math.max(0, i - 1)], [nx, nz] = pts[Math.min(pts.length - 1, i + 1)];
    let dx = nx - px, dz = nz - pz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const w = x > -890 && x < 1760 ? 4 + 1.2 * Math.sin(i * 0.7) : 5 + 3 * Math.sin(i * 0.7) + 2 * Math.sin(i * 0.23), y = groundY(x, z) + 0.45;
    pos.push(x - dz * w, y, z + dx * w, x + dz * w, y, z - dx * w);
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  });
  // in two pieces: the one in the gorge gives way to gorge/water.js when the visitor is there
  const mat = new MeshStandardMaterial({ color: 0x3d4a44, roughness: 0.08, metalness: 0.0 }), G = new Group(), of = (a) => (pos[a * 3] > 566 && pos[a * 3] < 1416 ? 'river-gorge' : pos[a * 3] > -890 && pos[a * 3] < 600 ? 'river-city' : 'river');   // (beside the city bank/ takes over)
  for (const name of ['river', 'river-city', 'river-gorge']) {
    const I = []; for (let t = 0; t < idx.length; t += 3) if (of(idx[t]) === name) I.push(idx[t], idx[t + 1], idx[t + 2]);
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new Mesh(g, mat); m.receiveShadow = true; m.name = name; G.add(m);
  }
  return G;
}

// ------------------------------------------------------------------ ground cover near the camera
// points spread so the screen is evenly covered: inside the view's wedge (desktop and phone), the distance drawn
// so there are as many per screen area near as far
function scatter(rnd, n, rMin, rMax, keep) {
  const out = [], h0 = 36 * Math.PI / 180, h1 = 128 * Math.PI / 180;
  for (let i = 0; i < n * 3 && out.length < n; i++) {
    const r = rMin * Math.pow(rMax / rMin, rnd()), a = h0 + (h1 - h0) * rnd();
    const x = CAM.x + Math.sin(a) * r, z = CAM.z - Math.cos(a) * r;
    if (Math.hypot(x, z) < 3.4) continue;   // the columns' bases
    if (keep && !keep(x, z, r)) continue;
    out.push([x, z, r]);
  }
  return out;
}

// a tuft of grass: a handful of tapering, bending blades; aT = height fraction (for the sway and the shading)
export function tuftGeometry(rnd, blades, hMin, hMax, wide, spread = 0.18) {
  const pos = [], nor = [], aT = [], idx = [];
  for (let b = 0; b < blades; b++) {
    const ox = (rnd() - 0.5) * spread, oz = (rnd() - 0.5) * spread, yaw = rnd() * Math.PI * 2, h = hMin + rnd() * (hMax - hMin);
    const w = wide * (0.7 + rnd() * 0.6), lean = 0.15 + rnd() * 0.45, cx = Math.cos(yaw), sx = Math.sin(yaw), base = pos.length / 3;
    for (let i = 0; i <= 2; i++) {
      const t = i / 2, ww = w * (1 - t * 0.85), y = h * t, f = lean * h * t * t;
      for (const sg of [-1, 1]) {
        pos.push(ox + cx * sg * ww + sx * f, y, oz - sx * sg * ww + cx * f);
        const l = Math.hypot(sx * 0.5, 0.85, cx * 0.5); nor.push(sx * 0.5 / l, 0.85 / l, cx * 0.5 / l); aT.push(t);
      }
    }
    for (let i = 0; i < 2; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new Float32BufferAttribute(aT, 1)); g.setIndex(idx);
  return g;
}
export function swayMat(rough = 0.9) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: rough, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; attribute float aT; varying float vT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vT = aT;
        vec3 rootW = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float gust = sin(rootW.x * 0.09 + rootW.z * 0.05 - uWind * 1.7) * 0.5 + sin(rootW.x * 0.23 - uWind * 2.9 + rootW.z * 0.11) * 0.3 + 0.35;
        float bend = aT * aT * gust * 0.22;
        transformed.x += bend; transformed.z += bend * 0.35; transformed.y -= bend * bend * 0.5;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 0.62 + 0.38 * vT;');
  };
  m.customProgramCacheKey = () => 'bsp-sway';
  return m;
}

export function rockGeo(rnd, detail) {
  const g = new IcosahedronGeometry(1, detail), p = g.attributes.position;
  const ax = 0.6 + rnd() * 0.6, az = 0.6 + rnd() * 0.6, k = rnd() * 9;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.78 + fbm(x * 1.6 + k, z * 1.6 + y * 1.3, 2) * 0.5;
    p.setXYZ(i, x * ax * n, Math.max(-0.35, y) * 0.55 * n, z * az * n);
  }
  g.deleteAttribute('uv'); g.computeVertexNormals();
  return g.index ? g.toNonIndexed() : g;
}

// free: (x, z) => true where nothing is built and few walk (complete state only: grass at the wall feet, not a field of it)
export function cover(rnd, stoneMaterial, free = null) {
  const out = [], o = new Object3D(), cl = new Color();
  const trodden = free ? (x, z) => free(x, z, 1) : (x, z) => (!inStreet(x, z) || fbm(x * 0.5 + 2, z * 0.5, 2) > 0.58) && pathDist(x, z) > 1.3;
  // ---- dry grass tufts (straw, some still green), bigger farther off
  // in patches (b023, f234): thick where the ground holds water, bare dust and stones between
  const tufts = scatter(rnd, free ? 500 : 10000, 3.2, free ? 60 : 120, (x, z) => trodden(x, z) && fbm(x * 0.06, z * 0.06, 3) + (fbm(x * 0.4 + 3, z * 0.4, 2) - 0.5) * 0.35 > 0.41);
  // low, full clumps (b010, b023: a mat of short dry grass and green leaves, few tall stems)
  const tg = [tuftGeometry(rnd, 10, 0.07, 0.24, 0.014, 0.32), tuftGeometry(rnd, 8, 0.12, 0.4, 0.012, 0.26)];
  const half = Math.ceil(tufts.length / 2), sm = swayMat();
  tg.forEach((g, gi) => {
    const list = tufts.slice(gi * half, (gi + 1) * half), im = new InstancedMesh(g, sm, list.length);
    list.forEach(([x, z, r], i) => {
      const s = (0.8 + rnd() * 0.6) * (1 + Math.max(0, r - 15) * 0.0075);
      o.position.set(x, groundY(x, z) - 0.02, z); o.rotation.set(0, rnd() * 6.3, 0); o.scale.set(s * 1.2, s * (0.55 + rnd() * 0.5), s * 1.2); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      const g2 = fbm(x * 0.05 + 9, z * 0.05, 2), dry = rnd();
      cl.setRGB(0.86, 0.72, 0.42).lerp(new Color(0.34, 0.44, 0.15), dry < 0.45 + (g2 - 0.5) * 0.9 ? 0.75 : 0.12).multiplyScalar(0.8 + rnd() * 0.35);
      im.setColorAt(i, cl);
    });
    im.receiveShadow = true; out.push(im);
  });
  // ---- weeds: low green rosettes and thistle clumps (wider leaves) and yellow flower heads
  const weeds = scatter(rnd, free ? 160 : 2600, 3.2, free ? 60 : 90, trodden), wg = tuftGeometry(rnd, 12, 0.05, 0.15, 0.009);
  const wm = new InstancedMesh(wg, swayMat(0.8), weeds.length);
  weeds.forEach(([x, z, r], i) => {
    const s = (0.8 + rnd() * 0.8) * (1 + r * 0.01);
    o.position.set(x, groundY(x, z) - 0.01, z); o.rotation.set(0, rnd() * 6.3, 0); o.scale.set(s, s, s); o.updateMatrix(); wm.setMatrixAt(i, o.matrix);
    cl.setRGB(0.3, 0.4, 0.14).lerp(new Color(0.52, 0.5, 0.25), rnd() * 0.7); wm.setColorAt(i, cl);
  });
  wm.receiveShadow = true; out.push(wm);
  const flowers = scatter(rnd, free ? 30 : 1400, 3.2, 70, (x, z) => trodden(x, z) && fbm(x * 0.13 + 4, z * 0.13, 2) > 0.5).filter(([x, z]) => free || dugLook(x, z) <= 0);
  const fg = new IcosahedronGeometry(0.035, 0); fg.deleteAttribute('uv'); fg.setAttribute('aT', new Float32BufferAttribute(new Float32Array(fg.attributes.position.count).fill(1), 1));
  const fm = new InstancedMesh(fg, swayMat(0.7), flowers.length);
  flowers.forEach(([x, z, r], i) => {
    const s = 1 + r * 0.012;
    o.position.set(x, groundY(x, z) + 0.12 + rnd() * 0.2, z); o.rotation.set(0, 0, 0); o.scale.set(s, s * 0.6, s); o.updateMatrix(); fm.setMatrixAt(i, o.matrix);
    cl.setRGB(0.85, 0.62, 0.08).multiplyScalar(0.8 + rnd() * 0.3); if (rnd() < 0.12) cl.setRGB(0.8, 0.8, 0.72); fm.setColorAt(i, cl);
  });
  out.push(fm);
  // ---- loose stones: rubble fallen from the walls, pale limestone, half sunk; in drifts
  const stones = scatter(rnd, free ? 260 : 6000, 3.0, free ? 60 : 220, (x, z) => (free ? free(x, z, 0) : true) && fbm(x * 0.07 + 2, z * 0.07, 3) > 0.33 && (free || (pathDist(x, z) > 0.8 && (STATE.complete || Math.hypot(x, z) > 60 || digDist(x, z) > 0.9))));   // the street round the columns is swept (city part, dig.js)
  // the near ones (within 30 m) get the triplanar limestone, the rest a plain matt stone (they are a few pixels)
  const sg = [rockGeo(rnd, 1), rockGeo(rnd, 1), rockGeo(rnd, 0), rockGeo(rnd, 0)];
  const nearS = stones.filter((p) => p[2] < (free ? 30 : 46)), farS = stones.filter((p) => p[2] >= (free ? 30 : 46)), half2 = Math.ceil(nearS.length / 2), half3 = Math.ceil(farS.length / 2);
  const plainStone = new MeshStandardMaterial({ color: 0xcbbfa6, roughness: 0.92 });
  const sets = [[nearS.slice(0, half2), stoneMaterial], [nearS.slice(half2), stoneMaterial], [farS.slice(0, half3), plainStone], [farS.slice(half3), plainStone]];
  sg.forEach((g, gi) => {
    const [list, mt] = sets[gi], im = new InstancedMesh(g, mt, list.length);
    list.forEach(([x, z, r], i) => {
      const s = (0.06 + Math.pow(rnd(), 2.5) * 0.4) * (1 + r * 0.008) * (free ? 0.22 : 1);
      o.position.set(x, groundY(x, z) - s * 0.15, z); o.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6.3, (rnd() - 0.5) * 0.5); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      cl.setRGB(1, 0.97, 0.92).multiplyScalar(0.62 + rnd() * 0.45); if (free) cl.setRGB(1.25, 1.02, 0.76).multiplyScalar(0.9 + (i % 7) * 0.07); im.setColorAt(i, cl);
    });
    im.castShadow = gi < 2; im.receiveShadow = true; out.push(im);
  });
  return out;
}

// ------------------------------------------------------------------ trees
// a crown: several lumpy blobs merged; vertex colour darker underneath and inside; normals pushed outward from the
// crown's centre so it shades as one soft mass
export function crownGeo(rnd, blobs, spreadX, spreadY, flat, detail) {
  const parts = [];
  for (let i = 0; i < blobs; i++) {
    const g = new IcosahedronGeometry(1, detail), r = 0.45 + rnd() * 0.4, a = rnd() * 6.3, d = Math.sqrt(rnd());
    const cx = Math.cos(a) * d * spreadX, cz = Math.sin(a) * d * spreadX, cy = (rnd() - 0.3) * spreadY;
    const p = g.attributes.position, k = rnd() * 20;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j), y = p.getY(j), z = p.getZ(j), n = 0.8 + fbm(x * 2.2 + k, y * 2.2 + z * 1.7, 3) * 0.45;
      p.setXYZ(j, cx + x * r * n, cy + y * r * n * flat, cz + z * r * n);
    }
    g.deleteAttribute('uv'); parts.push(g.toNonIndexed());
  }
  const g = mergeGeometries(parts), p = g.attributes.position, col = new Float32Array(p.count * 3), nor = new Float32Array(p.count * 3);
  g.computeVertexNormals(); const gn = g.attributes.normal;
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j), y = p.getY(j), z = p.getZ(j), l = Math.hypot(x, y * 1.3, z) || 1;
    const nx = x / l * 0.6 + gn.getX(j) * 0.4, ny = y * 1.3 / l * 0.6 + gn.getY(j) * 0.4, nz = z / l * 0.6 + gn.getZ(j) * 0.4, nl = Math.hypot(nx, ny, nz);
    nor[j * 3] = nx / nl; nor[j * 3 + 1] = ny / nl; nor[j * 3 + 2] = nz / nl;
    const v = 0.55 + 0.45 * sat((y / (spreadY + 0.8)) * 0.6 + 0.5) * sat(l / (spreadX + 0.6) + 0.3);
    col[j * 3] = v; col[j * 3 + 1] = v; col[j * 3 + 2] = v;
  }
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  return g;
}
// loose sprays of leaves standing out of a crown, both faces (its edge is then never a smooth ball's)
export function sprayGeo(crown, rnd, n, size = 1) {
  const p = crown.attributes.position, q = crown.attributes.normal, P = [], N = [], C = [];
  for (let i = 0; i < n; i++) {
    const j = Math.floor(rnd() * p.count), v = [q.getX(j), q.getY(j), q.getZ(j)], c = [p.getX(j) + v[0] * 0.05, p.getY(j) + v[1] * 0.05, p.getZ(j) + v[2] * 0.05]; if (v[1] < -0.35) continue;
    const s = (0.1 + rnd() * 0.12) * size, t = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], at = (a, b) => c.map((x, k) => x + (v[k] * a + t[k] * b) * s * 2), tri = [at(-0.3, -0.7), at(-0.3, 0.7), at(1, 0.15 - rnd() * 0.3)], k = 0.85 + rnd() * 0.45;
    for (const f of [[0, 1, 2], [0, 2, 1]]) for (const e of f) { P.push(...tri[e]); N.push(...v); C.push(k, k, k); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g;
}
export function trunkGeo(rnd, stems) {
  const parts = [];
  for (let i = 0; i < stems; i++) {
    const g = new CylinderGeometry(0.07, 0.13, 1, 5, 1); g.translate(0, 0.5, 0);
    g.rotateZ((rnd() - 0.5) * 0.7); g.rotateX((rnd() - 0.5) * 0.7); g.translate((rnd() - 0.5) * 0.2, 0, (rnd() - 0.5) * 0.2);
    g.deleteAttribute('uv'); parts.push(g.toNonIndexed());
  }
  return mergeGeometries(parts);
}
export function leafMat(leaf, torn = 0) {   // torn: how far the crown's edge is broken into sprays with sky between them
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0, vertexColors: true, map: leaf });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.uniforms.uLeafLit = LEAFLIT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; varying vec3 vLP; varying vec3 vLN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 rootW = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float sw = sin(uWind * 1.3 + rootW.x * 0.07 + rootW.z * 0.05) * 0.04 * max(0.0, position.y);
        transformed.x += sw; transformed.z += sw * 0.4;
        vLP = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; vLN = normal;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uLeafLit; varying vec3 vLP; varying vec3 vLN;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse += diffuseColor.rgb * uLeafLit;')
      .replace('#include <map_fragment>', `
        vec3 bw = abs(vLN); bw = pow(bw, vec3(3.0)); bw /= bw.x + bw.y + bw.z;
        vec3 lp = vLP * 0.7;
        vec3 lf = texture2D(map, lp.zy).rgb * bw.x + texture2D(map, lp.xz).rgb * bw.y + texture2D(map, lp.xy).rgb * bw.z;
        diffuseColor.rgb *= lf * 1.5;${torn ? `
        { float rim = abs(dot(normalize(vNormal), normalize(vViewPosition))); vec2 e = vLP.xy * 0.23 + vLP.zy * 0.19; if (rim < ${torn.toFixed(2)} && texture2D(map, e).g < 0.62 - rim * 0.5) discard; }` : ''}`);
  };
  m.customProgramCacheKey = () => 'bsp-leaf2-' + torn;
  return m;
}

export function trees(rnd, leaf) {
  const list = [];
  const add = (x, z, h, r, kind) => { const off = kind !== 2 && kind !== 3 && (across(x, z) || taken(x, z, 1.5) || westTaken(x, z, STATE.complete, 1.5) || (!STATE.complete && Math.hypot(x, z) < 60 && (digDist(x, z) < 1.4 || pathDist(x, z) < 1.6 || Math.hypot(x - CAM.x, z - CAM.z) < 9)) || (inHill(x, z) && x < 1000 && z < -104)), gone = kind === 2 ? roadside(x, z) : bare(x, z, STATE.complete);   // (in the river: not drawn, but counted, so that all that is set out after it stays where it was)
    if (!(STATE.complete && inCity(x, z, -9)) && !(kind !== 2 && x > 1040 && x < 1960 && z > -335 && z < 130)) list.push({ x, y: groundY(x, z), z, h, r, kind, off, gone }); };   // (no wild trees within the walls; its gardens are in city/)
  const nearCam = (x, z) => Math.hypot(x - CAM.x, z - CAM.z);
  // the ruin field: Christ's thorn and almond, few and in groups: along the field's E side by the road and the
  // village, at the foot of the SE mountain, round the palace's edges; very few near the columns (b010, b023)
  const groups = [[640, -120, 90, 14], [700, 40, 120, 16], [560, 120, 80, 8], [380, 160, 90, 7], [240, -10, 60, 4], [180, 150, 70, 5],
    [-80, 210, 80, 6], [-120, -150, 90, 7], [430, -60, 60, 5], [760, -300, 80, 10], [120, -230, 70, 5], [900, 120, 140, 14]];
  for (const [gx, gz, gr, n] of groups) for (let i = 0; i < n; i++) {
    const a = rnd() * 6.3, d = Math.sqrt(rnd()) * gr, x = gx + Math.cos(a) * d, z = gz + Math.sin(a) * d;
    if (Math.hypot(x - 500, z + 190) < 60 || nearCam(x, z) < 45) continue;
    const r = 1.4 + rnd() * 2.0, big = rnd() < 0.35; add(x, z, big ? r * 1.25 + 1.6 + rnd() * 2.0 : r * 0.95 + 0.4 + rnd() * 1.2, r, rnd() < 0.75 ? 0 : 1);   // low dense clumps, a third of them trees with a trunk (b010)
  }
  // the foot of both mountains round the gorge mouth: a band of dark scrub (b010: wild almond, Christ's thorn)
  for (let i = 0, n = 0; i < 32000 && n < 1700; i++) {
    const x = 560 + rnd() * 1300, z = -700 + rnd() * 1600, m = mountainMask(demAt(x, z));
    if (m < 0.005 || m > 0.45 || rnd() > 0.3 + m || fbm(x * 0.012, z * 0.012, 2) < 0.4) continue;
    const r0 = 0.8 + Math.pow(rnd(), 2) * 2.4, r = gorgeWeight(x, z) > 0.3 ? 0.4 + r0 * 0.36 : r0; add(x, z, r * 0.9 + 0.3 + rnd(), r, 5); n++;
  }
  // low shrubs over the ruin field (thorny cushions, young Christ's thorn), dark dots among the grass
  for (let i = 0, n = 0; i < 9000 && n < 1300; i++) {
    const a = (30 + rnd() * 105) * Math.PI / 180, d = 22 * Math.pow(30, rnd()), x = CAM.x + Math.sin(a) * d, z = CAM.z - Math.cos(a) * d;
    if (Math.hypot(x, z) < 8 || pathDist(x, z, PATHS0) < 2 || Math.hypot(x - 500, z + 190) < 70 || fbm(x * 0.02 + 7, z * 0.02, 2) < 0.45) continue;
    const r = 0.35 + rnd() * 0.7; add(x, z, r * 1.1, r, d < 110 ? 4 : 6); n++;
  }
  // and farther out (110-700 m) the field is dotted with dark shrubs in drifts (b010): too small for the ground
  // texture to show at this grazing angle, so they stand up as low-poly cushions
  for (let i = 0, n = 0; i < 16000 && n < 2600; i++) {
    const a = (30 + rnd() * 105) * Math.PI / 180, d = 110 * Math.pow(6.4, rnd()), x = CAM.x + Math.sin(a) * d, z = CAM.z - Math.cos(a) * d;
    if (pathDist(x, z, PATHS0) < 2.5 || Math.hypot(x - 500, z + 190) < 75 || mountainMask(demAt(x, z)) > 0.3) continue;
    if (fbm(x * 0.012 + 3, z * 0.012, 3) + (rnd() - 0.5) * 0.25 < 0.5) continue;
    const r = 0.5 + rnd() * 1.0; add(x, z, r * 1.2, r, 6); n++;
  }
  // along the river: a dense line of tall plane, willow and tamarisk
  // (counted out along the course drawn before Dec 2026, set along the real one: k and t of the old line, the same share of the new)
  const len = (P) => P.reduce((s, p, i) => (i ? [...s, s[i - 1] + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])] : [0]), []), J = 6, NEW = [RIVER0[J], ...RIVER.slice(RIVER.findIndex((p) => p[0] === 430))], nl = len(NEW), ol = len(RIVER0.slice(J)), LOW = [...WEST, ...COURSE.filter((p) => p[0] < 380).map(([x, z]) => [x, z])], ll = len(LOW), l0 = len(RIVER0.slice(0, J + 1));
  const onNew = (d, NEW_ = NEW, nl_ = nl) => { let i = 0; while (i < nl_.length - 2 && nl_[i + 1] < d) i++; const l = nl_[i + 1] - nl_[i], u = (d - nl_[i]) / l, a = NEW_[i], b = NEW_[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let k = 0; k < RIVER0.length - 1; k++) {
    const [ax, az] = RIVER0[k], [bx, bz] = RIVER0[k + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 8);
    for (let s = 0; s < n; s++) {
      const t = s / n, side = rnd() < 0.5 ? -1 : 1, off = (8 + rnd() * 24) * side, dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
      const big = rnd(), keep = fbm((ax + dx * t) * 0.01, (az + dz * t) * 0.01, 2) + rnd() * 0.3;
      if (keep < 0.52) continue;   // the line breaks: groves and gaps, not a hedge
      const [px, pz, ux, uz] = k < J ? onNew((l0[k] + l * t) / l0[J] * ll[ll.length - 1], LOW, ll) : onNew((ol[k - J] + l * t) / ol[ol.length - 1] * nl[nl.length - 1]);
      let ex = off; if (px < 420) { const q = threadAt(px + uz * 5, pz - ux * 5), far = share(px) > 0 ? q.W : 8; ex = share(px) > 0 ? far + Math.abs(off) * 0.8 : off; ex = share(px) > 0 ? -ex : ex; }   // (beside the city they stand on the far bank, behind the gravel)
      add(px - uz * ex, pz + ux * ex, 5 + big * big * 13, 2 + big * 4, 2);
    }
  }
  // orchards on the plain W and S of the city, and gardens along the road S
  for (let i = 0; i < 1400; i++) {
    const a = rnd() * Math.PI * 2, d = 900 + rnd() * 2200, x = 250 + Math.cos(a) * d * 1.1, z = -60 + Math.sin(a) * d * 0.8;
    if (mountainMask(demAt(x, z)) > 0.05) continue;
    add(x, z, 4 + rnd() * 3, 2.2 + rnd() * 1.2, 3);
  }
  const KIND = [
    { blobs: 7, sx: 0.9, sy: 0.5, flat: 0.75, stems: 3, col: new Color(0.23, 0.24, 0.125) },   // Christ's thorn: dense, dark, rounded
    { blobs: 6, sx: 1.0, sy: 0.4, flat: 0.6, stems: 2, col: new Color(0.29, 0.285, 0.16) },    // almond: lighter, more open
    { blobs: 6, sx: 0.8, sy: 1.0, flat: 1.0, stems: 1, col: new Color(0.2, 0.235, 0.11) },    // river trees: tall
    { blobs: 3, sx: 0.7, sy: 0.4, flat: 0.8, stems: 1, col: new Color(0.14, 0.165, 0.08) },     // orchards
    { blobs: 5, sx: 0.9, sy: 0.3, flat: 0.55, stems: 1, col: new Color(0.36, 0.355, 0.19) },     // low shrubs on the field
    { blobs: 4, sx: 0.9, sy: 0.45, flat: 0.75, stems: 2, col: new Color(0.285, 0.285, 0.155) },    // scrub at the mountains' foot (far)
    { blobs: 3, sx: 0.8, sy: 0.3, flat: 0.6, stems: 1, col: new Color(0.36, 0.35, 0.19) },      // far field shrubs
  ];
  const lm = leafMat(leaf, 0.42), RV = rng(4471), tm = new MeshStandardMaterial({ color: 0x3b3128, roughness: 1 });
  const out = [], o = new Object3D(), cl = new Color();
  KIND.forEach((K, ki) => {
    const items = list.filter((t) => t.kind === ki); if (!items.length) return;
    // three crowns of each kind, no two alike in outline (the first from the main stream, so all that follows stays where it was), with loose sprays standing out of them
    const det = ki < 2 || ki === 4 ? 2 : ki === 6 ? 0 : 1, sprays = [170, 150, 90, 30, 110, 26, 14][ki], tg = [crownGeo(rnd, K.blobs, K.sx, K.sy, K.flat, det), trunkGeo(rnd, K.stems)];
    const cgs = [tg[0], crownGeo(RV, K.blobs - 1, K.sx * 1.15, K.sy * 1.3, K.flat * 1.25, det), crownGeo(RV, K.blobs + 1, K.sx * 0.8, K.sy * 1.7, K.flat * 1.1, det)].map((g) => mergeGeometries([g, sprayGeo(g, RV, sprays)]));
    // (river trees within the gorge in lists of their own: gorge/plants.js has better ones there for close by)
    const inG = (t) => ki === 2 && t.x > 640 && t.x < 1420, byCity = (t) => ki === 2 && t.x > -880 && t.x <= 600, lists = [[], [], [], [], [], [], [], [], []], trunks = new InstancedMesh(tg[1], tm, items.length), city = ki === 2 ? new InstancedMesh(tg[1], tm, items.length) : null, low = inG({ x: 700 }) ? new InstancedMesh(tg[1], tm, items.length) : null; let nl = 0, nc = 0;
    items.forEach((t, i) => {
      const yaw = rnd() * 6.3, trunkH = t.h - t.r * (ki === 2 ? 1.6 : 0.9);
      o.position.set(t.x, t.y - 0.1, t.z); o.rotation.set(0, yaw, 0); o.scale.set(1 + t.r * 0.25, ki >= 4 ? 0.05 : Math.max(0.6, trunkH), 1 + t.r * 0.25); o.updateMatrix(); if (inG(t)) { low.setMatrixAt(nl++, o.matrix); o.scale.setScalar(0); o.updateMatrix(); } else if (byCity(t)) { city.setMatrixAt(nc++, o.matrix); o.scale.setScalar(0); o.updateMatrix(); } trunks.setMatrixAt(i, o.matrix);
      // field and foot trees: broad, irregular crowns low on short trunks (b010: konar), not balls on sticks
      const wide = ki === 0 || ki === 1 || ki === 5 ? 1.3 + rnd() * 0.3 : 1, flat = ki === 0 || ki === 1 || ki === 5 ? 0.8 + rnd() * 0.35 : ki === 4 || ki === 6 ? 0.9 + rnd() * 0.9 : 1;
      o.position.set(t.x, ki === 4 || ki === 6 ? t.y + t.r * 0.12 : t.y + t.h - t.r * (ki === 2 ? 1.0 : 0.65 * flat), t.z); o.scale.set(t.r * wide, t.r * flat, t.r * wide * (0.75 + rnd() * 0.4)); o.updateMatrix();
      cl.copy(K.col).multiplyScalar(0.8 + rnd() * 0.4); const h = RV() - 0.5, v = RV(); cl.r *= 1 + h * 0.34; cl.b *= 1 - h * 0.3; cl.multiplyScalar(0.85 + v * v * 0.5);   // from grey-green to straw-olive, a few pale ones
      const L = lists[Math.floor(RV() * 3) + (inG(t) ? 3 : byCity(t) ? 6 : 0)]; if (t.off || t.gone) { o.scale.setScalar(0); o.updateMatrix(); trunks.setMatrixAt(i, o.matrix); } else L.push([o.matrix.clone(), cl.clone()]);
    });
    const crowns = lists.map((L, v) => { const im = new InstancedMesh(cgs[v % 3], lm, Math.max(1, L.length)); im.count = L.length; if (v > 2) im.name = v > 5 ? 'river-trees-city' : 'river-trees-gorge'; L.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.castShadow = ki < 2 || ki === 4; im.receiveShadow = true; return im; });
    if (ki !== 2) for (const m of [...crowns, trunks]) m.name = 'field-crowns'; trunks.castShadow = ki < 2 || ki === 4; if (ki >= 5) trunks.visible = ki === 5;
    if (city) { city.count = nc; city.name = 'river-trees-city'; out.push(city); }
    if (low) { low.count = nl; low.name = 'river-trees-gorge'; out.push(low); }
    out.push(...crowns.filter((m) => m.count), trunks);
  });
  out.list = list; return out;   // (list: where each stands, for plain/shrubs.js)
}
