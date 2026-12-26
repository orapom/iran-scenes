// The trees of Shazdeh Garden (r01-r04, r14, r22, r23, r44, r48): the old oriental planes in rows either side of the
// axis, 25-30 m high, their leaves hanging down almost to the hedges; big dark cypresses between them, conical, brownish
// green; elms and poplars behind; the fruit trees of the groves (pomegranate, walnut, almond); the tall dead tree behind
// the pavilion. Each crown is a dark leafy core (a lumpy solid, so nothing far behind has to be drawn through it) with a
// shell of leaf sprays standing out from it, lit by the crown's own normal, let through a little when the sun is behind,
// swaying in the wind. By night a few trees near the axis are lit from their feet, green-white or amber (r25, r26, r31).
// One instanced draw each for the cores, the leaves, the needles and the wood.
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, CylinderGeometry, InstancedMesh, IcosahedronGeometry,
  InstancedBufferAttribute, MeshStandardMaterial, MeshLambertMaterial, Object3D, Color, Vector3, Quaternion, LinearMipmapLinearFilter, Group, RepeatWrapping,
} from 'three';
import { rng } from '../../tex.js';
import { hedgeTexture } from './tex.js';
import { shared } from './context.js';
import { plantingList } from './planting.js';
import { CAM } from './layout.js';
import { through } from '../../through.js';

export const meta = {
  id: 'shazdeh-garden/trees', name: { fa: 'درختان باغ', en: 'Trees of the garden' }, kind: 'tree', place: 'shazdeh-garden', made: 'code',
  size: { w: 125, d: 375, h: 45 }, sources: ['places/shazdeh-garden/NOTES.md#planting'], budget: { tris: 1050000 },
};

