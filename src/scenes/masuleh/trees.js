// The Hyrcanian forest: beech, hornbeam, alder and walnut. The view never moves more than a step, so every tree is a
// picture standing upright and turned to face the eye: a crown painted at start-up from clusters of leaf clumps (each
// clump with its own normal, so the scene's lights shade the crowns: lit on top, dark in the gaps and underneath),
// with a ragged edge and, on some, a trunk and limbs showing. One instanced draw for the whole forest, near trees
// first so the depth test skips what they hide.
import { CanvasTexture, SRGBColorSpace, DoubleSide, PlaneGeometry, InstancedMesh, InstancedBufferAttribute, MeshStandardMaterial, Object3D, Color, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../tex.js';

const CW = 512; // atlas: 4 x 2 cells of CW px
// crown kinds: half width and half height of the crown (of the cell), the crown's middle height, trunk visible, clusters
export const KIND = {
  beech: { cell: 0, w: 0.46, h: 0.36, cy: 0.58, trunk: 0.25, clusters: 22 },
  beech2: { cell: 1, w: 0.44, h: 0.4, cy: 0.56, trunk: 0.2, clusters: 24 },
  alder: { cell: 2, w: 0.28, h: 0.44, cy: 0.54, trunk: 0.18, clusters: 18 },
  hornbeam: { cell: 3, w: 0.36, h: 0.42, cy: 0.55, trunk: 0.15, clusters: 20 },
  walnut: { cell: 4, w: 0.48, h: 0.3, cy: 0.62, trunk: 0.4, clusters: 20, limbs: true },
  bush: { cell: 5, w: 0.47, h: 0.3, cy: 0.32, trunk: 0, clusters: 14 },
  poplar: { cell: 6, w: 0.16, h: 0.46, cy: 0.52, trunk: 0.1, clusters: 16 },
  oak: { cell: 7, w: 0.42, h: 0.35, cy: 0.6, trunk: 0.32, clusters: 22, limbs: true },
};

function paintAtlas() {
  const W = CW * 4, H = CW * 2;
  const ca = document.createElement('canvas'), cn = document.createElement('canvas'); ca.width = cn.width = W; ca.height = cn.height = H;
  const A = ca.getContext('2d'), N = cn.getContext('2d');
  N.fillStyle = 'rgb(128,128,255)'; N.fillRect(0, 0, W, H);
  const enc = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return `rgb(${Math.round((x / l * 0.5 + 0.5) * 255)},${Math.round((y / l * 0.5 + 0.5) * 255)},${Math.round((z / l * 0.5 + 0.5) * 255)})`; };
  for (const name in KIND) {
    const k = KIND[name], r = rng(77 + k.cell * 13);
    const ox = (k.cell % 4) * CW, oy = Math.floor(k.cell / 4) * CW;
    const cx = ox + CW / 2, cy = oy + CW * (1 - k.cy), rx = k.w * CW, ry = k.h * CW;
    // the outline: an ellipse with lobes
    const lobes = Array.from({ length: 7 }, () => [r() * Math.PI * 2, 0.08 + r() * 0.14, 1 + Math.floor(r() * 3)]);
    const radius = (a) => 1 + lobes.reduce((s, [p, amp, f]) => s + amp * Math.sin(a * f + p), 0) * 0.6;
    // trunk and limbs (drawn first, behind the leaves)
    if (k.trunk > 0) {
      const tw = CW * (name === 'poplar' ? 0.025 : 0.035);
      A.strokeStyle = '#4a3c30'; A.lineCap = 'round'; N.lineCap = 'round';
      const limb = (x0, y0, x1, y1, w) => { A.lineWidth = w; A.beginPath(); A.moveTo(x0, y0); A.quadraticCurveTo((x0 + x1) / 2 + (r() - 0.5) * 20, (y0 + y1) / 2, x1, y1); A.stroke(); N.strokeStyle = enc(0, 0, 1); N.lineWidth = w; N.beginPath(); N.moveTo(x0, y0); N.lineTo(x1, y1); N.stroke(); };
      limb(cx, oy + CW - 2, cx + (r() - 0.5) * 10, cy, tw);
      const nl = k.limbs ? 5 : 2;
      for (let i = 0; i < nl; i++) { const t = 0.3 + r() * 0.5, y0 = oy + CW - (oy + CW - cy) * t, side = i % 2 ? 1 : -1; limb(cx, y0, cx + side * rx * (0.4 + r() * 0.5), cy - ry * (0.1 + r() * 0.5), tw * (0.35 + r() * 0.3)); }
    }
    // clusters of leaf clumps; each clump gets the normal of the crown's surface where it sits, bent by its cluster
    const blobs = [];
    for (let c = 0; c < k.clusters; c++) {
      let x, y; do { x = r() * 2 - 1; y = r() * 2 - 1; } while (x * x + y * y > 1);
      const a = Math.atan2(y, x), rr = radius(a), crr = 0.2 + r() * 0.16;
      x *= rr * (1 - crr * 0.6); y *= rr * (1 - crr * 0.6);
      if (y < -0.75) y *= 0.85;
      const cz = Math.sqrt(Math.max(0, 1 - x * x - y * y)) * 0.8 + r() * 0.2;
      for (let b = 0; b < 85; b++) {
        let bx, by; do { bx = r() * 2 - 1; by = r() * 2 - 1; } while (bx * bx + by * by > 1);
        const bz = Math.sqrt(Math.max(0, 1 - bx * bx - by * by));
        const px = x + bx * crr, py = y + by * crr, pz = cz + bz * crr * 0.8;
        const nx = bx * 0.65 + px * 0.5, ny = by * 0.65 + py * 0.55 + 0.12, nz = bz * 0.6 + 0.5;
        blobs.push({ px, py, pz, nx, ny, nz, rad: (0.019 + r() * 0.024) * (0.8 + crr), bz });
      }
    }
    blobs.sort((p, q) => p.pz - q.pz);
    // keep the whole crown inside its cell (with a margin, so the mip levels do not bleed into the neighbours)
    let mx = 0, my = 0; for (const b of blobs) { mx = Math.max(mx, Math.abs(b.px) * rx + b.rad * CW); my = Math.max(my, b.py * ry + b.rad * CW); }
    const fit = Math.min(1, (CW * 0.46) / mx, (cy - oy - CW * 0.04) / my);
    for (const b of blobs) {
      const X = cx + b.px * rx * fit, Y = cy - b.py * ry * fit, R = b.rad * CW * fit;
      // occlusion: deep in the crown, low in the cluster and under the crown are darker
      const edge = Math.min(1, Math.hypot(b.px, b.py * 1.1));
      const ao = Math.pow(Math.min(1, 0.12 + 0.6 * b.pz + 0.35 * b.bz), 1.4) * (0.45 + 0.55 * Math.min(1, (b.py + 1.1) / 1.5)) * (1 - 0.18 * Math.pow(edge, 3));
      const v = 0.8 + r() * 0.4, L = Math.round(255 * Math.min(1, ao * v));
      A.fillStyle = `rgb(${Math.round(L * (0.86 + r() * 0.1))},${L},${Math.round(L * (0.74 + r() * 0.1))})`;
      A.beginPath(); A.ellipse(X, Y, R, R * (0.8 + r() * 0.3), r() * 3, 0, Math.PI * 2); A.fill();
      N.fillStyle = enc(b.nx, b.ny, b.nz); N.beginPath(); N.ellipse(X, Y, R, R * 0.9, 0, 0, Math.PI * 2); N.fill();
      // a little leaf highlight up and to the left in each clump
      A.fillStyle = `rgba(255,255,235,${0.08 + r() * 0.08})`; A.beginPath(); A.arc(X - R * 0.3, Y - R * 0.35, R * 0.45, 0, Math.PI * 2); A.fill();
      N.fillStyle = enc(b.nx - 0.3, b.ny + 0.45, b.nz); N.beginPath(); N.arc(X - R * 0.3, Y - R * 0.35, R * 0.45, 0, Math.PI * 2); N.fill();
    }
  }
  const map = new CanvasTexture(ca); map.colorSpace = SRGBColorSpace;
  const normalMap = new CanvasTexture(cn);
  for (const t of [map, normalMap]) { t.anisotropy = 4; t.minFilter = LinearMipmapLinearFilter; }
  return { map, normalMap };
}

