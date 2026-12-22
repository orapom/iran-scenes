// The gold domes of the two shrines, each from its own sizes in plan.js, and the low white domes on the roof of the
// Husayn shrine's court. True centres and heights; the curve is read by eye from photos. The
// band is plain: its verses are not confirmed.
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, SphereGeometry, SplineCurve, Vector2 } from 'three';
import { materials } from './mats.js';
import { metres } from './tiles.js';
import { platesMaterial } from './plates.js';
import { abbasMaterials } from './abbas-tiles.js';
import { frontMaterials } from './front-tiles.js';
import { onNight } from './night.js';
import { cloth, husaynFlag } from './flag.js';
import { ABBAS_DOME, FINIAL, HUSAYN, HUSAYN_DOME } from './plan.js';

export const meta = {
  id: 'bayn-al-haramayn/dome', name: { fa: 'گنبدهای طلایی دو حرم', en: 'The gold domes of the two shrines' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 383, d: 107, h: 34.2 }, sources: ['plan.js'], budget: { tris: 40000 },
};

// the small lamp at the tip of each finial (p03, p04), and the green light in the galleries
const LAMPS = {};
export function lampMaterial(key = 'tip', day = '#caa04a', night = '#ffb060', gain = 3) { if (!LAMPS[key]) { const m = LAMPS[key] = new MeshBasicMaterial({ color: day }), a = new Color(day), b = new Color(night).multiplyScalar(gain); onNight('lamp-' + key, (k) => m.color.copy(a).lerp(b, k)); } return LAMPS[key]; }

// the profile: a straight drum, a slight swell above the springing, then a curve to the point
export function profile(D) {
  if (D.curve) {      // measured radii, smoothed
    const C = new SplineCurve(D.curve.map(([d, r]) => new Vector2(r, D.top - d)).reverse()).getPoints(64); C[C.length - 1].x = 0.02;
    return [new Vector2(D.r * D.drumR, D.spring - 0.1), new Vector2(D.r * D.drumR + 0.08, D.spring - 0.1), ...C];
  }
  const P = [], H = D.top - D.spring, r = D.r * D.drumR; P.push(new Vector2(r, D.tiled ? D.spring - 0.1 : D.y0 - 0.5), new Vector2(r, D.spring));
  for (let i = 1; i <= 48; i++) {
    const t = i / 48, up = t < D.bulgeAt ? t / D.bulgeAt : 1, s = Math.max(0, (t - D.bulgeAt) / (1 - D.bulgeAt));
    const swell = r + (D.r * D.bulge - r) * Math.sin(up * Math.PI / 2);
    P.push(new Vector2(Math.max(0.02, swell * (1 - s ** D.power) ** D.tip), D.spring + t * H));
  }
  return P;
}

// the dome's skin as it is laid: level courses about 0.29 m high (50 on the Husayn dome, NOTES.md), each a ring of whole plates standing a hair out over the
// one below; uv: plates round, courses up. The finest plates at the tip are too small to tell apart.
export function courses(P, h = 0.29, seg = 96) {
  const at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + P[i].distanceTo(P[i - 1])); const L = at[at.length - 1], n = Math.round(L / h), pt = (s) => { let i = 1; while (i < P.length - 1 && at[i] < s) i++; return P[i - 1].clone().lerp(P[i], Math.min(1, Math.max(0, (s - at[i - 1]) / (at[i] - at[i - 1] || 1)))); };
  const V = [], U = [], N = [], I = []; for (let k = 0; k < n; k++) { const a = pt(k * L / n), b = pt((k + 1) * L / n), c = Math.max(6, Math.round(2 * Math.PI * (a.x + b.x) / 2 / 0.36)), l = a.distanceTo(b) || 1, nx = (b.y - a.y) / l, ny = (a.x - b.x) / l, lip = 0.012, base = V.length / 3;
    for (let i = 0; i <= seg; i++) { const t = i / seg * 2 * Math.PI, S = Math.sin(t), C = Math.cos(t); for (const [q, o, v] of [[a, lip, 0], [b, 0, 1]]) { V.push((q.x + nx * o) * S, q.y + ny * o, (q.x + nx * o) * C); N.push(nx * S, ny, nx * C); U.push(i / seg * c, k + v); } if (i) { const e = base + i * 2; I.push(e - 2, e, e - 1, e, e + 1, e - 1); } } }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(V, 3)).setAttribute('normal', new Float32BufferAttribute(N, 3)).setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}

