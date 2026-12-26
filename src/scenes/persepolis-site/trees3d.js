// Copied from the Dowlatabad garden scene's trees (themselves from the Golestan scene) for the planted trees of
// today's Persepolis site: the Eldar pines (tall bare trunks, leaning and kinked, a few flat-topped pads of needles
// high up with sky through them) that line the avenue and stand in groves round the plaza, and the dark cypresses.
// Each crown is many clumps of three crossed cards (drawn needle tufts), lit as part of the crown, darker deep inside
// and underneath, swaying with the wind. Instanced: wood, needles.
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, CylinderGeometry, InstancedMesh,
  InstancedBufferAttribute, MeshStandardMaterial, MeshLambertMaterial, Object3D, Color, Vector3, Quaternion, LinearMipmapLinearFilter,
} from 'three';
import { rng } from '../../tex.js';
import { lampU } from './stone.js';

// crown shape per kind: radius across (x h), height of the crown (x h), where its middle sits (x h), clumps, clump size
const SHAPE = {
  chenar: { rx: 0.44, ry: 0.36, cy: 0.66, n: 80, cs: 0.14, limbs: 6, bark: [0.58, 0.56, 0.48] },
  elm: { rx: 0.36, ry: 0.34, cy: 0.6, n: 36, cs: 0.2, limbs: 4, bark: [0.4, 0.37, 0.33] },
  pine: { rx: 0.2, ry: 0.42, cy: 0.55, n: 30, cs: 0.17, limbs: 0, bark: [0.35, 0.3, 0.26] },
  walnut: { rx: 0.42, ry: 0.3, cy: 0.62, n: 46, cs: 0.2, limbs: 5, bark: [0.55, 0.53, 0.49] },
  oak: { rx: 0.36, ry: 0.32, cy: 0.62, n: 42, cs: 0.19, limbs: 5, bark: [0.36, 0.33, 0.29] },
  beech: { rx: 0.34, ry: 0.36, cy: 0.6, n: 44, cs: 0.18, limbs: 4, bark: [0.52, 0.52, 0.5] },
  beech2: { rx: 0.32, ry: 0.38, cy: 0.6, n: 42, cs: 0.18, limbs: 4, bark: [0.5, 0.5, 0.48] },
  hornbeam: { rx: 0.3, ry: 0.38, cy: 0.58, n: 40, cs: 0.18, limbs: 3, bark: [0.45, 0.45, 0.43] },
  alder: { rx: 0.22, ry: 0.4, cy: 0.56, n: 36, cs: 0.16, limbs: 3, bark: [0.3, 0.29, 0.28] },
  poplar: { rx: 0.11, ry: 0.44, cy: 0.54, n: 34, cs: 0.1, limbs: 0, bark: [0.55, 0.55, 0.5] },
  bush: { rx: 0.5, ry: 0.32, cy: 0.36, n: 18, cs: 0.32, limbs: 0, bark: [0.3, 0.27, 0.22] },
};

function leafTexture() {
  // plane-tree foliage: twigs, then broad five-lobed leaves in clusters with gaps between them, each leaf its own tone
  // (near-white; the instance colour gives the green), a darker vein and a lighter, sunlit upper lobe
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(911);
  g.strokeStyle = 'rgba(60,50,38,1)'; g.lineWidth = 2;
  const centres = [];
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r() * 0.6, d = S * (0.16 + r() * 0.2); centres.push([S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d]); }
  centres.push([S / 2, S / 2]);
  for (const [x, y] of centres) { g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(x, y); g.stroke(); }
  const leafShape = (len) => {
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40 * Math.PI * 2, lobes = 0.62 + 0.38 * Math.pow(Math.abs(Math.cos(t * 2.5)), 0.6);
      const rr = len * lobes * (t > Math.PI * 1.25 && t < Math.PI * 1.75 ? 0.6 : 1);
      g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr);
    }
    g.closePath();
  };
  for (const [cx, cy] of centres) {
    const n = 16 + Math.floor(r() * 10);
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2, d = Math.pow(r(), 0.8) * S * 0.13, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      if (x < 14 || y < 14 || x > S - 14 || y > S - 14) continue;
      const L = 120 + r() * 135, len = 9 + r() * 7;
      g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.scale(1, 0.75 + r() * 0.25);
      g.fillStyle = `rgb(${Math.round(L * 0.9)},${Math.round(L)},${Math.round(L * 0.72)})`; leafShape(len); g.fill();
      g.fillStyle = 'rgba(255,255,240,.12)'; g.beginPath(); g.arc(-len * 0.2, -len * 0.25, len * 0.5, 0, 6.28); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1; g.beginPath(); for (let v = 0; v < 5; v++) { const t = -Math.PI / 2 + (v - 2) * 0.7; g.moveTo(0, len * 0.4); g.lineTo(Math.cos(t) * len * 0.8, Math.sin(t) * len * 0.8); } g.stroke();
      g.restore();
    }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

