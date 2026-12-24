// Trees in 3D, adapted from the Golestan Palace scene (itself from Masuleh): a tapered trunk and limbs, and a crown of
// many leaf clumps (three crossed cards of drawn leaves each), lit as part of the crown and swaying in the wind. For
// the Ferdowsi garden: ash and elm-like broadleaves along the walks, tall Eldar pines, dark cypress spires, and the
// clipped ball trees on short stems by the terrace. Instanced draws (wood, leaves, needles) by squares of the garden.
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, CylinderGeometry, InstancedMesh,
  InstancedBufferAttribute, MeshStandardMaterial, Object3D, Color, Vector3, Quaternion, LinearMipmapLinearFilter,
} from 'three';
import { rng } from '../../tex.js';

// crown shape per kind: radius across (x h), height of the crown (x h), where its middle sits (x h), clumps, clump size
const SHAPE = {
  chenar: { rx: 0.34, ry: 0.42, cy: 0.6, n: 84, cs: 0.115, limbs: 6, bark: [0.62, 0.58, 0.48] },
  hedgerow: { rx: 0.5, ry: 0.5, cy: 0.46, n: 60, cs: 0.17, limbs: 0, bark: [0.4, 0.37, 0.33] },
  elm: { rx: 0.35, ry: 0.38, cy: 0.58, n: 62, cs: 0.13, limbs: 5, bark: [0.4, 0.37, 0.33] },
  pine: { rx: 0.2, ry: 0.42, cy: 0.55, n: 30, cs: 0.17, limbs: 0, bark: [0.35, 0.3, 0.26] },
  walnut: { rx: 0.42, ry: 0.3, cy: 0.62, n: 46, cs: 0.2, limbs: 5, bark: [0.55, 0.53, 0.49] },
  oak: { rx: 0.36, ry: 0.32, cy: 0.62, n: 42, cs: 0.19, limbs: 5, bark: [0.36, 0.33, 0.29] },
  beech: { rx: 0.34, ry: 0.36, cy: 0.6, n: 44, cs: 0.18, limbs: 4, bark: [0.52, 0.52, 0.5] },
  beech2: { rx: 0.32, ry: 0.38, cy: 0.6, n: 42, cs: 0.18, limbs: 4, bark: [0.5, 0.5, 0.48] },
  hornbeam: { rx: 0.3, ry: 0.38, cy: 0.58, n: 40, cs: 0.18, limbs: 3, bark: [0.45, 0.45, 0.43] },
  alder: { rx: 0.22, ry: 0.4, cy: 0.56, n: 36, cs: 0.16, limbs: 3, bark: [0.3, 0.29, 0.28] },
  poplar: { rx: 0.11, ry: 0.44, cy: 0.54, n: 34, cs: 0.1, limbs: 0, bark: [0.55, 0.55, 0.5] },
  bush: { rx: 0.5, ry: 0.32, cy: 0.36, n: 18, cs: 0.32, limbs: 0, bark: [0.3, 0.27, 0.22] },
  ash: { rx: 0.36, ry: 0.4, cy: 0.6, n: 70, cs: 0.125, limbs: 5, bark: [0.45, 0.43, 0.38] },
  eldar: { rx: 0.22, ry: 0.4, cy: 0.58, n: 46, cs: 0.13, limbs: 0, bark: [0.38, 0.32, 0.27] },
  cypress: { rx: 0.1, ry: 0.46, cy: 0.52, n: 30, cs: 0.09, limbs: 0, bark: [0.3, 0.26, 0.22] },
  ball: { rx: 0.42, ry: 0.36, cy: 0.66, n: 26, cs: 0.2, limbs: 0, bark: [0.35, 0.3, 0.25] },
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

function needleTexture() {
  // pine and cypress foliage: dense tufts of fine needles radiating from twigs, dark at the core, with gaps of sky
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(917);
  for (let k = 0; k < 34; k++) {
    const cx = S * (0.15 + r() * 0.7), cy = S * (0.15 + r() * 0.7), len = 14 + r() * 16;
    for (let n = 0; n < 46; n++) {
      const a = r() * 6.28, l = len * (0.5 + r() * 0.5), L = 110 + r() * 145;
      g.strokeStyle = `rgb(${Math.round(L * 0.86)},${Math.round(L)},${Math.round(L * 0.8)})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.8); g.stroke();
    }
    g.fillStyle = 'rgb(70,80,60)'; g.beginPath(); g.arc(cx, cy, 3, 0, 6.28); g.fill();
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

export function trees3d(patchMist = () => {}, uLamp = { value: 0 }) {
  const uniforms = { uTime: { value: 0 }, uLamp };
  // by night the garden's lamps and floodlights reach the lower crowns and trunks near the plaza and the ponds (s18, s45, r335)
  const night = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vTw;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.86, 0.55) * uLamp * (0.75 * exp(-max(vTw.y - 2.0, 0.0) / 6.0) * exp(-max(max(abs(vTw.x) - 26.0, abs(vTw.z - 35.0) - 60.0), 0.0) / 9.0) + 0.02);'); };
  const mkLeaf = (map, key) => {
  const leafMat = new MeshStandardMaterial({ map, alphaTest: 0.45, alphaToCoverage: true, side: DoubleSide, roughness: 0.85, metalness: 0 });
  leafMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec3 aCenter; attribute vec4 aWind; varying vec3 vTw;')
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
        vTw = mvPosition.xyz;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90 = 0.05;   // (leaves do not turn white against a low sun)').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); night(sh);
  };
  leafMat.customProgramCacheKey = () => 'tf-' + key;
  patchMist(leafMat, { key });
  return leafMat;
  };
  const leafMat = mkLeaf(leafTexture(), 'leaf3d'), needleMat = mkLeaf(needleTexture(), 'needle3d');
  const woodMat = new MeshStandardMaterial({ map: barkTexture(), roughness: 0.95, metalness: 0 });
  woodMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec4 aWind; varying vec3 vTw;')
      .replace('#include <project_vertex>', `
        vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
        float hk = clamp((mvPosition.y - aWind.x) / aWind.y, 0.0, 1.2);
        float gust = 0.6 + 0.4 * sin(uTime * 0.31 + aWind.z * 0.7);
        vec2 lean = vec2(sin(uTime * 0.9 + aWind.z) * 0.6 + sin(uTime * 2.3 + aWind.z * 3.1) * 0.15, sin(uTime * 0.7 + aWind.z * 1.7) * 0.25);
        mvPosition.xz += lean * hk * hk * aWind.y * 0.012 * gust;
        vTw = mvPosition.xyz;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`); night(sh);
  };
  woodMat.customProgramCacheKey = () => 'tf-wood3d';
  patchMist(woodMat, { key: 'wood3d' });

  // plant([{kind, x, y, z, h, tint [r,g,b]}], lightDir): lightDir is the sun's direction (to the sun), for the crowns' shading
  function plant(scene, list, lightDir, seed = 931) {
    const r = rng(seed), R = (a, b) => a + r() * (b - a);
    const leaves = [], wood = [];
    const up = new Vector3(0, 1, 0), q = new Quaternion(), d = new Vector3();
    for (const t of list) {
      const S = SHAPE[t.kind] || SHAPE.beech, h = t.h, ph = r() * 6.28;
      const C = new Vector3(t.x, t.y + h * S.cy, t.z), rx = S.rx * h * (t.wk || 1), ry = S.ry * h;
      const wind = [t.y, h, ph];
      const nl = t.kind === 'bush' || t.kind === 'ball' ? 1 : ['poplar', 'pine', 'cypress', 'eldar'].includes(t.kind) ? 3 : 4 + Math.floor(r() * 3);
      const lobes = [];
      for (let k = 0; k < nl; k++) {
        const col = !S.limbs, a = r() * 6.28, d = nl === 1 ? 0 : col ? R(0.1, 0.3) : R(0.35, 0.62), up = nl === 1 ? 0 : col ? (k / (nl - 1) - 0.5) * 1.1 : R(-0.35, 0.55);
        lobes.push({ x: Math.cos(a) * d, y: up, z: Math.sin(a) * d, s: nl === 1 ? 1 : col ? R(0.55, 0.7) : R(0.45, 0.62) });
      }
      // trunk: up to the crown's middle, leaning a little
      if (t.kind !== 'bush') {
        const thin = t.kind === 'poplar' || t.kind === 'cypress' || t.kind === 'ball';
        const tr = Math.max(t.kind === 'ball' ? 0.05 : 0.12, h * (thin ? 0.018 : 0.0165)), top = new Vector3(t.x + R(-0.4, 0.4), C.y, t.z + R(-0.4, 0.4));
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
      const tv = t.kind === 'bush' || t.kind === 'ball' ? R(0.92, 1.05) : R(0.82, 1.15), hue = R(-0.04, 0.04);
      const dens = t.d || 1, big = 1 / Math.sqrt(dens);   // d < 1: a far tree with fewer, larger clumps
      for (let k = 0, N = Math.round(S.n * 1.7 * dens); k < N; k++) {
        const lb = lobes[k % nl];
        let x, y, z; do { x = R(-1, 1); y = R(-1, 1); z = R(-1, 1); } while (x * x + y * y + z * z > 1);
        const l = Math.hypot(x, y, z) || 1, sh = Math.pow(R(0.55, 1), 0.5); x = x / l * sh; y = y / l * sh; z = z / l * sh;
        if (y < -0.55) y = -0.55 + (y + 0.55) * 0.3;   // the underside is flatter
        x = lb.x + x * lb.s; y = lb.y + y * lb.s; z = lb.z + z * lb.s;
        const p = new Vector3(C.x + x * rx, C.y + y * ry, C.z + z * rx);
        // shade: deep and low is dark, the lit side bright
        d.set(x, y * 0.8 + 0.25, z).normalize();
        const rad = Math.hypot(x, y, z);
        const lit = Math.max(0, d.dot(lightDir)), ao = 0.35 + 0.65 * Math.min(1, rad), low = 0.6 + 0.4 * (y * 0.5 + 0.5);
        const k2 = (t.kind === 'eldar' || t.kind === 'cypress' ? 0.92 : 0.76) * ao * low * (0.6 + 0.42 * lit) * R(0.78, 1.15) * tv;
        const s = big * h * S.cs * 1.35 * R(0.7, 1.2) * (t.kind === 'poplar' || t.kind === 'cypress' ? 1.6 : 1) * (nl > 1 ? 0.85 : 1);
        q.setFromAxisAngle(up, r() * 6.28);
        const fl = t.flowers && r() < 0.4, pink = t.flowers === 'pink';
        const yl = R(-0.03, 0.05) + hue;
        leaves.push({ nd: t.kind === 'eldar' || t.kind === 'cypress' || t.kind === 'pine', p, s: fl ? s * 0.6 : s, q: q.clone(), c: fl ? (pink ? [0.95 * k2, 0.45 * k2, 0.6 * k2] : [0.85 * k2, 0.1 * k2, 0.08 * k2]) : [(t.tint[0] + yl) * k2 * 1.1, t.tint[1] * k2 * 1.1, (t.tint[2] - yl * 0.5) * k2 * 1.05], center: C, wind: [...wind, r()] });
      }
    }
    // drawn in squares of 45 m, so what is behind the camera (or outside a mirror's view) costs nothing
    const o = new Object3D(), col = new Color(), CELL = 45;
    const squares = (list, at) => { const m = new Map(); for (const q of list) { const [x, z] = at(q), k = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`; if (!m.has(k)) m.set(k, []); m.get(k).push(q); } return [...m.values()]; };
    for (const [mat, all] of [[leafMat, leaves.filter((L) => !L.nd)], [needleMat, leaves.filter((L) => L.nd)]]) for (const list of squares(all, (L) => [L.center.x, L.center.z])) {
      const lg = clumpGeometry(), lm = new InstancedMesh(lg, mat, list.length);
      const cen = new Float32Array(list.length * 3), wnd = new Float32Array(list.length * 4);
      list.forEach((L, i) => {
        o.position.copy(L.p); o.quaternion.copy(L.q); o.scale.setScalar(L.s); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); lm.setColorAt(i, col.setRGB(...L.c));
        cen.set([L.center.x, L.center.y, L.center.z], i * 3); wnd.set(L.wind, i * 4);
      });
      lg.setAttribute('aCenter', new InstancedBufferAttribute(cen, 3)); lg.setAttribute('aWind', new InstancedBufferAttribute(wnd, 4));
      lm.computeBoundingSphere(); lm.boundingSphere.radius += 1; scene.add(lm);
    }
    // wood
    for (const list of squares(wood, (w) => [w.a.x, w.a.z])) {
      const wg = new CylinderGeometry(1, 1, 1, 7, 1, true); wg.translate(0, 0.5, 0);
      // taper: the top ring is narrower, set per instance by scaling
      const pa = wg.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0.5) { pa.setX(i, pa.getX(i) * 0.45); pa.setZ(i, pa.getZ(i) * 0.45); }
      wg.computeVertexNormals();
      const wm = new InstancedMesh(wg, woodMat, list.length), ww = new Float32Array(list.length * 4);
      list.forEach((w, i) => {
        d.subVectors(w.b, w.a); const len = d.length(); d.normalize();
        o.position.copy(w.a); o.quaternion.setFromUnitVectors(up, d); o.scale.set(w.r0, len, w.r0); o.updateMatrix(); wm.setMatrixAt(i, o.matrix);
        wm.setColorAt(i, col.setRGB(...w.col)); ww.set([...w.wind, 0], i * 4);
      });
      wg.setAttribute('aWind', new InstancedBufferAttribute(ww, 4)); wm.computeBoundingSphere(); wm.boundingSphere.radius += 1; scene.add(wm);
    }
    return { leaves: leaves.length, wood: wood.length };
  }
  return { uniforms, leafMat, needleMat, woodMat, plant };
}
