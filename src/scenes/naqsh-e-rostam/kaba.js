// Ka'ba-ye Zartosht: the square stone tower, 7.30 m a side and 12.5 m high on a 1.62 m three-stepped base, of pale limestone
// blocks in 20-22 uneven courses laid without mortar; corner piers; rows of small sunk slots over the faces; the blind
// windows in three rows (two small under the cornice, two framed squares, two taller below) framed in dark grey
// stone; the dentil cornice and the low pyramid roof; on the north face the door and the stair of thirty steps.
// Today it stands in its excavated pit with plastered retaining walls, the stair broken off; complete, it stands
// whole on the Achaemenid ground. Each face is a displaced grid with its own drawn albedo.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, MeshStandardMaterial, BoxGeometry, CylinderGeometry } from 'three';
import { canvas, tex } from './tex.js';
import { KABA } from './site.js';
import { axis } from './util.js';
import { rng, noise2, fbm } from '../../tex.js';

const S = KABA.side, HS = S / 2, H = KABA.h, PPM = 40;
const WIN = [   // blind windows: [u, v centre, w, h]
  [-1.25, 11.35, 0.62, 0.5], [1.25, 11.35, 0.62, 0.5],
  [-1.25, 8.8, 1.0, 1.16], [1.25, 8.8, 1.0, 1.16],
  [-1.25, 5.4, 0.98, 1.5], [1.25, 5.4, 0.98, 1.5],
];
const DOORW = 0.87, DOORH = 1.75, DOORV = 4.38;   // the door on the north face: its sill 6.0 m over the stair's foot (4.38 m over the base)

// the sunk slots: 15 x 40 cm, staggered, between the piers above the lowest metres, kept clear of the windows
function slots(seed) {
  const r = rng(seed), out = [];
  for (let row = 0; row < 16; row++) {
    const v = 2.4 + row * 0.62, off = (row % 2) * 0.5;
    for (let u = -2.4 + off; u < 2.5; u += 1.0) {
      const uu = u + (r() - 0.5) * 0.12, vv = v + (r() - 0.5) * 0.1;
      if (WIN.some(([wu, wv, ww, wh]) => Math.abs(uu - wu) < ww / 2 + 0.35 && Math.abs(vv - wv) < wh / 2 + 0.45)) continue;
      if (vv > 11.0) continue;
      out.push([uu, vv]);
    }
  }
  return out;
}

