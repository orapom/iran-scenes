// What stands and grows on the ground: dry grass and thistle tufts on the slopes and the plaza's edges, fallen blocks
// and rubble at the cliff's foot, the far trees of the village to the west; today the visitors, the glass sign
// boards on their low frames, the white shade awnings and the scaffold on Xerxes' tomb; in 400 BC the mud-brick
// precinct wall with its towers and gate, people of the time in long robes, and a fire's smoke before the tower.
import {
  InstancedMesh, Object3D, Color, MeshStandardMaterial, IcosahedronGeometry, CylinderGeometry, SphereGeometry, BoxGeometry, Mesh, Group,
  BufferGeometry, Float32BufferAttribute, DoubleSide, Sprite, SpriteMaterial, PlaneGeometry, ConeGeometry, MeshBasicMaterial, AdditiveBlending,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, fbm, cloudTexture } from '../../tex.js';
import { canvas, tex } from './tex.js';
import { TOMBS, KABA, PANELS, faceZ, CORNER_W, CORNER_E } from './site.js';

const colorize = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g; };
const lin = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255].map((c) => Math.pow(c, 2.2));
const at = (g, x, y, z, ry = 0) => { g.rotateY(ry); g.translate(x, y, z); return g; };

// ------------------------------------------------------------------ dry grass tufts (instanced cards, wind)
function tuftTexture() {
  const W = 128, H = 128, c = canvas(W, H), g = c.getContext('2d'), r = rng(9101);
  g.clearRect(0, 0, W, H);
  for (let k = 0; k < 70; k++) {
    const x0 = W / 2 + (r() - 0.5) * 30, len = 50 + r() * 70, lean = (r() - 0.5) * 70, t = r();
    const col = t < 0.6 ? `rgb(${190 + r() * 40},${160 + r() * 30},${90 + r() * 30})` : t < 0.85 ? `rgb(${150 + r() * 30},${130 + r() * 25},${80 + r() * 20})` : `rgb(${120 + r() * 20},${125 + r() * 20},${80 + r() * 20})`;
    g.strokeStyle = col; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x0, H); g.quadraticCurveTo(x0 + lean * 0.3, H - len * 0.6, x0 + lean, H - len); g.stroke();
    if (r() < 0.25) { g.fillStyle = col; g.beginPath(); g.ellipse(x0 + lean, H - len, 2.5, 5, lean * 0.01, 0, 7); g.fill(); }
  }
  return tex(c, true, false);
}
export function grass(groundY, natural, U, patch) {
  const r = rng(9102), R = (a, b) => a + r() * (b - a), n = noise2(9103, 64), list = [];
  const keep = (x, z) => {
    if (z < faceZ(x) + 1.5) return false;
    const plaza = x > -112 && x < 140 && z < 122 && z > faceZ(x) + 4;
    if (z > 104 && Math.abs(x - 6) < 75) return r() < 0.08 && fbm(n, x * 0.04, z * 0.04, 3) > 0.5;   // the open mound before the camera
    if (plaza) return r() < 0.012 && fbm(n, x * 0.05, z * 0.05, 2) > 0.6;   // a very few in the gravel
    return fbm(n, x * 0.04, z * 0.04, 3) > 0.38;
  };
  for (let k = 0; k < 26000 && list.length < 7000; k++) {
    const x = R(-260, 260), z = R(-10, 160);
    if (!keep(x, z)) continue;
    list.push([x, groundY(x, z), z, R(0.2, 0.55)]);
  }
  // near the camera: denser, taller, on the mound
  for (let k = 0; k < 10000; k++) { const x = R(-80, 120), z = R(100, 170); if (fbm(n, x * 0.08, z * 0.08, 3) < 0.5 || Math.abs(x - (14 + (z - 100) * 0.12)) < 3) continue; list.push([x, groundY(x, z), z, R(0.15, 0.5)]); }
  // tufts on the west talus and among the rocks at the cliff's foot
  for (let k = 0; k < 1500; k++) { const x = R(CORNER_W - 50, CORNER_W + 8), z = R(faceZ(x) + 2, 70); list.push([x, groundY(x, z), z, R(0.3, 0.8)]); }
  const card = new PlaneGeometry(1, 1, 1, 2); card.translate(0, 0.5, 0);
  const parts = [0, 1, 2].map((i) => card.clone().rotateY(i * Math.PI / 3));
  const geo = mergeGeometries(parts);
  const mat = new MeshStandardMaterial({ map: tuftTexture(), alphaTest: 0.45, side: DoubleSide, roughness: 1, metalness: 0 });
  const WU = { uTime: { value: 0 } };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = WU.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
        float sway = sin(uTime * 1.7 + ip.x * 0.31 + ip.z * 0.23) * 0.5 + sin(uTime * 2.9 + ip.x * 0.7) * 0.25;
        transformed.x += sway * 0.12 * position.y * position.y; transformed.z += sway * 0.05 * position.y;`);
  };
  // the tufts stand out on the slope, beyond the floods: no night-light pass on them
  const im = new InstancedMesh(geo, mat, list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s], i) => { o.position.set(x, y - 0.02, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(s * R(0.8, 1.4), s, s * R(0.8, 1.4)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const t = R(0.75, 1.05); if (r() < 0.4) im.setColorAt(i, c.setRGB(t * 0.62, t * 0.88, t * 0.42)); else im.setColorAt(i, c.setRGB(t, t * R(0.92, 1), t * R(0.85, 0.95))); });
  im.receiveShadow = true;
  return { mesh: im, uniforms: WU };
}

// ------------------------------------------------------------------ low shrubs: grey-green thorny cushions on the slope
function shrubTexture() {
  const W = 128, H = 96, c = canvas(W, H), g = c.getContext('2d'), r = rng(9201);
  g.clearRect(0, 0, W, H);
  for (let k = 0; k < 160; k++) {   // twigs fanning out from the root into a low dome
    const a = Math.PI * (0.1 + r() * 0.8), len = (0.55 + r() * 0.45) * (34 + Math.sin(a) * 26);   // stays inside the card
    const x1 = W / 2 - Math.cos(a) * len, y1 = H - Math.sin(a) * len * 0.95;
    g.strokeStyle = `rgb(${95 + r() * 30},${85 + r() * 25},${70 + r() * 20})`; g.lineWidth = 0.8 + r() * 1.2;
    g.beginPath(); g.moveTo(W / 2 + (r() - 0.5) * 8, H); g.quadraticCurveTo(W / 2 - Math.cos(a) * len * 0.4, H - Math.sin(a) * len * 0.7, x1, y1); g.stroke();
    for (let q = 0; q < 5; q++) { const t = 0.5 + r() * 0.5; g.fillStyle = r() < 0.7 ? `rgb(${120 + r() * 25},${128 + r() * 22},${92 + r() * 18})` : `rgb(${160 + r() * 20},${150 + r() * 20},${110 + r() * 15})`;
      g.beginPath(); g.ellipse(W / 2 + (x1 - W / 2) * t + (r() - 0.5) * 6, H + (y1 - H) * t + (r() - 0.5) * 5, 2 + r() * 2.5, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); }
  }
  return tex(c, true, false);
}
export function shrubs(groundY, patch) {
  const r = rng(9202), R = (a, b) => a + r() * (b - a), n = noise2(9203, 64), list = [];
  for (let k = 0; k < 9000 && list.length < 520; k++) {
    const x = R(-200, 220), z = R(60, 175);
    if (z < 104 && x > -112 && x < 140) continue;              // not on the gravel plaza
    if (Math.abs(x - (14 + (z - 100) * 0.12)) < 4) continue;   // not on the entrance walk
    if (fbm(n, x * 0.05, z * 0.05, 3) < 0.52 || r() < 0.5) continue;
    list.push([x, groundY(x, z), z, R(0.4, 1.0)]);
  }
  const card = new PlaneGeometry(1.4, 1, 1, 1); card.translate(0, 0.5, 0);
  const geo = mergeGeometries([0, 1, 2, 3].map((i) => card.clone().rotateY(i * Math.PI / 4)));
  const mat = new MeshStandardMaterial({ map: shrubTexture(), alphaTest: 0.4, side: DoubleSide, roughness: 1, metalness: 0 });
  const im = new InstancedMesh(geo, mat, list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s], i) => { o.position.set(x, y - 0.05, z); o.rotation.set(0, r() * 6.28, 0); o.scale.set(s, s * R(0.5, 0.75), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const t = R(0.8, 1.05); im.setColorAt(i, c.setRGB(t, t, t * R(0.9, 1))); });
  im.receiveShadow = true; im.castShadow = true;
  return im;
}

// ------------------------------------------------------------------ fallen blocks and rubble at the cliff's foot
export function rubble(groundY, patch) {
  const r = rng(9201), R = (a, b) => a + r() * (b - a), list = [];
  for (let k = 0; k < 260; k++) {
    const x = R(CORNER_W - 40, CORNER_E + 40); if (PANELS.some((p) => Math.abs(x - p.x) < p.w / 2 + 0.5)) continue;
    const z = faceZ(x) + R(1.5, 7) * (x < CORNER_W ? 3 : 1) + (x > CORNER_E ? -(x - CORNER_E) * 0 : 0), s = Math.pow(r(), 2.5) * 1.6 + 0.15;
    list.push([x, groundY(x, z) - s * 0.3, z, s]);
  }
  for (let k = 0; k < 90; k++) { const x = R(CORNER_W - 55, CORNER_W + 5), z = R(5, 60), s = Math.pow(r(), 2) * 2.4 + 0.3; list.push([x, groundY(x, z) - s * 0.35, z, s]); }
  // stones strewn over the open gravel before the camera, thicker in patches, from grit to fist size
  const ns = noise2(9203, 64);
  for (let k = 0; k < 9000 && list.length < 3200; k++) { const x = R(-60, 90), z = R(70, 180); if (fbm(ns, x * 0.06, z * 0.06, 3) < 0.48 + r() * 0.12) continue; const s = Math.pow(r(), 3) * 0.22 + 0.03; list.push([x, groundY(x, z) - s * 0.35, z, s]); }
  const g = new IcosahedronGeometry(1, 0), p = g.attributes.position, n2 = noise2(9202, 16);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.75 + n2(x * 2 + 4, z * 2 + y * 3) * 0.5; p.setXYZ(i, x * k, y * k * 0.8, z * k); }
  g.computeVertexNormals();
  const m = patch(new MeshStandardMaterial({ color: 0xcdb898, roughness: 0.95, flatShading: true }), 'rubble');
  const im = new InstancedMesh(g, m, list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(r(), r() * 6.28, r()); o.scale.set(s * R(0.8, 1.4), s * R(0.5, 0.9), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const t = R(0.72, 1.0); im.setColorAt(i, c.setRGB(t, t * 0.96, t * 0.9)); });
  im.castShadow = im.receiveShadow = true;
  return im;
}

// ------------------------------------------------------------------ the village trees far to the west, shrubs on the cliff top
export function farTrees(groundY, ridge, natural, patch) {
  const r = rng(9301), R = (a, b) => a + r() * (b - a), list = [];
  for (let k = 0; k < 220; k++) { const x = R(-700, -260), z = R(40, 420); list.push([x, groundY(x, z), z, R(5, 11), 0]); }
  for (let k = 0; k < 60; k++) { const x = R(-420, -200), z = R(-80, 40); list.push([x, groundY(x, z), z, R(5, 10), 0]); }
  // dark shrubs on the cliff's top and in its ledges
  for (let k = 0; k < 45; k++) { const x = R(CORNER_W - 30, CORNER_E + 60), H = ridge(x); const y = H - R(2, 5); const N = natural(x, y); list.push([x, y - 0.2, N.z - R(1, 4), R(0.4, 1.1), 1]); }
  const g = new IcosahedronGeometry(1, 1); g.translate(0, 0.9, 0);
  const m = patch(new MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), 'ftree');
  const im = new InstancedMesh(g, m, list.length), o = new Object3D(), c = new Color();
  list.forEach(([x, y, z, s, kind], i) => { o.position.set(x, y, z); o.rotation.set(0, r() * 6, 0); o.scale.set(s * (kind ? R(0.9, 1.5) : 0.55), s * (kind === 2 ? R(0.35, 0.55) : kind ? 0.6 : 1), s * (kind ? R(0.9, 1.5) : 0.55)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (kind === 2) { const t = R(0.7, 1.1); im.setColorAt(i, c.setRGB(0.2 * t, 0.2 * t, 0.12 * t)); } else if (kind) im.setColorAt(i, c.setRGB(0.12, 0.13, 0.07)); else im.setColorAt(i, c.setRGB(0.07 + r() * 0.03, 0.1 + r() * 0.04, 0.045)); });
  return im;
}

// ------------------------------------------------------------------ people
// a person, about 1.7 m, as a few merged shapes with vertex colours: legs, body, arms, head, hair or scarf
function person(r, kind) {
  const skin = lin([0xc99a78, 0xb5835f, 0x9a6b4c][Math.floor(r() * 3)]);
  const tops = kind === 'ancient' ? [0xe6dcc8, 0xb7553a, 0x5c6d8a, 0xcfb58a, 0x8c6a4a] : [0x2a2a2e, 0x1c2a40, 0x6d7f8f, 0xe8e4dc, 0x8c3b32, 0x3b5a3a, 0xc8a46a, 0x111111];
  const top = lin(tops[Math.floor(r() * tops.length)]), bot = kind === 'ancient' ? top : lin([0x2c3442, 0x1d1d22, 0x5c5446, 0x3a3f52][Math.floor(r() * 4)]);
  const h = 1.55 + r() * 0.3, parts = [];
  if (kind === 'ancient') {
    // Persian riding dress: trousers, a belted tunic to the knee, a felt hood tied under the chin, a beard; a few in
    // the long pleated court robe
    const trou = lin([0x6b5a44, 0x8a3e2e, 0x4a5568, 0xb59c72][Math.floor(r() * 4)]), long = r() < 0.25;
    if (!long) for (const sx of [-0.075, 0.075]) parts.push(colorize(new CylinderGeometry(0.07, 0.055, h * 0.3, 5).translate(sx, h * 0.15, 0), trou));
    parts.push(colorize(new CylinderGeometry(0.16, long ? 0.27 : 0.23, h * (long ? 0.62 : 0.32), 8).translate(0, h * (long ? 0.31 : 0.43), 0), top));
    parts.push(colorize(new CylinderGeometry(0.19, 0.155, h * 0.2, 8).translate(0, h * 0.69, 0), top));
    parts.push(colorize(new CylinderGeometry(0.165, 0.165, 0.05, 8).translate(0, h * 0.6, 0), lin(0x3a2a1c)));
    for (const sx of [-1, 1]) parts.push(colorize(new CylinderGeometry(0.05, 0.04, h * 0.34, 5).rotateZ(sx * 0.12).translate(sx * 0.22, h * 0.6, 0), top));
    parts.push(colorize(new SphereGeometry(0.1, 8, 6).translate(0, h * 0.9, 0), skin));
    parts.push(colorize(new SphereGeometry(0.075, 6, 5).scale(1, 1.2, 0.8).translate(0, h * 0.855, 0.06), lin(0x22180f)));
    parts.push(colorize(new SphereGeometry(0.125, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(1, 1.15, 1).translate(0, h * 0.91, -0.015), lin([0xd8ccb0, 0x9a8466, 0x6d4c36][Math.floor(r() * 3)])));
    return mergeGeometries(parts.map((g) => { g.deleteAttribute('uv'); return g; }));
  }
  const robe = r() < 0.3;   // long coats and chadors among the visitors
  if (robe) parts.push(colorize(new CylinderGeometry(0.2 * h / 1.7, 0.27 * h / 1.7, h * 0.78, 7).translate(0, h * 0.39, 0), robe && kind !== 'ancient' && r() < 0.5 ? lin(0x111111) : top));
  else { parts.push(colorize(new CylinderGeometry(0.07, 0.06, h * 0.47, 5).translate(-0.08, h * 0.235, 0), bot)); parts.push(colorize(new CylinderGeometry(0.07, 0.06, h * 0.47, 5).translate(0.08, h * 0.235, 0), bot)); parts.push(colorize(new CylinderGeometry(0.17, 0.15, h * 0.33, 7).translate(0, h * 0.63, 0), top)); }
  parts.push(colorize(new CylinderGeometry(0.045, 0.04, h * 0.33, 4).translate(-0.21, h * 0.62, 0), robe ? top : top));
  parts.push(colorize(new CylinderGeometry(0.045, 0.04, h * 0.33, 4).translate(0.21, h * 0.62, 0), top));
  parts.push(colorize(new SphereGeometry(0.105, 8, 6).translate(0, h * 0.9, 0), skin));
  if (kind === 'ancient' || r() < 0.45) parts.push(colorize(new SphereGeometry(0.12, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6).translate(0, h * 0.92, -0.01), kind === 'ancient' ? lin(0xd8ccb0) : lin(0x1a1a1a)));
  return mergeGeometries(parts.map((g) => { g.deleteAttribute('uv'); return g; }));
}
export function people(era, groundY, patch) {
  const r = rng(era === 'today' ? 9401 : 9402), R = (a, b) => a + r() * (b - a), geos = [];
  const spots = era === 'today'
    ? [[-2, 12, 6], [27, 9, 5], [46, 10, 3], [-30, 30, 2], [12, 60, 2], [70, 14, 3], [-60, 18, 2], [100, 20, 2], [-46, 66, 3], [60, 85, 1]]
    : [[-46, 58, 4], [-38, 30, 3], [0, 20, 2], [40, 40, 2], [-80, 50, 2], [-46, 92, 3], [-4, 110, 4], [-26, 96, 2], [24, 100, 3], [-64, 98, 2]];
  for (const [cx, cz, n] of spots) for (let i = 0; i < n; i++) {
    const x = cx + R(-4, 4), z = cz + R(-3, 3), g = person(r, era === 'today' ? 'now' : 'ancient');
    g.rotateY(R(0, 6.28)); g.translate(x, groundY(x, z), z); geos.push(g);
  }
  const m = new Mesh(mergeGeometries(geos), patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), 'people'));
  m.castShadow = true; return m;
}

// ------------------------------------------------------------------ today's fittings
export function fittings(groundY, patch, LD) {
  const grp = new Group(), parts = [], metal = [];
  // the glass sign boards: tilted panes on low steel frames before each relief and tomb
  const signs = PANELS.filter((p) => p.id !== 'blank').map((p) => [p.x + 2, faceZ(p.x) + 9]).concat([[-44, 14], [0, 16], [-46, 63], [-30, 64]]);
  for (const [x, z] of signs) {
    const y = groundY(x, z);
    const pane = new BoxGeometry(1.6, 0.03, 1.0); pane.rotateX(-0.5); pane.translate(x, y + 0.75, z); parts.push(colorize(pane, lin(0x6f9a8e)));
    for (const dx of [-0.65, 0.65]) metal.push(colorize(new BoxGeometry(0.05, 0.75, 0.05).translate(x + dx, y + 0.37, z), lin(0x3d3e40)));
  }
  // the low wire fence along the terrace's edge: steel posts every 2.5 m, two strands
  if (LD) {
    let prev = null;
    for (let x = -62; x <= 112; x += 2.5) {
      const z = LD.terraceEdge(x) - 2, y = groundY(x, z);
      metal.push(colorize(new BoxGeometry(0.045, 0.8, 0.045).translate(x, y + 0.4, z), lin(0x4a4a48)));
      if (prev) for (const h of [0.4, 0.75]) { const dx = x - prev[0], dy = y - prev[1], dz = z - prev[2], L = Math.hypot(dx, dz); const w = new BoxGeometry(L, 0.012, 0.012); w.rotateZ(Math.atan2(dy, L)); w.rotateY(-Math.atan2(dz, dx)); w.translate((x + prev[0]) / 2, (y + prev[1]) / 2 + h, (z + prev[2]) / 2); metal.push(colorize(w, lin(0x6a6a68))); }
      prev = [x, y, z];
    }
  }
  // white shade awnings on four poles (one near the east end, one before the plaza's middle)
  for (const [x, z] of [[104, 26], [-12, 70]]) {
    const y = groundY(x, z);
    parts.push(colorize(new BoxGeometry(4.2, 0.06, 3.2).translate(x, y + 2.6, z), lin(0xe9e6de)));
    for (const dz of [-1.6, 1.6]) parts.push(colorize(new BoxGeometry(4.2, 0.32, 0.03).translate(x, y + 2.45, z + dz), lin(0xdedad0)));   // the hanging valance
    for (const dx of [-2.1, 2.1]) parts.push(colorize(new BoxGeometry(0.03, 0.32, 3.2).translate(x + dx, y + 2.45, z), lin(0xd4d0c6)));
    for (const [dx, dz] of [[-2, -1.5], [2, -1.5], [-2, 1.5], [2, 1.5]]) metal.push(colorize(new CylinderGeometry(0.04, 0.04, 2.6, 5).translate(x + dx, y + 1.3, z + dz), lin(0x5a5a5a)));
  }
  // the scaffold on Xerxes' tomb: a lattice of tubes from the ground up past the bottom register
  const T = TOMBS.find((t) => t.scaffold);
  if (T) {
    const c = Math.cos(T.rot), s = Math.sin(T.rot), W = 6, D = 3.2, Hh = T.y + 8;
    const P = (u, y, w) => [T.x + c * u + s * (w + 0.6), y, T.z - s * u + c * (w + 0.6)];
    const tube = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); const g = new CylinderGeometry(0.035, 0.035, L, 4); g.translate(0, L / 2, 0); const o = new Object3D(); o.position.set(...a); o.lookAt(b[0], b[1], b[2]); o.rotateX(Math.PI / 2); o.updateMatrix(); g.applyMatrix4(o.matrix); metal.push(colorize(g, lin(0x8a8b8c))); };
    for (let u = -W; u <= W + 0.01; u += 2) for (const w of [0, D]) tube(P(u, groundY(...[P(u, 0, w)[0], P(u, 0, w)[2]]) - 0.1, w), P(u, Hh, w));
    for (let y = 2; y <= Hh; y += 2) { tube(P(-W, y, 0), P(W, y, 0)); tube(P(-W, y, D), P(W, y, D)); for (let u = -W; u <= W + 0.01; u += 4) tube(P(u, y, 0), P(u, y, D)); }
    for (let y = 2; y < Hh - 2; y += 4) tube(P(-W, y, D), P(W, y + 2, D));
    for (let y = 4; y <= Hh; y += 4) parts.push(colorize(new BoxGeometry(12, 0.05, 1.2).applyMatrix4(new Object3D().matrix).translate(0, 0, 0), lin(0x8d7a5a)).rotateY(T.rot).translate(...P(0, y, 1.6)));
  }
  grp.add(new Mesh(mergeGeometries(parts.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.normal) {} return g.index ? g.toNonIndexed() : g; })), patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.05 }), 'fit')));
  grp.add(new Mesh(mergeGeometries(metal.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; })), patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.6 }), 'metal')));
  grp.children.forEach((m) => { m.castShadow = true; });
  return grp;
}

// ------------------------------------------------------------------ 400 BC: the precinct wall, its towers and gate, smoke
// mud brick under a worn mud plaster, one tile 8 m wide and 8 m high from the ground up: courses of brick where
// the plaster has fallen, runnels washed down from the top, a damp darker band at the foot
function mudTexture() {
  const W = 512, H = 512, PPM = 64, c = canvas(W, H), g = c.getContext('2d'), n = noise2(9502, 64), m = noise2(9503, 64);
  const img = g.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4, hy = (H - y) / PPM, u = x / W, v = y / H;
    const f = fbm(n, u * 16, v * 16, 4), pl = fbm(m, u * 6, v * 6, 4);
    const row = Math.floor(hy / 0.12), off = (row % 2) * 0.2, bu = (x / PPM + off) % 0.4;
    const bare = pl < 0.42;                                       // the plaster gone, bricks showing
    let val = 0.8 + (f - 0.5) * 0.22;
    if (bare) { val -= 0.05; if (bu < 0.015 || (hy % 0.12) < 0.012) val -= 0.12; val += (fbm(n, row * 1.7, Math.floor((x / PPM + off) / 0.4) * 2.3, 1) - 0.5) * 0.12; }
    const run = Math.pow(1 - Math.abs(2 * fbm(m, u * 40, v * 1.2, 2) - 1), 6);   // runnels
    val -= run * 0.12 * (hy < 4.6 ? 1 : 0);
    val -= Math.max(0, 1 - hy / 1.1) * 0.16;                     // damp foot
    val += Math.max(0, hy - 4.4) * 0.06 * (hy < 5.2 ? 1 : 0);     // the sun-bleached coping
    d[k] = 200 * val; d[k + 1] = 178 * val; d[k + 2] = 142 * val; d[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return tex(c, true, true);
}
export function precinct(groundY, patch) {
  // The precinct wall on Schmidt's line (Persepolis III, p. 58, Figs. 2, 4): the south side runs roughly parallel to
  // the cliff 60-80 m out, almost 200 m long, its two ends turning back to abut the cliff, the gates near the cliff
  // at the ends, not in the front. The towered enclosure he traced is assumed Sasanian, but he found strong evidence
  // of an Achaemenid wall round the same precinct (Wall III): it is built here as Achaemenid mud brick with square
  // towers like the Persepolis fortification's, 4 m thick with a battered face, a wall-walk and a plain rounded parapet.
  const parts = [], H = 2.7, T = 4.0, z0 = 82, xa = -58, xb = 134;
  const front = (x) => z0 + (x - xa) * 0.035;      // the line bends a little away from the cliff toward the east
  const box = (w, h, d, x, z, a = 0, y0 = null) => { const g = new BoxGeometry(w, h, d); const yb = y0 ?? groundY(x, z) - 1.2; g.translate(0, h / 2, 0); g.rotateY(a); g.translate(x, yb, z); parts.push(g); return g; };
  // a curtain: battered (narrower at the top) as two stacked boxes, a parapet with a rounded top on its outer edge
  const curtain = (x0, z0_, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0_), a = Math.atan2(-(z1 - z0_), x1 - x0), mx = (x0 + x1) / 2, mz = (z0_ + z1) / 2, yb = Math.min(groundY(x0, z0_), groundY(x1, z1), groundY(mx, mz)) - 1.2;
    box(L, 2.4, T, mx, mz, a, yb); box(L, H - 1.2, T - 0.5, mx, mz, a, yb + 2.4);
    const ox = -Math.sin(a) * (T / 2 - 0.55), oz = -Math.cos(a) * (T / 2 - 0.55);
    box(L, 0.7, 0.6, mx + ox, mz + oz, a, yb + H + 1.2);
    const c = new CylinderGeometry(0.3, 0.3, L, 6, 1); c.rotateZ(Math.PI / 2); c.rotateY(a); c.translate(mx + ox, yb + H + 1.9, mz + oz); parts.push(c);
  };
  // the south side in curtains between square towers (7, ~31 m apart, as the traced enclosure's spacing)
  const TX = []; for (let i = 0; i < 7; i++) TX.push(xa + i * (xb - xa) / 6);
  for (let i = 0; i < 6; i++) curtain(TX[i] + 3, front(TX[i] + 3), TX[i + 1] - 3, front(TX[i + 1] - 3));
  for (const x of TX) { const z = front(x); box(7.0, H + 3.6, 8.0, x, z + 2.2); box(7.6, 0.5, 8.6, x, z + 2.2, 0, groundY(x, z + 2.2) - 1.2 + H + 3.6); }
  // the side walls back to the cliff, each with its gate between two towers near the cliff
  for (const [x, dir] of [[xa, -1], [xb, 1]]) {
    const zc = faceZ(x + dir * 2) + 6, zg = zc + 14;
    curtain(x, front(x) - 3, x, zg + 4);
    curtain(x, zg - 4, x, zc);
    box(7, H + 3.8, 6, x, zg + 6.8); box(7, H + 3.8, 6, x, zg - 6.8);
  }
  const geo = mergeGeometries(parts.map((g) => g.index ? g.toNonIndexed() : g));
  const uv = geo.attributes.uv, p = geo.attributes.position, nrm = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) { const nx = Math.abs(nrm.getX(i)), x = p.getX(i), z = p.getZ(i), y = p.getY(i); uv.setXY(i, (x * Math.abs(nrm.getZ(i)) + z * nx) / 8, (y - groundY(x, z) + 0.3) / 8); }
  const mat = patch(new MeshStandardMaterial({ map: mudTexture(), roughness: 1, metalness: 0 }), 'mud');
  const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  // a fire and its smoke before the tower
  const smoke = [];
  const sm = new SpriteMaterial({ map: cloudTexture(77), color: 0xbab3a8, transparent: true, opacity: 0.35, depthWrite: false });
  for (let i = 0; i < 6; i++) { const s = new Sprite(sm.clone()); s.userData.k = i; smoke.push(s); }
  const grp = new Group(); grp.add(m); smoke.forEach((s) => grp.add(s));
  const fx = -6, fz = 104, fy = groundY(fx, fz); let flames;
  // the camp fire: a ring of stones and the flames; torches in brackets on the gate towers
  { const fp = [], fl = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, g = new BoxGeometry(0.3, 0.2, 0.25); g.rotateY(a); g.translate(fx + Math.cos(a) * 0.55, fy + 0.1, fz + Math.sin(a) * 0.55); fp.push(g); }
    for (let i = 0; i < 4; i++) { const g = new ConeGeometry(0.34 - i * 0.05, 1.0 + i * 0.2, 6); g.translate(fx + (i - 1.5) * 0.16, fy + 0.6 + i * 0.08, fz + (i % 2) * 0.1); fl.push(g); }
    for (const x of [TX[0] + 4.2, TX[1] - 4.2]) { const z = front(x) + 2.6; const g = new ConeGeometry(0.14, 0.45, 6); g.translate(x, groundY(x, z) + 2.6, z + 0.3); fl.push(g); const p2 = new BoxGeometry(0.1, 0.6, 0.1); p2.translate(x, groundY(x, z) + 2.2, z + 0.2); fp.push(p2); }
    const stones = new Mesh(mergeGeometries(fp.map((g) => g.toNonIndexed())), patch(new MeshStandardMaterial({ color: 0x5c534a, roughness: 1 }), 'fstone'));
    flames = new Mesh(mergeGeometries(fl.map((g) => g.toNonIndexed())), new MeshBasicMaterial({ color: 0xff7a22, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false }));
    grp.add(stones, flames); }
  return {
    group: grp,
    update(t) { flames.scale.y = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17.3) * 0.05; flames.position.y = fy * (1 - flames.scale.y); smoke.forEach((s) => { const k = ((t * 0.08 + s.userData.k / 6) % 1); s.position.set(fx + k * 6, fy + 1 + k * 16, fz - k * 2); s.scale.set(2 + k * 9, 1 + k * 4, 1); s.material.opacity = 0.32 * Math.sin(k * Math.PI); }); },
  };
}
