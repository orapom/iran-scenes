// Pishkuh's trees in 3D (from Alamut's trees3d.js, extended): the park's Eldar pines
// (Pinus eldarica, a dense ovoid cone of dark grey-green needles on a clean trunk), Arizona cypresses (Cupressus
// arizonica, narrow blue-green cones from the ground up), ash and elm by the roads, and low junipers and shrubs.
// A tapered trunk and limbs, and a crown of many clumps (three crossed cards of drawn needles or leaves), lit as one
// crown, swaying with the wind. Two instanced draws per foliage kind (wood, leaves).
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, CylinderGeometry, InstancedMesh,
  InstancedBufferAttribute, MeshStandardMaterial, MeshLambertMaterial, IcosahedronGeometry, LatheGeometry, Vector2, RepeatWrapping, Object3D, Color, Vector3, Quaternion, LinearMipmapLinearFilter, MathUtils, Group,
} from 'three';
import { rng } from '../../tex.js';

// crown shape per kind: radius across (x h), height of the crown (x h), where its middle sits (x h), clumps, clump size
const SHAPE = {
  bush: { rx: 0.5, ry: 0.32, cy: 0.36, n: 18, cs: 0.32, limbs: 0, bark: [0.3, 0.27, 0.22] },
  ash: { rx: 0.4, ry: 0.38, cy: 0.58, n: 40, cs: 0.16, limbs: 4, bark: [0.48, 0.46, 0.42] },
  pine: { rx: 0.34, ry: 0.42, cy: 0.56, n: 74, cs: 0.115, limbs: 0, bark: [0.42, 0.34, 0.28], cone: [0.12, 1.0, 0.36] },
  cypress: { rx: 0.21, ry: 0.48, cy: 0.5, n: 64, cs: 0.11, limbs: 0, bark: [0.38, 0.3, 0.25], cone: [0.04, 1.0, 0.2] },
  locust: { rx: 0.42, ry: 0.32, cy: 0.62, n: 60, cs: 0.13, limbs: 5, bark: [0.4, 0.35, 0.3] },
  ball: { rx: 0.42, ry: 0.5, cy: 0.5, n: 46, cs: 0.2, limbs: 0, bark: [0.3, 0.27, 0.22], cone: [0.0, 1.0, 0.36] },
  juniper: { rx: 0.5, ry: 0.4, cy: 0.42, n: 16, cs: 0.3, limbs: 0, bark: [0.3, 0.27, 0.22], cone: [0.0, 1.0, 0.25] },
};

function leafTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(911);
  // twigs first, then leaves: pointed ovals in many tones of near-white (the instance colour gives the green)
  g.strokeStyle = 'rgba(70,60,45,1)'; g.lineWidth = 2;
  for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + (r() - 0.5) * S * 0.9, S / 2 + (r() - 0.5) * S * 0.9); g.stroke(); }
  const cl = Array.from({ length: 15 }, () => { const a = r() * 6.283, d = Math.pow(r(), 0.6) * S * 0.37; return [S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d]; });      // small sprays, not one round tuft: broken outlines far away
  for (let k = 0; k < 340; k++) {
    const c0 = cl[k % 15], a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * S * 0.105, x = c0[0] + Math.cos(a) * d, y = c0[1] + Math.sin(a) * d;
    const L = 140 + r() * 115, len = 6 + r() * 7, rot = r() * Math.PI * 2;
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = `rgb(${Math.round(L * 0.92)},${Math.round(L)},${Math.round(L * 0.8)})`;
    g.beginPath(); g.moveTo(-len, 0); g.quadraticCurveTo(0, -len * 0.55, len, 0); g.quadraticCurveTo(0, len * 0.55, -len, 0); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-len, 0); g.lineTo(len, 0); g.stroke();
    g.restore();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