// one face: height z(u, v) in metres out from the wall plane (piers proud), and its albedo canvas
function face(kind, era, seed) {
  const today = era === 'today', r = rng(seed), n1 = noise2(seed, 64), n2 = noise2(seed + 1, 128);
  const SL = slots(seed + 7);
  const north = kind === 'north';
  const zbase = (u, v) => {
    let z = Math.abs(u) > HS - 1.06 ? 0.06 : 0;
    if (v > H - 0.62) { z = 0.1; const t = v - (H - 0.62); if (t > 0.12 && t < 0.34) z = ((u + 10) / 0.24) % 1 < 0.55 ? 0.2 : 0.12; if (t >= 0.34) z = 0.24; }
    return z;
  };
  const zf0 = (u, v) => {
    const au = Math.abs(u);
    let z = au > HS - 1.06 ? 0.06 : 0;
    if (v > H - 0.62) { // the cornice: a band, the dentils, the drip
      z = 0.1; const t = v - (H - 0.62);
      if (t > 0.12 && t < 0.34) z = ((u + 10) / 0.24) % 1 < 0.55 ? 0.2 : 0.12;
      if (t >= 0.34) z = 0.24;
    }
    for (const [wu, wv, ww, wh] of WIN) {
      if (north && wv < 6) continue;
      const du = Math.abs(u - wu), dv = Math.abs(v - wv);
      if (du < ww / 2 + 0.1 && dv < wh / 2 + 0.1) z = du < ww / 2 && dv < wh / 2 ? -0.3 : 0.03;
    }
    if (north && Math.abs(u) < DOORW / 2 + 0.16 && v > DOORV - 0.05 && v < DOORV + DOORH + 0.16) z = Math.abs(u) < DOORW / 2 && v < DOORV + DOORH ? (today ? -3.0 : -0.22) : 0.04;
    for (const [su, sv] of SL) if (Math.abs(u - su) < 0.075 && Math.abs(v - sv) < 0.2) z = -0.04;
    if (today) z -= Math.pow(Math.max(0, fbm(n1, u * 0.9, v * 0.9, 3) - 0.58), 1.5) * 0.25;   // spalled patches
    return z;
  };
  // the field sampled once on a 40 px/m lattice (zf0 is slow: it walks the slots and windows)
  const ZW = Math.round(S * PPM), ZH = Math.round(H * PPM), ZM = new Float32Array(ZW * ZH);
  const winF = WIN.filter(([, wv]) => !(north && wv < 6));
  for (let j = 0; j < ZH; j++) for (let i = 0; i < ZW; i++) ZM[j * ZW + i] = 0;
  { // fill: piers, cornice, windows, door, slots, spalls
    for (let j = 0; j < ZH; j++) { const v = H - (j + 0.5) / PPM; for (let i = 0; i < ZW; i++) { const u = -HS + (i + 0.5) / PPM; ZM[j * ZW + i] = zbase(u, v); } }
    const put = (u0, u1, v0, v1, z) => { for (let j = Math.max(0, Math.floor((H - v1) * PPM)); j < Math.min(ZH, Math.ceil((H - v0) * PPM)); j++) for (let i = Math.max(0, Math.floor((u0 + HS) * PPM)); i < Math.min(ZW, Math.ceil((u1 + HS) * PPM)); i++) ZM[j * ZW + i] = z; };
    // blind windows: a dark-stone frame standing a little proud, then three stepped reveals to a stone back
    for (const [wu, wv, ww, wh] of winF) {
      put(wu - ww / 2 - 0.1, wu + ww / 2 + 0.1, wv - wh / 2 - 0.1, wv + wh / 2 + 0.1, 0.03);
      for (let k = 0; k < 3; k++) { const e = k * 0.075; put(wu - ww / 2 + e, wu + ww / 2 - e, wv - wh / 2 + e, wv + wh / 2 - e, -0.07 - k * 0.075); }
    }
    if (north) { put(-DOORW / 2 - 0.16, DOORW / 2 + 0.16, DOORV - 0.05, DOORV + DOORH + 0.16, 0.04); put(-DOORW / 2, DOORW / 2, DOORV, DOORV + DOORH, today ? -3.0 : -0.22); }
    for (const [su, sv] of SL) put(su - 0.075, su + 0.075, sv - 0.2, sv + 0.2, -0.04);
    if (today) for (let j = 0; j < ZH; j++) { const v = H - (j + 0.5) / PPM; for (let i = 0; i < ZW; i++) { const u = -HS + (i + 0.5) / PPM; ZM[j * ZW + i] -= Math.pow(Math.max(0, fbm(n1, u * 0.9, v * 0.9, 3) - 0.58), 1.5) * 0.25; } }
  }
  const zf = (u, v) => { const i = Math.min(ZW - 1, Math.max(0, Math.floor((u + HS) * PPM))), j = Math.min(ZH - 1, Math.max(0, Math.floor((H - v) * PPM))); return ZM[j * ZW + i]; };
  // albedo: coursed blocks of varying cream, grey and warm tones, thin joints, rust streaks, dark stone frames
  const W = Math.round(S * PPM), Hh = Math.round(H * PPM), c = canvas(W, Hh), g = c.getContext('2d');
  const img = g.createImageData(W, Hh), d = img.data;
  const courses = []; { let v = 0; while (v < H - 0.62) { const h = 0.48 + r() * 0.08; courses.push([v, Math.min(H - 0.62, v + h)]); v += h; } }
  const blockTone = new Map();
  for (let j = 0; j < Hh; j++) {
    const v = H - (j + 0.5) / PPM;
    let ci = courses.findIndex(([a, b]) => v >= a && v < b); if (ci < 0) ci = courses.length;
    const cr = rng(ci * 131 + seed), joints = [-HS]; { let u = -HS + 0.4 + cr() * 1.8; while (u < HS) { joints.push(u); u += 1.1 + cr() * 1.8; } joints.push(HS); }
    for (let i = 0; i < W; i++) {
      const u = -HS + (i + 0.5) / PPM;
      let bi = 0; while (bi < joints.length - 1 && u > joints[bi + 1]) bi++;
      const key = ci * 64 + bi; let t = blockTone.get(key); if (t === undefined) { const q = rng(key * 7 + seed)(); t = q; blockTone.set(key, t); }
      let R = 0.8 + (t - 0.5) * 0.14, G = 0.72 + (t - 0.5) * 0.12, B = 0.61 + (t - 0.5) * 0.08;
      if (t > 0.78) { R -= 0.06; G -= 0.05; B -= 0.02; }         // a greyer block
      if (t < 0.2) { G -= 0.03; B -= 0.06; }                      // a warmer one
      const n = fbm(n2, u * 3, v * 3, 3) - 0.5; R += n * 0.08; G += n * 0.08; B += n * 0.07;
      let nearJ = 9; for (const x of joints) { const dd = Math.abs(u - x); if (dd < nearJ) nearJ = dd; } const cj = Math.min(Math.abs(v - (courses[ci] ? courses[ci][0] : v)), Math.abs(v - (courses[ci] ? courses[ci][1] : v)));
      if (v < H - 0.62 && (nearJ < 0.012 || cj < 0.012)) { R *= 0.6; G *= 0.58; B *= 0.56; }
      if (today) {
        const st = Math.max(0, fbm(n1, u * 2.6, v * 0.08, 3) - 0.5) * 2.2 * (0.4 + 0.6 * (v / H));
        R -= st * 0.08; G -= st * 0.15; B -= st * 0.2;                     // rust-orange streaks from the top
        const dk = Math.max(0, fbm(n2, u * 0.7 + 3, v * 0.5, 3) - 0.55) * 1.4; R -= dk * 0.2; G -= dk * 0.2; B -= dk * 0.18;
        if (v < 1.8) { R -= 0.08; G -= 0.09; B -= 0.08; }
      }
      const z = zf(u, v);
      for (const [wu, wv, ww, wh] of winF) {
        const du = Math.abs(u - wu), dv = Math.abs(v - wv);
        if (du < ww / 2 + 0.1 && dv < wh / 2 + 0.1) { const inner = du < ww / 2 && dv < wh / 2; const in2 = du < ww / 2 - 0.15 && dv < wh / 2 - 0.15, core = du < ww / 2 - 0.2 && dv < wh / 2 - 0.2;   // grey stone frames and steps, the sunk back a warmer grey round one dark slab
          const q = inner ? (core ? 0.24 : in2 ? 0.5 : 0.36) + n * 0.16 : 0.44 + n * 0.2; R = q * 1.02; G = q * 0.98; B = q * (in2 && !core ? 0.84 : 0.94); }
      }
      if (z < -0.02 && z > -0.06) { R *= 0.74; G *= 0.71; B *= 0.68; }
      if (z < -1) { R = G = B = 0.05; }
      const k = (j * W + i) * 4; d[k] = Math.max(0, Math.min(1, R)) * 255; d[k + 1] = Math.max(0, Math.min(1, G)) * 255; d[k + 2] = Math.max(0, Math.min(1, B)) * 255; d[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return { zf, map: tex(c, true, false) };
}

function faceMesh(F, patch, today) {
  const us = axis(-HS, HS, -HS, HS, 0.1, 0.1), vs = axis(0, H, 0, H, 0.1, 0.1);
  const nu = us.length, nv = vs.length, P = new Float32Array(nu * nv * 3), UV = new Float32Array(nu * nv * 2);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const k = j * nu + i, u = us[i], v = vs[j];
    // the faces meet at the corners: pull the edge columns back so the corners close
    const edge = i === 0 || i === nu - 1;
    P[k * 3] = u; P[k * 3 + 1] = v; P[k * 3 + 2] = edge ? 0 : F.zf(u, v) + (today ? 0 : 0);
    UV[k * 2] = (u + HS) / S; UV[k * 2 + 1] = v / H;
  }
  const idx = new Uint32Array((nu - 1) * (nv - 1) * 6); let q = 0;
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = c; }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(UV, 2)); g.setIndex(new Uint32BufferAttribute(idx, 1)); g.computeVertexNormals();
  const mat = new MeshStandardMaterial({ map: F.map, roughness: 0.88, metalness: 0 }); mat.color.setScalar(1.15);
  return new Mesh(g, patch(mat, 'kaba'));
}

