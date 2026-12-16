// The konar trees (Ziziphus spina-christi) that stand in and round the Jereh field: low, crooked, often several
// stems from the base, dark furrowed grey-brown bark, an open, irregular crown of small grey-green leaves on thorny
// zig-zag twigs, so the sky shows through its edges. Also the band of reddish-brown leafless scrub under them and the
// konar bushes dotted over the stony rangeland behind. Wood is real geometry (one mesh, every tree different); the
// foliage is many small clumps, each three crossed cards of drawn leaves and twigs, lit as part of its crown.
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, InstancedMesh,
  InstancedBufferAttribute, MeshStandardMaterial, MeshLambertMaterial, Mesh, Object3D, Color, Vector3, Matrix4, Quaternion, LinearMipmapLinearFilter,
} from 'three';
import { rng } from '../../tex.js';
import { U, WIND, addUniforms, hazeFrag, GLSL_NOISE } from './shade.js';

const DEG = Math.PI / 180;

// leaves on twigs: small ovate leaves, glossy dark grey-green above, paler beneath, on zig-zag twigs with thorns
function foliageTexture(seed, kind) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(seed);
  const twig = (x, y, a, len, w) => {
    g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { a += (k % 2 ? 0.35 : -0.35) + (r() - 0.5) * 0.3; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; g.lineTo(x, y);
      if (kind !== 'leaf') { g.moveTo(x, y); g.lineTo(x + Math.cos(a + 1.2) * 4, y + Math.sin(a + 1.2) * 4); g.moveTo(x, y); } }
    g.stroke(); return [x, y];
  };
  if (kind === 'leaf') {
    g.strokeStyle = 'rgba(64,52,44,1)';
    const tips = [];
    for (let k = 0; k < 9; k++) tips.push(twig(S / 2 + (r() - 0.5) * 40, S / 2 + (r() - 0.5) * 40, r() * Math.PI * 2, 70 + r() * 60, 2.2));
    g.lineWidth = 1.2; for (const [tx, ty] of tips) for (let j = 0; j < 3; j++) twig(tx, ty, r() * Math.PI * 2, 25 + r() * 25, 1.2);
    for (let k = 0; k < 170; k++) {
      const a = r() * Math.PI * 2, d = Math.pow(r(), 0.65) * S * 0.43, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d;
      const len = 5 + r() * 5, rot = r() * Math.PI * 2, top = r() < 0.6;
      const L = top ? 80 + r() * 60 : 115 + r() * 45;
      g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = top ? `rgb(${Math.round(L * 0.82)},${Math.round(L * 0.92)},${Math.round(L * 0.7)})` : `rgb(${Math.round(L * 0.86)},${Math.round(L * 0.9)},${Math.round(L * 0.8)})`;
      g.beginPath(); g.ellipse(0, 0, len, len * 0.62, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(30,40,20,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-len, 0); g.lineTo(len, 0); g.stroke();
      g.restore();
    }
  } else { // the reddish leafless scrub: dense thin twigs
    g.strokeStyle = 'rgba(150,95,80,1)';
    for (let k = 0; k < 60; k++) { { const l = 150 + r() * 70; g.strokeStyle = `rgba(${l},${l},${l},1)`; } twig(S / 2 + (r() - 0.5) * 120, S * 0.95, -Math.PI / 2 + (r() - 0.5) * 1.6, 90 + r() * 120, 1 + r() * 1.5); }
    for (let k = 0; k < 120; k++) { const x = r() * S, y = r() * S * 0.8 + S * 0.1, l = 110 + r() * 60; g.fillStyle = `rgba(${l},${l},${l},.8)`; g.fillRect(x, y, 2 + r() * 3, 2 + r() * 3); }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

function clumpGeometry() {
  const p = [], uv = [], n = [], idx = [];
  [[0, 0], [Math.PI / 3, 0.4], [-Math.PI / 3, -0.4]].forEach(([a, tilt], k) => {
    const ca = Math.cos(a), sa = Math.sin(a), b = k * 4;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const x = u - 0.5, y = v - 0.5; p.push(x * ca, y * Math.cos(tilt), x * sa + y * Math.sin(tilt)); uv.push(u, v); n.push(-sa, 0, ca); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
}

function foliageMaterial(map) {
  const m = new MeshLambertMaterial({ map, side: DoubleSide, alphaTest: 0.45, alphaToCoverage: true });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${WIND}\nattribute vec3 aCN; attribute vec4 aSway; varying float vShade; varying vec3 vW;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = aCN;')
      .replace('#include <project_vertex>', `
        vec4 wpos = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vec2 wd = windAt(aSway.xyz);
        wpos.xz += wd * aSway.w * 0.05 + vec2(sin(uTime * 2.1 + aSway.x * 3.0 + position.x * 4.0), cos(uTime * 1.7 + aSway.z * 2.0)) * 0.025 * aSway.w * (0.3 + length(wd));
        vW = wpos.xyz;
        vec4 mvPosition = viewMatrix * wpos; gl_Position = projectionMatrix * mvPosition;
        vShade = clamp(dot(aCN, vec3(0.0, 1.0, 0.0)) * 0.35 + 0.65, 0.0, 1.0);`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', '#include <common>\nvarying float vShade; varying vec3 vW;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= vShade * 1.15;
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(0.7, 0.8, 1.0), 0.55 * uNight);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float back = pow(clamp(dot(normalize(vW - cameraPosition), uSunDir), 0.0, 1.0), 4.0);
        totalEmissiveRadiance += diffuseColor.rgb * uSunCol * vec3(0.8, 1.0, 0.5) * (0.2 + back * 0.4) * (1.0 - uNight);`);
  };
  return m;
}

function barkMaterial() {
  const m = new MeshLambertMaterial();
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aBark; varying vec2 vBark; varying vec3 vW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvBark = aBark; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying vec2 vBark; varying vec3 vW;\n${GLSL_NOISE}`)
      .replace('#include <color_fragment>', `
        // furrowed dark grey-brown bark: long fissures along the stem, paler plates between
        float fis = vnoise(vec2(vBark.x * 9.0, vBark.y * 1.4)) * 0.7 + vnoise(vec2(vBark.x * 23.0, vBark.y * 4.0)) * 0.3;
        vec3 c = mix(vec3(0.03, 0.026, 0.023), vec3(0.10, 0.088, 0.075), smoothstep(0.35, 0.7, fis));
        c *= 0.85 + 0.3 * vnoise(vW.xz * 2.0 + vW.y);
        diffuseColor.rgb = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.7, 0.8, 1.0), 0.5 * uNight);`);
  };
  return m;
}

// ------------------------------------------------------------------ one tree's wood and the places for its leaf clumps
function growTree(r, base, H, spread, kind, wood, clumps) {
  const segs = [];
  const branch = (p0, dir, len, rad, depth) => {
    const pts = [p0.clone()], d = dir.clone(), n = depth < 2 ? 6 : depth < 4 ? 4 : 3;
    for (let k = 0; k < n; k++) {
      d.x += (r() - 0.5) * 0.45; d.z += (r() - 0.5) * 0.45; d.y += (r() - 0.4) * 0.25 - depth * 0.04; d.normalize();
      pts.push(pts[pts.length - 1].clone().addScaledVector(d, len / n));
    }
    segs.push({ pts, r0: rad, r1: rad * 0.6 });
    const end = pts[pts.length - 1];
    if (depth >= 2) for (let k = 0; k < (depth >= 3 ? 3 : 2); k++) { const p = pts[1 + Math.floor(r() * (pts.length - 1))]; clumps.push(p.clone().add(new Vector3((r() - 0.5) * 0.8, (r() - 0.2) * 0.5, (r() - 0.5) * 0.8))); }
    if (depth >= 4 || rad < 0.006) {
      // twigs at the tips carry the leaves: clumps along the last part of the branch
      const nc = kind === 'bush' ? 4 : 5;
      for (let k = 0; k < nc; k++) { const t = 0.4 + 0.6 * k / nc; const p = pts[Math.round(t * (pts.length - 1))]; clumps.push(p.clone().add(new Vector3((r() - 0.5) * 0.7, (r() - 0.3) * 0.5, (r() - 0.5) * 0.7))); }
      return;
    }
    const kids = depth === 0 ? 2 + Math.floor(r() * 3) : depth >= 3 ? 2 : 2 + Math.floor(r() * 2);
    for (let k = 0; k < kids; k++) {
      const a = r() * Math.PI * 2, tilt = (28 + r() * 30) * DEG + depth * 6 * DEG;
      const nd = d.clone().multiplyScalar(Math.cos(tilt)).add(new Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(Math.sin(tilt) * spread)).normalize();
      const at = pts[Math.max(1, pts.length - 1 - Math.floor(r() * 2))];
      branch(at, nd, len * (0.6 + r() * 0.18), rad * (0.56 + r() * 0.1), depth + 1);
    }
  };
  // several stems from near the base (konar is often multi-stemmed), leaning out
  const stems = kind === 'bush' ? 3 + Math.floor(r() * 3) : 1 + Math.floor(r() * 3);
  for (let s = 0; s < stems; s++) {
    const a = r() * Math.PI * 2, lean = (kind === 'bush' ? 35 : 8 + r() * 18) * DEG;
    const dir = new Vector3(Math.cos(a) * Math.sin(lean), Math.cos(lean), Math.sin(a) * Math.sin(lean));
    const rad = (kind === 'bush' ? 0.04 : 0.11 + r() * 0.07) / Math.sqrt(stems);
    branch(base.clone().add(new Vector3((r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2)), dir, H * (kind === 'bush' ? 0.45 : 0.38 + r() * 0.12), rad, kind === 'bush' ? 1 : 0);
  }
  // tubes
  for (const sg of segs) {
    const NS = sg.r0 > 0.05 ? 7 : sg.r0 > 0.02 ? 4 : 3, b = wood.p.length / 3, pts = sg.pts;
    const t = new Vector3(), a1 = new Vector3(), a2 = new Vector3();
    pts.forEach((p, j) => {
      t.copy(pts[Math.min(pts.length - 1, j + 1)]).sub(pts[Math.max(0, j - 1)]).normalize();
      a1.set(0, 1, 0).cross(t); if (a1.lengthSq() < 1e-4) a1.set(1, 0, 0); a1.normalize(); a2.crossVectors(t, a1).normalize();
      const rad = sg.r0 + (sg.r1 - sg.r0) * j / (pts.length - 1);
      for (let i = 0; i <= NS; i++) {
        const ph = i / NS * Math.PI * 2, cx = Math.cos(ph), cy = Math.sin(ph), bump = 1 + 0.12 * Math.sin(ph * 3 + j);
        wood.p.push(p.x + (a1.x * cx + a2.x * cy) * rad * bump, p.y + (a1.y * cx + a2.y * cy) * rad * bump, p.z + (a1.z * cx + a2.z * cy) * rad * bump);
        wood.n.push(a1.x * cx + a2.x * cy, a1.y * cx + a2.y * cy, a1.z * cx + a2.z * cy);
        wood.uv.push(i / NS * Math.max(1, rad * 30), p.y + j * 0.01);
      }
    });
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < NS; i++) { const a = b + j * (NS + 1) + i, c = a + NS + 1; wood.idx.push(a, c, a + 1, a + 1, c, c + 1); }
  }
}

// trees: [{x, z, h, spread, kind}] — positions chosen from the photos: a loose band 28-60 m out, one near on the left
export function konarTrees(L, trees, { bushTone = '#6b5a44' } = {}) {
  const r = rng(777), wood = { p: [], n: [], uv: [], idx: [] };
  const leafClumps = [], scrubClumps = [];
  for (const t of trees) {
    const clumps = [], base = new Vector3(t.x, L.height(t.x, t.z) - 0.05, t.z);
    growTree(r, base, t.h, t.spread ?? 1, t.kind ?? 'tree', wood, clumps);
    // the crown's middle, for lighting the clumps as one mass
    const cen = clumps.reduce((a, b) => a.add(b), new Vector3()).multiplyScalar(1 / Math.max(1, clumps.length));
    for (const c of clumps) leafClumps.push({ p: c, cen, size: (t.kind === 'bush' ? 0.42 : 0.5) * (0.75 + r() * 0.5), root: base, h: t.h });
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(wood.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(wood.n, 3));
  g.setAttribute('aBark', new Float32BufferAttribute(wood.uv, 2)); g.setIndex(new Uint32BufferAttribute(wood.idx, 1));
  const woodMesh = new Mesh(g, barkMaterial()); woodMesh.frustumCulled = false;

  const foliage = clumpsMesh(leafClumps, foliageMaterial(foliageTexture(31, 'leaf')), r, ['#737a62', '#6a705a', '#7b7f68', '#646a55', '#80836c']);
  woodMesh.userData.clumps = leafClumps.length; return [woodMesh, foliage];
}

function clumpsMesh(list, mat, r, tones) {
  const mesh = new InstancedMesh(clumpGeometry(), mat, list.length), o = new Object3D(), c = new Color();
  const cn = new Float32Array(list.length * 3), sw = new Float32Array(list.length * 4);
  const cols = tones.map((h) => new Color(h));
  list.forEach((e, i) => {
    o.position.copy(e.p); o.rotation.set((r() - 0.5) * 0.6, r() * Math.PI * 2, (r() - 0.5) * 0.6); o.scale.setScalar(e.size); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    const n = e.p.clone().sub(e.cen); n.y += 0.4 * n.length(); n.normalize(); cn.set([n.x, n.y, n.z], i * 3);
    sw.set([e.root.x, e.root.y, e.root.z, Math.max(0.2, e.p.y - e.root.y)], i * 4);
    c.copy(cols[Math.floor(r() * cols.length)]).multiplyScalar(0.85 + r() * 0.3); mesh.setColorAt(i, c);
  });
  mesh.geometry.setAttribute('aCN', new InstancedBufferAttribute(cn, 3));
  mesh.geometry.setAttribute('aSway', new InstancedBufferAttribute(sw, 4));
  mesh.frustumCulled = false; return mesh;
}

// the reddish-brown scrub in a band behind the trees, and small konar bushes over the stony rise
export function scrubBand(L, { r0 = 44, r1 = 95 } = {}) {
  const r = rng(991), list = [];
  for (let k = 0; k < 5000; k++) {
    const az = (-62 + 124 * r()) * DEG, rr = r0 + (r1 - r0) * Math.pow(r(), 0.8);
    const edge = L.edge(Math.sin(az) * rr, -Math.cos(az) * rr);
    if (rr < edge - 2 || rr > edge + 34) continue;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, y = L.height(x, z);
    const s = 1.3 + r() * 1.0;
    list.push({ p: new Vector3(x, y + s * 0.45, z), cen: new Vector3(x, y, z), size: s * 1.45, root: new Vector3(x, y, z), h: s });
  }
  return clumpsMesh(list, foliageMaterial(foliageTexture(57, 'scrub')), r, ['#6b5560', '#634f58', '#735c64', '#5d4a52', '#6e5a5e']);
}

export function rangeBushes(L, { r0 = 95, r1 = 520, n = 700 } = {}) {
  const r = rng(1313), list = [];
  for (let k = 0; k < n * 3 && list.length < n; k++) {
    const az = (-66 + 132 * r()) * DEG, rr = r0 + (r1 - r0) * Math.pow(r(), 0.7);
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, y = L.height(x, z);
    const s = (1.6 + r() * 2.2) * (1 + rr / 400);
    const cen = new Vector3(x, y, z);
    for (let j = 0; j < 3; j++) list.push({ p: new Vector3(x + (r() - 0.5) * s * 0.6, y + s * (0.3 + r() * 0.25), z + (r() - 0.5) * s * 0.6), cen, size: s * 0.75, root: cen, h: s });
  }
  return clumpsMesh(list, foliageMaterial(foliageTexture(77, 'leaf')), r, ['#4e5b3a', '#56603f', '#5f6a48']);
}
