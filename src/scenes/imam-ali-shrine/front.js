// The gold iwan and the gold front between the minarets (p01, a13, a07, n13, e07, e12): a mass of gilded plates 20 m
// wide standing 4.9 m before the shrine, its sides 12.2 m high and its middle 13.6 m raised to 15.6 m under a broad
// eave with a gilded, black-painted soffit; the iwan in it 8.20 m wide and 13.7 m high (the shrine's own figures), its
// arch edged by a twisted gold cable; a hood of nine tiers of gilded muqarnas; across the whole front, at 6.4 m, a
// band of blue enamel cartouches (their verses are not confirmed: plain); in the back wall the doorway into the
// eastern riwaq under a pointed tympanum; on either side of the arch gilded blind panels, latticed windows and doors.
// Built in the front's own frame (x along the front toward north, the face at z = 0, the iwan running back into -z)
// and turned onto the shrine's east face. The minarets are minaret.js, the tiled wings beyond them block.js.
import { Group, Mesh, MeshStandardMaterial, Color, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, TubeGeometry, CatmullRomCurve3, Vector3, SphereGeometry, InstancedMesh, Object3D, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FRONT, IWAN, PLATFORM, MINARET, RIWAQ } from './plan.js';
import { shared, burnish } from './context.js';
import { faceGeometry, boxGeometry, ribbon, doorPts } from './arcade.js';
import { archPts, rectPts, nicheGeometry } from '../../lib/shrine/arch.js';
import * as hoodPart from './hood.js';
import * as minaret from './minaret.js';
import { chandelier } from './chandelier.js';
import { wallGlass, indoor } from './riwaq.js';
import { goldRelief, enamels } from './gold-relief.js';
import { goldMaterial } from '../../lib/shrine/gold.js';
import { shamsaPts } from '../../lib/shrine/ornament.js';

export const meta = {
  id: 'imam-ali-shrine/front', name: { fa: 'ایوان طلا و نمای شرقی', en: 'The gold iwan and the east front' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 6.5, d: 28.5, h: 29.7 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-gold-iwan', 'src/scenes/imam-ali-shrine/PLAN.md#minarets', 'reference photos p01, a13, a07, n13, e07, e12 (SOURCES.md)'],
  budget: { tris: 130000 },
};

const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 8; return t; };
// the eave's underside: gilded boards parted by black strips, each with a black scroll medallion (a13)
const soffitTex = () => canvas(512, 832, (g, W, H) => {
  const K = '#15100a', G = '#c2922c', cx = W / 2, cy = H / 2; g.fillStyle = G; g.fillRect(0, 0, W, H); g.fillStyle = K; g.fillRect(0, 0, 20, H); g.fillRect(W - 20, 0, 20, H);
  // drawn once for a quarter and mirrored: the open cartouche of three swelling lobes with small cusps, a leaf at each tip; within it
  // a small ring of scrolls with a palmette above and below and an oval bead in the middle (a13)
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = K; const P = (l) => { const p = new Path2D(l); return p; };
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { g.save(); g.translate(cx, cy); g.scale(sx, sy);
    g.lineWidth = 9; g.stroke(P('M186 0 C186 38 168 62 138 72 L152 82 C160 104 162 150 146 176 C136 192 124 200 108 202 L112 214 C100 240 26 252 0 318'));
    g.lineWidth = 8; g.stroke(P('M0 78 C34 74 78 66 88 34 C92 20 90 8 88 0')); g.stroke(P('M0 128 C10 108 44 104 40 86 C38 76 24 78 22 88'));
    g.fillStyle = K; g.fill(P('M0 386 C10 366 22 356 20 342 C32 352 46 342 40 328 C32 320 18 328 0 314 Z')); g.fill(P('M0 212 C8 194 22 186 20 170 C30 174 42 162 40 148 C26 152 12 150 0 124 Z')); g.fill(P('M84 0 L104 0 C106 10 100 18 92 20 C86 14 84 8 84 0 Z')); g.fill(P('M30 60 C44 58 66 50 68 30 C58 34 44 34 42 18 C34 34 40 46 30 60 Z')); g.fill(P('M0 100 C10 92 18 88 16 80 L0 84 Z'));
    g.restore(); }
  g.lineWidth = 11; g.beginPath(); g.ellipse(cx, cy, 17, 34, 0, 0, 7); g.stroke();
});