export function forest(patchMist) {
  const { map, normalMap } = paintAtlas();
  const uniforms = { uTime: { value: 0 } };
  const mat = new MeshStandardMaterial({ map, normalMap, alphaTest: 0.5, alphaToCoverage: true, roughness: 0.9, metalness: 0, side: DoubleSide });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nattribute vec2 aCell;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec2 cellUv = uv * vec2(0.25, 0.5) + aCell;
        #ifdef USE_MAP
          vMapUv = cellUv;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = cellUv;
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float sway = sin(uTime * 0.8 + ip.x * 0.21 + ip.z * 0.13) * 0.6 + sin(uTime * 2.1 + ip.x * 0.7) * 0.25;
        transformed.x += sway * 0.012 * uv.y * uv.y;`);
  };
  patchMist(mat, { key: 'tree' });
  const geo = new PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
  // plant([{kind, x, y, z, h (height in metres), tint [r,g,b], flip, wk (width factor)}], eye)
  function plant(scene, list, eye) {
    list.sort((a, b) => Math.hypot(a.x - eye.x, a.z - eye.z) - Math.hypot(b.x - eye.x, b.z - eye.z));
    const m = new InstancedMesh(geo, mat, list.length), o = new Object3D(), c = new Color(), cells = new Float32Array(list.length * 2);
    list.forEach((t, i) => {
      const k = KIND[t.kind];
      o.position.set(t.x, t.y, t.z); o.rotation.set(0, Math.atan2(eye.x - t.x, eye.z - t.z), 0);
      o.scale.set(t.h * (t.flip ? -1 : 1) * (t.wk || 1), t.h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.setRGB(...t.tint));
      cells[i * 2] = (k.cell % 4) * 0.25; cells[i * 2 + 1] = 0.5 - Math.floor(k.cell / 4) * 0.5;
    });
    geo.setAttribute('aCell', new InstancedBufferAttribute(cells, 2));
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.frustumCulled = false;
    scene.add(m);
    return m;
  }
  return { mat, uniforms, plant };
}
