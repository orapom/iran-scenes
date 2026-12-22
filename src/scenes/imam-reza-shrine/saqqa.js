// The golden Saqqakhaneh (the water-giving pavilion) in the courtyard, to the right of the iwan as seen from the
// classic viewpoint: an octagon about 8.8 m across standing on a low marble platform; gilded columns at the eight
// corners carry pointed arches with gold spandrels; inside, a gilded water tank with its taps. Over it a deep
// entablature (gold mouldings round a dark blue frieze with a band of gold strokes) with a projecting cornice whose
// corners turn up, and a ribbed gold dome with a tall finial of stacked balls. By night it glows from the lamps
// inside it.
import {
  LatheGeometry, Vector2, Vector3, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, BufferGeometry,
  Float32BufferAttribute, Shape, ExtrudeGeometry, CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, RepeatWrapping,
  Sprite, SpriteMaterial, AdditiveBlending, SphereGeometry, Color, BoxGeometry, TubeGeometry, CatmullRomCurve3, DoubleSide, LineSegments, LineBasicMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { goldMaterial } from './gold.js';
import { GOLD_M } from './tex.js';
import { painter, rectPts, archPts, PAL } from './paint.js';
import { facadeMaterial } from './arcade.js';
import { FONTS } from './fonts.js';
import { PLAQUE } from './texts.js';
import { shared, nightHook } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/saqqakhaneh', name: { fa: 'سقاخانهٔ طلا', en: 'Golden Saqqakhaneh (water pavilion)' },
  kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 9.2, d: 9.1, h: 12.2 },
  sources: ['places/imam-reza-shrine/NOTES.md#saqqakhaneh', 'reference photos c1, c2, c5, c8 (SOURCES.md)'],
  budget: { tris: 40000 },
};

export const SAQQA = { x: 0.5, z: 32.5, R: 3.9 };   // the middle of the courtyard (OpenStreetMap, satellite)

// one face's tile panel between two gilded piers: blue tile spandrels with ochre-and-white arabesque round a pointed
// opening, a pale border, and a green plaque above the arch with its white sign (c2)
function facePanel(lp, h, archW, spring, text) {
  const p = painter(512, Math.round(512 * h / lp), lp, h, -lp / 2, 515);
  p.arabesque(rectPts(-lp / 2, lp / 2, 0, h), { border: false, bg: '#23306a', style: 1, S: 0.42 });
  const op = archPts(-archW / 2, archW / 2, 0, spring, 12, 0.16);
  p.stroke(op, PAL.pale, 0.16, 0.7); p.stroke(op, PAL.white, 0.04, 0.7);
  p.frame(rectPts(-lp / 2, lp / 2, 0, h), 0.12, { s: 0.07, noBottom: true });
  const py = h - 0.75;
  p.fill(rectPts(-0.5, 0.5, py, py + 0.38), '#1f6a46', 0.2, 0.3, 0.7);
  // the plaque's sign, white on green: «خواهران» on the face turned to the camera's left, as c2 shows it; the other
  // faces' plaques cannot be read in any photo, so they are left without words
  if (FONTS.ok && text) p.inscribe(-0.48, 0.48, py + 0.02, py + 0.36, [PLAQUE], { font: FONTS.naskh, ink: '#f2ecd6', size: 0.75, border: false, maxStretch: 1.1 });
  p.stroke(rectPts(-0.5, 0.5, py, py + 0.38), '#d9b55a', 0.035, 0.8);
  return p;
}

