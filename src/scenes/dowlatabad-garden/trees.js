// How the garden's plants are drawn: every crown is many clumps of three crossed cards (drawn needle tufts or leaves),
// lit as part of the crown (normal out from its middle, a little up), swaying with the wind, lit green-gold from below
// by the lamps at night (w47, w07); trunks and limbs are tapered lengths; a dense crown has a dark core inside so no sky
// shows through it. The species are garden/pine.js, cypress.js, broadleaf.js and hedge.js: each `grow` puts its leaves,
// wood and cores in a bag; plant() draws the bag as instances, in stretches of 40 m along the garden, so only those in
// view are drawn.
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, CylinderGeometry, LatheGeometry, InstancedMesh, Group, Vector2,
  InstancedBufferAttribute, MeshStandardMaterial, Object3D, Color, Vector3, LinearMipmapLinearFilter, BoxGeometry,
} from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';

function leafTexture() {
  // small oval leaves on forking twigs, each its own tone, overlapping, with gaps at the rim (citrus, pomegranate, box, elm)
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(911); g.lineCap = 'round';
  for (let k = 0; k < 90; k++) {
    const a = r() * 6.28, d = Math.pow(r(), 0.6) * S * 0.38 * (0.8 + 0.2 * Math.sin(a * 4)), x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, dir = a + (r() - 0.5) * 1.6, len = 40 + r() * 30, L0 = 105 + r() * 100;
    g.strokeStyle = 'rgb(80,66,46)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - Math.cos(dir) * len, y - Math.sin(dir) * len); g.lineTo(x, y); g.stroke();
    for (let i = 0; i < 13; i++) {
      const f = r() * 1.1, s = r() < 0.5 ? -1 : 1, b = dir + s * (0.5 + r() * 0.7), L = Math.min(250, L0 * (0.75 + r() * 0.5)), n = 9 + r() * 7; g.save(); g.translate(x - Math.cos(dir) * len * (1 - f), y - Math.sin(dir) * len * (1 - f)); g.rotate(b);
      g.fillStyle = `rgb(${Math.round(L * 0.9)},${Math.round(L)},${Math.round(L * 0.7)})`; g.beginPath(); g.ellipse(n, 0, n, n * (0.38 + r() * 0.2), 0, 0, 6.29); g.fill(); g.strokeStyle = 'rgba(255,255,230,.18)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(1, 0); g.lineTo(n * 1.9, 0); g.stroke(); g.restore();
    }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

function needleTexture() {
  // sprays of short fine needles along many little twigs, denser to the middle, ragged at the rim, pale (the instance
  // colour gives the green); the cypress uses it too (its sprays read the same at this distance)
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(915); g.lineCap = 'round';
  for (let k = 0; k < 230; k++) {
    const a = r() * 6.28, d = Math.pow(r(), 0.62) * S * 0.4 * (0.82 + 0.18 * Math.sin(a * 5 + 1)), x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, dir = a + (r() - 0.5) * 1.8, L0 = 85 + r() * 130, len = 22 + r() * 24;
    g.strokeStyle = 'rgb(84,70,50)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - Math.cos(dir) * len, y - Math.sin(dir) * len); g.lineTo(x, y); g.stroke();
    for (let i = 0; i < 26; i++) {
      const f = r(), bx = x - Math.cos(dir) * len * f, by = y - Math.sin(dir) * len * f, b = dir + (r() - 0.5) * 1.9, nl = 13 + r() * 13, L = L0 * (0.8 + r() * 0.4); g.strokeStyle = `rgb(${Math.round(L * 0.92)},${Math.round(L)},${Math.round(L * 0.74)})`; g.lineWidth = 1.7 + r() * 0.9;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(b) * nl, by + Math.sin(b) * nl); g.stroke();
    }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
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

const WIND = 'uniform float uTime; attribute vec4 aWind; varying vec3 vTw;';
const SWAY = (flutter) => `
        vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0); vTw = mvPosition.xyz;
        float hk = clamp((mvPosition.y - aWind.x) / aWind.y, 0.0, 1.2);
        float gust = 0.6 + 0.4 * sin(uTime * 0.31 + aWind.z * 0.7);
        vec2 lean = vec2(sin(uTime * 0.9 + aWind.z) * 0.6 + sin(uTime * 2.3 + aWind.z * 3.1) * 0.15, sin(uTime * 0.7 + aWind.z * 1.7) * 0.25);
        mvPosition.xz += lean * hk * hk * aWind.y * 0.012 * gust;
        ${flutter ? 'mvPosition.xyz += vec3(sin(uTime * 3.7 + aWind.w * 40.0), sin(uTime * 4.3 + aWind.w * 23.0) * 0.6, cos(uTime * 3.1 + aWind.w * 31.0)) * 0.05 * hk * gust;' : ''}
        mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`;
// lamps among the plants: strong low down, in patches, fading up the crowns
const LAMP = (k) => `#include <emissivemap_fragment>
        { float pt = 0.5 + 0.5 * sin(vTw.x * 0.43 + vTw.z * 0.31) * sin(vTw.z * 0.57 - vTw.x * 0.21);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.86, 0.5) * uLamp * ${k.toFixed(2)} * (0.06 + 1.5 * pt * exp(-max(vTw.y, 0.0) / 6.0)); }`;
const sets = new WeakMap();
export function plantMaterials(ctx) {
  const S = shared(ctx); if (sets.has(S)) return sets.get(S);
  const uniforms = { uTime: { value: 0 }, uLamp: S.U.uLamp };
  const patch = (m, key, leaf, k) => {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + WIND + (leaf ? ' attribute vec3 aCenter;' : '')).replace('#include <project_vertex>', SWAY(leaf));
      if (leaf) sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', `
        vec3 cwp = (instanceMatrix * vec4(position, 1.0)).xyz; vec3 nW = normalize(normalize(cwp - aCenter) + vec3(0.0, 0.45, 0.0));
        vec3 transformedNormal = normalize(mat3(viewMatrix) * nW);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vTw;').replace('#include <emissivemap_fragment>', LAMP(k));
      if (leaf) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90 = 0.05;').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'dg-tree-' + key; return m;
  };
  const leaf = (map) => patch(new MeshStandardMaterial({ map, alphaTest: 0.45, alphaToCoverage: true, side: DoubleSide, roughness: 0.85 }), 'leaf', true, 1.0);
  const M = { uniforms, leaf: leaf(leafTexture()), needle: leaf(needleTexture()), wood: patch(new MeshStandardMaterial({ map: pineBark(), roughness: 0.95 }), 'wood', false, 0.9), core: patch(new MeshStandardMaterial({ roughness: 1 }), 'core', false, 0.6) };
  sets.set(S, M); return M;
}
export const newBag = () => ({ leaves: [], wood: [], cores: [] });
// unit shapes: a tapered length; a cypress's flame (round, radius 1, height 1); a box (a hedge's body)
const taper = () => { const g = new CylinderGeometry(0.88, 1, 1, 8, 1, true); g.translate(0, 0.5, 0); return g; };
const flame = () => new LatheGeometry([[0, 0], [0.75, 0.01], [1, 0.12], [0.98, 0.3], [0.78, 0.55], [0.45, 0.78], [0.18, 0.92], [0, 1]].map(([r, y]) => new Vector2(r, y)), 10);
const cube = () => new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);

export function drawPlants(ctx, B, chunk = 40) {
  const M = plantMaterials(ctx), G = new Group(), o = new Object3D(), col = new Color(), up = new Vector3(0, 1, 0), d = new Vector3();
  const by = (L, z) => { const m = new Map(); for (const x of L) { const k = Math.floor((z(x) + 60) / chunk); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; };
  const make = (L, g, mat, set, leaf) => {
    const im = new InstancedMesh(g, mat, L.length), w = new Float32Array(L.length * 4), c = leaf && new Float32Array(L.length * 3);
    L.forEach((x, i) => { set(x); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.setRGB(...(x.c || x.col))); w.set([...x.wind, 0].slice(0, 4), i * 4); if (leaf) c.set([x.center.x, x.center.y, x.center.z], i * 3); });
    g.setAttribute('aWind', new InstancedBufferAttribute(w, 4)); if (leaf) g.setAttribute('aCenter', new InstancedBufferAttribute(c, 3));
    im.computeBoundingSphere(); im.boundingSphere.radius += 1; im.castShadow = im.receiveShadow = true; im.userData.noCollide = true; G.add(im); return im;
  };
  for (const [k, mat] of [['leaf', M.leaf], ['needle', M.needle]]) for (const L of by(B.leaves.filter((l) => !!l.needle === (k === 'needle')), (l) => l.center.z).values()) make(L, clumpGeometry(), mat, (l) => { o.position.copy(l.p); o.rotation.set(0, l.a, 0); o.scale.setScalar(l.s); }, true).name = k;
  for (const L of by(B.wood, (w) => w.a.z).values()) make(L, taper(), M.wood, (w) => { d.subVectors(w.b, w.a); const len = d.length(); o.position.copy(w.a); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(w.r0, len, w.r0); }).name = 'wood';
  for (const [shape, g] of [['flame', flame], ['box', cube]]) for (const L of by(B.cores.filter((c) => c.shape === shape), (c) => c.p.z).values()) make(L, g(), M.core, (c) => { o.position.copy(c.p); o.rotation.set(0, 0, 0); o.scale.copy(c.s); }).name = 'core';
  G.userData.update = (t) => { M.uniforms.uTime.value = t; };
  return G;
}
