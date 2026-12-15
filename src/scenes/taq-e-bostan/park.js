// The park round the pond: the two great plane trees beside the arches, elms and ash on the left bank, pines on the
// hill to the right, broadleaf trees framing the right edge; shrubs on the cliff ledges; the row of white stones along
// the far edge of the pond; lamp posts on the walk; visitors on the walk before the iwans; white geese and a blue
// rowing boat on the water; grass, reeds and flowers on the near bank at the camera's feet.
import {
  InstancedMesh, Object3D, Color, MeshStandardMaterial, IcosahedronGeometry, CylinderGeometry, SphereGeometry, Mesh,
  BufferGeometry, Float32BufferAttribute, CanvasTexture, SRGBColorSpace, DoubleSide, Sprite, SpriteMaterial,
  AdditiveBlending, Group, LinearMipmapLinearFilter, MeshBasicMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, glowTexture } from '../../tex.js';
import { SITE } from './cliff.js';

export function plants(L, groundY, surf) {
  const r = rng(5501), R = (a, b) => a + r() * (b - a), out = [];
  const T = (kind, x, z, h, tint, extra = {}) => out.push({ kind, x, y: extra.y ?? groundY(x, z), z, h, tint, ...extra });
  const green = () => [0.12 + R(0, 0.04), 0.19 + R(0, 0.04), 0.08];
  // the two great plane trees left of the arches (one crown from the pond), and a younger one behind
  T('chenar', -17.5, 5.5, 27, [0.085, 0.13, 0.055], { wk: 1.25 });
  T('chenar', -26.5, 7.5, 29, [0.09, 0.14, 0.06], { wk: 1.2 });
  T('chenar', -36, 3, 18, green(), { wk: 0.9 });
  // left bank: elms, ash and a few poplars at the pond's left end
  for (let k = 0; k < 9; k++) T(r() < 0.3 ? 'poplar' : 'elm', R(-125, -78), R(8, 80), R(12, 20), green(), { wk: R(0.8, 1.2) });
  // right: pines on the hill, broadleaf trees nearer, framing the edge
  for (let k = 0; k < 14; k++) { const x = R(44, 80), z = R(-22, 2); T('pine', x, z, R(12, 19), [0.08, 0.15, 0.08]); }
  for (let k = 0; k < 6; k++) T('elm', R(42, 70), R(-4, 10), R(9, 14), green(), { wk: R(0.8, 1.1) });
  for (let k = 0; k < 30; k++) T('bush', R(40, 95), R(-25, 12), R(0.8, 2.2), [0.17, 0.24, 0.11]);
  for (let k = 0; k < 7; k++) T(r() < 0.5 ? 'elm' : 'chenar', R(70, 120), R(18, 80), R(14, 22), green(), { wk: R(0.8, 1.1) });
  T('elm', 96, 14, 15, green());
  // shrubs on the walk's edge and at the cliff's foot
  for (let k = 0; k < 14; k++) { const x = R(-60, 50); if (x > -9 && x < 30) continue; T('bush', x, R(1.5, 3.5), R(1.2, 2.4), [0.2, 0.3, 0.13]); }
  T('bush', -8.5, 13.5, 1.5, [0.22, 0.33, 0.14]); T('bush', 17, 14, 1.2, [0.22, 0.33, 0.14]);
  // shrubs clinging to ledges on the cliff (small, dark, sparse)
  for (let k = 0; k < 60; k++) {
    const x = R(-90, 75), y = R(8, 70); if (x > -12 && x < 33 && y < 20) continue;
    const s = surf(x, y); if (y > s.y + 0.1) continue;
    out.push({ kind: 'bush', x, y: s.y - 0.3, z: s.z + 0.3, h: R(0.8, 2.0), tint: [0.17, 0.24, 0.12], wk: 0.8 });
  }
  void L;
  return out;
}