export function saqqakhaneh(U, env, goldTex) {
  const G = new Group(), { R } = SAQQA;
  const N = 8, a0 = Math.PI / 8;
  const corner = (k, r = R) => [Math.cos(a0 + k * Math.PI / 4) * r, Math.sin(a0 + k * Math.PI / 4) * r];
  const gold = goldMaterial(U, goldTex, env, { key: 'gold-sq', rough: 0.14, flood: 1.6, floodY: new Vector3(0.5, 8, 0.4), env: 1.2 });
  // the dome: darker and more mirror-like at night than the lit faces (c5)
  // (round 7) c2/c1: its gores read as smooth polished sheets (no plate chequer); the ribs carry the structure
  const goldDome = goldMaterial(U, null, env, { key: 'gold-sqd', color: 0xf0b452, rough: 0.2, flood: 0.55, floodY: new Vector3(6, 3, 0.4), env: 0.95, upMin: 0.4 });
  const goldSm = goldMaterial(U, null, env, { key: 'gold-sq2', rough: 0.16, flood: 1.6, floodY: new Vector3(0.5, 8, 0.4) });
  // (round 7, c2 x1130-1920, c1, c8 at ~60 px/m): the tile panel round each arch 4.0 m tall, then a gilded relief
  // zone 0.9 m, the zigzag frieze 1.0 m and the flared eaves; the arches 2.0 m wide (of a 3 m face), springing 1.9 m
  // over the plinth, apex 3.2 m; the corners gilded, with blue tile colonnettes at the arch jambs
  const PL = 0.75, TOP = PL + 4.0, UP = 0.5;   // the plinth's height; the tile panels' top; the gilded zone over them

  // the raised plinth: a grey-white stone base with a moulded top and a step all round
  const marble = new MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.35, emissive: new Color(0xb08a5a), emissiveIntensity: 0 });
  const plat = [new CylinderGeometry(R + 1.0, R + 1.05, 0.2, N, 1, false, a0 - Math.PI / 2), new CylinderGeometry(R + 0.55, R + 0.6, PL - 0.2, N, 1, false, a0 - Math.PI / 2), new CylinderGeometry(R + 0.62, R + 0.62, 0.08, N, 1, false, a0 - Math.PI / 2)];
  plat[0].translate(0, 0.1, 0); plat[1].translate(0, 0.2 + (PL - 0.2) / 2, 0); plat[2].translate(0, PL - 0.04, 0);
  const pm = new Mesh(mergeGeometries(plat.map((g) => g.toNonIndexed())), marble); pm.receiveShadow = pm.castShadow = true; G.add(pm);

  // gilded piers at the corners (square, turned to the octagon), with a base and a capital moulding
  const piers = [], cols = [];
  for (let k = 0; k < N; k++) {
    const [x, z] = corner(k, R - 0.05), ang = a0 + k * Math.PI / 4;
    // c2: slim colonnettes faced in blue tile at the corners with gilded bases and capitals, gold above the arches
    for (const [w, y0, y1] of [[0.5, PL, PL + 0.3], [0.46, PL + 2.0, TOP - 0.05], [0.56, PL + 1.88, PL + 2.0]]) {
      const g = new BoxGeometry(w, y1 - y0, w); g.rotateY(-ang + Math.PI / 4); g.translate(x, (y0 + y1) / 2, z); piers.push(g.toNonIndexed());
    }
    { const c = new CylinderGeometry(0.15, 0.15, 1.58, 10); c.translate(x, PL + 0.3 + 0.79, z); cols.push(c.toNonIndexed()); }
  }
  // the tiled face panels and a gilded moulding round each opening
  const face = Math.hypot(corner(1)[0] - corner(0)[0], corner(1)[1] - corner(0)[1]), lp = face - 0.5, ph = TOP - PL, archW = lp - 0.45, spring = 1.9;
  const P = facePanel(lp, ph, archW, spring, null), PT = facePanel(lp, ph, archW, spring, PLAQUE);
  // both faces side by side in one texture: u 0-0.5 the plain plaque, 0.5-1 the one with its sign
  const both = (a, b) => { const c = document.createElement('canvas'); c.width = a.width * 2; c.height = a.height; const g = c.getContext('2d'); g.drawImage(a, 0, 0); g.drawImage(b, a.width, 0); return c; };
  const pmap = new CanvasTexture(both(P.ca, PT.ca)); pmap.colorSpace = SRGBColorSpace; pmap.anisotropy = 8;
  const pdat = new CanvasTexture(both(P.cd, PT.cd));
  const op = archPts(-archW / 2, archW / 2, 0, spring, 12, 0.16);
  const panels = [], mould = [];
  for (let k = 0; k < N; k++) {
    const [x0, z0] = corner(k, R - 0.05), [x1, z1] = corner(k + 1, R - 0.05), ang = Math.atan2(z1 - z0, x1 - x0);
    const sh = new Shape(); sh.moveTo(-lp / 2, 0); sh.lineTo(lp / 2, 0); sh.lineTo(lp / 2, ph); sh.lineTo(-lp / 2, ph); sh.closePath();
    const hole = new Shape(); hole.moveTo(op[0][0], op[0][1]); for (let i = 1; i < op.length; i++) hole.lineTo(op[i][0], op[i][1]); hole.closePath(); sh.holes.push(hole);
    const g = new ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 1 });
    { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (1 - (p.getX(i) + lp / 2) / lp) * 0.5 + (k === 2 ? 0.5 : 0), p.getY(i) / ph); }
    g.translate(0, 0, -0.15); g.rotateY(-ang); g.translate((x0 + x1) / 2, PL, (z0 + z1) / 2);
    panels.push(g.index ? g.toNonIndexed() : g);
    const ring = op.slice(1, -1).map(([ax, ay]) => new Vector3(ax, ay, 0.17));
    const tube = new TubeGeometry(new CatmullRomCurve3(ring), 40, 0.06, 6, false); tube.rotateY(-ang); tube.translate((x0 + x1) / 2, PL, (z0 + z1) / 2); mould.push(tube.toNonIndexed());
  }
  const tileM = facadeMaterial(pmap, null, pdat, U, 'saqqa');
  tileM.side = DoubleSide; tileM.envMap = env.day;
  const tm = new Mesh(mergeGeometries(panels), tileM); tm.castShadow = tm.receiveShadow = true; G.add(tm);
  // the colonnettes' tile: a spiral of blue, white and turquoise (faience), by night lit by the lamps inside
  const colC = document.createElement('canvas'); colC.width = 64; colC.height = 256; { const g = colC.getContext('2d'); g.fillStyle = '#233070'; g.fillRect(0, 0, 64, 256); for (let y = -64; y < 320; y += 22) { g.strokeStyle = '#dfe3ea'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 40); g.stroke(); g.strokeStyle = '#3f8fa6'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y + 9); g.lineTo(64, y + 49); g.stroke(); } }
  const colT = new CanvasTexture(colC); colT.colorSpace = SRGBColorSpace; colT.wrapS = colT.wrapT = RepeatWrapping; colT.repeat.set(1, 3);
  const colM = new MeshStandardMaterial({ map: colT, roughness: 0.3, envMap: env.day, envMapIntensity: 0.6, emissive: new Color(0xffffff), emissiveMap: colT, emissiveIntensity: 0 });
  const cm = new Mesh(mergeGeometries(cols), colM); cm.castShadow = true; G.add(cm);
  // the dark tiled inside (c2: deep blue through every arch), lit warm by its lamps at night
  const inner = new CylinderGeometry(R - 0.42, R - 0.42, TOP - PL, N, 1, true, a0 - Math.PI / 2); inner.translate(0, PL + (TOP - PL) / 2, 0);
  const inT = new CanvasTexture(P.ca); inT.colorSpace = SRGBColorSpace; inT.wrapS = RepeatWrapping; inT.repeat.set(8, 1); inT.anisotropy = 4;
  // c2/c1: through the arches the far side's tiled faces and arches show, in shade
  const innerM = new MeshStandardMaterial({ map: inT, color: 0x8a9ab8, roughness: 0.4, side: 1, emissive: new Color(0x6a5030), emissiveIntensity: 0 });
  G.add(new Mesh(inner, innerM));
  const gm = new Mesh(mergeGeometries([...piers, ...mould]), gold); gm.castShadow = gm.receiveShadow = true; G.add(gm);

  // the tank inside: a gilded octagonal drum with taps
  const tank = new CylinderGeometry(1.5, 1.6, 1.2, N, 1, false, a0); tank.translate(0, PL + 0.6, 0);
  G.add(new Mesh(tank, new MeshStandardMaterial({ color: 0x6a5530, roughness: 0.35, metalness: 0.7, envMap: env.day, envMapIntensity: 0.6 })));
  const taps = [];
  for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; const c = new CylinderGeometry(0.03, 0.03, 0.22, 5); c.rotateZ(Math.PI / 2); c.rotateY(-t); c.translate(Math.cos(t) * 1.65, PL + 0.9, Math.sin(t) * 1.65); taps.push(c.toNonIndexed()); }
  G.add(new Mesh(mergeGeometries(taps), goldSm));
  const ceil = new CylinderGeometry(R - 0.2, R - 0.2, 0.05, N, 1, false, a0 - Math.PI / 2); ceil.translate(0, TOP + UP + 0.3, 0);
  const ceilM = new MeshStandardMaterial({ color: 0x6b5a32, roughness: 0.5, metalness: 0.6, emissive: new Color(0xffc070), emissiveIntensity: 0 });
  G.add(new Mesh(ceil, ceilM));

  // the entablature (c2, c5): a gold architrave and a deep frieze of embossed gold, a running zigzag of raised
  // chevrons between beaded rules (no writing on it), under a deep projecting gold cornice
  const circ = N * 2 * (R + 0.1) * Math.sin(Math.PI / N);
  const fp = painter(2048, 128, circ, 0.7, 0, 71);
  fp.fill(rectPts(0, circ, 0, 0.7), '#e2c48a', 0, 0.25, 0.4);
  const zz = (y0, y1, col, w) => { fp.a.strokeStyle = col; fp.a.lineWidth = w * fp.M; fp.a.lineJoin = 'miter'; fp.a.beginPath(); const st = 0.22; for (let x = 0, i = 0; x <= circ + st; x += st, i++) { const y = i % 2 ? y1 : y0; i ? fp.a.lineTo(fp.X(x), fp.Y(y)) : fp.a.moveTo(fp.X(x), fp.Y(y)); } fp.a.stroke(); };
  zz(0.18, 0.52, '#6e5a3a', 0.075); zz(0.18, 0.52, '#fff4d8', 0.03); zz(0.13, 0.47, '#8a7550', 0.02); zz(0.23, 0.57, '#8a7550', 0.02);
  for (const y of [0.06, 0.64]) { fp.fill(rectPts(0, circ, y - 0.025, y + 0.025), '#7a6644', 0, 0.2, 0.5); for (let x = 0.04; x < circ; x += 0.07) { fp.a.fillStyle = '#fff1d0'; fp.a.beginPath(); fp.a.arc(fp.X(x), fp.Y(y), 0.018 * fp.M, 0, 7); fp.a.fill(); } }
  const ft = new CanvasTexture(fp.ca); ft.colorSpace = SRGBColorSpace; ft.wrapS = RepeatWrapping; ft.anisotropy = 8; ft.minFilter = LinearMipmapLinearFilter;
  const frieze = new CylinderGeometry(R + 0.1, R + 0.1, 1.0, N, 1, true, a0 - Math.PI / 2); frieze.translate(0, TOP + 0.4 + UP + 0.5, 0);
  const frM = goldMaterial(U, { map: ft, normalMap: null }, env, { key: 'gold-sqfr', rough: 0.2, flood: 1.6, floodY: new Vector3(0.5, 8, 0.4) });
  G.add(new Mesh(frieze, frM));
  // (round 7) the gilded zone between the tile panels and the frieze (c2, c1): embossed gold, a row of framed
  // oblong panels with a raised lozenge in each
  { const zp = painter(2048, 128, circ, UP + 0.4, 0, 72); zp.fill(rectPts(0, circ, 0, UP + 0.4), '#e6c890', 0, 0.25, 0.4);
    const pw = circ / 16; for (let i = 0; i < 16; i++) { const x0 = i * pw; zp.stroke(rectPts(x0 + 0.08, x0 + pw - 0.08, 0.14, UP + 0.26), '#7a6440', 0.035, 0.5); zp.stroke(rectPts(x0 + 0.11, x0 + pw - 0.11, 0.17, UP + 0.23), '#fff3d6', 0.02, 0.5);
      const cx = x0 + pw / 2, cy = (UP + 0.4) / 2; zp.fill([[cx - 0.4, cy], [cx, cy + 0.25], [cx + 0.4, cy], [cx, cy - 0.25]], '#c9a868', 0, 0.25, 0.5); zp.stroke([[cx - 0.4, cy], [cx, cy + 0.25], [cx + 0.4, cy], [cx, cy - 0.25], [cx - 0.4, cy]], '#fff0cc', 0.025, 0.5); }
    const zt = new CanvasTexture(zp.ca); zt.colorSpace = SRGBColorSpace; zt.wrapS = RepeatWrapping; zt.anisotropy = 8;
    const zg = new CylinderGeometry(R + 0.06, R + 0.06, UP + 0.4, N, 1, true, a0 - Math.PI / 2); zg.translate(0, TOP + (UP + 0.4) / 2, 0);
    G.add(new Mesh(zg, goldMaterial(U, { map: zt, normalMap: null }, env, { key: 'gold-sqz', rough: 0.18, flood: 1.6, floodY: new Vector3(0.5, 8, 0.4) }))); }
  const ent = [];
  const ring = (r0, r1, y0, y1) => { const g = new CylinderGeometry(r1, r0, y1 - y0, N, 1, false, a0 - Math.PI / 2); g.translate(0, (y0 + y1) / 2, 0); ent.push(g.toNonIndexed()); };
  ring(R + 0.05, R + 0.15, TOP + UP, TOP + 0.4 + UP); ring(R + 0.15, R + 0.2, TOP + 0.38 + UP, TOP + 0.42 + UP);
  // c2: the eaves flare out wide over the frieze in a concave sweep (a hood of gilded sheet) with a thin lip
  ring(R + 0.12, R + 0.3, TOP + UP + 1.4, TOP + UP + 1.55); ring(R + 0.3, R + 0.62, TOP + UP + 1.55, TOP + UP + 1.75); ring(R + 0.62, R + 1.05, TOP + UP + 1.75, TOP + UP + 1.88); ring(R + 1.05, R + 1.08, TOP + UP + 1.88, TOP + UP + 1.96);
  ring(R + 1.08, R + 0.2, TOP + UP + 1.96, TOP + UP + 2.08);
  // a short upright skirt at the dome's foot
  ring(R - 0.25, R - 0.25, TOP + UP + 2.0, TOP + UP + 2.25);
  G.add(new Mesh(mergeGeometries(ent), gold));

  // the dome: eight ribbed segments, a little bulbous and pointed, and the finial
  const yd = TOP + UP + 2.25, rd = R - 0.25;
  // c2: a broad bulb about 0.38 as high as it is wide, its foot nearly upright, a full shoulder, then a long
  // slightly hollow sweep to a small point; eight shallow ribs
  const key = [[rd, 0], [rd + 0.04, 0.28], [rd - 0.12, 0.75], [rd - 0.5, 1.3], [rd - 1.05, 1.88], [rd - 1.75, 2.4], [rd - 2.45, 2.81], [rd - 3.05, 3.1], [0.2, 3.32], [0.06, 3.4], [0, 3.42]].map(([r, y]) => [r, y * 0.74]); // c1: seen level it is a shallow cap under the deep eave
  const curve = new CatmullRomCurve3(key.map(([r, y]) => new Vector3(r, y, 0)), false, 'centripetal');
  const prof = curve.getPoints(48).map((v) => [Math.max(0, v.x), yd + v.y]);
  const dg = new LatheGeometry(prof.map(([r, y]) => new Vector2(r, y)), 128);
  // eight flat-ish facets meeting at sharp ribs (c2), each a touch hollow
  { const p = dg.attributes.position; for (let i = 0; i < p.count; i++) { const ax = Math.atan2(p.getZ(i), p.getX(i)) - a0, f = ((ax % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8; const q = Math.cos(Math.PI / 8) / Math.cos(f) * (1 + 0.045 * Math.cos(f * 4)) / 1.045; p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); }
    const uv = dg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4 * Math.PI * rd / GOLD_M, uv.getY(i) * 6.8 / GOLD_M); dg.computeVertexNormals(); }
  const dm = new Mesh(dg, goldDome); dm.castShadow = true; G.add(dm);
  // the eight ribs standing proud along the gores' joins (c2: sharp bright lines)
  { const rb = []; for (let k = 0; k < N; k++) { const ang = a0 + k * Math.PI / 4;
      const q = prof.filter((_, i) => i % 3 === 0).map(([r, y]) => new Vector3(Math.cos(ang) * r * 0.957, y + 0.01, Math.sin(ang) * r * 0.957));
      rb.push(new TubeGeometry(new CatmullRomCurve3(q), 40, 0.05, 5, false).toNonIndexed()); }
    G.add(new Mesh(mergeGeometries(rb), goldSm)); }
  const fy = yd + 3.34 * 0.74;
  // c2: the finial is a tall stack of balls on thin necks, ~0.8 of the dome's height
  const fpp = [[0.22, fy], [0.25, fy + 0.15]]; { let yy = fy + 0.25; for (const [rb, hb] of [[0.24, 0.42], [0.21, 0.38], [0.19, 0.34], [0.16, 0.3], [0.13, 0.27], [0.1, 0.24]]) { fpp.push([0.05, yy]); for (let i = 1; i <= 5; i++) { const t = i / 6 * Math.PI; fpp.push([0.05 + Math.sin(t) * rb, yy + (1 - Math.cos(t)) / 2 * hb]); } yy += hb; } fpp.push([0.03, yy + 0.05], [0.02, yy + 0.4], [0, yy + 0.48]); }
  const fin = new LatheGeometry(fpp.map(([r, y]) => new Vector2(r, y)), 16);
  G.add(new Mesh(fin, goldSm));

  // lamps inside (by night) and strings of small lamps looped from the cornice
  const lampM = new MeshBasicMaterial({ color: 0xfff0d0, toneMapped: false, transparent: true, opacity: 0 });
  const lamps = []; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2 + 0.2; const s = new SphereGeometry(0.1, 8, 6); s.translate(Math.cos(t) * 2.6, TOP + UP + 0.1, Math.sin(t) * 2.6); lamps.push(s.toNonIndexed()); }
  G.add(new Mesh(mergeGeometries(lamps), lampM));
  // the red lanterns strung in loops from the eaves' corners (c2): small red glass lamps with white caps, lit by night
  const redM = new MeshStandardMaterial({ color: 0xd2321f, roughness: 0.25, emissive: new Color(0xff4a20), emissiveIntensity: 0 });
  const capM = new MeshStandardMaterial({ color: 0xf0ece2, roughness: 0.4, emissive: new Color(0xffe0b0), emissiveIntensity: 0 });
  const reds = [], caps = [], wire = [];
  for (let k = 0; k < N; k++) {
    const [x0, z0] = corner(k, R + 1.08), [x1, z1] = corner(k + 1, R + 1.08);
    for (let loop = 0; loop < 2; loop++) {
      const n = 6, prev = [];
      for (let q = 0; q <= n; q++) {
        const t = (loop + q / n) / 2, y = TOP + UP + 1.9 - Math.sin(Math.PI * q / n) * 0.75 - 0.1;
        const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; if (prev.length) wire.push(...prev, x, y, z); prev.length = 0; prev.push(x, y, z);
        if (q === 0 || q === n) continue;
        const g = new CylinderGeometry(0.075, 0.06, 0.16, 6); g.translate(x, y - 0.12, z); reds.push(g.toNonIndexed());
        const c = new CylinderGeometry(0.03, 0.065, 0.05, 6); c.translate(x, y - 0.02, z); caps.push(c.toNonIndexed());
      }
    }
  }
  G.add(new Mesh(mergeGeometries(reds), redM), new Mesh(mergeGeometries(caps), capM));
  { const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(wire, 3)); G.add(new LineSegments(wg, new LineBasicMaterial({ color: 0x3a3a3a, transparent: true, opacity: 0.5 }))); }
  // the green railing round the platform's front (c2): two rails on posts, close vertical bars
  const rail = [], RZ = R + 1.45, RX = R + 1.2, RH = 1.05;
  const bar = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); rail.push(g.toNonIndexed()); };
  for (const y of [0.12, RH - 0.05, RH]) bar(-RX, RX, y - 0.025, y + 0.025, RZ - 0.025, RZ + 0.025);
  for (let x = -RX; x <= RX + 0.01; x += 0.12) bar(x - 0.009, x + 0.009, 0.12, RH, RZ - 0.009, RZ + 0.009);
  for (let x = -RX; x <= RX + 0.01; x += RX / 3) bar(x - 0.03, x + 0.03, 0, RH + 0.06, RZ - 0.03, RZ + 0.03);
  const railM = new MeshStandardMaterial({ color: 0x2f7d3a, roughness: 0.45, metalness: 0.3 });
  const rm = new Mesh(mergeGeometries(rail), railM); rm.castShadow = true; G.add(rm);
  const glow = new Sprite(new SpriteMaterial({ map: U.glowTex, color: 0xffd8a0, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }));
  glow.position.set(0, 3.0, 0); glow.scale.set(8, 6.5, 1); G.add(glow);

  G.position.set(SAQQA.x, 0, SAQQA.z); G.scale.setScalar(0.9);   // width 0.88 of the iwan frame, as in the day photo
  return {
    group: G, sprites: [glow],
    setNight(k) { colM.emissiveIntensity = 0.18 * k; innerM.emissiveIntensity = 0.9 * k; railM.emissive.setRGB(0.05, 0.16, 0.07).multiplyScalar(k); redM.emissiveIntensity = 1.4 * k; capM.emissiveIntensity = 0.6 * k; marble.emissiveIntensity = 0.45 * k; lampM.opacity = k; glow.material.opacity = 0.3 * k; ceilM.emissiveIntensity = 0.9 * k; },
  };
}

// the part: the pavilion in its place in the courtyard
export function build(ctx) {
  const { U, env, goldTex } = shared(ctx);
  const S = saqqakhaneh(U, env, goldTex); S.group.name = meta.id;
  S.group.userData.applyColors = nightHook(ctx, S.group, S.setNight);
  return S.group;
}