export function build(ctx) {
  const { M, U, S } = shared(ctx);
  const root = new Group(); root.name = 'front';
  const g = new Group(); g.rotation.y = Math.PI / 2; g.position.set(FRONT.x, 0, 0); root.add(g);
  const D = FRONT.x - FRONT.back, DW = FRONT.x - 17.8, y0 = PLATFORM.h, hw = IWAN.w / 2, sp = IWAN.spring, ap = IWAN.apex, G = FRONT.gold, H = FRONT.h, m = FRONT.mid, mh = FRONT.midH;
  const gold = [], render = [], trim = [], enamel = [], band = [], soffit = [], dark = [], wood = [], doors = [], diaper = [], pot = [], leafS = [], pw = IWAN.pow;
  const metres = (k) => (x, y) => [x / k, y / k];
  const bandUv = (x, y) => [x / 3.2, (y - 6.4) / 0.95];
  // ---- the face, with the iwan and the side doors and windows cut through it
  const winAt = 8.05, sideDoor = (s) => archPts(s * winAt - 0.75, s * winAt + 0.75, y0, y0 + 2.1, y0 + 2.75, 8), win = (s, y) => archPts(s * winAt - 0.45, s * winAt + 0.45, y, y + 1.25, y + 1.85, 8);
  const holes = [archPts(-hw, hw, y0, sp, ap, 22, pw)]; for (const s of [-1, 1]) holes.push(sideDoor(s), win(s, 4.15), win(s, 8.1));
  gold.push(faceGeometry([[-G, 0], [-G, H], [-m, H], [-m, mh], [m, mh], [m, H], [G, H], [G, 0]], holes, 0));
  for (const s of [-1, 1]) {
    for (const y of [4.15, 8.1]) { dark.push(faceGeometry(win(s, y), [], -0.12, (x, v) => [(x - s * winAt + 0.45) / 0.9, (v - y) / 1.85])); trim.push(ribbon([...win(s, y), win(s, y)[0]], 0.09, 0.03)); }
    wood.push(faceGeometry(sideDoor(s), [], -0.3, metres(0.5))); trim.push(ribbon(sideDoor(s), 0.12, 0.03));
    // blind arched panels beside the arch and round the windows, plain plates inside a fine moulding, enamel in their corners (a13)
    for (const [x, w, a, b] of [[s * 5.42, 1.15, 7.65, 11.5], [s * winAt, 2.65, 7.65, 11.5], [s * 5.42, 1.15, y0 + 0.5, 6.1], [s * winAt, 2.65, y0 + 0.3, 6.1]]) {
      const P = archPts(x - w / 2, x + w / 2, a, b - w * 0.36, b - 0.12, 10, 1.7); trim.push(ribbon([...P, P[0]], 0.045, 0.035), ribbon([[x - w / 2, a], [x - w / 2, b], [x + w / 2, b], [x + w / 2, a], [x - w / 2, a]], 0.05, 0.03));
      for (const t of [-1, 1]) enamel.push(faceGeometry([[x + t * w * 0.46, b - 0.06], [x + t * w * 0.2, b - 0.06], [x + t * w * 0.46, b - w * 0.2]].sort((p, q) => t * (p[0] - q[0])), [], 0.03, metres(0.5)));
    }
    // the pilasters between them: plates embossed with a net of wavy lines (gold-relief.js)
    for (const [x, w] of [[4.62, 0.36], [6.37, 0.5], [9.68, 0.42]]) for (const [a, b] of [[y0, 6.28], [7.47, 11.6]]) { diaper.push(faceGeometry(rectPts(s * x - w / 2, s * x + w / 2, a, b), [], 0.02, metres(0.25))); for (const t of [-1, 1]) trim.push(ribbon([[s * x + t * w / 2, a], [s * x + t * w / 2, b]], 0.035, 0.035)); }
    { const a = s * 4.45, b = s * 6.6; trim.push(ribbon([[a, 11.8], [a, mh - 0.7], [b, mh - 0.7], [b, 11.8], [a, 11.8]], 0.05, 0.03)); }   // a plain framed panel over them (a13)
    medallion(enamel, trim, s * winAt, 10.72, 0.5, 0.05); medallion(enamel, trim, s * winAt, 3.6, 0.0, 0.05);
    band.push(faceGeometry(rectPts(s < 0 ? -G : hw + 0.3, s < 0 ? -hw - 0.3 : G, 6.4, 7.35), [], 0.05, bandUv));
    // the sides of the mass, back to the wall, and the raised middle's
    gold.push(faceGeometry(rectPts(0, DW, 0, H), []).rotateY(s * Math.PI / 2).translate(s * G, 0, s > 0 ? 0 : -DW)); render.push(faceGeometry(rectPts(0, DW, H, mh), []).rotateY(s * Math.PI / 2).translate(s * m, 0, s > 0 ? 0 : -DW));
  }
  for (const [a, b] of [[7.35, 7.45], [6.3, 6.4]]) for (const s of [-1, 1]) trim.push(boxGeometry(s < 0 ? -G : hw + 0.3, s < 0 ? -hw - 0.3 : G, a, b, 0, 0.1));
  render.push(faceGeometry(rectPts(-m, m, H - 0.5, mh), [], -DW, null, true));
  // ---- the eaves: the wide one over the middle, two lower ones at the sides, pierced crests along their edges
  const eave = (a, b, y, out, h, side) => {
    soffit.push(boxGeometry(a, b, y, y + 0.02, 0, out)); const f = soffit[soffit.length - 1], uv = f.attributes.uv, p = f.attributes.position; for (let i = 0; i < uv.count; i++) side ? uv.setXY(i, p.getZ(i) / out, (p.getX(i) - a) / (b - a)) : uv.setXY(i, (p.getX(i) - a) / (b - a) * 12, p.getZ(i) / out);   // twelve boards over the middle, one long cartouche at each side (a13)
    trim.push(boxGeometry(a - 0.04, b + 0.04, y, y + h, out - 0.05, out + 0.03), boxGeometry(a - 0.04, a + 0.04, y, y + h, 0, out), boxGeometry(b - 0.04, b + 0.04, y, y + h, 0, out), boxGeometry(a, b, y + 0.03, y + 0.08, -0.2, out));
    const n = Math.round((b - a) / 0.17), k = Math.round(out / 0.17);
    for (const t of [0, Math.PI]) { for (let i = 0; i < n; i++) trim.push(leaf().rotateY(t).translate(a + (i + 0.5) * (b - a) / n, y + h, out)); for (const x of [a, b]) for (let i = 0; i < k; i++) trim.push(leaf().rotateY(t + Math.PI / 2).translate(x, y + h, (i + 0.5) * out / k)); }
  };
  eave(-m - 0.2, m + 0.2, mh - 0.55, 1.7, 0.4); eave(-G + 0.1, -m - 0.25, H - 0.5, 1.2, 0.35, true); eave(m + 0.25, G - 0.1, H - 0.5, 1.2, 0.35, true);
  // the eave runs on down either side of the raised middle to the lower ones (a13): an upright board standing out from the wall, a
  // long cartouche on each face, an edge moulding and the same crest along it
  for (const s of [-1, 1]) { const x = s * (m + 0.22), a = H - 0.5, b = mh - 0.53, out = 1.35;
    for (const t of [-1, 1]) { const q = faceGeometry(rectPts(0, out, a, b), [], 0, (u, v) => [u / out, (v - a) / (b - a)]); soffit.push(q.rotateY(t * Math.PI / 2).translate(x + t * 0.036, 0, t > 0 ? out : 0)); }
    trim.push(boxGeometry(x - 0.07, x + 0.07, a, b, out - 0.02, out + 0.05), boxGeometry(x - 0.034, x + 0.034, a, b, 0, out));
    const n = Math.round((b - a) / 0.17); for (const t of [0, Math.PI]) for (let i = 0; i < n; i++) trim.push(leaf().rotateY(t).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(x, a + (i + 0.5) * (b - a) / n, out + 0.05)); }
  // ---- the iwan: gilded side walls and back wall, the enamel band running on round it, the doorway and tympanum
  const back = rectPts(-1.25, 1.25, y0, y0 + 3.0), tym = archPts(-1.75, 1.75, y0, 5.0, 6.2, 12, 1.8);
  for (const s of [-1, 1]) {
    gold.push(faceGeometry(rectPts(-D, 0, y0, sp + 0.4), []).rotateY(-s * Math.PI / 2).translate(s * hw, 0, 0).applyMatrix4(flipZ(s, D)));
    band.push(faceGeometry(rectPts(-D, 0, 6.4, 7.35), [], 0, bandUv).rotateY(-s * Math.PI / 2).translate(s * (hw - 0.04), 0, 0).applyMatrix4(flipZ(s, D)));
  }
  gold.push(faceGeometry(rectPts(-hw, hw, y0, sp), [back], -D)); band.push(faceGeometry(rectPts(-hw, hw, 6.4, 7.35), [], -D + 0.04, bandUv));
  // the doorway under its pointed tympanum: worked gold above the lintel, enamel in a cartouche (d14, the 2023 cover of a08)
  const tz = -D + 0.05; pot.push(faceGeometry(archPts(-0.62, 0.62, 7.6, 9.1, 9.75, 10, 1.7), [], tz + 0.18, (x, y) => [(x + 0.62) / 1.24, (y - 7.6) / 2.15]));
  diaper.push(faceGeometry([[-1.75, y0 + 3.12], ...tym.slice(1, -1), [1.75, y0 + 3.12]], [], tz, metres(0.25)));
  { const c = shamsaPts(0, 5.05, 0.95, 0.42, 6); enamel.push(faceGeometry([...c].reverse(), [], tz + 0.03, metres(0.5))); trim.push(ribbon([...c, c[0]], 0.05, tz + 0.05)); }
  trim.push(ribbon(tym, 0.16, tz + 0.04), boxGeometry(-1.75, 1.75, y0 + 3.0, y0 + 3.14, -D, -D + 0.12)); for (const s of [-1, 1]) trim.push(boxGeometry(s * 1.32 - 0.08, s * 1.32 + 0.08, y0, y0 + 3.05, -D, -D + 0.1));
  // the niche of the vase of gold flowers (TM p.91; a13): a tall framed panel, leaf-work in its corners, a plain pointed moulding, a
  // border of fine leaf-work, the vase within
  { const A = archPts(-0.62, 0.62, 7.6, 9.1, 9.75, 10, 1.7), B = archPts(-0.86, 0.86, 7.45, 9.15, 9.98, 12, 1.7), R = [[-1, 7.45], [-1, 10.1], [1, 10.1], [1, 7.45], [-1, 7.45]];
    trim.push(ribbon([...A, A[0]], 0.05, tz + 0.2), ribbon(B, 0.09, tz + 0.19), ribbon(R, 0.08, tz + 0.2)); leafS.push(faceGeometry(B, [A], tz + 0.16, metres(0.3)), faceGeometry(rectPts(-1, 1, 7.45, 10.1), [B], tz + 0.15, metres(0.7)));
    for (const t of [-1, 1]) trim.push(boxGeometry(t * 1.0 - 0.04, t * 1.0 + 0.04, 7.45, 10.14, tz - 0.02, tz + 0.2)); trim.push(boxGeometry(-1.08, 1.08, 7.39, 7.46, tz - 0.02, tz + 0.24)); }
  for (const s of [-1, 1]) { for (const [x, y, r] of [[2.7, 5.3, 0.3], [2.7, 3.2, 0.3]]) medallion(enamel, trim, s * x, y, r, tz); diaper.push(faceGeometry(rectPts(s * 3.95 - 0.12, s * 3.95 + 0.12, y0, 7.4), [], tz, metres(0.25))); }
  // the strip of worked gold under the eave (its writing cannot be read on any photo: plain leaf-work) with a fillet above and
  // below, and the hollow moulding with a row of small crests that carries the eave (a13)
  for (const [a, b, y] of [[-m + 0.15, m - 0.15, mh - 1.42], [-G + 0.1, -m - 0.1, H - 1.02], [m + 0.1, G - 0.1, H - 1.02]]) { const h = a < -m || b > m ? 0.34 : 0.56; leafS.push(faceGeometry(rectPts(a, b, y, y + h), [], 0.03, metres(0.56))); trim.push(boxGeometry(a, b, y - 0.05, y, 0, 0.06), boxGeometry(a, b, y + h, y + h + 0.05, 0, 0.06)); for (let i = 0; i < 4; i++) trim.push(boxGeometry(a, b, y + h + 0.07 + i * 0.05, y + h + 0.12 + i * 0.05, 0, 0.05 + 0.05 * i * i / 2)); }
  { const net2 = (a, b, y0, y1) => diaper.push(faceGeometry(rectPts(a, b, y0, y1), [], 0.02, metres(0.25))); net2(-m + 0.15, m - 0.15, 14.0 + 0.02, 14.14); for (const s of [-1, 1]) net2(Math.min(s * 4.3, s * 6.7), Math.max(s * 4.3, s * 6.7), 11.62, 11.78); }
  g.add(hoodPart.build(ctx));   // nine tiers of hollow cells (hood.js)
  // the twisted cable along the arch
  const cable = archPts(-hw - 0.12, hw + 0.12, y0, sp, ap + 0.14, 24, pw).map(([x, y]) => new Vector3(x, y, 0.1)), curve = new CatmullRomCurve3(cable, false, 'catmullrom', 0.02), tube = new TubeGeometry(curve, 1520, 0.085, 7, false);
  { const p = tube.attributes.position, n = tube.attributes.normal; for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 8), k = i % 8, w = 0.045 * (Math.abs(Math.sin(ring * 0.3927 + k / 7 * Math.PI)) - 0.6); p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w); } tube.computeVertexNormals(); }
  const cab = new Mesh(tube, M.goldRope); cab.name = 'cable'; cab.userData.noCollide = true; g.add(cab);
  // ---- the way in: the doors stand open in the thickness of the wall, the passage lined with mirror work
  const len = FRONT.back - RIWAQ.x1, pass = new Mesh(nicheGeometry({ w: 2.8, y0: 0, spring: y0 + 4.4 - 2.8 * 0.42, apex: y0 + 4.4, d: len + 0.02, back: false }).translate(0, 0, -D), indoor(wallGlass(S, M))); g.add(pass);
  for (const s of [-1, 1]) doors.push(boxGeometry(s * 1.2 - 0.04, s * 1.2 + 0.04, y0, y0 + 2.95, -D - 1.25, -D - 0.06));
  const floor = new Mesh(boxGeometry(-hw, hw, 0, y0 + 0.004, -D - (len - 2.25), 0), M.greenStone); floor.receiveShadow = true; floor.name = 'iwan-floor'; floor.userData.noCollide = true; g.add(floor);
  const stripM = new MeshBasicMaterial({ color: '#dedbd0', toneMapped: false });
  // ---- meshes
  const strip = (list) => mergeGeometries(list.map((x) => { for (const a of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(a)) x.deleteAttribute(a); return x.index ? x.toNonIndexed() : x; }));
  const add = (list, mat, name, cast = false) => { const q = new Mesh(strip(list), mat); q.name = name; q.castShadow = cast; q.receiveShadow = true; g.add(q); return q; };
  const stx = soffitTex(), Q = goldRelief(S), E = enamels();
  const soffitM = new MeshStandardMaterial({ map: stx, roughness: 0.4, metalness: 0.3, emissive: '#ffdf9c', emissiveMap: stx, emissiveIntensity: 0.15 });
  // the front's sheets (a13): thin, regular, nearly flat, satin, so the wall lies calm and pale with hair-thin joints
  const wall = goldMaterial(S, null, { world: 1, sheets: { w: 0.42, h: 0.28, tilt: 0.004, pillow: 0.004, tone: 0.03, joint: 0.002, seam: 0.18 }, color: 0xffcf7e, rough: 0.3, env: 1.05, flood: 1.05, envNight: 0.9, sheen: 1.0, pools: 4.2, floodY: new Vector3(1, 15, 0.5), upMin: 0.28, fade: 0.8, key: 'wall' }); wall.shadowSide = DoubleSide; farGold(wall); burnish(wall, { k: 0.92, deep: 1.6, gain: 0.8, night: 0.35, pale: 'gPale' });
  const face = add(gold, wall, 'gold', true), renderM = new MeshStandardMaterial({ color: '#a8916b', roughness: 0.95, shadowSide: DoubleSide, emissive: '#7a6040', emissiveIntensity: 0 }); add(render, renderM, 'render', true);   // ochre render on the sides and back of the raised middle (a14)
  add(trim, M.goldTrim, 'trim'); add(enamel, E.scroll, 'enamel'); add(band, E.band, 'band'); add(soffit, soffitM, 'soffit', true);
  add(diaper, Q.diaper, 'diaper'); add(pot, Q.pot, 'vase'); add(leafS, Q.leaf, 'eave-strip'); add(dark, E.lattice, 'windows'); add(wood, Q.leaf, 'side-doors');
  { const d = add(doors, Q.leaf, 'doors'), uv = d.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.6, uv.getY(i) / 0.6); }
  const roof = new Mesh(mergeGeometries([boxGeometry(-m, m, mh - 0.2, mh, -DW, 0), boxGeometry(-G, -m, H - 0.2, H, -DW, 0), boxGeometry(m, G, H - 0.2, H, -DW, 0)]), M.roof); roof.castShadow = true; g.add(roof);
  // the masonry behind the plates: it stops the light, and is what one would meet behind them
  const core = [boxGeometry(-m + 0.05, m - 0.05, 13.95, mh - 0.25, -DW + 0.05, -0.1), boxGeometry(-hw - 0.05, hw + 0.05, 5.6, 13.9, -D - len + 0.05, -D - 0.4)];
  for (const s of [-1, 1]) core.push(boxGeometry(s < 0 ? -G + 0.05 : hw + 0.06, s < 0 ? -hw - 0.06 : G - 0.05, 0, H - 0.25, -DW + 0.05, -0.4), boxGeometry(s < 0 ? -hw - 0.05 : 1.45, s < 0 ? -1.45 : hw + 0.05, 0, 5.6, -D - len + 0.05, -D - 0.05));
  const mass = new Mesh(mergeGeometries(core), M.brick); mass.name = 'core'; mass.castShadow = true; g.add(mass);
  // the chandelier of the iwan (e12) and the string of lamps between the minarets (a01, n13)
  const drops = [], d = new Object3D(); { const c = chandelier(M, 'small', 2.2); c.position.set(0, 12.75, -D * 0.27); c.scale.set(1.05, 1.0, 1.05);   // it hangs near the mouth, before the first tiers (e12)
    g.add(c); }
  { const tube = []; for (const t of [-1, 1]) tube.push(boxGeometry(t * 8.45 - 1.1, t * 8.45 + 1.1, H - 0.6, H - 0.55, 1.0, 1.06)); const m = new Mesh(mergeGeometries(tube), stripM); m.userData.noCollide = true; g.add(m); }   // the light strips under the lower eaves (a13)
  const S0 = drops.length; for (let i = 1; i < 60; i++) { const t = i / 60 * 2 - 1; drops.push([t * MINARET.z, MINARET.flange - 1.6 * (1 - t * t), 0]); }
  const lampM = new MeshBasicMaterial({ color: '#e8e4d8', toneMapped: false }), L = new InstancedMesh(new SphereGeometry(0.07, 6, 4), lampM, drops.length); drops.forEach((p, i) => { d.position.set(...p); d.updateMatrix(); L.setMatrixAt(i, d.matrix); }); L.frustumCulled = false; L.userData.noCollide = true; g.add(L); void S0;
  const mins = [-1, 1].map((s) => { const q = minaret.build(ctx, s > 0 ? 1 : 0); q.position.set(s * MINARET.z, 0, MINARET.x - FRONT.x); g.add(q); return q; });
  root.userData.floors = [floor];
  const c0 = new Color('#d8d6cc'), c1 = new Color('#fff3d2');
  root.userData.applyColors = (...a) => { const k = U.uLamp.value; lampM.color.copy(c0).lerp(c1, k).multiplyScalar(1 + k); stripM.color.copy(lampM.color); for (const e of Object.values(E)) e.emissiveIntensity = (e === E.band ? 0.2 : 0.08) + 0.3 * k; renderM.emissiveIntensity = 0.3 * k; soffitM.emissiveIntensity = 0.24 + 0.12 * k; for (const q of mins) q.userData.applyColors(...a); };
  void face;
  return root;
}