export function kaba(era, groundY, dressed, patch) {
  const today = era === 'today', grp = new Group(), K = KABA;
  const y0 = groundY(K.x, K.z) + 0.02;   // the foot of the base
  grp.position.set(K.x, y0, K.z); grp.rotation.y = K.rot;
  // our +z is about south-south-east here: the faces seen from the plaza are south (toward the camera) and east
  const kinds = [['south', 0], ['east', Math.PI / 2], ['north', Math.PI], ['west', -Math.PI / 2]];
  const stone = patch(new MeshStandardMaterial({ map: dressed.map, normalMap: dressed.normalMap, color: 0xe6dccb, roughness: 0.9 }), 'kbase');
  const tower = new Group(); tower.position.y = K.base; grp.add(tower);
  kinds.forEach(([kind, a], n) => {
    const F = face(kind, era, 4100 + n * 17), m = faceMesh(F, patch, today);
    m.rotation.y = a; m.position.set(Math.sin(a) * HS, 0, Math.cos(a) * HS); m.castShadow = m.receiveShadow = true; tower.add(m);
  });
  // the roof: four great slabs in a low pyramid
  const roof = new Mesh(new CylinderGeometry(0.01, (S + 0.5) * Math.SQRT1_2, 0.25, 4, 1), stone); roof.rotation.y = Math.PI / 4; roof.position.y = H + 0.125; tower.add(roof);
  const lid = new Mesh(new BoxGeometry(S + 0.5, 0.06, S + 0.5), stone); lid.position.y = H; tower.add(lid);
  // the base: three steps of big blocks
  const sh = K.base / 3;
  for (let i = 0; i < 3; i++) { const w = S + 0.3 + (3 - i) * 0.55, b = new Mesh(new BoxGeometry(w, sh, w), stone); b.position.y = i * sh + sh / 2; b.castShadow = b.receiveShadow = true; grp.add(b); }
  // the stair up the north face to the door: thirty steps of 20 cm rise and 27 cm tread from the foot of the base to
  // the sill, each a solid block down to the ground; today the top four are gone and the ones below them broken
  const N = 30, rise = (K.base + DOORV) / N, run = 0.27, keep = today ? 26 : N;
  for (let i = 0; i < keep; i++) {
    const brk = today && i >= keep - 3 ? 0.5 + rng(i + 31)() * 0.35 : 1, top = rise * (i + 1);
    const b = new Mesh(new BoxGeometry(2.08 * brk, top, run + 0.02), stone);
    b.position.set(0, top / 2, -HS - 0.45 - run * (N - 1 - i) - run / 2);
    if (today) { b.rotation.y = (rng(i + 5)() - 0.5) * 0.03; b.position.x += (rng(i + 9)() - 0.5) * 0.08 + (1 - brk) * (i % 2 ? 0.6 : -0.6); }
    b.castShadow = b.receiveShadow = true; grp.add(b);
  }
  // the landing against the wall under the door
  { const l = new Mesh(new BoxGeometry(2.08, K.base + DOORV, 0.45), stone); l.position.set(0, (K.base + DOORV) / 2, -HS - 0.225); if (!today) grp.add(l); else { l.scale.y = 0.72; l.position.y *= 0.72; grp.add(l); } }
  if (!today) { // the stair's side walls, sloping with the steps
    const len = N * run + 0.45, hh = K.base + DOORV;
    for (const sx of [-1.12, 1.12]) {
      const w = new Mesh(new BoxGeometry(0.18, 0.5, Math.hypot(len, hh)), stone);
      w.position.set(sx, hh / 2 + 0.2, -HS - len / 2); w.rotation.x = -Math.atan2(hh, len); grp.add(w);
    }
  }
  return grp;
}

