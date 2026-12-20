// The konar trees (Ziziphus spina-christi) that stand in and round the Jereh field: low, crooked, often several
// stems from the base, dark furrowed grey-brown bark, an open, irregular crown of small grey-green leaves on thorny
// zig-zag twigs, so the sky shows through its edges. Also the band of reddish-brown leafless scrub under them and the
// konar bushes dotted over the stony rangeland behind. Wood is real geometry (one mesh, every tree different); the
// foliage is many small clumps, each three crossed cards of drawn leaves and twigs, lit as part of its crown.
import {
  CanvasTexture, SRGBColorSpace, DoubleSide, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, InstancedMesh,
  InstancedBufferAttribute, MeshStandardMaterial, MeshLambertMaterial, Mesh, Object3D, Color, Vector3, Matrix4, Quaternion, LinearMipmapLinearFilter, MathUtils,
} from 'three';
import { rng } from '../../tex.js';
import { U, WIND, addUniforms, hazeFrag, GLSL_NOISE } from './shade.js';

const DEG = Math.PI / 180;

// Konar crowns in winter, drawn from the field photographs (p-004, k084): a fine net of thin grey-brown zig-zag
// twigs with small sparse ovate leaves along them, sky showing all through. 'leaf' for the crowns, 'bare' for the
// nearly leafless ones, 'scrub' for the soft mauve-pink mass of dry shrubs under them. S is the card's resolution.
function foliageTexture(seed, kind, S = 256) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(seed), k1 = S / 256;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const leaf = (x, y, a, len) => {
    const top = r() < 0.55, L = top ? 95 + r() * 50 : 130 + r() * 40;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = top ? `rgb(${L * 0.9 | 0},${L * 0.94 | 0},${L * 0.8 | 0})` : `rgb(${L * 0.93 | 0},${L * 0.93 | 0},${L * 0.88 | 0})`;
    g.beginPath(); g.ellipse(len * 0.55, 0, len * 0.55, len * 0.3, 0, 0, Math.PI * 2); g.fill();
    if (S >= 512) { g.strokeStyle = 'rgba(40,46,30,.4)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.stroke(); }
    g.restore();
  };
  const leafP = kind === 'leaf' ? 0.38 : 0.14;
  const twig = (x, y, a, len, w, depth) => {
    const n = 3 + (r() * 2 | 0);
    for (let k = 0; k < n; k++) {
      a += (k % 2 ? 0.32 : -0.32) + (r() - 0.5) * 0.35;
      const nx = x + Math.cos(a) * len / n, ny = y + Math.sin(a) * len / n, l = 70 + r() * 35;
      g.strokeStyle = `rgb(${l | 0},${l * 0.9 | 0},${l * 0.84 | 0})`; g.lineWidth = Math.max(0.7 * k1, w * (1 - k / n * 0.4));
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      // a pair of thorns at the node, and leaves (alternate)
      g.lineWidth = 0.7 * k1; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(a + 1.1) * 3.5 * k1, ny + Math.sin(a + 1.1) * 3.5 * k1); g.stroke();
      for (let j = 0; j < 3; j++) if (r() < leafP) leaf(nx + Math.cos(a) * j * 3 * k1, ny + Math.sin(a) * j * 3 * k1, a + (j % 2 ? 1 : -1) * (0.6 + r() * 0.7), (6 + r() * 6) * k1);
      if (depth > 0 && r() < 0.75) twig(nx, ny, a + (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.6), len * (0.45 + r() * 0.2), w * 0.65, depth - 1);
      x = nx; y = ny;
    }
  };
  if (kind === 'scrub') {
    // three to five shrubs side by side, each a dome of dense dry twigs rising from its foot, of different heights,
    // with a haze of tiny dry leaves and fruit over the twigs; gaps between them and a ragged, soft top
    const nb = 3 + (r() * 3 | 0);
    for (let b = 0; b < nb; b++) {
      const cx = S * (0.22 + 0.56 * (b + r() * 0.8) / nb), w = S * (0.1 + r() * 0.1), h = S * (0.35 + r() * 0.55);
      for (let k = 0; k < 140; k++) {
        const a = -Math.PI / 2 + (r() - 0.5) * 2.2, l = 120 + r() * 80;
        let x = cx + (r() - 0.5) * w * 0.3, y = S;
        g.strokeStyle = `rgba(${l | 0},${l | 0},${l | 0},1)`; g.lineWidth = (0.6 + r() * 0.9) * k1; g.beginPath(); g.moveTo(x, y);
        const reach = 0.55 + r() * 0.45; let aa = a;
        for (let j = 0; j < 30; j++) {
          aa += (r() - 0.5) * 0.5; x += Math.cos(aa) * 5 * k1; y += Math.sin(aa) * 5 * k1 * 1.2; g.lineTo(x, y);
          const dx = (x - cx) / w, dy = (S - y) / h; if (dx * dx + dy * dy > reach || x < 3 || x > S - 3 || y < 3) break;
        }
        g.stroke();
      }
      for (let k = 0; k < 260; k++) {
        const t = r() * Math.PI, rr = Math.sqrt(r()) * 0.95, x = cx + Math.cos(t) * w * rr, y = S - Math.sin(t) * h * rr, l = 130 + r() * 90;
        g.fillStyle = `rgba(${l | 0},${l | 0},${l | 0},1)`; g.fillRect(x, y, (1 + r() * 2) * k1, (1 + r() * 2) * k1);
      }
    }
  } else {
    // the end of a branch: a few main twigs fanning up and out from the card's foot, each forking twice or three times
    const nt = kind === 'leaf' ? 4 : 5;
    for (let k = 0; k < nt; k++) twig(S * (0.4 + r() * 0.2), S * (0.92 + r() * 0.06), -Math.PI / 2 + (k / (nt - 1) - 0.5) * 2.0 + (r() - 0.5) * 0.3, S * (0.4 + r() * 0.15), 2.6 * k1, 3);
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

// for the scrub: three cards fanned only a little, turned to face the camera, so no card is seen edge-on
function frontGeometry() {
  const p = [], uv = [], n = [], idx = [];
  [[0.18, 0.1], [-0.22, -0.12]].forEach(([a, dx], k) => {
    const ca = Math.cos(a), sa = Math.sin(a), b = k * 4;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const x = u - 0.5 + dx; p.push(x * ca, v - 0.5, x * sa + k * 0.08); uv.push(u, v); n.push(-sa, 0, ca); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
}

function clumpGeometry(flat = false) {
  const p = [], uv = [], n = [], idx = [];
  [[0, 0], [Math.PI / 3, flat ? 0 : 0.4], [-Math.PI / 3, flat ? 0 : -0.4]].forEach(([a, tilt], k) => {
    const ca = Math.cos(a), sa = Math.sin(a), b = k * 4;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const x = u - 0.5, y = v - 0.5; p.push(x * ca, y * Math.cos(tilt), x * sa + y * Math.sin(tilt)); uv.push(u, v); n.push(-sa, 0, ca); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
}

function foliageMaterial(map) {
  const m = new MeshLambertMaterial({ map, side: DoubleSide, alphaTest: 0.4, alphaToCoverage: true });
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
        diffuseColor.rgb *= vShade * 1.3;
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum), 0.45);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(0.7, 0.8, 1.0), 0.75 * uNight);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float back = pow(clamp(dot(normalize(vW - cameraPosition), uSunDir), 0.0, 1.0), 4.0);
        totalEmissiveRadiance += diffuseColor.rgb * uSunCol * vec3(0.95, 1.0, 0.88) * (1.0 + back * 0.4) * (1.0 - uNight);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(0.05, 0.06, 0.09) * uNight;`);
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
// Konar as it grows round Jereh: a rounded to ragged shrubby tree 3-7 m tall, two to five stems parting at or near the
// ground and leaning out, each forking again and again toward an irregular, roughly round crown that starts low.
// Branches grow toward points on that crown's shell, so the outline is round but broken; the clumps of twigs sit on
// the outer part of every branch.
function growTree(r, base, H, spread, kind, wood, clumps) {
  const segs = [], bush = kind === 'bush';
  const W = H * (bush ? 0.62 : 0.36 + r() * 0.26) * spread * (0.85 + r() * 0.3);       // crown half-width
  const cy = H * (bush ? 0.5 : 0.55) * (0.92 + r() * 0.12), ry = H - cy;   // crown centre height, half-height
  const cen = base.clone().add(new Vector3(0, cy, 0));
  // the crown's shell is not an ellipsoid: lumps and dents, a flatter side
  const lump = [r() * 6, r() * 6, 0.2 + r() * 0.18, r() * 6, 0.1 + r() * 0.12, r() < 0.5 ? 2 : 3];
  const shell = (a, el, k = 1) => {
    // big lobes, smaller bumps, and a side that leans out further (ragged, not round: LATER, p-004)
    const f = (1 + lump[2] * Math.sin(a * lump[5] + lump[0]) * Math.cos(el * 2 + lump[1]) + lump[4] * Math.sin(a * 7 + el * 5 + lump[3]));
    const f2 = Math.min(1.3, Math.max(0.65, f)) * k;
    return cen.clone().add(new Vector3(Math.sin(a) * Math.cos(el) * W * f2, Math.sin(el) * ry * f2, -Math.cos(a) * Math.cos(el) * W * f2));
  };
  const maxD = bush ? 3 : 4;
  const grow = (p0, target, rad, depth, a, el) => {
    const n = depth < 2 ? 5 : 3, pts = [p0.clone()], d = new Vector3();
    for (let k = 1; k <= n; k++) {
      const last = pts[pts.length - 1]; d.copy(target).sub(last); const rem = d.length(); d.normalize();
      d.x += (r() - 0.5) * 0.55; d.y += (r() - 0.45) * 0.35; d.z += (r() - 0.5) * 0.55; d.normalize();
      const np = last.clone().addScaledVector(d, rem / (n - k + 1));
      np.y = Math.min(np.y, base.y + H * 1.04);                    // nothing pokes out above the crown
      pts.push(np);
    }
    segs.push({ pts, r0: rad, r1: rad * 0.62 });
    const end = pts[pts.length - 1];
    if (depth >= 2) for (let k = Math.ceil(n / 2); k <= n; k++) if (r() < 0.42) clumps.push(pts[k].clone().add(new Vector3((r() - 0.5) * 0.5, (r() - 0.3) * 0.4, (r() - 0.5) * 0.5)));
    if (depth >= maxD) { for (let k = 0; k < 2; k++) clumps.push(end.clone().add(new Vector3((r() - 0.5) * 0.6, r() * 0.35, (r() - 0.5) * 0.6))); return; }
    const kids = depth === 0 ? 2 + (r() * 2 | 0) : 2 + (r() < 0.4 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const a2 = a + (r() - 0.5) * (1.9 / (depth + 1)) + (k - (kids - 1) / 2) * 0.5, el2 = MathUtils.clamp(el + (r() - 0.4) * 0.9, -0.55, 1.4);
      const from = pts[Math.min(n, Math.floor(n * (0.45 + r() * 0.55)) + (depth === 0 ? 1 : 0))];
      grow(from, shell(a2, el2, depth + 1 >= maxD ? 0.95 + r() * 0.12 : 0.6 + r() * 0.3), rad * (0.55 + r() * 0.12), depth + 1, a2, el2);
    }
  };
  // the stems: from the foot, leaning out, parting low (some at the ground itself)
  const stems = bush ? 3 + (r() * 3 | 0) : 2 + (r() * 4 | 0), a0 = r() * Math.PI * 2;
  for (let s = 0; s < stems; s++) {
    const a = a0 + s / stems * Math.PI * 2 + (r() - 0.5) * 0.9;
    const tgt = base.clone().add(new Vector3(Math.sin(a) * W * (0.2 + r() * 0.25), H * (bush ? 0.15 : 0.18 + r() * 0.2), -Math.cos(a) * W * (0.2 + r() * 0.25)));
    const rad = (bush ? 0.045 : 0.09 + r() * 0.05) / Math.sqrt(stems) * Math.sqrt(H / 5);
    grow(base.clone().add(new Vector3((r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25)), tgt, rad, 0, a, -0.2 + r() * 0.5);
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
        const ph = i / NS * Math.PI * 2, cx = Math.cos(ph), cy2 = Math.sin(ph), bump = 1 + 0.12 * Math.sin(ph * 3 + j);
        wood.p.push(p.x + (a1.x * cx + a2.x * cy2) * rad * bump, p.y + (a1.y * cx + a2.y * cy2) * rad * bump, p.z + (a1.z * cx + a2.z * cy2) * rad * bump);
        wood.n.push(a1.x * cx + a2.x * cy2, a1.y * cx + a2.y * cy2, a1.z * cx + a2.z * cy2);
        wood.uv.push(i / NS * Math.max(1, rad * 30), p.y + j * 0.01);
      }
    });
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < NS; i++) { const a = b + j * (NS + 1) + i, c = a + NS + 1; wood.idx.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  return cen;
}

// trees: [{x, z, h, spread, kind, bare}] — positions chosen from the photos: a loose band 28-60 m out, one near on the left
export function konarTrees(L, trees) {
  const r = rng(777), wood = { p: [], n: [], uv: [], idx: [] };
  const leafClumps = [], bareClumps = [], nearClumps = [];
  for (const t of trees) {
    const clumps = [], base = new Vector3(t.x, L.height(t.x, t.z) - 0.05, t.z);
    const cen = growTree(r, base, t.h, t.spread ?? 1, t.kind ?? 'tree', wood, clumps);
    const near = Math.hypot(t.x, t.z) < 20, bare = t.bare ?? r() < 0.18;
    const sz = (near ? 0.55 : t.kind === 'bush' ? 0.42 : 0.5) * Math.sqrt(t.h / 5.5);
    for (const c of clumps) {
      if (bare && r() < 0.55) continue;
      (near ? nearClumps : bare ? bareClumps : leafClumps).push({ p: c, cen, size: sz * (0.75 + r() * 0.5), root: base, h: t.h });
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(wood.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(wood.n, 3));
  g.setAttribute('aBark', new Float32BufferAttribute(wood.uv, 2)); g.setIndex(new Uint32BufferAttribute(wood.idx, 1));
  const woodMesh = new Mesh(g, barkMaterial()); woodMesh.frustumCulled = false;
  // winter konar: grey-olive, some mauve-grey where the leaves are few
  const out = [woodMesh, clumpsMesh(leafClumps, foliageMaterial(foliageTexture(31, 'leaf')), r, ['#acb2a6', '#a2a898', '#b4b6ac', '#aca4a2', '#b8b0a8'])];
  if (bareClumps.length) out.push(clumpsMesh(bareClumps, foliageMaterial(foliageTexture(37, 'bare')), r, ['#8e8080', '#85797a', '#958a86']));
  if (nearClumps.length) out.push(clumpsMesh(nearClumps, foliageMaterial(foliageTexture(41, 'leaf', 512)), r, ['#8e9a8e', '#86917f', '#97a094']));
  woodMesh.userData.clumps = leafClumps.length + bareClumps.length + nearClumps.length; return out;
}

function clumpsMesh(list, mat, r, tones, flat = false) {
  const mesh = new InstancedMesh(flat ? frontGeometry() : clumpGeometry(), mat, list.length), o = new Object3D(), c = new Color();
  const cn = new Float32Array(list.length * 3), sw = new Float32Array(list.length * 4);
  const cols = tones.map((h) => new Color(h));
  list.forEach((e, i) => {
    o.position.copy(e.p); if (flat) { o.rotation.set(0, Math.atan2(-e.p.x, -e.p.z) + (r() - 0.5) * 0.5, 0); o.scale.set(e.size * 1.6, e.size, e.size * 1.6); } else { o.rotation.set((r() - 0.5) * 0.6, r() * Math.PI * 2, (r() - 0.5) * 0.6); o.scale.setScalar(e.size); } o.updateMatrix();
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
  for (let k = 0; k < 1500; k++) {
    const az = (-62 + 124 * r()) * DEG, rr = r0 + (r1 - r0) * Math.pow(r(), 1.3);
    const edge = L.edge(Math.sin(az) * rr, -Math.cos(az) * rr);
    if (rr < edge - 2 || rr > edge + 18) continue;
    // in patches, not a strip (p-004 right, p-002): dense here, thin or missing there
    const pa = Math.sin(az / DEG * 0.21 + 1.3) * 0.5 + Math.sin(az / DEG * 0.53 + 4.1) * 0.35 + Math.sin(az / DEG * 1.31) * 0.2;
    if (r() > 0.18 + 0.82 * MathUtils.smoothstep(pa, -0.35, 0.35)) continue;
    const x = Math.sin(az) * rr, z = -Math.cos(az) * rr, y = L.height(x, z);
    const s = (1.3 + r() * 2.0) * (0.75 + 0.45 * MathUtils.smoothstep(pa, -0.5, 0.6));
    list.push({ p: new Vector3(x, y + s * 0.38, z), cen: new Vector3(x, y, z), size: s, root: new Vector3(x, y, z), h: s });
  }
  return clumpsMesh(list, foliageMaterial(foliageTexture(57, 'scrub')), r, ['#a07c74', '#94746e', '#a8887c', '#8e706c', '#9c8074', '#887a6e'], true);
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
