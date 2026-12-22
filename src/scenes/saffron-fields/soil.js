// The field's soil: pale brown clay that has dried and cracked, in low ridges along the rows, with crumbs and clods.
// A fine grid goes with the visitor; its height is the same function (soilHeight) everything stands on.
import { DataTexture, RGBAFormat, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, SRGBColorSpace, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute, Mesh, IcosahedronGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { hash, vnoise, smooth } from './shade.js';
import { across, bank } from './plan.js';

export const meta = {
  id: 'saffron-fields/soil', name: { fa: 'خاک مزرعه', en: 'Field soil' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 60, d: 60, h: 0.1 }, sources: ['NOTES.md'], budget: { tris: 90000, textures: 2 },
};
export const ROW = 0.25;

// height of the worked soil over the land, metres; ridges under the rows (x = whole multiples of ROW)
export function soilHeight(x, z) {
  return bank(x, z) + 0.014 * Math.cos(across(x, z) / ROW * Math.PI * 2) * (0.6 + 0.8 * vnoise(x * 1.3, z * 0.9, 3)) + 0.03 * (vnoise(x * 0.8, z * 0.8, 4) - 0.5) + 0.018 * (vnoise(x * 6, z * 6, 5) - 0.5);
}

// one tile of dried clay: r = height; cracks from a wrapped cell pattern, crumbs from fine noise
function clay(size = 768, cells = 15) {
  const col = new Uint8Array(size * size * 4), bump = new Uint8Array(size * size * 4), w = (i) => ((i % cells) + cells) % cells;
  const px = [], pz = []; for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) { px.push(hash(i, j, 61)); pz.push(hash(i, j, 62)); }
  const wrapN = (x, y, n, k) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => hash(((a % n) + n) % n, ((b % n) + n) % n, k); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size, fy = y / size, n1 = wrapN(fx * 24, fy * 24, 24, 7), n2 = wrapN(fx * 90, fy * 90, 90, 8), n3 = wrapN(fx * 260, fy * 260, 260, 9), n0 = wrapN(fx * 6, fy * 6, 6, 6);
    const gx = fx * cells + (n1 - 0.5) * 0.7, gy = fy * cells + (n2 - 0.5) * 0.35, ci = Math.floor(gx), cj = Math.floor(gy); let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = w(cj + j) * cells + w(ci + i), dx = ci + i + px[q] - gx, dy = cj + j + pz[q] - gy, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const crack = (1 - smooth(0.015, 0.075, b - a)) * smooth(0.48, 0.82, n0 + n1 * 0.25), h = 0.55 + 0.2 * (n1 - 0.5) + 0.4 * (n2 - 0.5) + 0.4 * (n3 - 0.5) - 0.45 * crack, o = (y * size + x) * 4;
    const l = (0.86 + 0.16 * (n1 - 0.5) + 0.3 * (n2 - 0.5) + 0.34 * (n3 - 0.5)) * (1 - 0.42 * crack);
    col[o] = Math.min(255, 206 * l); col[o + 1] = Math.min(255, 160 * l); col[o + 2] = Math.min(255, 120 * l); col[o + 3] = 255;
    bump[o] = bump[o + 1] = bump[o + 2] = Math.max(0, Math.min(255, h * 255)); bump[o + 3] = 255;
  }
  const tex = (d) => { const t = new DataTexture(d, size, size, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t; };
  const map = tex(col); map.colorSpace = SRGBColorSpace; return { map, bump: tex(bump) };
}

export function soilMaterial() {
  const t = clay(), m = new MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 1.3, roughness: 1, metalness: 0, vertexColors: true });
  m.name = 'field-soil'; return m;
}
export function clodMaterial() {   // earth, speckled with crumbs and grit
  const m = new MeshStandardMaterial({ color: '#a88f74', roughness: 1, flatShading: true }); m.name = 'clod';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position + instanceMatrix[3].xyz * 3.0;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO; float h3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); vec2 e = vec2(0.0, 1.0);
        return mix(mix(mix(h3(i), h3(i+e.yxx), f.x), mix(h3(i+e.xyx), h3(i+e.yyx), f.x), f.y), mix(mix(h3(i+e.xxy), h3(i+e.yxy), f.x), mix(h3(i+e.xyy), h3(i+e.yyy), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.55 + 0.5 * n3(vO * 5.0) + 0.4 * n3(vO * 14.0);');
  }; return m;
}
export function clodGeometry() {
  const g = mergeVertices(new IcosahedronGeometry(1, 1).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.6 + 0.5 * vnoise(x * 1.6 + 9, z * 1.6 + y * 2 + 5, 77) + 0.55 * (vnoise(x * 5 + y * 4, z * 5 + 5, 78) - 0.3); p.setXYZ(i, x * k, y * k * 0.7, z * k); }
  const t = new Float32Array(p.count * 2), c = new Float32Array(p.count * 3).fill(1); for (let i = 0; i < p.count; i++) { t[i * 2] = p.getX(i) * 0.05 + p.getY(i) * 0.02; t[i * 2 + 1] = p.getZ(i) * 0.05 + p.getY(i) * 0.03; }
  g.setAttribute('uv', new Float32BufferAttribute(t, 2)); g.setAttribute('color', new Float32BufferAttribute(c, 3));
  g.computeVertexNormals(); return g;
}

// the grid: 1.3 cm cells near the eye, growing outwards; land(x, z) is the ground under the worked soil
export function build({ land = () => 0, tint = () => [1, 1, 1], n = 125, reach = 30, material = soilMaterial() } = {}) {
  const side = 2 * n + 1, off = []; for (let i = -n; i <= n; i++) { const t = i / n; off.push(Math.sign(t) * (Math.abs(t) * 2 + (reach - 2) * Math.abs(t) ** 3.4)); }
  const g = new BufferGeometry(), P = new Float32Array(side * side * 3), T = new Float32Array(side * side * 2), C = new Float32Array(side * side * 3), ix = [];
  for (let j = 0; j < side - 1; j++) for (let i = 0; i < side - 1; i++) { const a = j * side + i; ix.push(a, a + side, a + 1, a + 1, a + side, a + side + 1); }
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(T, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(ix);
  const mesh = new Mesh(g, material); mesh.frustumCulled = false; mesh.name = 'soil'; mesh.receiveShadow = true;
  mesh.userData.moveTo = (cx, cz) => {
    const p = g.attributes.position.array, t = g.attributes.uv.array, c = g.attributes.color.array; let k = 0;
    for (let j = 0; j < side; j++) for (let i = 0; i < side; i++, k++) {
      const x = cx + off[i], z = cz + off[j], e = Math.max(Math.abs(off[i]), Math.abs(off[j])) / reach, f = 1 - smooth(0.25, 0.7, e), q = tint(x, z);
      p[k * 3] = x; p[k * 3 + 1] = land(x, z) + soilHeight(x, z) * f + 0.02 - 0.05 * smooth(0.8, 1, e); p[k * 3 + 2] = z; t[k * 2] = x / 1.15; t[k * 2 + 1] = z / 1.15; c[k * 3] = q[0]; c[k * 3 + 1] = q[1]; c[k * 3 + 2] = q[2];
    }
    for (const a of ['position', 'uv', 'color']) g.attributes[a].needsUpdate = true; g.computeVertexNormals();
  };
  mesh.userData.moveTo(0, 0); return mesh;
}
