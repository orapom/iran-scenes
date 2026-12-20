// Visitors, as the plaza photos show them (lv-1, lv-4, cm-entrance02, al-evening): small groups walking in along the
// entrance walk and across the plaza to the stair, a few standing about, some on the flights and the landings, one or
// two at the rail on the top landing. Modest low-poly figures with no faces, in the clothes the photos show: dark
// coats and jackets, jeans and dark trousers, women in long manteaus with light or dark headscarves, a few in black
// chadors. Two body kinds (trousers; a long coat or chador to the ankle), each one InstancedMesh with its colours per
// instance (top, bottom, head cover or hair, skin), so the whole crowd is two draw calls. By night only a few remain.
// Terrace frame.
import { InstancedMesh, Object3D, CylinderGeometry, SphereGeometry, BufferAttribute, InstancedBufferAttribute, Color } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ST, terraceGroup } from './frame.js';
import { litMaterial } from './stone.js';
import { yLow, yUp } from './stair.js';
import { rng } from '../../tex.js';

// a part: geometry moved into place, its kind stored per vertex (0 skin, 1 top, 2 bottom, 3 head cover, 4 shoes)
function part(g, kind, x, y, z, rz = 0, rx = 0) {
  g.deleteAttribute('uv');
  g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z);
  g.setAttribute('part', new BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind), 1));
  return g.index ? g.toNonIndexed() : g;
}
const cyl = (r0, r1, h, s = 7) => new CylinderGeometry(r1, r0, h, s, 1);
// a body 1 m tall (scaled per instance to 1.55-1.88 m); faces +x; step: the stride, -1..1
function body(kind, step) {
  const P = [], sw = step * 0.2;
  // the head, and the hair or scarf over its top and back (no face: the front of the head stays plain skin)
  P.push(part(new SphereGeometry(0.062, 8, 6).scale(0.92, 1.12, 0.84), 0, 0.005, 0.925, 0));
  if (kind === 'coat') P.push(part(new SphereGeometry(0.071, 9, 7, -Math.PI * 0.68, Math.PI * 1.36), 3, -0.004, 0.93, 0));   // the scarf hood, open in front
  else P.push(part(new SphereGeometry(0.066, 9, 6, -Math.PI * 0.62, Math.PI * 1.24, 0, Math.PI * 0.68), 3, -0.004, 0.935, 0));            // hair or a cap on top
  P.push(part(cyl(0.03, 0.03, 0.06, 6), 0, 0, 0.855, 0));                                                                   // neck
  if (kind === 'coat') {
    P.push(part(cyl(0.16, 0.11, 0.66, 9), 1, 0, 0.48, 0));                      // the long garment, shoulders to ankle, flaring
    for (const s of [-1, 1]) P.push(part(cyl(0.038, 0.04, 0.2, 6), 2, s * sw * 0.15, 0.1, s * 0.05));   // the legs below its hem
    P.push(part(cyl(0.11, 0.105, 0.22, 9), 1, 0, 0.73, 0));                     // shoulders
    for (const s of [-1, 1]) P.push(part(cyl(0.032, 0.026, 0.36, 6), 1, -s * sw * 0.4, 0.64, s * 0.125, 0, -s * 0.08));
    for (const s of [-1, 1]) P.push(part(new SphereGeometry(0.035, 6, 4), 4, 0.03 + s * sw * 0.25, 0.02, s * 0.05));
  } else {
    P.push(part(cyl(0.085, 0.11, 0.34, 8), 1, 0, 0.67, 0));                     // the torso, jacket or shirt
    P.push(part(cyl(0.095, 0.09, 0.09, 8), 2, 0, 0.475, 0));                    // hips
    for (const s of [-1, 1]) {                                                  // legs in the stride, arms swinging against them
      const a = s * step * 0.32;
      P.push(part(cyl(0.05, 0.04, 0.46, 6), 2, Math.sin(a) * 0.23, 0.24, s * 0.05, -a));
      P.push(part(new SphereGeometry(0.036, 6, 4), 4, Math.sin(a) * 0.46 + 0.03, 0.025, s * 0.05));
      P.push(part(cyl(0.033, 0.026, 0.34, 6), 1, -Math.sin(a) * 0.12, 0.64, s * 0.125, a * 0.6));
    }
  }
  for (const s of [-1, 1]) P.push(part(new SphereGeometry(0.024, 5, 4), 0, (kind === 'coat' ? -s * sw * 0.4 : -Math.sin(s * step * 0.32) * 0.24), 0.45, s * 0.13));   // hands
  const g = mergeGeometries(P); g.computeVertexNormals(); return g;
}

// the clothes and skin palette (linear-ish sRGB picked from the photos)
const C = (h) => new Color(h);
const TOPS = ['#1d2230', '#262626', '#3a3f4a', '#4b4f55', '#6d6e6a', '#2e3b55', '#d8d6cf', '#7a6a58', '#4d5a3c', '#5a2c2e', '#9aa3b0', '#a88a64'].map(C);
const BOTS = ['#232a3a', '#30394e', '#1f1f22', '#4a4a4a', '#5c5146', '#2c3240'].map(C);
const HEAD_W = ['#9fc3e0', '#1c1c1e', '#7a2e3a', '#d9d2c3', '#3a4a6a', '#6b5a4c', '#23262d', '#b47c5a'].map(C);   // scarves
const HAIR = ['#1a1612', '#2a2018', '#3c3026', '#6e6a66', '#141414'].map(C);
const SKIN = ['#c99a7a', '#b88566', '#d7ad8e', '#9c6c50', '#e0b99c'].map(C);