function sprayTexture(needle) {
  // a leafy spray: twigs with plane leaves (five-lobed, ~15 cm on a 2 m spray), or the cypress's feathery scale sprays;
  // near white-green, the instance colour gives the hue
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(needle ? 915 : 911);
  const T = [];
  for (let k = 0; k < (needle ? 44 : 15); k++) { const a = k * 2.4 + r() * 0.5, d = Math.sqrt((k + 0.4) / (needle ? 44 : 15)) * S * 0.4; T.push([S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, a]); }
  g.strokeStyle = 'rgb(52,44,32)'; g.lineWidth = 2.4;
  for (const [x, y] of T) { g.beginPath(); g.moveTo(S / 2, S / 2); g.quadraticCurveTo((x + S / 2) / 2 + 12, (y + S / 2) / 2 - 12, x, y); g.stroke(); }
  if (needle) {
    for (let pass = 0; pass < 2; pass++) for (const [x, y] of T) for (let k = 0; k < 26; k++) {
      const a = r() * 6.28, len = 16 + r() * 22, L = (pass ? 120 : 62) + r() * 95, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      if (Math.hypot(ex - S / 2, ey - S / 2) > S * 0.49) continue;
      g.strokeStyle = `rgb(${Math.round(L * 0.92)},${Math.round(L)},${Math.round(L * 0.75)})`; g.lineWidth = 2.6 + r() * 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
      for (let q = 0; q < 3; q++) { const f = 0.35 + q * 0.25, b = a + (q % 2 ? 0.7 : -0.7), px = x + (ex - x) * f, py = y + (ey - y) * f; g.lineWidth = 1.8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * len * 0.35, py + Math.sin(b) * len * 0.35); g.stroke(); }
    }
  } else {
    const leaf = (len) => { g.beginPath(); for (let i = 0; i <= 50; i++) { const t = i / 50 * 6.2832, lob = 0.5 + 0.5 * Math.pow(Math.abs(Math.cos((t - 1.5708) * 2.5)), 0.55), back = 1 - 0.35 * Math.max(0, -Math.sin(t)); g.lineTo(Math.cos(t) * len * lob * back, Math.sin(t) * len * lob * back); } g.closePath(); };
    for (let pass = 0; pass < 3; pass++) for (const [cx, cy] of T) for (let k = 0; k < 9; k++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * S * 0.115, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, len = 13 + r() * 11;
      if (Math.hypot(x - S / 2, y - S / 2) > S * 0.5 - len) continue;
      const L = 78 + pass * 42 + r() * 70, yl = r() * 0.12;
      g.save(); g.translate(x, y); g.rotate(3.14 + (r() - 0.5) * 2.4); g.scale(1, 0.6 + r() * 0.4);
      g.fillStyle = `rgb(${Math.round(L * (0.86 + yl))},${Math.round(L)},${Math.round(L * 0.66)})`; leaf(len); g.fill();
      g.strokeStyle = 'rgba(20,26,8,.3)'; g.lineWidth = 1; g.beginPath(); for (let v = -1; v <= 1; v++) { g.moveTo(0, 0); g.lineTo(Math.sin(v * 0.9) * len * 0.8, Math.cos(v * 0.9) * len * 0.8); } g.stroke();
      g.restore();
    }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
function barkTexture() {
  // plane bark: flakes peeling in patches, cream and pale olive under grey-brown (r22, r56); tiles across
  const W = 128, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(913);
  g.fillStyle = '#9a8f7c'; g.fillRect(0, 0, W, H);
  const cols = ['#cbbfa2', '#b9ab8c', '#94886f', '#786b57', '#a89a7d', '#d2c8ae', '#857a62'];
  for (let k = 0; k < 520; k++) {
    const x = r() * W, y = r() * H, rw = 3 + r() * 13, rh = 5 + r() * 22, col = cols[Math.floor(r() * cols.length)], q = Array.from({ length: 9 }, () => 0.7 + r() * 0.5); g.globalAlpha = 0.4 + r() * 0.5;
    for (const ox of [0, W, -W]) { g.fillStyle = col; g.beginPath(); q.forEach((f, i) => { const t = i / 9 * 6.28; g.lineTo(x + ox + Math.cos(t) * rw * f, y + Math.sin(t) * rh * f); }); g.closePath(); g.fill(); }
  }
  g.globalAlpha = 1; for (let k = 0; k < 120; k++) { g.fillStyle = 'rgba(48,40,30,.28)'; g.fillRect(r() * W, r() * H, 1 + r(), 8 + r() * 46); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1, 3); t.anisotropy = 4; return t;
}
// one spray: two cards crossed at ~70 degrees, facing +z, a little cupped
function sprayGeometry() {
  const p = [], uv = [], idx = [];
  [[-0.6, 0.1], [0.62, -0.12]].forEach(([a, tilt], k) => {
    const ca = Math.cos(a), sa = Math.sin(a), b = k * 4;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const x = u - 0.5, y = v - 0.5; p.push(x * ca, y, x * sa + y * tilt); uv.push(u, v); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new Float32BufferAttribute(p.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(idx); return g;
}

const WIND = `
  float hk = clamp((mvPosition.y - aWind.x) / aWind.y, 0.0, 1.2), gust = 0.6 + 0.4 * sin(uTime * 0.31 + aWind.z * 0.7);
  vec2 lean = vec2(sin(uTime * 0.9 + aWind.z) * 0.6 + sin(uTime * 2.3 + aWind.z * 3.1) * 0.15, sin(uTime * 0.7 + aWind.z * 1.7) * 0.25);
  mvPosition.xz += lean * hk * hk * aWind.y * 0.008 * gust;`;

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx, list = plantingList()) {
  const S = shared(ctx); yield; const group = new Group(); const r = rng(931); yield; const R = (a, b) => a + r() * (b - a); yield;
  const U = { uTime: { value: 0 }, uLamp: S.U.uLamp, uSunDir: S.uSunDir, uSunCol: S.uSunCol, uThru: { value: 1 } }; yield;
  const foliage = (map, key, core) => {
    const m = new MeshLambertMaterial(core ? { map } : { map, alphaTest: 0.42, side: DoubleSide });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
          uniform float uTime; ${core ? '' : 'attribute vec3 aN;'} attribute vec4 aWind; attribute vec3 aGlow; varying vec3 vGlow, vNw; ${core ? 'varying vec3 vCp;' : ''}`)
        .replace('#include <defaultnormal_vertex>', core ? `vNw = normalize(mat3(instanceMatrix) * objectNormal); vec3 transformedNormal = normalize(mat3(viewMatrix) * vNw);`
          : `vNw = aN; vec3 transformedNormal = normalize(mat3(viewMatrix) * normalize(aN + mat3(instanceMatrix) * vec3(position.xy * 0.9, 0.0) / length(instanceMatrix[0].xyz)));`)
        .replace('#include <project_vertex>', `
          vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0); ${WIND}
          ${core ? 'vCp = vec3(atan(position.x, position.z) * length(instanceMatrix[0].xyz), mvPosition.y, 0.0);' : 'mvPosition.xyz += vec3(sin(uTime * 3.1 + aWind.w * 40.0), sin(uTime * 3.7 + aWind.w * 23.0) * 0.6, cos(uTime * 2.7 + aWind.w * 31.0)) * 0.035 * hk * gust;'}
          vGlow = aGlow; mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          uniform float uLamp, uThru; uniform vec3 uSunDir, uSunCol; varying vec3 vGlow, vNw; ${core ? 'varying vec3 vCp;' : ''}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * (uLamp * vGlow ${core ? '' : '+ uThru * uSunCol * vec3(1.05, 1.0, 0.45) * (0.12 + 0.42 * max(0.0, -dot(normalize(vNw), uSunDir)))'});`);
      if (core) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= 0.2 + 2.6 * dot(texture2D(map, vCp.xy / 2.0).rgb, vec3(0.35, 0.5, 0.15));');
      else sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'shz-fol-' + key; return m;
  }; yield;
  const leafMat = foliage(sprayTexture(false), 'leaf'); yield; const needleMat = foliage(sprayTexture(true), 'needle'); yield; const coreMat = foliage(hedgeTexture(256, 77), 'core', true); yield;
  const woodMat = new MeshStandardMaterial({ map: barkTexture(), roughness: 0.95, metalness: 0 }); yield;
  woodMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec4 aWind; attribute vec3 aGlow; varying vec3 vGlow;')
      .replace('#include <project_vertex>', `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0); ${WIND} vGlow = aGlow; mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLamp * vGlow;');
  }; yield;
  woodMat.customProgramCacheKey = () => 'shz-wood2'; yield;

  // ------------------------------------------------------------------ the crowns
  const leaves = []; const cores = []; const wood = []; const up = new Vector3(0, 1, 0); const d = new Vector3(); const q = new Quaternion(); const q2 = new Quaternion(); const Z = new Vector3(0, 0, 1); yield;
  // the glow on a point from the tree's own floodlight (t.lamp: [x, y, z, r, g, b, reach])
  const glow = (t, x, y, z, nx, ny, nz) => {
    const L = t.lamp; if (!L) return [0, 0, 0];
    const a = L[0] - x, b = L[1] - y, c = L[2] - z, dd = Math.hypot(a, b, c), f = Math.max(0, 0.25 + 0.75 * (a * nx + b * ny + c * nz) / dd) * Math.pow(L[6] / (L[6] + dd), 2) * 3.2 * Math.min(1, dd / 1.5);
    return [L[3] * f, L[4] * f, L[5] * f];
  }; yield;
  const crown = (t, C, rx, ry, n, size, { cone = false, needle = false, dark = 0.5, lobes = 1 } = {}) => {
    const wind = [t.y, t.h, t.x * 0.7 + t.z * 0.3], tv = R(0.86, 1.12), L = [];
    if (cone) { for (let k = 0; k < 4; k++) L.push([0, 0, 0, 1]); } else for (let k = 0; k < lobes; k++) { const a = k * 2.4 + r() * 0.8, f = lobes === 1 ? 0 : k / (lobes - 1); L.push([Math.cos(a) * 0.34, (f - 0.5) * 1.15, Math.sin(a) * 0.34, R(0.5, 0.64) * (1 - 0.25 * Math.abs(f - 0.45))]); }
    // the cores
    const coreAt = (x, y, z, sx, sy, k) => cores.push({ x, y, z, sx, sy, rot: r() * 6.28, c: t.tint.map((v) => v * k * tv), g: glow(t, x, y - sy * 0.5, z, Math.sign(-t.x) * 0.8, -0.3, 0.3).map((v) => v * 0.22), wind });
    if (cone) { const m = 5; for (let k = 0; k < m; k++) { const f = (k + 0.35) / m; coreAt(C.x, C.y - ry + 2 * ry * f, C.z, rx * coneR(f) * 0.86, ry / m * 1.55, dark); } }
    else for (const l of L) coreAt(C.x + l[0] * rx, C.y + l[1] * ry, C.z + l[2] * rx, rx * l[3] * 0.86, ry * l[3] * 0.86, dark);
    for (let k = 0; k < n; k++) {
      let x, y, z, nx, ny, nz, ao;
      if (cone) {
        const f = 0.98 * (1 - Math.sqrt(1 - (k + r()) / n * 0.985)), a = k * 2.39996 + r() * 0.5, rr = coneR(f) * (0.93 + 0.1 * Math.sin(a * 3 + f * 17)) * R(0.9, 1.06);
        x = C.x + Math.cos(a) * rr * rx; z = C.z + Math.sin(a) * rr * rx; y = C.y - ry + 2 * ry * f; nx = Math.cos(a); nz = Math.sin(a); ny = 0.35; ao = (0.6 + 0.5 * r()) * (0.75 + 0.25 * Math.sin(a * 3 + f * 17));
      } else {
        const l = L[k % L.length], m0 = Math.ceil(n / L.length), i0 = Math.floor(k / L.length), cy = 1 - 2 * (i0 + r()) / m0, a = i0 * 2.39996 + k % L.length + r() * 0.5, s = Math.sqrt(1 - cy * cy), rr = l[3] * R(0.88, 1.12);
        const ux = l[0] + Math.cos(a) * s * rr, uy = l[1] + cy * rr, uz = l[2] + Math.sin(a) * s * rr;
        let hid = 0; for (const o of L) if (o !== l && Math.hypot(ux - o[0], uy - o[1], uz - o[2]) < o[3] * 0.82) hid = 1;   // inside another lobe
        if (hid) { if (r() < 0.85) continue; }
        x = C.x + ux * rx; y = C.y + uy * ry; z = C.z + uz * rx; const m = Math.hypot(ux * 0.6 + Math.cos(a) * s, uy * 0.6 + cy, uz * 0.6 + Math.sin(a) * s) || 1;
        nx = (ux * 0.6 + Math.cos(a) * s) / m; ny = (uy * 0.6 + cy) / m; nz = (uz * 0.6 + Math.sin(a) * s) / m; const out = Math.hypot(ux, uz) + 0.25 * uy; ao = (0.5 + 0.5 * smooth(-0.95, 0.55, ny)) * (0.55 + 0.45 * smooth(0.45, 1.0, out)) * R(0.75, 1.25) * 1.12;
      }
      d.set(nx, ny * 0.5 + 0.12, nz).normalize(); q.setFromUnitVectors(Z, d); q2.setFromAxisAngle(Z, needle ? R(-0.5, 0.5) : R(-0.9, 0.9)); q.multiply(q2); q2.setFromAxisAngle(up, R(-0.6, 0.6)); q.multiply(q2);
      const l = Math.hypot(nx, ny + 0.25, nz), yl = R(-0.05, 0.10);
      leaves.push({ x, y, z, s: size * R(0.75, 1.25), q: q.clone(), n: [nx / l, (ny + 0.25) / l, nz / l], needle, c: [t.tint[0] * ao * tv * (1 + yl * 1.6), t.tint[1] * ao * tv * (1 + yl * 0.4), t.tint[2] * ao * tv], g: glow(t, x, y, z, nx, ny, nz), wind: [...wind, r()] });
    }
  }; yield;
  const coneR = (f) => Math.min(1, 0.62 + f * 2.6) * Math.pow(1 - f, 0.72) * 1.12; yield;
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; yield;
  const limb = (t, a, b, r0, taper, col) => wood.push({ a, b, r0, taper, col, g: glow(t, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, Math.sign(-t.x), -0.2, 0.2).map((v) => v * 0.8), wind: [t.y, t.h, t.x * 0.7 + t.z * 0.3, 0] }); yield;
  const V = (x, y, z) => new Vector3(x, y, z); yield;
  for (const t of list) {
    const h = t.h, near = Math.hypot(t.x - CAM.x, t.z - CAM.z), q0 = t.detail ?? (near < 75 ? 1 : near < 140 ? 0.62 : 0.36), sz = Math.sqrt(1 / q0), w = t.w || 1;
    if (t.kind === 'dead') { dead(t); continue; }
    if (t.kind === 'cypress') {
      limb(t, V(t.x, t.y - 0.4, t.z), V(t.x, t.y + h * 0.8, t.z), h * 0.014, 0.4, [0.42, 0.36, 0.3]);
      crown(t, V(t.x, t.y + h * 0.5 + 0.5, t.z), h * 0.15 * w, h * 0.5 - 0.3, Math.round(h * 18 * w * q0), 1.75 * sz, { cone: true, needle: true, dark: 0.62 }); continue;
    }
    if (t.kind === 'poplar') {
      limb(t, V(t.x, t.y - 0.4, t.z), V(t.x, t.y + h * 0.8, t.z), h * 0.011, 0.4, [0.8, 0.78, 0.7]);
      crown(t, V(t.x, t.y + h * 0.55, t.z), h * 0.085 * w, h * 0.45, Math.round(h * 7 * q0), 1.6 * sz, { lobes: 5, dark: 0.5 }); continue;
    }
    if (t.kind === 'fruit' || t.kind === 'bush') {
      const b = t.kind === 'bush'; if (!b) limb(t, V(t.x, t.y - 0.2, t.z), V(t.x + R(-0.3, 0.3), t.y + h * 0.5, t.z + R(-0.3, 0.3)), 0.12, 0.6, [0.55, 0.48, 0.4]);
      crown(t, V(t.x, t.y + h * (b ? 0.45 : 0.6), t.z), h * 0.5 * w, h * (b ? 0.5 : 0.42), Math.round((b ? 34 : 105) * (t.detail ?? 0.7)), (b ? 0.8 * h / 1.6 : 1.25), { lobes: b ? 1 : 4, dark: b ? 0.5 : 0.4 }); continue;
    }
    // planes and elms: a stout flecked trunk forking into big limbs; the crown a tall mass of lobes down to `foot`
    const foot = t.foot ?? 3, elm = t.kind === 'elm', tr = h * (elm ? 0.014 : 0.0175), lean = V(R(-0.5, 0.5), 0, R(-0.5, 0.5)), bark = elm ? [0.5, 0.44, 0.37] : [1.0, 0.94, 0.82];
    const fork = h * R(0.26, 0.36), F = V(t.x + lean.x, t.y + fork, t.z + lean.z);
    limb(t, V(t.x, t.y - 0.4, t.z), F, tr, 0.74, bark); limb(t, V(t.x, t.y - 0.4, t.z), V(t.x + lean.x * 0.12, t.y + 1.1, t.z + lean.z * 0.12), tr * 1.35, 0.72, bark);
    for (let k = 0; k < 4; k++) { const a = k * 1.7 + r(), m = V(F.x + Math.cos(a) * h * 0.07, t.y + h * R(0.48, 0.6), F.z + Math.sin(a) * h * 0.07); limb(t, F.clone(), m, tr * 0.62, 0.7, bark); limb(t, m, V(m.x + Math.cos(a) * h * 0.07, m.y + h * 0.2, m.z + Math.sin(a) * h * 0.07), tr * 0.42, 0.4, bark); }
    const ry = (h - foot) / 2, rx = (elm ? 0.19 : 0.225) * h * w;
    crown(t, V(t.x, t.y + foot + ry, t.z), rx, ry, Math.round(h * 21 * q0 * w), 2.1 * sz, { lobes: 7, dark: 0.6 });
   yield; } yield;
  // the dead tree: a tall bare trunk forking into pale limbs, four orders of branches (r35)
  function dead(t) {
    const grow = (a, dir, len, rad, depth) => {
      const b = a.clone().addScaledVector(dir, len), m = a.clone().lerp(b, 0.5).add(V(R(-0.06, 0.06) * len, 0, R(-0.06, 0.06) * len)), col = [0.62, 0.55, 0.47];
      limb(t, a, m, rad, 0.86, col); limb(t, m, b, rad * 0.86, 0.8, col); if (!depth) return;
      const n = depth > 3 ? 3 : 2 + (r() < 0.6 ? 1 : 0), a0 = r() * 6.28;
      for (let k = 0; k < n; k++) { const a1 = a0 + k * 6.28 / n + R(-0.4, 0.4), sp = R(0.45, 0.95); grow(b.clone(), dir.clone().multiplyScalar(0.8).add(V(Math.cos(a1) * sp, R(-0.05, 0.25), Math.sin(a1) * sp)).normalize(), len * R(0.55, 0.8), rad * 0.6, depth - 1); }
    };
    grow(V(t.x, t.y - 0.4, t.z), V(0.02, 1, 0).normalize(), t.h * 0.42, t.h * 0.019, 5);
  }

  // ------------------------------------------------------------------ the draws, nearest first (what is hidden is skipped)
  const o = new Object3D(); const col = new Color(); const near = (a, b) => (a.x - CAM.x) ** 2 + (a.z - CAM.z) ** 2 - (b.x - CAM.x) ** 2 - (b.z - CAM.z) ** 2; yield;
  const draw = (g, mat, L, set, extra) => {
    if (!L.length) return null; const m = new InstancedMesh(g, mat, L.length), gl = new Float32Array(L.length * 3), wd = new Float32Array(L.length * 4), nn = extra && new Float32Array(L.length * 3);
    L.forEach((e, i) => { set(e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.setRGB(...(e.c || e.col))); gl.set(e.g, i * 3); wd.set(e.wind, i * 4); if (nn) nn.set(e.n, i * 3); });
    g.setAttribute('aGlow', new InstancedBufferAttribute(gl, 3)); g.setAttribute('aWind', new InstancedBufferAttribute(wd, 4)); if (nn) g.setAttribute('aN', new InstancedBufferAttribute(nn, 3));
    m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; group.add(m); return m;
  }; yield;
  const cg = new IcosahedronGeometry(1, 2); yield; { const p = cg.attributes.position; yield; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 0.94 + 0.09 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4.4 - y * 4); p.setXYZ(i, x * f, y * f, z * f);  yield; } yield; cg.computeVertexNormals(); yield; } yield;
  const place = (e) => { o.position.set(e.x, e.y, e.z); o.quaternion.copy(e.q); o.scale.setScalar(e.s); }; yield;
  cores.sort(near); yield; leaves.sort(near); yield;
  draw(cg, coreMat, cores, (e) => { o.position.set(e.x, e.y, e.z); o.rotation.set(0, e.rot, 0); o.scale.set(e.sx, e.sy, e.sx); }).renderOrder = -2; yield;
  const wg = new CylinderGeometry(1, 1, 1, 9, 1, true); yield; wg.translate(0, 0.5, 0); yield;
  for (const [lo, hi, taper] of [[0.78, 9, 0.84], [0.65, 0.78, 0.72], [0, 0.65, 0.42]]) {
    const g = wg.clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) { p.setX(i, p.getX(i) * taper); p.setZ(i, p.getZ(i) * taper); } g.computeVertexNormals();
    draw(g, woodMat, wood.filter((e) => e.taper >= lo && e.taper < hi), (e) => { d.subVectors(e.b, e.a); const len = d.length(); o.position.copy(e.a); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(e.r0, len * 1.02, e.r0); });
   yield; } yield;
  for (const [mat, L] of [[leafMat, leaves.filter((e) => !e.needle)], [needleMat, leaves.filter((e) => e.needle)]]) {
    const m = draw(sprayGeometry(), mat, L, place, true); if (!m) continue;
    // only the sprays near the set view throw their own dappled shade; further off the cores' shadows do
    const all = L.length, few = L.filter((e) => Math.hypot(e.x - CAM.x, e.z - CAM.z) < 85).length;
    m.onBeforeShadow = () => { m.count = few; }; m.onAfterShadow = () => { m.count = all; };
   yield; } yield;
  group.userData.counts = { leaves: leaves.length, cores: cores.length, wood: wood.length }; yield;
  group.userData.update = (t) => { U.uTime.value = t; }; yield;
  group.userData.applyColors = (c2, night) => { U.uThru.value = 1 - night; }; yield;
  return group;
}