// The wall seen from across the court (a13, a02): the thin sheets, too fine to tell apart from there, still catch the sky each
// in its own way. So with distance each sheet leans a little more, most of them up to the pale sky, its joints darken, long soft
// waves run over the plates, and the gold goes deep amber in the folds: beside the pilasters, under the eaves and the band, and
// inside the iwan. Near by almost nothing of it is left.
function farGold(mat) {
  const f = (v) => v.toFixed(2), was = mat.onBeforeCompile, key = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'float gSky = 0.0, gPale = 0.0;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gSky * vec3(0.26, 0.30, 0.30);').replace('#include <color_fragment>', `#include <color_fragment>
    { float fd = mix(0.15, 1.0, smoothstep(24.0, 42.0, length(vViewPosition))) * (1.0 - 0.5 * uLamp), az = abs(vWp.z), up2 = smoothstep(-0.05, 0.4, normalize(vWp - cameraPosition).y);   // looked up at, a sheet mirrors the open sky, however near one stands
      vec2 q = gUv / vec2(0.42, 0.28), c = floor(q), e = min(fract(q), 1.0 - fract(q)) * vec2(0.42, 0.28), px = fwidth(gUv);
      vec3 rn = fract(sin(vec3(dot(c, vec2(12.99, 78.23)), dot(c, vec2(39.35, 11.13)), dot(c, vec2(73.1, 27.9)))) * 43758.55);
      // the joints: thin, the upright ones fainter, each course and each sheet showing its own more or less
      vec2 jc = floor(q + 0.5), jr = fract(sin(vec2(dot(vec2(jc.x, c.y), vec2(41.3, 17.7)), dot(vec2(floor(c.x / 3.0), jc.y), vec2(27.1, 61.9)))) * 43758.55);
      float jl = max((1.0 - smoothstep(0.002, 0.002 + px.x, e.x)) * 0.45 * jr.x, (1.0 - smoothstep(0.002, 0.002 + px.y, e.y)) * (0.25 + 0.75 * jr.y));
      vec2 wv = gUv;   // the reflection runs on from sheet to sheet, only broken a hair at the joints (a13)
      float wave = 0.5 + 0.25 * sin(wv.x * 1.3 + 1.7 * sin(wv.y * 0.55)) + 0.25 * sin(wv.y * 1.9 + 1.3 * sin(wv.x * 0.8));
      float inside = max(1.0 - smoothstep(${f(FRONT.x - 0.6)}, ${f(FRONT.x - 0.1)}, vWp.x), step(abs(vWn.x), 0.5) * step(az, 5.0)), top = az < ${f(FRONT.mid)} ? ${f(FRONT.midH - 0.55)} : ${f(FRONT.h - 0.5)};
      float fold = max(max(exp(-abs(az - 4.62) * 3.0), exp(-abs(az - 6.37) * 3.0)), exp(-abs(az - 9.68) * 3.0));
      fold = max(fold, max(exp(-max(top - vWp.y, 0.0) * 0.9), vWp.y < 6.4 ? exp(-(6.4 - vWp.y) * 1.6) : 0.0));
      fold = max(fold * (1.0 - inside), inside * 0.75);
      float pale = clamp((1.0 - fold) * (0.4 + 0.6 * wave) * mix(0.4, 1.0, smoothstep(2.0, 11.0, vWp.y)) + 0.025 * (rn.x - 0.5), 0.0, 1.0);
      diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.52, 0.33, 0.12), vec3(0.95, 1.2, 1.9), pale) * (0.985 + 0.03 * rn.y) * (1.0 - 0.17 * jl), fd); gSky = fd * pale * pale * (1.0 - uLamp) * (0.2 + 0.8 * step(0.5, abs(vWn.x))); gPale = up2 * (0.25 + 0.75 * step(0.5, abs(vWn.x))) * (1.0 - inside) * smoothstep(0.15, 0.7, pale + 0.035 * (rn.z - 0.5)) * (1.0 - uLamp) * (0.92 - 0.35 * jl);
      // night: the floodlights at the foot of the piers and under the eaves throw pools; the gold between them stays dark (n02, a08)
      float up = max(vWp.y - 1.0, 0.0), pool = 1.7 * exp(-(az - 8.0) * (az - 8.0) * 0.9) * exp(-up * 0.3) + 1.5 * exp(-(az - 5.5) * (az - 5.5) * 1.6) * exp(-up * 0.2) + 0.9 * exp(-max(top - vWp.y, 0.0) * 0.55) * (0.55 + 0.45 * cos(az * 2.1));
      diffuseColor.rgb *= mix(1.0, 0.24 + mix(pool, 0.45 * exp(-abs(vWp.y - 9.0) * 0.25), inside), uLamp);
      gTilt.y += fd * (0.10 * pale + 0.008 * (rn.z - 0.5)); gTilt.z += fd * 0.008 * (rn.x - 0.5); }`); };
  mat.customProgramCacheKey = () => key.call(mat) + '-far11';
}