export function people(night) {
  const g = terraceGroup('people'), R = rng(night ? 808 : 707), pick = (a) => a[Math.floor(R() * a.length)];
  const list = []; // [kind, x, y, z, heading (rad, 0 = toward +tx), height, step]
  const add = (kind, x, y, z, hd, step = (R() - 0.5) * 1.1) => list.push({ kind, x, y, z, hd, h: kind === 'kid' ? 1.1 + R() * 0.25 : 1.55 + R() * 0.3, step, chador: kind === 'coat' && R() < 0.35 });
  const walkers = (n, x, z, spread, hd) => { for (let i = 0; i < n; i++) add(R() < 0.45 ? 'coat' : R() < 0.12 ? 'kid' : 'pants', x + (R() - 0.5) * spread, ST.yPlain, z + (R() - 0.5) * spread * 0.8, hd + (R() - 0.5) * 0.5); };
  const onLow = (az, s) => add(R() < 0.4 ? 'coat' : 'pants', ST.xLow0 + 1.5 + R() * 4, yLow(az) + 0.035, s * az, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0.8);
  const onUp = (az, s) => add(R() < 0.4 ? 'coat' : 'pants', ST.xPar1 + 1.2 + R() * 4.5, yUp(az), s * az, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0.8);
  if (!night) {
    // the group walking in on the entrance walk, just right of the default view (lv-1's foreground), and a woman in
    // a black chador standing a little apart
    // (pass 5: moved in from 15 m to ~45 m before the camera: nearer, these simple figures did not hold up)
    walkers(7, -24, 4.5, 4.0, 0.12);   // (outside the phone view, which stands at tx -31, tz -7)
    list.push({ kind: 'coat', x: -27.5, y: ST.yPlain, z: 0.5, hd: 0.4, h: 1.62, step: 0, chador: true });
    // further in: small groups on the walk and the plaza heading for the stair, a few standing
    walkers(3, -96, 2, 3, 0.05); walkers(4, -33, 6, 4, 0.0); walkers(3, -30, -24, 3, 0.5); walkers(2, -18, 9, 2, -0.3);
    walkers(3, -13, -14, 2.5, Math.PI * 0.9); walkers(2, -34, 20, 2, -0.8); walkers(2, -12, 2, 1.5, Math.PI);
    // on the flights and the landings, and at the rail on the top
    for (const [az, s] of [[9, 1], [12.5, 1], [21, 1], [11, -1], [17, -1], [27, -1]]) onLow(az, s);
    for (const [az, s] of [[22, 1], [16, -1], [25, -1]]) onUp(az, s);
    add('pants', -2, ST.yMid, 33, Math.PI, 0); add('coat', 1, ST.yMid, 32.5, -2.5, 0); add('pants', -3, ST.yMid, -33.5, 0.3, 0);
    add('coat', 0.7, 0, -3, Math.PI, 0); add('pants', 0.7, 0, -1.8, Math.PI, 0); add('pants', 3, 0, 6, 0.6);
  } else {
    walkers(2, -26, 3, 2.5, 0.1); walkers(2, -14, -9, 2, 0.4); walkers(2, -28, -1, 2.5, 0.1);
    onLow(14, 1); onLow(20, -1);
  }
  const kinds = { pants: [], coat: [], kid: [] };
  for (const p of list) kinds[p.kind].push(p);
  const mat = litMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
  const lit = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    lit(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute float part; attribute vec3 iTop; attribute vec3 iBot; attribute vec3 iHead; attribute vec3 iSkin; varying vec3 vPC;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vPC = part < 0.5 ? iSkin : part < 1.5 ? iTop : part < 2.5 ? iBot : part < 3.5 ? iHead : vec3(0.06);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vPC;');
  };
  mat.customProgramCacheKey = () => 'pss-people';
  const o = new Object3D();
  for (const k of ['pants', 'coat', 'kid']) {
    const L = kinds[k]; if (!L.length) continue;
    const geo = body(k === 'coat' ? 'coat' : 'pants', k === 'coat' ? 0.5 : 0.8);
    const im = new InstancedMesh(geo, mat, L.length);
    const cols = { iTop: new Float32Array(L.length * 3), iBot: new Float32Array(L.length * 3), iHead: new Float32Array(L.length * 3), iSkin: new Float32Array(L.length * 3) };
    L.forEach((p, i) => {
      o.position.set(p.x, p.y, p.z); o.rotation.set(0, -p.hd, 0); o.scale.set(p.h * (0.92 + R() * 0.16), p.h, p.h * (0.92 + R() * 0.16)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      const top = p.chador ? C('#121214') : pick(TOPS), bot = p.chador ? C('#121214') : pick(BOTS), head = p.chador ? C('#121214') : k === 'coat' ? pick(HEAD_W) : pick(HAIR), skin = pick(SKIN);
      top.toArray(cols.iTop, i * 3); bot.toArray(cols.iBot, i * 3); head.toArray(cols.iHead, i * 3); skin.toArray(cols.iSkin, i * 3);
    });
    for (const a in cols) geo.setAttribute(a, new InstancedBufferAttribute(cols[a], 3));
    im.castShadow = true; im.receiveShadow = true; g.add(im);
  }
  g.userData.count = list.length;
  return g;
}
