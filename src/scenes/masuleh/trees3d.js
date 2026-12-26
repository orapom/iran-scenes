// The near trees of Masuleh in 3D: a tapered trunk and a few limbs, and a crown built from many leaf clumps (each
// clump three crossed cards of drawn leaves) set over the crown's volume. Every clump is lit as part of the crown (its
// normal points out from the crown's middle, a little up), darker deep inside and underneath, and sways with the wind:
// the whole crown leans slowly, each clump flutters on its own. Two instanced draws for all of them (wood, leaves).
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, CylinderGeometry, InstancedMesh,
  InstancedBufferAttribute, MeshStandardMaterial, Object3D, Color, Vector3, Quaternion, LinearMipmapLinearFilter,
} from 'three';
import { rng } from '../../tex.js';
import { inCells } from '../../lib/cells.js';

// crown shape per kind: radius across (x h), height of the crown (x h), where its middle sits (x h), clumps, clump size
const SHAPE = {
  walnut: { rx: 0.42, ry: 0.36, cy: 0.58, n: 46, cs: 0.2, limbs: 5, bark: [0.34, 0.33, 0.30] },
  oak: { rx: 0.36, ry: 0.32, cy: 0.62, n: 42, cs: 0.19, limbs: 5, bark: [0.22, 0.20, 0.18] },
  beech: { rx: 0.34, ry: 0.36, cy: 0.6, n: 44, cs: 0.18, limbs: 4, bark: [0.32, 0.32, 0.31] },
  beech2: { rx: 0.32, ry: 0.38, cy: 0.6, n: 42, cs: 0.18, limbs: 4, bark: [0.31, 0.31, 0.30] },
  hornbeam: { rx: 0.3, ry: 0.38, cy: 0.58, n: 40, cs: 0.18, limbs: 3, bark: [0.28, 0.28, 0.27] },
  alder: { rx: 0.22, ry: 0.4, cy: 0.56, n: 36, cs: 0.16, limbs: 3, bark: [0.19, 0.18, 0.17] },
  poplar: { rx: 0.11, ry: 0.44, cy: 0.54, n: 34, cs: 0.1, limbs: 0, bark: [0.34, 0.34, 0.31] },
  bush: { rx: 0.5, ry: 0.32, cy: 0.36, n: 11, cs: 0.42, limbs: 0, bark: [0.19, 0.17, 0.14] },
};

export function leafTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(911);
  // twigs first, then leaves: pointed ovals in many tones of near-white (the instance colour gives the green)
  g.strokeStyle = 'rgba(70,60,45,1)'; g.lineWidth = 2;
  for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + (r() - 0.5) * S * 0.9, S / 2 + (r() - 0.5) * S * 0.9); g.stroke(); }
  for (let k = 0; k < 230; k++) {
    const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * S * 0.44, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d;
    const L = 105 + r() * 140, len = 8 + r() * 10, rot = r() * Math.PI * 2, hue = r();
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = hue < 0.2 ? `rgb(${Math.round(L)},${Math.round(L)},${Math.round(L * 0.66)})` : hue < 0.35 ? `rgb(${Math.round(L * 0.8)},${Math.round(L * 0.92)},${Math.round(L * 0.86)})` : `rgb(${Math.round(L * 0.9)},${Math.round(L)},${Math.round(L * 0.78)})`;
    g.beginPath(); g.moveTo(-len, 0); g.quadraticCurveTo(0, -len * 0.55, len, 0); g.quadraticCurveTo(0, len * 0.55, -len, 0); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-len, 0); g.lineTo(len, 0); g.stroke();
    g.restore();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