// the finial: a rod with three turned balls and a small urn at its foot (ho105, ho110)
export function finial(h) {
  const L = [[0.3, 0], [0.16, 0.05], [0.09, 0.1]]; for (const [y, r] of [[0.2, 0.24], [0.38, 0.19], [0.53, 0.14]]) for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + Math.PI * i / 8; L.push([Math.max(0.05, Math.cos(a) * r), y + Math.sin(a) * r / h]); }
  L.push([0.035, 0.66], [0.02, 0.98], [0.001, 1]); return new LatheGeometry(L.map(([r, y]) => new Vector2(r, y * h)), 16);
}

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(); g.name = 'domes';
  for (const [name, D] of [['husayn', HUSAYN_DOME], ['abbas', ABBAS_DOME]]) {
    const gold = platesMaterial(ctx, `${name}-dome`, { lamps: [[D.spring, 4.5, 1.1]], flood: 1.45 }).m, beacon = lampMaterial();
    const dome = new Mesh(courses(profile(D)), platesMaterial(ctx, `${name}-dome-courses`, { lamps: [[D.spring, 4.5, 1.1]], flood: 1.45, courses: true, dark: name === 'husayn' ? D.top - 2.7 : 0 }).m), fin = new Mesh(finial(D.finial ?? FINIAL).translate(0, D.top - 0.08, 0), gold);
    for (const m of [dome, fin]) { m.position.set(D.c[0], 0, D.c[1]); m.castShadow = m.receiveShadow = true; g.add(m); }
    if (D.tiled || D.curve) { const R = D.r * D.drumR, h = D.spring - D.y0 + 0.4, drum = new Mesh(metres(new CylinderGeometry(R, R, h, 96, 1, true), 2 * Math.PI * R, h).translate(D.c[0], D.y0 - 0.5 + h / 2, D.c[1]), M.drumTile); drum.name = `${name}-drum`; drum.castShadow = drum.receiveShadow = true; g.add(drum); }
    const band = new Mesh(metres(new CylinderGeometry(D.r * D.drumR + 0.05, D.r * D.drumR + 0.05, D.band[1] - D.band[0], 96, 1, true), 9, 1).translate(D.c[0], (D.band[0] + D.band[1]) / 2, D.c[1]), name === 'abbas' ? abbasMaterials().M.band : frontMaterials().M.minaretBand); band.name = `${name}-band`; g.add(band);
    const flag = name === 'husayn' ? husaynFlag() : new Mesh(cloth(), M.flag); flag.rotation.y = name === 'husayn' ? -2.0 : 0.9; flag.position.set(D.c[0], D.top + 1.9, D.c[1]); flag.name = `${name}-flag`; flag.castShadow = true; g.add(flag);
    const pole = new Mesh(new CylinderGeometry(0.05, 0.05, 3.6, 8).translate(D.c[0], D.top + 1.7, D.c[1]), M.gold); pole.name = `${name}-pole`; g.add(pole);
    const top = new Mesh(new SphereGeometry(0.13, 10, 8).translate(D.c[0], D.top + D.finial - 0.1, D.c[1]), beacon); top.name = `${name}-beacon`; g.add(top);
    dome.name = `${name}-dome`; fin.name = `${name}-finial`;
  }
  const low = HUSAYN.domes.filter((d) => d.colour === 'white'), im = new InstancedMesh(new SphereGeometry(1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.whiteDome, low.length), X = new Matrix4();
  low.forEach((d, i) => im.setMatrixAt(i, X.makeScale(d.r, d.top - d.y0, d.r).setPosition(d.c[0], d.y0, d.c[1])));
  im.name = 'husayn-low-domes'; im.castShadow = im.receiveShadow = true; g.add(im);
  return g;
}