// one leaf of the eaves' crest (a13): a small pierced pointed leaf on a stem, its foot at the origin
const leaf = () => faceGeometry([[-0.085, 0], [-0.085, 0.025], [-0.022, 0.035], [-0.03, 0.06], [-0.068, 0.095], [-0.05, 0.14], [0, 0.215], [0.05, 0.14], [0.068, 0.095], [0.03, 0.06], [0.022, 0.035], [0.085, 0.025], [0.085, 0]], [[[-0.024, 0.105], [0, 0.15], [0.024, 0.105], [0, 0.078]]], 0);

// the two side walls of the iwan are built from one drawing; the second is turned end for end so both face inward
function flipZ(s, D) { const m = new Object3D(); if (s < 0) m.position.z = -D; m.updateMatrix(); return m.matrix; }

// an enamel medallion (a13): a lobed lozenge twice as wide as high, a small finial on each of its four points, gold round it
function medallion(enamel, trim, cx, cy, r, z) {
  if (!r) return; const put = (x, y, rx, ry, n) => { const c = shamsaPts(x, y, rx, ry, n, 0.2); enamel.push(faceGeometry([...c].reverse(), [], z, (u, v) => [u / 0.5, v / 0.5])); trim.push(ribbon([...c, c[0]], 0.03, z + 0.012)); };
  put(cx, cy, r * 1.15, r * 0.62, 6); for (const [dx, dy] of [[1.75, 0], [-1.75, 0], [0, 1.15], [0, -1.15]]) put(cx + dx * r, cy + dy * r, r * 0.26, r * 0.3, 4);
}
