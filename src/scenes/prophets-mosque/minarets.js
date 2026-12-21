// The ten minarets, built from stacked sections as the photos show them (day02, day09, night04, night06, min01-min04):
// - the main minaret (al-Ra'isiyya) by the Green Dome: a square shaft with blind niches and small windows, a square
//   balcony on muqarnas corbels with a merlon parapet, an octagonal shaft banded with red-brown chevrons, a round
//   balcony, a round shaft with arched openings, a second balcony, a slim top, a bulb and a gilded crescent;
// - the Bab as-Salam minaret: the same square shaft and corbelled balcony, an octagonal shaft, two round balconies,
//   a ring lit green at night and a tall green Ottoman spire;
// - the eight Saudi minarets (70 m, 1951-55; 104 m, 1985-94): a square base, an octagonal shaft with a pale zigzag
//   inlay, three corbelled balconies, an arcaded lantern stage, a green-lit ring, an egg-shaped cap and a gilded
//   spire with a crescent.
// Heights: 104 m and 70 m from OSM; the two old ones ~54 m measured from day02/day09 against the 5 m shaft.
import { BoxGeometry, CylinderGeometry, LatheGeometry, ExtrudeGeometry, Shape, Vector2, Mesh, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { finial } from './green-dome.js';
import { MINARETS } from './plan.js';

export const meta = {
  id: 'prophets-mosque/minarets', name: { fa: 'مناره‌ها', en: 'The minarets' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 7, d: 7, h: 104 }, sources: ['places/prophets-mosque/NOTES.md#minarets'], budget: { tris: 90000 },
};

const tr = (g, x, y, z, ry = 0) => { const m = new Matrix4().makeRotationY(ry); m.setPosition(x, y, z); return g.applyMatrix4(m); };
const cyl = (r0, r1, y0, y1, seg, k, rot = 0) => tag(tr(new CylinderGeometry(r1, r0, y1 - y0, seg, 1), 0, (y0 + y1) / 2, 0, rot), k);
const sq = (w, y0, y1, k) => tag(tr(new BoxGeometry(w, y1 - y0, w), 0, (y0 + y1) / 2, 0), k);

// a corbelled balcony: three stepped rings flaring out (muqarnas seen from below) and a parapet with merlon notches
function balcony(r, R, y, seg, k = K.CREAM, rot = 0, hp = 1.05) {
  const G = [], h = 0.45;
  for (let i = 0; i < 3; i++) G.push(cyl(r + (R - r) * i / 3, r + (R - r) * (i + 1) / 3, y + i * h, y + (i + 1) * h, seg, k, rot));
  G.push(cyl(R + 0.05, R + 0.05, y + 3 * h, y + 3 * h + 0.12, seg, k, rot));
  G.push(tag(tr(new CylinderGeometry(R, R, hp, seg, 1, true), 0, y + 3 * h + 0.12 + hp / 2, 0, rot), k));
  return G;
}
// small arched openings round a shaft of radius r at height y
function openings(n, r, y, w, h, k = K.GLASS, a0 = 0) {
  const G = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + i / n * Math.PI * 2, s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
    const g = new ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -0.05);
    G.push(tag(tr(g, Math.sin(a) * (r + 0.01), y, Math.cos(a) * (r + 0.01), a), k));
  }
  return G;
}
function bulb(r, y0, h, k, seg = 16) {
  const P = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14; P.push(new Vector2(Math.max(0.001, r * Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - 0.35 * t) + (t < 0.05 ? r * 0.6 * (1 - t / 0.05) : 0)), y0 + h * t)); }
  return tag(new LatheGeometry(P, seg), k);
}

function raisiyya() {
  const G = [], w = 5.0;
  G.push(sq(w, 0, 26, K.CREAM));
  // blind niches and small windows on each face of the shaft (day09)
  for (let f = 0; f < 4; f++) for (const y of [15.5, 19.5, 23]) G.push(...openings(1, w / 2, y, 0.5, 1.2, K.GLASS, f * Math.PI / 2));
  for (let f = 0; f < 4; f++) { const g = tag(tr(new BoxGeometry(2.6, 6.5, 0.12), 0, 19.5, w / 2 + 0.02, f * Math.PI / 2), K.CREAM); G.push(g); }
  G.push(...balcony(w / 2 * 1.41, 3.25 * 1.41, 26, 4, K.CREAM, Math.PI / 4, 1.2));
  G.push(cyl(1.95, 1.95, 28.8, 35.4, 8, K.CHEVRON, Math.PI / 8));
  G.push(...balcony(1.95, 2.55, 35.4, 16));
  G.push(cyl(1.55, 1.55, 37.9, 44.0, 16, K.CREAM), ...openings(8, 1.55, 39.2, 0.55, 2.6));
  G.push(...balcony(1.55, 2.15, 44.0, 16, K.CREAM, 0, 0.9));
  G.push(cyl(1.15, 1.15, 46.3, 49.2, 12, K.CREAM), ...openings(6, 1.15, 46.9, 0.42, 1.5));
  G.push(bulb(1.35, 49.2, 2.9, K.CREAM));
  G.push(tr(finial(2.2), 0, 51.9, 0));
  return mergeGeometries(G);
}