// white limestone stones along the pond's far edge, and boulders at the cliff's foot on the left
export function stones(pondD, groundY, patch) {
  const r = rng(5601), R = (a, b) => a + r() * (b - a), list = [];
  for (let x = SITE.pond.x0 + 4; x < SITE.pond.x1 - 4; x += R(1.2, 3.2)) {
    let a = 8, b = 34; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (pondD(x, m) > 0) a = m; else b = m; }
    const z = (a + b) / 2 - R(0.2, 1.0), s = R(0.25, 0.7);
    list.push({ x, y: groundY(x, z + 1) - 0.1, z, s, sy: R(0.5, 0.8), c: R(0.85, 1.05) });
  }
  for (let k = 0; k < 45; k++) { const x = R(-95, -40), z = R(-8, 3), s = R(0.4, 1.8); list.push({ x, y: groundY(x, z) - s * 0.3, z, s, sy: R(0.55, 0.9), c: R(0.7, 0.9) }); }
  for (let k = 0; k < 18; k++) { const x = R(14, 40), z = R(0.5, 2.5), s = R(0.3, 0.9); list.push({ x, y: groundY(x, z) - s * 0.3, z, s, sy: R(0.5, 0.8), c: R(0.8, 0.95) }); }
  const g = new IcosahedronGeometry(1, 1), p = g.attributes.position, n2 = noise2(5602, 16);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.8 + n2(x * 2 + 4, z * 2 + y * 3) * 0.45; p.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals();
  const m = patch(new MeshStandardMaterial({ color: 0xd5cec2, roughness: 0.9, flatShading: true }), 'stones');
  const im = new InstancedMesh(g, m, list.length), o = new Object3D(), c = new Color();
  list.forEach((s, i) => { o.position.set(s.x, s.y, s.z); o.rotation.set(r() * 0.4, r() * 6.28, r() * 0.4); o.scale.set(s.s * R(0.8, 1.3), s.s * s.sy, s.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setRGB(s.c, s.c * 0.98, s.c * 0.94)); });
  im.castShadow = true; im.receiveShadow = true;
  return im;
}