function barkTexture() {
  // plane bark: flakes peeling off in patches, cream and pale olive under grey-brown, mottled like camouflage
  const W = 128, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(913);
  g.fillStyle = '#8a8574'; g.fillRect(0, 0, W, H);
  const cols = ['#d8d2b8', '#c9c39a', '#a7a184', '#6f6a58', '#b8ad8c', '#e2ddc8', '#7d7a62'];
  for (let k = 0; k < 420; k++) {
    const x = r() * W, y = r() * H, rw = 4 + r() * 16, rh = 6 + r() * 26;
    g.fillStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = 0.5 + r() * 0.5;
    g.beginPath(); for (let i = 0; i < 9; i++) { const t = i / 9 * 6.28, q = 0.7 + r() * 0.5; g.lineTo(x + Math.cos(t) * rw * q, y + Math.sin(t) * rh * q); } g.closePath(); g.fill();
    if (x + rw > W) { g.save(); g.translate(-W, 0); g.fill(); g.restore(); }
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(40,36,28,.18)'; g.fillRect(r() * W, r() * H, 1, 10 + r() * 50); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.repeat.set(1, 3); return t;
}

let needleT = null;
export function needleTexture() {
  if (needleT) return needleT;
  // pine needles in pairs: thin, a finger long, out of the ends of many short twigs, all leaning the way their twig grows (they looked like broad leaves while they were few and thick); pale greys, the instance colour gives
  // the green; the cypress uses it too. One card is about 1.7 m wide
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(915), tufts = []; g.lineCap = 'round';
  for (let k = 0; k < 96; k++) { const a = r() * 6.28, d = Math.pow(r(), 0.62) * S * 0.41; tufts.push([S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d * 0.94, a + (r() - 0.5) * 1.6]); }
  g.strokeStyle = 'rgba(74,58,42,1)'; g.lineWidth = 2; for (const [x, y] of tufts) { g.beginPath(); g.moveTo(S / 2 + (x - S / 2) * 0.62, S / 2 + (y - S / 2) * 0.62); g.lineTo(x, y); g.stroke(); }
  for (const pass of [0, 1]) for (const [x, y, dir] of tufts) for (let k = 0, n = pass ? 34 : 26; k < n; k++) {
    const back = r() * 26, bx = x - Math.cos(dir) * back, by = y - Math.sin(dir) * back, a = dir + (r() - 0.5) * (pass ? 1.9 : 3.4), len = (pass ? 20 : 15) + r() * 20, L = (pass ? 125 : 70) + r() * 95, q = (r() - 0.5) * 7, ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len; if (ex < 6 || ey < 6 || ex > S - 6 || ey > S - 6) continue;
    g.strokeStyle = `rgb(${Math.round(L * 0.86)},${Math.round(L)},${Math.round(L * 0.78)})`; g.lineWidth = 1.15 + r() * 0.6; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2 - Math.sin(a) * q, (by + ey) / 2 + Math.cos(a) * q, ex, ey); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; t.generateMipmaps = false; t.mipmaps = evenMips(c, 0.42); return (needleT = t);
}
// smaller and smaller pictures of it in which as much stays solid as in the first (cut at alpha `cut`): thin needles would else vanish with the distance
function evenMips(c0, cut) {
  const out = [c0], solid = (d, k) => { let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] * k > cut * 255) n++; return n / (d.length / 4); }, S0 = c0.width, want = solid(c0.getContext('2d').getImageData(0, 0, S0, S0).data, 1); let from = c0;
  for (let S = S0 / 2; S >= 1; S /= 2) { const raw = document.createElement('canvas'); raw.width = raw.height = S; const g = raw.getContext('2d', { willReadFrequently: true }); g.drawImage(from, 0, 0, S, S); from = raw; const c = document.createElement('canvas'); c.width = c.height = S; const im = g.getImageData(0, 0, S, S), d = im.data; let lo = 1, hi = 6; for (let i = 0; i < 9; i++) { const k = (lo + hi) / 2; if (solid(d, k) < want) lo = k; else hi = k; } for (let i = 3; i < d.length; i += 4) d[i] = Math.min(255, d[i] * hi); c.getContext('2d').putImageData(im, 0, 0); out.push(c); }
  return out;
}