function barkTexture() {
  const W = 64, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(913);
  g.fillStyle = '#d8d4cc'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 160; k++) { const x = r() * W, y = r() * H, l = 120 + r() * 120; g.fillStyle = `rgba(${l},${l * 0.97},${l * 0.92},.5)`; g.fillRect(x, y, 1 + r() * 3, 6 + r() * 40); }
  for (let k = 0; k < 40; k++) { const y = r() * H; g.fillStyle = 'rgba(40,35,30,.25)'; g.fillRect(0, y, W, 1 + r() * 2); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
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

export function trees3d(patchMist) {
  const uniforms = { uTime: { value: 0 } };
  const leafMat = new MeshStandardMaterial({ map: leafTexture(), alphaTest: 0.45, alphaToCoverage: true, side: DoubleSide, roughness: 0.85, metalness: 0 });
  leafMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec3 aCenter; attribute vec4 aWind;')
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
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      // leaves scatter light, they do not shine: no sheen at grazing angles (it frosted the crowns)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= 0.15; reflectedLight.indirectSpecular *= 0.0;');
  };
  patchMist(leafMat, { key: 'leaf3d' });
  const woodMat = new MeshStandardMaterial({ map: barkTexture(), roughness: 0.95, metalness: 0 });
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

  // plant([{kind, x, y, z, h, tint [r,g,b]}], lightDir): lightDir is the sun's direction (to the sun), for the crowns' shading
  function plant(scene, list, lightDir, seed = 931) {
    const r = rng(seed), R = (a, b) => a + r() * (b - a);
    const leaves = [], wood = [];
    const up = new Vector3(0, 1, 0), q = new Quaternion(), d = new Vector3();
    for (const t of list) {
      const S = SHAPE[t.kind] || SHAPE.beech, h = t.h, ph = r() * 6.28;
      const C = new Vector3(t.x, t.y + h * S.cy, t.z), rx = S.rx * h * (t.wk || 1), ry = S.ry * h;
      const wind = [t.y, h, ph];
      // trunk: up to the crown's middle, leaning a little
      if (t.kind !== 'bush') {
        const tr = Math.max(0.12, h * (t.kind === 'poplar' ? 0.018 : 0.026)), top = new Vector3(t.x + R(-0.4, 0.4), C.y, t.z + R(-0.4, 0.4));
        wood.push({ a: new Vector3(t.x, t.y - 0.5, t.z), b: top, r0: tr, r1: tr * 0.45, wind, col: S.bark });
        for (let k = 0; k < S.limbs; k++) {
          const ang = (k / S.limbs) * 6.28 + R(-0.4, 0.4), y0 = t.y + h * R(0.3, S.cy), out = R(0.55, 0.85);
          wood.push({ a: new Vector3(t.x, y0, t.z), b: new Vector3(t.x + Math.cos(ang) * rx * out, C.y + ry * R(-0.1, 0.5), t.z + Math.sin(ang) * rx * out), r0: tr * 0.45, r1: tr * 0.12, wind, col: S.bark });
        }
      }
      // clumps gathered in a few sub-crowns (the limbs' ends), so the crown is lumpy with gaps of shade between them,
      // not one even ball; each sub-crown leans its own way in colour (sunlit yellower, shaded bluer)
      const NC = t.kind === 'poplar' ? 4 : t.kind === 'bush' ? 3 : 5 + Math.floor(r() * 4), subs = [];
      for (let c = 0; c < NC; c++) {
        let x, y, z; do { x = R(-1, 1); y = R(-0.6, 1); z = R(-1, 1); } while (x * x + y * y + z * z > 1 || x * x + y * y + z * z < 0.25);
        subs.push({ x: x * 0.72, y: y * 0.72, z: z * 0.72, s: R(0.32, 0.5), hj: R(-1, 1) });
      }
      for (let k = 0, N = Math.round(S.n * (t.far ? 0.8 : 1.15)); k < N; k++) {
        const sb = subs[k % NC];
        let x, y, z; do { x = R(-1, 1); y = R(-1, 1); z = R(-1, 1); } while (x * x + y * y + z * z > 1);
        x = sb.x + x * sb.s; y = sb.y + y * sb.s * 0.85; z = sb.z + z * sb.s;
        const sh = Math.min(1, Math.hypot(x, y, z));
        if (y < -0.55) y = -0.55 + (y + 0.55) * 0.3;   // the crown's underside is flatter
        const p = new Vector3(C.x + x * rx, C.y + y * ry, C.z + z * rx);
        d.set(x, y * 0.8 + 0.25, z).normalize();
        const lit = Math.max(0, d.dot(lightDir)), ao = 0.42 + 0.58 * sh, low = 0.7 + 0.3 * (y * 0.5 + 0.5);
        const k2 = ao * low * (0.78 + 0.4 * lit) * R(0.85, 1.12), hj = sb.hj * 0.09 + R(-0.04, 0.04);
        const s = h * S.cs * 1.35 * R(0.7, 1.2) * (t.kind === "poplar" ? 1.6 : 1) * (t.far ? 1.38 : 1.2);
        q.setFromAxisAngle(up, r() * 6.28);
        leaves.push({ p, s, q: q.clone(), c: [t.tint[0] * k2 * (1 + hj), t.tint[1] * k2, t.tint[2] * k2 * (1 - hj * 1.4)], center: C, wind: [...wind, r()] });
      }
    }
    // leaves
    const lg = clumpGeometry(), lm = new InstancedMesh(lg, leafMat, leaves.length), o = new Object3D(), col = new Color();
    const cen = new Float32Array(leaves.length * 3), wnd = new Float32Array(leaves.length * 4);
    leaves.forEach((L, i) => {
      o.position.copy(L.p); o.quaternion.copy(L.q); o.scale.setScalar(L.s); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); lm.setColorAt(i, col.setRGB(...L.c));
      cen.set([L.center.x, L.center.y, L.center.z], i * 3); wnd.set(L.wind, i * 4);
    });
    lg.setAttribute('aCenter', new InstancedBufferAttribute(cen, 3)); lg.setAttribute('aWind', new InstancedBufferAttribute(wnd, 4));
    scene.add(inCells(lm, { cells: 32, pad: 1.5 }));
    // wood
    const wg = new CylinderGeometry(1, 1, 1, 7, 1, true); wg.translate(0, 0.5, 0);
    // taper: the top ring is narrower, set per instance by scaling → use a cone ratio in the geometry and the instance's r0
    const pa = wg.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0.5) { pa.setX(i, pa.getX(i) * 0.45); pa.setZ(i, pa.getZ(i) * 0.45); }
    wg.computeVertexNormals();
    const wm = new InstancedMesh(wg, woodMat, wood.length), ww = new Float32Array(wood.length * 4);
    wood.forEach((w, i) => {
      d.subVectors(w.b, w.a); const len = d.length(); d.normalize();
      o.position.copy(w.a); o.quaternion.setFromUnitVectors(up, d); o.scale.set(w.r0, len, w.r0); o.updateMatrix(); wm.setMatrixAt(i, o.matrix);
      wm.setColorAt(i, col.setRGB(...w.col)); ww.set([...w.wind, 0], i * 4);
    });
    wg.setAttribute('aWind', new InstancedBufferAttribute(ww, 4));
    scene.add(inCells(wm, { cells: 32, pad: 1.5 }));
    return { leaves: leaves.length, wood: wood.length };
  }
  return { uniforms, leafMat, woodMat, plant };
}