// needle tufts: fine strokes radiating from twigs, near-white (the instance colour gives the green)
function needleTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(917);
  g.lineCap = 'round';
  for (let c0 = 0; c0 < 13; c0++) {           // sprays of needles scattered over the card, each a few twigs
    const a0 = r() * 6.283, d0 = Math.pow(r(), 0.6) * S * 0.36, cx = S / 2 + Math.cos(a0) * d0, cy = S / 2 + Math.sin(a0) * d0;
    for (let k = 0; k < 7; k++) {
      const a = r() * Math.PI * 2, d = S * (0.05 + r() * 0.08), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      g.strokeStyle = 'rgba(80,66,50,1)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke();
      for (let n = 0; n < 22; n++) {
        const t = r(), px = cx + (x - cx) * t, py = cy + (y - cy) * t, b = a + (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.7), len = 8 + r() * 9, L = 150 + r() * 60;
        g.strokeStyle = `rgba(${Math.round(L * 0.9)},${Math.round(L)},${Math.round(L * 0.86)},1)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * len, py + Math.sin(b) * len); g.stroke();
      }
    }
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

// two crossed unit cards through the middle
function clumpGeometry() {
  const p = [], uv = [], n = [], idx = [];
  const cards = [[0, 0.3], [Math.PI / 2, -0.3]];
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

export const meta = {
  id: 'pishkuh/trees', name: { fa: 'کاج، سرو، زبان‌گنجشک و بوته‌ها', en: 'Pines, cypresses, ashes and shrubs' }, kind: 'tree', place: 'pishkuh', made: 'code',
  size: { w: 24.6, d: 7.2, h: 8.3 }, sources: ['places/pishkuh/NOTES.md#planting'], budget: { tris: 12000 },
};
// one of each kind in a row, for the part viewer
export function build() {
  const g = new Group(), mk = (k, x, h, tint) => ({ kind: k, x, y: 0, z: 0, h, tint, nk: 0.8 }), sun = new Vector3(0.5, 0.7, 0.4).normalize(), a = trees3d(undefined, true), b = trees3d(undefined, false);
  a.plant(g, [mk('pine', -9, 7, [0.105, 0.135, 0.06]), mk('cypress', -5, 6, [0.115, 0.15, 0.085]), mk('ball', -2, 2.4, [0.1, 0.15, 0.06]), mk('juniper', 1, 1.6, [0.13, 0.17, 0.075])], sun);
  b.plant(g, [mk('ash', 4.5, 5.5, [0.17, 0.215, 0.075]), mk('locust', 9, 7, [0.2, 0.245, 0.09]), mk('bush', 12.5, 1.2, [0.21, 0.225, 0.13])], sun);
  g.userData.update = (t) => { a.uniforms.uTime.value = b.uniforms.uTime.value = t; }; return g;
}

export function trees3d(patchMist = (m) => m, needles = false) {
  const uniforms = { uTime: { value: 0 } };
  const leafMat = new MeshLambertMaterial({ map: needles ? needleTexture() : leafTexture(), alphaTest: 0.45, alphaToCoverage: true, side: DoubleSide });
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
      .replace('#include <alphatest_fragment>', 'if (vViewPosition.z < 1.7) discard;   // walking through a crown: no leaves against the eye\n#include <alphatest_fragment>')
      ;
  };
  patchMist(leafMat, { key: needles ? 'needle3d' : 'leaf3d' });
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

  // the dark inside of a crown: one plain solid a tree, drawn before its leaves; it closes the gaps of the far
  // trees, whose leaves are fewer; within 45 m it is left out
  const coreTex = leafMat.map.clone(); coreTex.wrapS = coreTex.wrapT = RepeatWrapping; coreTex.repeat.set(4, 2); coreTex.needsUpdate = true; const coreMat = new MeshLambertMaterial({ map: coreTex }); coreMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'if (vViewPosition.z < 45.0) discard; vec4 lt = texture2D(map, vMapUv); diffuseColor.rgb *= 0.42 + 0.7 * lt.rgb * lt.a;'); }; const coreG = { round: new IcosahedronGeometry(1, 0), cone: new LatheGeometry([[0, -0.5], [0.8, -0.34], [1, -0.18], [0.55, 0.15], [0, 0.5]].map(([a, b]) => new Vector2(a, b)), 7) };
  // plant([{kind, x, y, z, h, tint [r,g,b]}], lightDir): lightDir is the sun's direction (to the sun), for the crowns' shading
  function plant(scene, list, lightDir, seed = 931, order = 0) {
    const r = rng(seed), R = (a, b) => a + r() * (b - a);
    const leaves = [], wood = [], cores = [];
    const up = new Vector3(0, 1, 0), q = new Quaternion(), d = new Vector3();
    for (const t of list) {
      const S = SHAPE[t.kind] || SHAPE.ash, h = t.h, ph = r() * 6.28;
      const C = new Vector3(t.x, t.y + h * S.cy, t.z), rx = S.rx * h * (t.wk || 1), ry = S.ry * h;
      const wind = [t.y, h, ph];
      // trunk: up to the crown's middle, leaning a little
      if (t.kind !== 'bush' && t.kind !== 'cherryFar' && t.kind !== 'juniper' && t.kind !== 'ball') {
        const tr = Math.max(0.12, h * (t.kind === 'poplar' ? 0.018 : 0.026)), top = new Vector3(t.x + R(-0.4, 0.4), C.y, t.z + R(-0.4, 0.4));
        wood.push({ a: new Vector3(t.x, t.y - 0.5, t.z), b: top, r0: tr, r1: tr * 0.45, wind, col: S.bark });
        for (let k = 0; k < (t.nk < 0.3 ? 0 : S.limbs); k++) {
          const ang = (k / S.limbs) * 6.28 + R(-0.4, 0.4), y0 = t.y + h * R(0.3, S.cy), out = R(0.55, 0.85);
          wood.push({ a: new Vector3(t.x, y0, t.z), b: new Vector3(t.x + Math.cos(ang) * rx * out, C.y + ry * R(-0.1, 0.5), t.z + Math.sin(ang) * rx * out), r0: tr * 0.45, r1: tr * 0.12, wind, col: S.bark });
        }
      }
      // the crown is a few lobes (big limbs, each with its own mass of leaves) with gaps between them where the sky
      // and the limbs show; a poplar is one tall column tapering to a point; a willow's lobes hang
      const lobes = [];
      if (S.cone) {
        // a cone (pine, cypress, juniper): rings of lobes from the crown's foot to the tip, widest near the foot
        const [y0, y1, wide] = S.cone, nL = 6 + Math.floor(r() * 3);
        for (let k = 0; k < nL; k++) {
          const v = k / (nL - 1), yy = t.y + h * (y0 + (y1 - y0) * (0.08 + 0.86 * v));
          const prof = v < wide ? 0.75 + 0.25 * v / wide : Math.max(0.12, 1 - (v - wide) / (1 - wide) * 0.92);
          const rr = rx * prof * R(0.85, 1.1);
          const per = k === nL - 1 ? 1 : 1 + Math.floor(r() * 2);
          for (let m = 0; m < per; m++) { const a = r() * 6.28, o = per > 1 ? rr * 0.35 : 0; lobes.push({ c: new Vector3(t.x + Math.cos(a) * o, yy, t.z + Math.sin(a) * o), r: Math.max(0.35, rr * (per > 1 ? 0.8 : 1)), ry: h * (y1 - y0) / nL * 0.9 }); }
        }
      } else if (t.kind === 'poplar') {
        const nL = 5 + Math.floor(r() * 3);
        for (let k = 0; k < nL; k++) {
          const v = k / (nL - 1), yy = t.y + h * (0.22 + 0.74 * v), rr = rx * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.15 + v * 0.95))) * (v > 0.85 ? 0.6 : 1);
          lobes.push({ c: new Vector3(t.x + R(-0.25, 0.25) * rx, yy, t.z + R(-0.25, 0.25) * rx), r: Math.max(0.5, rr), ry: h * 0.12 });
        }
      } else {
        const nL = 3 + Math.floor(r() * 4);
        for (let k = 0; k < nL; k++) {
          const a = (k / nL) * 6.28 + R(-0.5, 0.5), out = k === 0 ? 0 : R(0.35, 0.65);
          const lr = (k === 0 ? R(0.5, 0.65) : R(0.38, 0.55)) * rx;
          lobes.push({ c: new Vector3(C.x + Math.cos(a) * rx * out, C.y + ry * (k === 0 ? R(0.1, 0.4) : R(-0.4, 0.35)), C.z + Math.sin(a) * rx * out), r: lr, ry: lr * (t.kind === 'willow' ? 1.05 : 0.85) });
        }
        if (!S.cone && t.kind !== 'bush' && t.kind !== 'cherryFar' && !(t.nk < 0.3)) for (const L of lobes) {   // a limb to each lobe
          const tr = Math.max(0.12, h * 0.026);
          wood.push({ a: new Vector3(t.x, t.y + h * R(0.3, 0.45), t.z), b: L.c.clone().add(new Vector3(0, -L.ry * 0.2, 0)), r0: tr * 0.5, r1: tr * 0.15, wind, col: S.bark });
        }
      }
      if ((t.nk || 1) < 0.65) cores.push({ t, S, C, rx, ry });
      const nPer = Math.max(2, Math.round(S.n * (t.nk || 1) * ((t.nk || 1) < 0.65 ? 2.3 : 4.2) / lobes.length));
      for (const L of lobes) for (let k = 0; k < nPer; k++) {
        let x, y, z; do { x = R(-1, 1); y = R(-1, 1); z = R(-1, 1); } while (x * x + y * y + z * z > 1);
        const l = Math.hypot(x, y, z) || 1, sh = Math.pow(R(0.45, 1), 0.5); x = x / l * sh; y = y / l * sh; z = z / l * sh;
        if (y < -0.5 && t.kind !== 'willow') y = -0.5 + (y + 0.5) * 0.3;
        const p = new Vector3(L.c.x + x * L.r, L.c.y + y * L.ry, L.c.z + z * L.r);
        // shade by where the clump sits in the whole crown: deep and low is dark, the sunlit side bright
        d.subVectors(p, C).normalize(); d.y = d.y * 0.8 + 0.25; d.normalize();
        const lit = Math.max(0, d.dot(lightDir)), ao = 0.45 + 0.55 * sh, low = 0.7 + 0.3 * MathUtils.clamp((p.y - t.y) / (h * 0.9), 0, 1);
        const k2 = ao * low * (0.75 + 0.45 * lit) * R(0.82, 1.14);
        const s = h * S.cs * (t.kind === 'poplar' ? 2.1 : (t.nk || 1) < 0.65 ? 1.3 : 1.05) * R(0.7, 1.2) / Math.sqrt(t.nk || 1);
        q.setFromAxisAngle(up, r() * 6.28);
        leaves.push({ p, s, sy: t.kind === 'willow' ? R(1.4, 2.0) : t.kind === 'poplar' ? R(1.2, 1.6) : 1, q: q.clone(), c: [t.tint[0] * k2 * 1.1, t.tint[1] * k2 * 1.1, t.tint[2] * k2 * 1.05], center: C, wind: [...wind, r()] });
      }
    }
    // cores
    { const o = new Object3D(), col = new Color(); for (const cone of [true, false]) { const L = cores.filter((k) => !!k.S.cone === cone); if (!L.length) continue; const im = new InstancedMesh(cone ? coreG.cone : coreG.round, coreMat, L.length);
      L.forEach(({ t, S, C, rx, ry }, i) => { if (cone) { const [y0, y1] = S.cone, h = t.h * (y1 - y0) * 0.86; o.position.set(t.x, t.y + t.h * y0 + h * 0.54, t.z); o.scale.set(rx * 0.52, h * 0.86, rx * 0.52); } else { o.position.copy(C); o.position.y += ry * 0.05; o.scale.set(rx * 0.4, ry * 0.42, rx * 0.4); } o.rotation.set(0, i * 1.7, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.setRGB(t.tint[0] * 0.7, t.tint[1] * 0.7, t.tint[2] * 0.7)); });
      im.computeBoundingSphere(); im.receiveShadow = true; scene.add(im); } }
    // leaves
    const lg = clumpGeometry(), lm = new InstancedMesh(lg, leafMat, leaves.length), o = new Object3D(), col = new Color();
    const cen = new Float32Array(leaves.length * 3), wnd = new Float32Array(leaves.length * 4);
    leaves.forEach((L, i) => {
      o.position.copy(L.p); o.quaternion.copy(L.q); o.scale.set(L.s, L.s * L.sy, L.s); o.updateMatrix(); lm.setMatrixAt(i, o.matrix); lm.setColorAt(i, col.setRGB(...L.c));
      cen.set([L.center.x, L.center.y, L.center.z], i * 3); wnd.set(L.wind, i * 4);
    });
    lg.setAttribute('aCenter', new InstancedBufferAttribute(cen, 3)); lg.setAttribute('aWind', new InstancedBufferAttribute(wnd, 4));
    lm.computeBoundingSphere(); lm.boundingSphere.radius += 2; lm.renderOrder = order; scene.add(lm); if (!wood.length) return { leaves: leaves.length, wood: 0 };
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
    wm.computeBoundingSphere(); wm.boundingSphere.radius += 2; scene.add(wm);
    return { leaves: leaves.length, wood: wood.length };
  }
  return { uniforms, leafMat, woodMat, plant };
}
