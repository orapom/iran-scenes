// Grass tufts along both banks (crossed cards that sway), pansies on the near one, and willow shoots by the visitor's hand.
import { InstancedMesh, Object3D, Color, MeshStandardMaterial, Mesh, BufferGeometry, Float32BufferAttribute, CanvasTexture, SRGBColorSpace, DoubleSide, Group, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { groundY, pondD } from './ground.js';

export const meta = {
  id: 'taq-e-bostan/grasses', name: { fa: 'علف‌ها و گل‌های کنار آب', en: 'Grass, pansies and willow shoots by the water' }, kind: 'plant', place: 'taq-e-bostan', made: 'code',
  size: { w: 130, d: 90, h: 3 }, sources: ['refs wm-01 (pansies), itto-taghe-bustan-kermanshah (shoots, grass strip)'], budget: { tris: 40000 },
};
function bladeTexture() {
  const W = 128, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(5901);
  for (let k = 0; k < 60; k++) {
    const x0 = 20 + r() * 88, h = 90 + r() * 160, lean = (r() - 0.5) * 60, L = 90 + r() * 120;
    g.strokeStyle = `rgb(${Math.round(L * 0.75)},${Math.round(L)},${Math.round(L * 0.55)})`; g.lineWidth = 2 + r() * 2.5;
    g.beginPath(); g.moveTo(x0, H); g.quadraticCurveTo(x0 + lean * 0.3, H - h * 0.6, x0 + lean, H - h); g.stroke();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; return t;
}
function flowerTexture() {
  const W = 128, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(5902);
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgb(${60 + r() * 40},${110 + r() * 50},${50 + r() * 30})`; g.beginPath(); g.ellipse(r() * W, 40 + r() * 88, 7, 4, r() * 3, 0, 6.28); g.fill(); }
  const cols = ['#5b2a8c', '#f2d23a', '#e9e2f0', '#7a3fa8', '#f0a43a'];
  for (let k = 0; k < 22; k++) { const x = 10 + r() * 108, y = 15 + r() * 80, cc = cols[Math.floor(r() * cols.length)]; g.fillStyle = cc; for (let p = 0; p < 5; p++) { const a = p / 5 * 6.28; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 4, 0, 6.28); g.fill(); } g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(x, y, 2, 0, 6.28); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; return t;
}

// young willow shoots by the visitor's left hand: bent stems with narrow leaves set along them
function shoots(T, U) {
  const r = rng(6101), R = (a, b) => a + r() * (b - a), P = [], C = [], N = [], S = [], I = [];
  const tri = (pts, col, sway) => { const k = P.length / 3; for (const p of pts) { P.push(...p); C.push(...col); N.push(R(-0.4, 0.4), 0.7, 0.6); S.push(sway); } for (let i = 1; i < pts.length - 1; i++) I.push(k, k + i, k + i + 1); };
  for (let s = 0; s < 46; s++) {
    const near = s < 36, x0 = near ? R(2.6, 5.0) : R(8.2, 9.6), z0 = R(79.2, 80.4), H = near ? R(1.5, 3.1) : R(1.1, 1.9), lx = R(-0.35, 0.5), lz = R(-0.35, 0.2), y0 = groundY(x0, z0) - 0.1, at = (u) => [x0 + lx * u * u * H * 0.6, y0 + H * u * (1 - 0.12 * u), z0 + lz * u * u * H * 0.6], M = 12;
    for (let i = 0; i < M; i++) { const a = at(i / M), b = at((i + 1) / M), w = 0.009 * (1.2 - i / M), g = [0.2, 0.19, 0.08]; tri([[a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w * 0.9, b[1], b[2]], [b[0] - w * 0.9, b[1], b[2]]], g, i / M); }
    const n = Math.round(H * 34); for (let i = 0; i < n; i++) {
      const u = 0.16 + 0.84 * i / n, p = at(u), a = i * 2.4 + s, L = R(0.07, 0.14) * (1.15 - u * 0.5), up = R(0.2, 0.75), dx = Math.cos(a) * L, dz = Math.sin(a) * L, w = 0.011, sx = -Math.sin(a) * w, sz = Math.cos(a) * w, t = R(0.75, 1.2), g = [0.2 * t, 0.32 * t, 0.09 * t];
      tri([p, [p[0] + dx * 0.45 + sx, p[1] + L * up * 0.55, p[2] + dz * 0.45 + sz], [p[0] + dx, p[1] + L * up * 0.7, p[2] + dz], [p[0] + dx * 0.45 - sx, p[1] + L * up * 0.5, p[2] + dz * 0.45 - sz]], g, u);
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('aSway', new Float32BufferAttribute(S, 1)); g.setIndex(I);
  const m = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.7 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute float aSway;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat sw = aSway * aSway; transformed.x += (sin(uTime * 1.3 + position.z * 3.0) * 0.05 + sin(uTime * 3.1 + position.x * 9.0) * 0.012) * sw; transformed.z += cos(uTime * 1.1 + position.x * 2.0) * 0.03 * sw;'); };
  const o = new Mesh(g, T.patch(m, 'shoots')); o.frustumCulled = false; return o;
}
export function build(ctx) {
  const T = shared(ctx), patch = T.patch, U = { uTime: { value: 0 } };
  const r = rng(6001), R = (a, b) => a + r() * (b - a);
  const card = new BufferGeometry();
  { const P = [], UV = [], I = []; for (let k = 0; k < 2; k++) { const a = k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), b = k * 4; P.push(-0.5 * ca, 0, -0.5 * sa, 0.5 * ca, 0, 0.5 * sa, 0.5 * ca, 1, 0.5 * sa, -0.5 * ca, 1, -0.5 * sa); UV.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    card.setAttribute('position', new Float32BufferAttribute(P, 3)); card.setAttribute('uv', new Float32BufferAttribute(UV, 2)); card.setAttribute('normal', new Float32BufferAttribute(new Array(24).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); card.setIndex(I); }
  const sway = (m) => { m.onBeforeCompile = ((prev) => (sh, rr) => { prev && prev(sh, rr); sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq = instanceMatrix * vec4(0.0,0.0,0.0,1.0); transformed.x += sin(uTime * 1.7 + wq.x * 0.7 + wq.z) * 0.08 * position.y; transformed.z += cos(uTime * 1.3 + wq.x) * 0.05 * position.y;'); })(m.onBeforeCompile); return m; };
  const gm = sway(patch(new MeshStandardMaterial({ map: bladeTexture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.9 }), 'blades'));
  const fm = sway(patch(new MeshStandardMaterial({ map: flowerTexture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.8 }), 'flowers'));
  const tufts = [], flowers = [];
  for (let k = 0; k < (T.half ? 900 : 2600); k++) {   // the near bank, and the strip along the far edge
    const far = k % 13 < 9, x = R(far ? -58 : -26, far ? 80 : 36), z = far ? R(14.5, 24) : R(78, 90), d = pondD(x, z); if (d < 0.1 || d > 4.5 || Math.hypot(x - 5, z - 84) < 1.6) continue;
    (!far && r() < 0.3 && d > 0.8 ? flowers : tufts).push([x, groundY(x, z), z, far ? R(0.10, 0.26) : r() < 0.25 ? R(0.8, 1.3) : R(0.3, 0.7)]);
  }
  const mk = (list, m, tint) => {
    const im = new InstancedMesh(card, m, list.length), o = new Object3D(), c = new Color();
    list.forEach(([x, y, z, h], i) => { o.position.set(x, y - 0.03, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(h * R(0.8, 1.4), h, h); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const k = R(0.75, 1.15); im.setColorAt(i, c.setRGB(tint[0] * k, tint[1] * k, tint[2] * k)); });
    im.receiveShadow = true; return im;
  };
  const group = new Group(); group.add(mk(tufts, gm, [0.95, 1.0, 0.6]), mk(flowers, fm, [1, 1, 1]), shoots(T, U)); group.userData.update = (t) => { U.uTime.value = t; };
  return group;
}