// lamp posts: dark poles with a globe, the globes glow at night
export function lamps(groundY) {
  const list = [
    { x: -31, z: 9.5, col: [0.7, 1.0, 0.75], I: 2, range: 9 }, { x: -64, z: 15, col: [1.0, 0.95, 0.85], I: 3, range: 10 },
    { x: 37, z: 15.5, col: [1.0, 0.78, 0.45], I: 3.5, range: 10 }, { x: 60, z: -2, col: [1.0, 0.75, 0.42], I: 3, range: 10 },
    { x: 84, z: 21, col: [0.8, 0.9, 1.0], I: 3.5, range: 10 }, { x: -12, z: 16.5, col: [1.0, 0.85, 0.6], I: 3, range: 9 },
  ];
  for (const m of list) { m.y0 = groundY(m.x, m.z); m.y = m.y0 + 4.2; }
  const group = new Group();
  const pole = new CylinderGeometry(0.06, 0.09, 4.2, 6); pole.translate(0, 2.1, 0);
  const pm = new InstancedMesh(pole, new MeshStandardMaterial({ color: 0x2a2c2a, roughness: 0.6, metalness: 0.4 }), list.length);
  const o = new Object3D();
  list.forEach((m, i) => { o.position.set(m.x, m.y0, m.z); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); });
  group.add(pm);
  const globes = [], glows = [], gt = glowTexture();
  for (const m of list) {
    const gm = new MeshBasicMaterial({ color: new Color(...m.col) }); const s = new Mesh(new SphereGeometry(0.2, 10, 8), gm); s.position.set(m.x, m.y, m.z); group.add(s); globes.push({ m: gm, c: new Color(...m.col) });
    const sp = new Sprite(new SpriteMaterial({ map: gt, color: new Color(...m.col), transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
    sp.scale.setScalar(2.4); sp.position.set(m.x, m.y, m.z); group.add(sp); glows.push(sp);
  }
  return {
    group, list, glows,
    setNight(n) {
      for (const g of globes) g.m.color.copy(g.c).multiplyScalar(0.25 + n * 2.2).lerp(new Color(0.75, 0.75, 0.72), 1 - n);
      for (const s of glows) { s.visible = n > 0.05; s.material.opacity = n * 0.8; }
    },
  };
}

// visitors on the walk: simple figures, coats and chadors, a few bright clothes; standing, in small groups
export function people(patch) {
  const r = rng(5701), R = (a, b) => a + r() * (b - a);
  const body = new CylinderGeometry(0.17, 0.25, 1.0, 7); body.translate(0, 0.62, 0);
  const legs = new CylinderGeometry(0.15, 0.12, 0.5, 6); legs.translate(0, 0.25, 0);
  const head = new SphereGeometry(0.12, 8, 6); head.translate(0, 1.28, 0);
  const g = mergeGeometries([body, legs, head]);
  const spots = [];
  const group = (cx, cz, n, sp) => { for (let k = 0; k < n; k++) spots.push([cx + R(-sp, sp), cz + R(-sp * 0.5, sp * 0.5)]); };
  group(-2, 4.5, 9, 4.5); group(9, 4, 6, 3); group(-14, 6, 4, 2.5); group(20, 6, 3, 2); group(-40, 11, 4, 3); group(30, 8, 2, 1.5); group(46, 14, 3, 2); group(-26, 12.5, 3, 2);
  const cols = [[0.03, 0.03, 0.035], [0.04, 0.04, 0.05], [0.12, 0.12, 0.14], [0.2, 0.17, 0.14], [0.08, 0.1, 0.18], [0.5, 0.48, 0.45], [0.55, 0.12, 0.1], [0.12, 0.3, 0.45], [0.75, 0.73, 0.7]];
  const m = patch(new MeshStandardMaterial({ roughness: 0.85 }), 'people');
  const im = new InstancedMesh(g, m, spots.length), o = new Object3D(), c = new Color();
  spots.forEach(([x, z], i) => {
    const h = R(0.88, 1.08);
    o.position.set(x, 0, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(h * R(0.9, 1.15), h, h * R(0.9, 1.1)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    const cc = cols[r() < 0.45 ? Math.floor(r() * 2) : Math.floor(r() * cols.length)]; im.setColorAt(i, c.setRGB(...cc));
  });
  im.castShadow = true;
  return im;
}

// white geese on the water, and the blue rowing boat
export function waterLife(patch, y) {
  const group = new Group(), r = rng(5801), R = (a, b) => a + r() * (b - a);
  const bd = new SphereGeometry(0.28, 10, 8); bd.scale(1.5, 0.75, 1); bd.translate(0, 0.1, 0);
  const nk = new CylinderGeometry(0.05, 0.07, 0.42, 6); nk.rotateZ(-0.25); nk.translate(0.33, 0.34, 0);
  const hd = new SphereGeometry(0.08, 8, 6); hd.scale(1.4, 1, 1); hd.translate(0.42, 0.56, 0);
  const bk = new CylinderGeometry(0.0, 0.03, 0.1, 5); bk.rotateZ(-Math.PI / 2); bk.translate(0.53, 0.55, 0);
  const goose = mergeGeometries([bd, nk, hd]);
  const gm = patch(new MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.7 }), 'geese');
  const geese = [];
  for (let k = 0; k < 8; k++) {
    const o = new Mesh(goose, gm); o.position.set(-46 + R(-6, 9), y, 32 + R(-4, 6)); o.rotation.y = R(-0.6, 0.6) + (r() < 0.3 ? Math.PI : 0); o.castShadow = true;
    const b = new Mesh(bk, new MeshStandardMaterial({ color: 0xe0902a, roughness: 0.6 })); o.add(b);
    group.add(o); geese.push({ o, ph: r() * 6.28, v: R(0.05, 0.15) });
  }
  // the boat: a hull with flared sides and pointed bow, light blue
  const hull = (() => {
    const L = 3.6, Wd = 1.15, D = 0.45, P = [], I = [];
    const sect = (t) => { const w = Wd / 2 * Math.sin(Math.max(0, Math.min(1, 1 - Math.abs(t - 0.45) * 1.9)) * Math.PI / 2) ** 0.6; return w; };
    const N = 14;
    for (let i = 0; i <= N; i++) { const t = i / N, x = (t - 0.5) * L, w = Math.max(0.02, sect(t)); P.push(x, D, -w, x, 0.02, -w * 0.55, x, 0.02, w * 0.55, x, D, w); }
    for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; I.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3); }
    const gg = new BufferGeometry(); gg.setAttribute('position', new Float32BufferAttribute(P, 3)); gg.setIndex(I); gg.computeVertexNormals(); return gg;
  })();
  const boat = new Mesh(hull, patch(new MeshStandardMaterial({ color: 0x4f9fd6, roughness: 0.55, side: DoubleSide }), 'boat'));
  boat.position.set(-12, y - 0.15, 44); boat.rotation.y = 0.12; boat.castShadow = true; group.add(boat);
  return {
    group,
    update(t) {
      for (const g of geese) { g.o.position.y = y + Math.sin(t * 1.3 + g.ph) * 0.015; g.o.position.x += Math.cos(g.o.rotation.y) * g.v * 0.004; g.o.rotation.y += Math.sin(t * 0.2 + g.ph) * 0.0006; }
      boat.rotation.z = Math.sin(t * 0.7) * 0.01; boat.position.y = y - 0.15 + Math.sin(t * 0.9) * 0.01;
    },
  };
}