function salam() {
  const G = [], w = 4.6;
  G.push(sq(w, 0, 27, K.CREAM));
  for (let f = 0; f < 4; f++) for (const y of [16, 20.5, 24]) G.push(...openings(1, w / 2, y, 0.48, 1.15, K.GLASS, f * Math.PI / 2));
  G.push(...balcony(w / 2 * 1.41, 3.0 * 1.41, 27, 4, K.CREAM, Math.PI / 4, 1.2));
  G.push(cyl(1.85, 1.85, 29.8, 36.0, 8, K.CREAM, Math.PI / 8), ...openings(8, 1.8, 31.5, 0.45, 1.6, K.GLASS, Math.PI / 8));
  G.push(...balcony(1.85, 2.45, 36.0, 16));
  G.push(cyl(1.5, 1.5, 38.5, 41.0, 16, K.CREAM), ...openings(8, 1.5, 38.9, 0.5, 1.7));
  G.push(...balcony(1.5, 2.0, 41.0, 16, K.CREAM, 0, 0.8));
  G.push(cyl(1.38, 1.38, 43.2, 44.6, 16, K.GREENLIT));
  G.push(cyl(1.55, 0.06, 44.6, 52.6, 16, K.SPIRE));
  G.push(tr(finial(1.6), 0, 52.4, 0));
  return mergeGeometries(G);
}

// the Saudi minaret at 104 m; the 70 m pair are the same drawing scaled (they match in the photos)
function saudi() {
  const G = [], w = 6.8;
  G.push(sq(w, 0, 22, K.CREAM));
  for (let f = 0; f < 4; f++) G.push(...openings(1, w / 2, 16, 1.2, 3.2, K.GLASS, f * Math.PI / 2));
  G.push(cyl(3.1, 2.95, 22, 24, 8, K.CREAM, Math.PI / 8));
  G.push(cyl(2.9, 2.75, 24, 54, 8, K.STRIPE, Math.PI / 8));
  G.push(...balcony(2.75, 3.6, 54, 16));
  G.push(cyl(2.4, 2.35, 57.5, 74, 8, K.CREAM, Math.PI / 8), ...openings(8, 2.3, 66, 0.6, 2.4, K.GLASS, Math.PI / 8));
  G.push(...balcony(2.35, 3.1, 74, 16));
  G.push(cyl(2.0, 2.0, 77.5, 85.5, 16, K.CREAM), ...openings(8, 2.0, 78.6, 0.9, 5.0));
  G.push(...balcony(2.0, 2.6, 85.5, 16, K.CREAM, 0, 0.9));
  G.push(cyl(1.55, 1.5, 88.3, 92.2, 16, K.GREENLIT));
  G.push(bulb(1.85, 92.2, 6.0, K.CREAM, 20));
  G.push(cyl(0.18, 0.06, 98.1, 99.4, 8, K.GOLD));
  G.push(tr(finial(4.6), 0, 99.4, 0));
  return mergeGeometries(G);
}

export function minarets(mat) {
  const geo = { raisiyya: raisiyya(), salam: salam(), saudi: saudi() }, out = [];
  for (const m of MINARETS) {
    const mesh = new Mesh(geo[m.kind], mat);
    const s = m.kind === 'saudi' ? m.h / 104 : 1;
    mesh.scale.setScalar(s); mesh.position.set(m.x, 0, m.z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    out.push(mesh);
  }
  return out;
}

// alone: the three kinds side by side
import { Group } from 'three';
import { partU, partRoot } from './surface.js';
export function build() {
  const U = partU(), g = new Group();
  [raisiyya(), salam(), saudi()].forEach((geo, i) => { const m = new Mesh(geo, U.mat); m.position.x = i * 14; m.castShadow = true; g.add(m); });
  return partRoot(U, g);
}