// the pit dug round the tower (today): plastered retaining walls with a coping, a stair down, a rope fence on posts
export function pit(groundY, patch) {
  const K = KABA, grp = new Group(); grp.position.set(K.x, -K.pit.depth, K.z); grp.rotation.y = K.rot;
  const wallM = patch(new MeshStandardMaterial({ color: 0xc7b597, roughness: 0.95 }), 'pitw');
  const capM = patch(new MeshStandardMaterial({ color: 0xd8c9ad, roughness: 0.9 }), 'pitc');
  const D = K.pit.depth, w = K.pit.w, d = K.pit.d;
  const walls = [[0, d / 2, w, 0], [0, -d / 2, w, 0], [w / 2, 0, d, Math.PI / 2], [-w / 2, 0, d, Math.PI / 2]];
  for (const [x, z, len, a] of walls) {
    const m = new Mesh(new BoxGeometry(len + 0.6, D + 0.35, 0.6), wallM); m.position.set(x, (D + 0.35) / 2, z); m.rotation.y = a; m.receiveShadow = true; grp.add(m);
    const cap = new Mesh(new BoxGeometry(len + 0.8, 0.14, 0.75), capM); cap.position.set(x, D + 0.42, z); cap.rotation.y = a; grp.add(cap);
  }
  // a modern stair in the east corner down to the pit floor
  for (let i = 0; i < 14; i++) { const s = new Mesh(new BoxGeometry(1.6, 0.24, 0.32), capM); s.position.set(w / 2 - 1.2, D - 0.12 - i * 0.235, -d / 2 + 1 + i * 0.32); grp.add(s); }
  // rope fence on short posts along the top of the walls
  const postM = patch(new MeshStandardMaterial({ color: 0x5b5a57, roughness: 0.6, metalness: 0.4 }), 'post');
  const posts = []; for (const [x, z, len, a] of walls) for (let t = -len / 2; t <= len / 2 + 0.01; t += 2.6) posts.push([x + Math.cos(a) * t, z - Math.sin(a) * t]);
  for (const [px, pz] of posts) { const p = new Mesh(new CylinderGeometry(0.025, 0.025, 0.9, 5), postM); p.position.set(px * 1.04, D + 0.9, pz * 1.04); grp.add(p); }
  // the railing's top and middle rails along each side
  for (const [x, z, len, a] of walls) for (const h of [D + 1.32, D + 0.9]) { const rl = new Mesh(new BoxGeometry(len * 1.04, 0.04, 0.04), postM); rl.position.set(x * 1.04, h, z * 1.04); rl.rotation.y = a; grp.add(rl); }
  return grp;
}