// grass tufts, reeds and pansies on the near bank (crossed cards that sway)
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
export function nearBank(groundY, pondD, patch, U) {
  const r = rng(6001), R = (a, b) => a + r() * (b - a);
  const card = new BufferGeometry();
  { const P = [], UV = [], I = []; for (let k = 0; k < 2; k++) { const a = k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), b = k * 4; P.push(-0.5 * ca, 0, -0.5 * sa, 0.5 * ca, 0, 0.5 * sa, 0.5 * ca, 1, 0.5 * sa, -0.5 * ca, 1, -0.5 * sa); UV.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    card.setAttribute('position', new Float32BufferAttribute(P, 3)); card.setAttribute('uv', new Float32BufferAttribute(UV, 2)); card.setAttribute('normal', new Float32BufferAttribute(new Array(24).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); card.setIndex(I); }
  const sway = (m) => { m.onBeforeCompile = ((prev) => (sh, rr) => { prev && prev(sh, rr); sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq = instanceMatrix * vec4(0.0,0.0,0.0,1.0); transformed.x += sin(uTime * 1.7 + wq.x * 0.7 + wq.z) * 0.08 * position.y; transformed.z += cos(uTime * 1.3 + wq.x) * 0.05 * position.y;'); })(m.onBeforeCompile); return m; };
  const gm = sway(patch(new MeshStandardMaterial({ map: bladeTexture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.9 }), 'blades'));
  const fm = sway(patch(new MeshStandardMaterial({ map: flowerTexture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.8 }), 'flowers'));
  const tufts = [], flowers = [];
  // the near bank: from the water's edge (by the camera) back past the camera, and along the far grass strip
  for (let k = 0; k < 900; k++) {
    const x = R(-40, 50), z = R(84, 100), d = pondD(x, z); if (d < 0.3 || Math.hypot(x - 5, z - 88) < 7) continue;
    (r() < 0.25 && d > 1.2 ? flowers : tufts).push([x, groundY(x, z), z, r() < 0.15 ? R(0.9, 1.6) : R(0.25, 0.6)]);
  }
  const mk = (list, m, tint) => {
    const im = new InstancedMesh(card, m, list.length), o = new Object3D(), c = new Color();
    list.forEach(([x, y, z, h], i) => { o.position.set(x, y - 0.03, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(h * R(0.8, 1.4), h, h); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const k = R(0.75, 1.15); im.setColorAt(i, c.setRGB(tint[0] * k, tint[1] * k, tint[2] * k)); });
    im.receiveShadow = true; return im;
  };
  const group = new Group(); group.add(mk(tufts, gm, [0.3, 0.4, 0.2]), mk(flowers, fm, [1, 1, 1]));
  return group;
}

// on the hill to the right: a white rendered wall along its top and the low buildings of the site's offices behind it
export function hillTop(groundY, patch) {
  const P = [], N = [], C = [], I = [];
  const box = (x0, x1, z0, z1, h, col) => {
    const y0 = Math.min(groundY(x0, z0), groundY(x1, z1), groundY(x0, z1), groundY(x1, z0)) - 0.5, y1 = Math.max(groundY(x0, z0), groundY(x1, z1)) + h;
    const f = [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]],
      [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]],
      [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]]];
    for (const [a, b, c, d, n] of f) { const k = P.length / 3; for (const q of [a, b, c, d]) { P.push(...q); N.push(...n); C.push(...col); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  };
  const white = [0.86, 0.85, 0.82], cream = [0.8, 0.76, 0.68];
  box(70, 77, -42, -37, 2.4, cream); box(80, 84, -41, -38, 2.0, white); box(90, 99, -46, -40, 3.0, cream);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new Mesh(g, patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), 'hilltop')); m.castShadow = m.receiveShadow = true;
  return m;
}
