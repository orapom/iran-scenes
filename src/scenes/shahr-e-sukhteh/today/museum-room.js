// A room of the museum after its photos (c2016-29 to -34): wall cases behind long glass, the row of storage jars, the painted plate and beaker, the cloth, the grave in its
// case, floor of wood, ceiling of white tiles with light panels, a dark strip along the wall, pale armchairs. Which room of the museum they show is not known, so it is set
// in the octagonal hall: the hall for it, the order of the cases and the finds not in those photos (they follow their publications, finds/*.js; several originals are kept
// in other museums) are OURS. Made only when a visitor comes near.
import { BoxGeometry, BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { MUSEUM, innerHall } from './museum.js';
import { DEPTH, SILL, cardOn, label, lit, materials, museumCard, wallCase } from './wall-case.js';
import { LIT } from '../finds/kit.js';
import * as grave from './grave-case.js';
import * as goblet from '../finds/goat-goblet.js';
import * as eye from '../finds/artificial-eye.js';
import * as game from '../finds/game-of-twenty.js';
import * as jar from '../finds/polychrome-jar.js';
import * as bowls from '../finds/painted-bowls.js';
import * as beads from '../finds/beads.js';
import * as comb from '../finds/comb.js';
import * as seals from '../finds/seals.js';
import * as figurines from '../finds/figurines.js';
import * as tokens from '../finds/tokens.js';
import * as alabaster from '../finds/alabaster.js';
import * as jars from '../finds/storage-jars.js';
import * as plate from '../finds/buff-plate.js';
import * as beaker from '../finds/pear-beaker.js';
import * as cloth from '../finds/textile.js';
export const meta = { id: 'shahr-e-sukhteh/museum-room', name: { fa: 'تالار یافته‌ها در موزه', en: 'The room of the finds' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 25, d: 25, h: 3.4 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-museum'], budget: { tris: 900000 } };
const [CX, CZ] = MUSEUM.hall, HIGH = 3.25, { I } = innerHall(), WIDE = 8.2, NEAR = 0.24;   // NEAR: how far behind the glass a small find stands
const SIDE = I.map((a, i) => { const b = I[(i + 1) % 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, k = Math.hypot(CX - x, CZ - z), n = [(CX - x) / k, (CZ - z) / k]; return { x: x + n[0] * 0.04, z: z + n[1] * 0.04, n, u: [n[1], -n[0]], L, yaw: Math.atan2(n[0], n[1]) }; });
// [side of the room (4 is the door's), place along its case, find, height it stands at over the floor, tilt to the visitor, width of its stand]
const LIST = [[1, -2.7, goblet, 1.2, 0, 0.42], [1, 0, game, 1.06, 0.72, 0.62], [1, 2.7, eye, 1.2, 0, 0.5], [7, -2.6, plate, 0.95, 1.2, 0.5], [7, 0, bowls, 1.05, 0.2, 0.6], [7, 2.6, beaker, 1.14, 0, 0.4], [2, -2.7, jar, 1.05, 0, 0.45], [2, 0, beads, 1.12, 0.75, 0.5], [2, 2.7, comb, 1.2, 0.95, 0.42], [6, -2.6, cloth, 0.95, -0.12, 0.56], [6, 0.1, alabaster, 1.12, 0, 0.55], [6, 2.7, figurines, 1.12, 0, 0.5], [3, -1.6, seals, 1.2, 0.85, 0.42], [3, 1.6, tokens, 1.2, 0.7, 0.42]];
const world = (s, a, d) => [SIDE[s].x + SIDE[s].u[0] * a + SIDE[s].n[0] * d, SIDE[s].z + SIDE[s].u[1] * a + SIDE[s].n[1] * d], name = (f) => f.meta.name, id = (f) => f.meta.id.split('/')[1];
export const CASES = [...LIST.map(([s, a, f, y]) => { const [x, z] = world(s, a, DEPTH - NEAR); return { x, z, rot: SIDE[s].yaw, w: 0.6, id: id(f), name: name(f), far: 0.72, pitch: -Math.atan2(1.56 - y, 0.72) }; }), (() => { const [x, z] = world(0, 0, 0.5); return { x, z, rot: SIDE[0].yaw, w: 4, id: 'storage-jars', name: jars.meta.name, far: 3.4, pitch: -0.12 }; })(), { x: CX, z: CZ, rot: SIDE[0].yaw + Math.PI, w: 1.6, id: 'grave-case', name: grave.meta.name, far: 1.75, pitch: -0.62 }];
const CHAIRS = [-2.4, -1.35, 1.35, 2.4].map((a) => [5, a, 0.62]);
export function solid(x, z) {   // what one cannot walk through in the room
  for (const s of [0, 1, 2, 3, 6, 7]) { const S = SIDE[s], dx = x - S.x, dz = z - S.z, a = dx * S.u[0] + dz * S.u[1], d = dx * S.n[0] + dz * S.n[1], w = s === 3 ? 5.8 : WIDE; if (Math.abs(a) < w / 2 + 0.05 && d < DEPTH + 0.05 && d > -1) return true; } const S = SIDE[0], dx = x - CX, dz = z - CZ; if (Math.abs(dx * S.u[0] + dz * S.u[1]) < grave.SIZE[0] / 2 + 0.05 && Math.abs(dx * S.n[0] + dz * S.n[1]) < grave.SIZE[1] / 2 + 0.05) return true;
  return CHAIRS.some(([s, a, d]) => { const [u, v] = world(s, a, d); return Math.hypot(u - x, v - z) < 0.62; });
}
function tex(S, draw) { const c = document.createElement('canvas'); c.width = c.height = S; let s = 7; draw(c.getContext('2d'), () => (s = (s * 16807) % 2147483647) / 2147483647); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; }
const planks = () => tex(1024, (g, r) => { for (let i = 0; i < 8; i++) for (let j = 0, x = -r() * 400; x < 1024; j++) { const w = 380 + r() * 300, k = 0.86 + r() * 0.24; g.fillStyle = `rgb(${150 * k},${96 * k},${58 * k})`; g.fillRect(x, i * 128, w, 128); for (let q = 0; q < 26; q++) { g.strokeStyle = `rgba(${r() < 0.6 ? '78,44,24' : '196,140,92'},${0.05 + r() * 0.13})`; g.lineWidth = 0.6 + r() * 2; const y = i * 128 + r() * 128; g.beginPath(); g.moveTo(Math.max(0, x), y); g.bezierCurveTo(x + w * 0.3, y + r() * 8 - 4, x + w * 0.6, y + r() * 8 - 4, x + w, y); g.stroke(); } g.fillStyle = 'rgba(46,26,14,0.55)'; g.fillRect(x, i * 128, 2, 128); g.fillRect(x, i * 128, w, 2); x += w; } });
const tiles = () => tex(1024, (g, r) => { g.fillStyle = '#e4e1da'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(120,114,104,${r() * 0.16})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); } g.strokeStyle = '#c4c0b8'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 1024); g.moveTo(0, i * 256); g.lineTo(1024, i * 256); g.stroke(); } });
const poster = (k) => tex(512, (g, r) => { g.fillStyle = ['#b98d58', '#e9e6df', '#dfe3e6'][k]; g.fillRect(0, 0, 512, 512); if (k === 0) { for (let i = 0; i < 4; i++) { g.fillStyle = '#eee9dc'; g.fillRect(290 + (i % 2) * 104, 90 + Math.floor(i / 2) * 176, 88, 150); } for (const [c, x, y] of [['#8fb06a', 150, 200], ['#d8a24a', 110, 270], ['#c9625a', 170, 300], ['#7d9cc0', 90, 180]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 46 + r() * 18, 40, r() * 3, 0, 7); g.fill(); } } else for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${70 + r() * 80},${80 + r() * 50},${90 + r() * 40},0.55)`; g.fillRect(56 + (i % 3) * 140, 70 + Math.floor(i / 3) * 140, 110, 90); } });   // the boards on the wall, seen in the photos from too far to read: patches only
export function* museumRoom(floor) {
  const g = new Group(), M = materials(), all = Object.values(M).filter((m) => m.emissive), add = (P, U, m) => { const q = new BufferGeometry(); q.setAttribute('position', new Float32BufferAttribute(P, 3)); q.setAttribute('uv', new Float32BufferAttribute(U, 2)); q.computeVertexNormals(); const o = new Mesh(q, m); g.add(o); return o; }, wood = lit(new MeshLambertMaterial({ map: planks(), side: DoubleSide })), ceil = lit(new MeshLambertMaterial({ map: tiles(), side: DoubleSide })), wall = M.wall, strip = M.stand; wall.side = DoubleSide; g.name = 'museum-room'; yield;
  const F = [], T = [], U = [], V = []; I.forEach((a, i) => { const b = I[(i + 1) % 8], S = SIDE[i]; F.push(CX, floor + 0.012, CZ, b[0], floor + 0.012, b[1], a[0], floor + 0.012, a[1]); T.push(CX, floor + HIGH, CZ, a[0], floor + HIGH, a[1], b[0], floor + HIGH, b[1]); U.push(CX / 1.15, CZ / 1.15, b[0] / 1.15, b[1] / 1.15, a[0] / 1.15, a[1] / 1.15); V.push(CX / 2.4, CZ / 2.4, a[0] / 2.4, a[1] / 2.4, b[0] / 2.4, b[1] / 2.4);
    const at = (s, y) => [S.x + S.u[0] * s, floor + y, S.z + S.u[1] * s], quad = (s0, s1, y0, y1, m) => add([...at(s0, y0), ...at(s1, y0), ...at(s1, y1), ...at(s0, y0), ...at(s1, y1), ...at(s0, y1)], [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], m), h = S.L / 2; if (i === 4) { quad(-h, -0.9, 0, HIGH, wall); quad(0.9, h, 0, HIGH, wall); quad(-0.9, 0.9, 2.6, HIGH, wall); } else quad(-h, h, 0, HIGH, wall);
    for (const [s0, s1] of i === 4 ? [[-h, -0.95], [0.95, h]] : [[-h, h]]) { const o = new Mesh(new BoxGeometry(s1 - s0, 0.09, 0.02), strip), p = at((s0 + s1) / 2, 1.0); o.position.set(p[0] + S.n[0] * 0.01, p[1], p[2] + S.n[1] * 0.01); o.rotation.y = S.yaw; g.add(o); } }); add(F, U, wood); add(T, V, ceil); yield;
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.hypot(i, j) < 3.3 && (i + j) % 2 === 0) { const p = new Mesh(new PlaneGeometry(1.15, 0.55).rotateX(Math.PI / 2), M.lamp); p.position.set(CX + i * 3, floor + HIGH - 0.012, CZ + j * 3); g.add(p); }
  const put = (o, s, a, d, y = 0) => { const [x, z] = world(s, a, d); o.position.set(x, floor + y, z); o.rotation.y = SIDE[s].yaw; g.add(o); return o; };
  for (const s of [0, 1, 2, 3, 6, 7]) put(wallCase(s === 3 ? 5.8 : WIDE, M, HIGH), s, 0, 0); yield;
  const quiet = (o) => { o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = false; }); return o; }; put(quiet(jars.build()), 0, 0, 0.52, SILL + 0.026); { const c = cardOn(label(jars.find), 0.4, 0.13); c.rotation.order = 'YXZ'; put(c, 0, -2.75, DEPTH - 0.14, SILL + 0.09); c.rotation.x = -0.7; all.push(c.userData.m); } yield;
  { const q = quiet(grave.build()); q.position.set(CX, floor, CZ); q.rotation.y = SIDE[0].yaw + Math.PI; g.add(q); } yield;
  for (const [s, a, f, y, tilt, w] of LIST) {
    const o = put(new Group(), s, a, DEPTH - NEAR), H = y - SILL - 0.026, base = SILL + 0.026, st = new Mesh(new BoxGeometry(w, H, 0.3), M.stand), inner = new Group(), thing = quiet(f.build()); st.position.set(0, base + H / 2, -0.06); o.add(st); inner.position.set(0, y + 0.002, -0.02); inner.rotation.x = tilt; inner.add(thing); o.add(inner);
    if (tilt > 0.4) { const r = new Mesh(new BoxGeometry(w * 0.94, 0.012, f === plate ? 0.02 : 0.36), M.stand); r.position.y = -0.008; if (f !== plate) inner.add(r); inner.position.y = y + Math.sin(tilt) * (f === game ? 0.17 : f === plate ? 0.165 : 0.1); inner.position.z = -0.1; } if (f === game) thing.position.x -= 0.09; if (f === cloth) inner.position.z = -0.12;
    if (f === eye) { thing.rotation.x = 0.95; thing.position.set(-0.14, 0.006, 0.07); const big = quiet(eye.enlarged()); big.rotation.x = 0.95; big.position.set(0.09, 0.03, -0.01); inner.add(big); }
    const c = cardOn(f.card ? museumCard(f.card) : label(f.find), f.card ? 0.3 : 0.4, f.card ? 0.135 : 0.129); c.position.set(f.card ? w / 2 + 0.2 : 0, f.card ? base + 0.09 : Math.max(base + 0.075, y - 0.1), f.card ? 0.12 : 0.115); c.rotation.x = f.card ? -0.75 : -0.32; o.add(c); all.push(c.userData.m); yield;
  }
  // pale armchairs under the boards, by the door
  const skin = lit(new MeshLambertMaterial({ color: '#d9d0bd' })); all.push(skin, wood, ceil); for (const [s, a, d] of CHAIRS) { const c = put(new Group(), s, a, d), b = (w, h, z, x, y, e, r = 0) => { const o = new Mesh(new BoxGeometry(w, h, z), skin); o.position.set(x, y, e); o.rotation.x = r; c.add(o); }; b(0.62, 0.22, 0.66, 0, 0.32, 0.05); b(0.86, 0.2, 0.74, 0, 0.12, 0); b(0.64, 0.52, 0.18, 0, 0.66, -0.3, -0.14); for (const e of [-1, 1]) b(0.15, 0.36, 0.76, e * 0.38, 0.4, 0); } [[-2, 0], [0.4, 1], [2.3, 2]].forEach(([a, k]) => { const w = k ? 0.9 : 1.7, m = lit(new MeshLambertMaterial({ map: poster(k) })), o = new Mesh(new PlaneGeometry(w, 1.05), m), q = new Mesh(new BoxGeometry(w + 0.08, 1.13, 0.03), strip); all.push(m); put(o, 5, a, 0.05, 1.85); put(q, 5, a, 0.03, 1.85); });
  g.userData.applyColors = (col, night) => { LIT.set(0.16 + 0.44 * night); M.lamp.color.set('#fffaf0'); for (const m of all) m.emissiveIntensity = m.map ? 0.22 + 0.5 * night : 0.14 + 0.26 * night; }; return g;
}
export function build() { const r = museumRoom(0); let s; do s = r.next(); while (!s.done); s.value.userData.applyColors(null, 0); s.value.position.set(-CX, 0, -CZ); const o = new Group(); o.add(s.value); return o; }