function pineBark() {
  // Eldar pine bark: grey-brown, in long plates split by dark fissures, warmer and smoother high up
  const W = 128, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(917);
  g.fillStyle = '#6e6258'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 260; k++) {
    const x = r() * W, y = r() * H, w = 6 + r() * 16, h = 14 + r() * 40, L = 85 + r() * 60;
    g.fillStyle = `rgb(${Math.round(L * 1.08)},${Math.round(L * 0.96)},${Math.round(L * 0.86)})`; g.fillRect(x, y, w, h); if (x + w > W) g.fillRect(x - W, y, w, h);
  }
  for (let k = 0; k < 70; k++) { g.fillStyle = 'rgba(30,24,20,.55)'; const x = r() * W; g.fillRect(x, r() * H, 1.5 + r() * 2, 20 + r() * 80); }
  for (let k = 0; k < 120; k++) { g.fillStyle = 'rgba(35,28,22,.4)'; g.fillRect(r() * W, r() * H, 6 + r() * 14, 1.5); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.repeat.set(1, 3); return t;
}

// three crossed unit cards through the middle
function clumpGeometry() {
  const p = [], uv = [], n = [], idx = [];
  const cards = [[0, 0], [Math.PI / 3, 0.35], [-Math.PI / 3, -0.35]];
  cards.forEach(([a, tilt], k) => {
    const ca = Math.cos(a), sa = Math.sin(a), b = k * 4;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const x = u - 0.5, y = v - 0.5;
      p.push(x * ca, y * Math.cos(tilt), x * sa + y * Math.sin(tilt)); uv.push(u, v); n.push(-sa, 0, ca);
    }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
}

export function trees3d(patchMist = () => {}) {
  const uniforms = { uTime: { value: 0 }, keyT: lampU.keyT };
  const mkLeaf = (map) => { const leafMat = new MeshLambertMaterial({ map, alphaTest: 0.45, alphaToCoverage: true, side: DoubleSide });   // matt: a gloss turned the needles pale against the light
  leafMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec3 aCenter; attribute vec3 aSun; uniform vec3 keyT; attribute vec4 aWind;')
      // the side of the crown turned to the sun (or, fainter, the moon) is the lighter one, whatever the hour: aSun is the clump's way out of its crown, as long as the light tells on it
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= 1.0 + max(dot(aSun, keyT), 0.0);')
      // the crown's own normal: out from its middle, a little up
      .replace('#include <defaultnormal_vertex>', `
        vec3 cwp = (instanceMatrix * vec4(position, 1.0)).xyz;
        vec3 nW = normalize(normalize(cwp - aCenter) + vec3(0.0, 0.45, 0.0));
        vec3 transformedNormal = normalize(mat3(viewMatrix) * nW);`)
      .replace('#include <project_vertex>', `
        vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
        float hk = clamp((mvPosition.y - aWind.x) / aWind.y, 0.0, 1.2);
        float gust = 0.6 + 0.4 * sin(uTime * 0.31 + aWind.z * 0.7);
        vec2 lean = vec2(sin(uTime * 0.9 + aWind.z) * 0.6 + sin(uTime * 2.3 + aWind.z * 3.1) * 0.15, sin(uTime * 0.7 + aWind.z * 1.7) * 0.25);
        mvPosition.xz += lean * hk * hk * aWind.y * 0.012 * gust;
        mvPosition.xyz += vec3(sin(uTime * 3.7 + aWind.w * 40.0), sin(uTime * 4.3 + aWind.w * 23.0) * 0.6, cos(uTime * 3.1 + aWind.w * 31.0)) * 0.05 * hk * gust;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  return leafMat; };
  const leafMat = mkLeaf(leafTexture()), needleMat = mkLeaf(needleTexture());
  needleMat.customProgramCacheKey = () => 'pss-needle';
  patchMist(leafMat, { key: 'leaf3d' });
  const woodMat = new MeshStandardMaterial({ map: pineBark(), roughness: 0.95, metalness: 0 });
  woodMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec4 aWind;')
      .replace('#include <project_vertex>', `
        vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
        float hk = clamp((mvPosition.y - aWind.x) / aWind.y, 0.0, 1.2);
        float gust = 0.6 + 0.4 * sin(uTime * 0.31 + aWind.z * 0.7);
        vec2 lean = vec2(sin(uTime * 0.9 + aWind.z) * 0.6 + sin(uTime * 2.3 + aWind.z * 3.1) * 0.15, sin(uTime * 0.7 + aWind.z * 1.7) * 0.25);
        mvPosition.xz += lean * hk * hk * aWind.y * 0.012 * gust;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
  };
  patchMist(woodMat, { key: 'wood3d' });

  // plant([{kind, x, y, z, h, tint [r,g,b]}]), in a group turned with the terrace: the crowns' lit side follows the light (stone.js, keyT)
  function plant(scene, list, seed = 931) {
    const r = rng(seed), R = (a, b) => a + r() * (b - a);
    const leaves = [], wood = [];
    const up = new Vector3(0, 1, 0), q = new Quaternion(), d = new Vector3();
    // the Eldar pine: a kinked, leaning bare trunk; a few branches high up end in flat pads of needles
    const eldar = (t) => {
      const h = t.h, wind = [t.y, h, r() * 6.28], bark = [0.62, 0.56, 0.5];
      const lx = t.lean ? t.lean[0] : R(-0.08, 0.08), lz = t.lean ? t.lean[1] : R(-0.08, 0.08), segs = 6, tr = Math.max(0.16, h * 0.0125) * (t.girth || 1);
      const pts = [new Vector3(t.x, t.y - 0.5, t.z)];
      let ox = 0, oz = 0;
      for (let k = 1; k <= segs; k++) {
        const f = k / segs; ox += R(-0.35, 0.35) * f; oz += R(-0.25, 0.25) * f;
        pts.push(new Vector3(t.x + lx * h * Math.pow(f, 1.3) + ox, t.y + h * 0.8 * f, t.z + lz * h * Math.pow(f, 1.3) + oz));
      }
      for (let k = 0; k < segs; k++) wood.push({ a: pts[k], b: pts[k + 1].clone().addScaledVector(d.subVectors(pts[k + 1], pts[k]).normalize(), 0.15), r0: tr * (1 - 0.45 * k / segs) * (k ? 1 : 1.12), r1: 0, wind, col: bark });
      const pads = [], top = pts[segs], nb = (t.branches || 6) + Math.floor(r() * 3), side = t.side || 0;
      for (let b = 0; b < nb; b++) {
        const f0 = R(0.55, 0.95), k0 = Math.min(segs - 1, Math.floor(f0 * segs)), st = pts[k0].clone().lerp(pts[k0 + 1], f0 * segs - k0);
        let a = r() * 6.28; if (side && r() < 0.6) a = (side > 0 ? 0 : Math.PI) + R(-0.9, 0.9);
        const out = R(1.6, h * 0.24) * (t.wk || 1), upv = R(0.6, h * 0.14) + (1 - f0) * h * 0.18;
        const end = st.clone().add(new Vector3(Math.cos(a) * out, upv, Math.sin(a) * out));
        const mid = st.clone().lerp(end, 0.5).add(new Vector3(0, -R(0, 0.6), 0));
        wood.push({ a: st, b: mid, r0: tr * 0.42, r1: 0, wind, col: bark }, { a: mid, b: end, r0: tr * 0.28, r1: 0, wind, col: bark });
        pads.push({ c: end, rx: R(1.4, 2.6) * (t.pad || 1), ry: R(0.45, 0.8) * (t.pad || 1) });
      }
      pads.push({ c: top.clone().add(new Vector3(0, 0.6, 0)), rx: R(1.8, 2.8) * (t.pad || 1), ry: R(0.7, 1.1) * (t.pad || 1) });
      for (const pd of pads) {
        const n = Math.round(pd.rx * pd.rx * 4.2 + 7);
        for (let k = 0; k < n; k++) {
          let x, y, z; do { x = R(-1, 1); y = R(-1, 1); z = R(-1, 1); } while (x * x + y * y + z * z > 1);
          if (y < -0.3) y = -0.3 + (y + 0.3) * 0.3;
          if (y > 0.5) y = 0.5 + (y - 0.5) * 0.5;
          const p = new Vector3(pd.c.x + x * pd.rx, pd.c.y + y * pd.ry, pd.c.z + z * pd.rx);
          d.set(x, y * 1.2 + 0.35, z).normalize();
          const low = 0.55 + 0.45 * (y * 0.5 + 0.5), k2 = low * 0.62 * R(0.8, 1.15);
          q.setFromAxisAngle(up, r() * 6.28);
          leaves.push({ p, s: R(1.35, 2.0), q: q.clone(), c: [t.tint[0] * k2 * 1.1, t.tint[1] * k2 * 1.1, t.tint[2] * k2 * 1.05], center: pd.c, sun: d.clone().multiplyScalar(0.5 / 0.62), wind: [...wind, r()], needle: true });
        }
      }
    };
    // the cypress: a dense spire, flame-shaped, of many small clumps round a hidden stem
    const cypress = (t) => {
      const h = t.h, wind = [t.y, h, r() * 6.28], rb = h * 0.1 * (t.wk || 1);
      wood.push({ a: new Vector3(t.x, t.y - 0.3, t.z), b: new Vector3(t.x, t.y + h * 0.7, t.z), r0: rb * 0.12, r1: 0, wind, col: [0.35, 0.3, 0.25] });
      const N = Math.round(h * 20 * (t.wk || 1));
      for (let k = 0; k < N; k++) {
        const f = 0.03 + 0.97 * Math.pow(r(), 0.85), rad = rb * Math.min(1, (f + 0.06) / 0.28) * Math.pow(1 - f, 0.75) * 1.15;
        const a = r() * 6.28, dd = rad * Math.sqrt(R(0.35, 1));
        const p = new Vector3(t.x + Math.cos(a) * dd, t.y + h * f, t.z + Math.sin(a) * dd);
        d.set(Math.cos(a), 0.35, Math.sin(a)).normalize();
        const k2 = (0.5 + 0.5 * dd / Math.max(0.1, rad)) * 0.6 * R(0.8, 1.12), sun = d.clone().multiplyScalar(0.55 / 0.6);
        q.setFromAxisAngle(up, r() * 6.28);
        leaves.push({ p, s: Math.max(0.6, rad * 1.05) * R(0.75, 1.1), q: q.clone(), c: [t.tint[0] * k2, t.tint[1] * k2, t.tint[2] * k2], center: new Vector3(t.x, t.y + h * f, t.z), sun, wind: [...wind, r()], needle: true });
      }
    };
    for (const t of list) {
      if (t.kind === 'eldar') { eldar(t); continue; }
      if (t.kind === 'cypress') { cypress(t); continue; }
      const S = SHAPE[t.kind] || SHAPE.beech, h = t.h, ph = r() * 6.28;
      const C = new Vector3(t.x, t.y + h * S.cy, t.z), rx = S.rx * h * (t.wk || 1), ry = S.ry * h;
      const wind = [t.y, h, ph];
      const nl = t.kind === 'bush' ? 1 : t.kind === 'poplar' || t.kind === 'pine' ? 3 : 4 + Math.floor(r() * 3);
      const lobes = [];
      for (let k = 0; k < nl; k++) {
        const col = !S.limbs, a = r() * 6.28, d = nl === 1 ? 0 : col ? R(0.1, 0.3) : R(0.35, 0.62), up = nl === 1 ? 0 : col ? (k / (nl - 1) - 0.5) * 1.1 : R(-0.35, 0.55);
        lobes.push({ x: Math.cos(a) * d, y: up, z: Math.sin(a) * d, s: nl === 1 ? 1 : col ? R(0.55, 0.7) : R(0.45, 0.62) });
      }
      // trunk: up to the crown's middle, leaning a little
      if (t.kind !== 'bush') {
        const tr = Math.max(0.12, h * (t.kind === 'poplar' ? 0.018 : 0.026)), top = new Vector3(t.x + R(-0.4, 0.4), C.y, t.z + R(-0.4, 0.4));
        wood.push({ a: new Vector3(t.x, t.y - 0.5, t.z), b: top, r0: tr, r1: tr * 0.45, wind, col: S.bark });
        // the big limbs run out to the lobes of the crown, then a few smaller ones
        if (S.limbs) for (const lb of lobes) {
          const y0 = t.y + h * R(0.32, S.cy - 0.05);
          wood.push({ a: new Vector3(top.x * 0.5 + t.x * 0.5, y0, top.z * 0.5 + t.z * 0.5), b: new Vector3(C.x + lb.x * rx * 0.8, C.y + lb.y * ry * 0.8, C.z + lb.z * rx * 0.8), r0: tr * 0.55, r1: tr * 0.15, wind, col: S.bark });
        }
        for (let k = 0; k < S.limbs - lobes.length; k++) {
          const ang = r() * 6.28, y0 = t.y + h * R(0.4, S.cy), out = R(0.3, 0.5);
          wood.push({ a: new Vector3(t.x, y0, t.z), b: new Vector3(t.x + Math.cos(ang) * rx * out, C.y + ry * R(-0.1, 0.3), t.z + Math.sin(ang) * rx * out), r0: tr * 0.35, r1: tr * 0.1, wind, col: S.bark });
        }
      }
      // clumps: gathered in a few sub-crowns (the big limbs' own masses) so the crown has lobes and sky holes; mostly
      // near each lobe's surface, a few inside; poplar a tall column
      const tv = t.kind === 'bush' ? 1 : R(0.82, 1.15), hue = R(-0.04, 0.04);
      for (let k = 0, N = Math.round(S.n * 1.7); k < N; k++) {
        const lb = lobes[k % nl];
        let x, y, z; do { x = R(-1, 1); y = R(-1, 1); z = R(-1, 1); } while (x * x + y * y + z * z > 1);
        const l = Math.hypot(x, y, z) || 1, sh = Math.pow(R(0.55, 1), 0.5); x = x / l * sh; y = y / l * sh; z = z / l * sh;
        if (y < -0.55) y = -0.55 + (y + 0.55) * 0.3;   // the underside is flatter
        x = lb.x + x * lb.s; y = lb.y + y * lb.s; z = lb.z + z * lb.s;
        const p = new Vector3(C.x + x * rx, C.y + y * ry, C.z + z * rx);
        // shade: deep and low is dark, the lit side bright
        d.set(x, y * 0.8 + 0.25, z).normalize();
        const rad = Math.hypot(x, y, z);
        const sun = d.clone().multiplyScalar(0.42 / 0.66), ao = 0.35 + 0.65 * Math.min(1, rad), low = 0.6 + 0.4 * (y * 0.5 + 0.5);
        const k2 = ao * low * 0.66 * R(0.78, 1.15) * tv;
        const s = h * S.cs * 1.35 * R(0.7, 1.2) * (t.kind === 'poplar' ? 1.6 : 1) * (nl > 1 ? 0.85 : 1);
        q.setFromAxisAngle(up, r() * 6.28);
        const fl = t.flowers && r() < 0.4, pink = t.flowers === 'pink';
        const yl = R(-0.03, 0.05) + hue;
        leaves.push({ p, s: fl ? s * 0.6 : s, q: q.clone(), c: fl ? (pink ? [0.95 * k2, 0.45 * k2, 0.6 * k2] : [0.85 * k2, 0.1 * k2, 0.08 * k2]) : [(t.tint[0] + yl) * k2 * 1.1, t.tint[1] * k2 * 1.1, (t.tint[2] - yl * 0.5) * k2 * 1.05], center: C, sun, wind: [...wind, r()] });
      }
    }
    // leaves and needles: one instanced draw each
    const o = new Object3D(), col = new Color(), meshes = {};
    for (const [L0, mat] of [[leaves.filter((l) => !l.needle), leafMat], [leaves.filter((l) => l.needle), needleMat]]) {
      if (!L0.length) continue;
      const lg = clumpGeometry(), lm = new InstancedMesh(lg, mat, L0.length);
      const cen = new Float32Array(L0.length * 3), sun = new Float32Array(L0.length * 3), wnd = new Float32Array(L0.length * 4);
      L0.forEach((L, i) => {
        o.position.copy(L.p); o.quaternion.copy(L.q); o.scale.setScalar(L.s); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); lm.setColorAt(i, col.setRGB(...L.c));
        cen.set([L.center.x, L.center.y, L.center.z], i * 3); L.sun.toArray(sun, i * 3); wnd.set(L.wind, i * 4);
      });
      lg.setAttribute('aCenter', new InstancedBufferAttribute(cen, 3)); lg.setAttribute('aSun', new InstancedBufferAttribute(sun, 3)); lg.setAttribute('aWind', new InstancedBufferAttribute(wnd, 4));
      lm.frustumCulled = false; lm.userData.sway = 0.5; lm.castShadow = true; lm.receiveShadow = true; scene.add(lm); meshes[mat === leafMat ? 'broad' : 'needle'] = lm;
    }
    // wood
    const wg = new CylinderGeometry(1, 1, 1, 7, 1, true); wg.translate(0, 0.5, 0);
    // taper: the top ring is narrower, set per instance by scaling → use a cone ratio in the geometry and the instance's r0
    const pa = wg.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0.5) { pa.setX(i, pa.getX(i) * 0.88); pa.setZ(i, pa.getZ(i) * 0.88); }
    wg.computeVertexNormals();
    const wm = new InstancedMesh(wg, woodMat, wood.length), ww = new Float32Array(wood.length * 4);
    wood.forEach((w, i) => {
      d.subVectors(w.b, w.a); const len = d.length(); d.normalize();
      o.position.copy(w.a); o.quaternion.setFromUnitVectors(up, d); o.scale.set(w.r0, len, w.r0); o.updateMatrix(); wm.setMatrixAt(i, o.matrix);
      wm.setColorAt(i, col.setRGB(...w.col)); ww.set([...w.wind, 0], i * 4);
    });
    wg.setAttribute('aWind', new InstancedBufferAttribute(ww, 4));
    wm.frustumCulled = false; wm.userData.sway = 0.5; wm.castShadow = true; wm.receiveShadow = true; scene.add(wm);
    return { leaves: leaves.length, wood: wood.length, meshes };
  }
  return { uniforms, leafMat, needleMat, woodMat, plant };
}
