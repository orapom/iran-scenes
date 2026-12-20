// The golden Saqqakhaneh (the water-giving pavilion) in the courtyard, to the right of the iwan as seen from the
// classic viewpoint: an octagon about 8.8 m across standing on a low marble platform; gilded columns at the eight
// corners carry pointed arches with gold spandrels; inside, a gilded water tank with its taps. Over it a deep
// entablature (gold mouldings round a dark blue frieze with a band of gold strokes) with a projecting cornice whose
// corners turn up, and a ribbed gold dome with a tall finial of stacked balls. By night it glows from the lamps
// inside it.
import {
  LatheGeometry, Vector2, Vector3, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, BufferGeometry,
  Float32BufferAttribute, Shape, ExtrudeGeometry, CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, RepeatWrapping,
  Sprite, SpriteMaterial, AdditiveBlending, SphereGeometry, Color, BoxGeometry, TubeGeometry, CatmullRomCurve3, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { goldMaterial } from './gold.js';
import { GOLD_M } from './tex.js';
import { painter, rectPts, archPts, PAL } from './paint.js';
import { facadeMaterial } from './arcade.js';
import { FONTS } from './fonts.js';
import { PLAQUE } from './texts.js';

export const SAQQA = { x: 10.9, z: 19, R: 3.9 };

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
  const goldSm = goldMaterial(U, null, env, { key: 'gold-sq2', rough: 0.16, flood: 1.6, floodY: new Vector3(0.5, 8, 0.4) });
  const PL = 0.75, TOP = 5.0;   // the plinth's height; the piers' top

  // the raised plinth: a grey-white stone base with a moulded top and a step all round
  const marble = new MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.35, emissive: new Color(0xb08a5a), emissiveIntensity: 0 });
  const plat = [new CylinderGeometry(R + 1.0, R + 1.05, 0.2, N, 1, false, a0 - Math.PI / 2), new CylinderGeometry(R + 0.55, R + 0.6, PL - 0.2, N, 1, false, a0 - Math.PI / 2), new CylinderGeometry(R + 0.62, R + 0.62, 0.08, N, 1, false, a0 - Math.PI / 2)];
  plat[0].translate(0, 0.1, 0); plat[1].translate(0, 0.2 + (PL - 0.2) / 2, 0); plat[2].translate(0, PL - 0.04, 0);
  const pm = new Mesh(mergeGeometries(plat.map((g) => g.toNonIndexed())), marble); pm.receiveShadow = pm.castShadow = true; G.add(pm);

  // gilded piers at the corners (square, turned to the octagon), with a base and a capital moulding
  const piers = [];
  for (let k = 0; k < N; k++) {
    const [x, z] = corner(k, R - 0.05), ang = a0 + k * Math.PI / 4;
    for (const [w, y0, y1] of [[0.62, PL, PL + 0.35], [0.5, PL + 0.35, TOP - 0.3], [0.62, TOP - 0.3, TOP]]) {
      const g = new BoxGeometry(w, y1 - y0, w); g.rotateY(-ang + Math.PI / 4); g.translate(x, (y0 + y1) / 2, z); piers.push(g.toNonIndexed());
    }
  }
  // the tiled face panels and a gilded moulding round each opening
  const face = Math.hypot(corner(1)[0] - corner(0)[0], corner(1)[1] - corner(0)[1]), lp = face - 0.5, ph = TOP - PL, archW = lp - 0.9, spring = 2.45;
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
    panels.push(g.toNonIndexed());
    const ring = op.slice(1, -1).map(([ax, ay]) => new Vector3(ax, ay, 0.17));
    const tube = new TubeGeometry(new CatmullRomCurve3(ring), 40, 0.06, 6, false); tube.rotateY(-ang); tube.translate((x0 + x1) / 2, PL, (z0 + z1) / 2); mould.push(tube.toNonIndexed());
  }
  const tileM = facadeMaterial(pmap, null, pdat, U, 'saqqa');
  tileM.side = DoubleSide; tileM.envMap = env.day;
  const tm = new Mesh(mergeGeometries(panels), tileM); tm.castShadow = tm.receiveShadow = true; G.add(tm);
  const gm = new Mesh(mergeGeometries([...piers, ...mould]), gold); gm.castShadow = gm.receiveShadow = true; G.add(gm);

  // the tank inside: a gilded octagonal drum with taps
  const tank = new CylinderGeometry(1.5, 1.6, 1.2, N, 1, false, a0); tank.translate(0, PL + 0.6, 0);
  G.add(new Mesh(tank, new MeshStandardMaterial({ color: 0x6a5530, roughness: 0.35, metalness: 0.7, envMap: env.day, envMapIntensity: 0.6 })));
  const taps = [];
  for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; const c = new CylinderGeometry(0.03, 0.03, 0.22, 5); c.rotateZ(Math.PI / 2); c.rotateY(-t); c.translate(Math.cos(t) * 1.65, PL + 0.9, Math.sin(t) * 1.65); taps.push(c.toNonIndexed()); }
  G.add(new Mesh(mergeGeometries(taps), goldSm));
  const ceil = new CylinderGeometry(R - 0.2, R - 0.2, 0.05, N, 1, false, a0 - Math.PI / 2); ceil.translate(0, TOP + 0.3, 0);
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
  const frieze = new CylinderGeometry(R + 0.1, R + 0.1, 0.7, N, 1, true, a0 - Math.PI / 2); frieze.translate(0, TOP + 0.45 + 0.35, 0);
  const frM = goldMaterial(U, { map: ft, normalMap: null }, env, { key: 'gold-sqfr', rough: 0.2, flood: 1.6, floodY: new Vector3(0.5, 8, 0.4) });
  G.add(new Mesh(frieze, frM));
  const ent = [];
  const ring = (r0, r1, y0, y1) => { const g = new CylinderGeometry(r1, r0, y1 - y0, N, 1, false, a0 - Math.PI / 2); g.translate(0, (y0 + y1) / 2, 0); ent.push(g.toNonIndexed()); };
  ring(R + 0.05, R + 0.15, TOP, TOP + 0.45); ring(R + 0.15, R + 0.2, TOP + 0.43, TOP + 0.47);
  ring(R + 0.12, R + 0.5, TOP + 1.15, TOP + 1.4); ring(R + 0.75, R + 0.8, TOP + 1.4, TOP + 1.62); ring(R + 0.8, R + 0.55, TOP + 1.62, TOP + 1.72);
  // the octagonal drum the dome stands on, with a row of small gold panels
  ring(R - 0.6, R - 0.6, TOP + 1.72, TOP + 2.35); ring(R - 0.45, R - 0.6, TOP + 2.35, TOP + 2.45);
  G.add(new Mesh(mergeGeometries(ent), gold));

  // the dome: eight ribbed segments, a little bulbous and pointed, and the finial
  const yd = TOP + 2.45, rd = R - 0.65;
  // c2: a broad bulb about 0.38 as high as it is wide, its foot nearly upright, a full shoulder, then a long
  // slightly hollow sweep to a small point; eight shallow ribs
  const key = [[rd, 0], [rd + 0.1, 0.3], [rd + 0.06, 0.65], [rd - 0.22, 1.05], [rd - 0.78, 1.5], [rd - 1.5, 1.9], [rd - 2.25, 2.22], [rd - 2.8, 2.42], [0.22, 2.6], [0.06, 2.68], [0, 2.7]];
  const curve = new CatmullRomCurve3(key.map(([r, y]) => new Vector3(r, y, 0)), false, 'centripetal');
  const prof = curve.getPoints(48).map((v) => [Math.max(0, v.x), yd + v.y]);
  const dg = new LatheGeometry(prof.map(([r, y]) => new Vector2(r, y)), 128);
  { const p = dg.attributes.position; for (let i = 0; i < p.count; i++) { const ax = Math.atan2(p.getZ(i), p.getX(i)) - a0; const q = 1 + 0.018 * Math.pow(Math.abs(Math.cos(ax * 4)), 24) - 0.008 * Math.pow(Math.abs(Math.sin(ax * 4)), 2); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); }
    const uv = dg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * rd / GOLD_M, uv.getY(i) * 3.4 / GOLD_M); dg.computeVertexNormals(); }
  const dm = new Mesh(dg, gold); dm.castShadow = true; G.add(dm);
  const fy = yd + 2.62;
  const fin = new LatheGeometry([[0.22, fy], [0.25, fy + 0.2], [0.06, fy + 0.35], [0.2, fy + 0.55], [0.2, fy + 0.7], [0.05, fy + 0.85], [0.15, fy + 1.0], [0.15, fy + 1.1], [0.04, fy + 1.22], [0.1, fy + 1.32], [0.03, fy + 1.45], [0.02, fy + 1.8], [0, fy + 1.9]].map(([r, y]) => new Vector2(r, y)), 16);
  G.add(new Mesh(fin, goldSm));

  // lamps inside (by night) and strings of small lamps looped from the cornice
  const lampM = new MeshBasicMaterial({ color: 0xfff0d0, toneMapped: false, transparent: true, opacity: 0 });
  const lamps = []; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2 + 0.2; const s = new SphereGeometry(0.1, 8, 6); s.translate(Math.cos(t) * 2.6, TOP + 0.1, Math.sin(t) * 2.6); lamps.push(s.toNonIndexed()); }
  for (let k = 0; k < N; k++) {
    const [x0, z0] = corner(k, R + 0.82), [x1, z1] = corner(k + 1, R + 0.82);
    for (let q = 1; q < 12; q++) { const t = q / 12; const s = new SphereGeometry(0.05, 5, 4); s.translate(x0 + (x1 - x0) * t, TOP + 1.38 - Math.sin(Math.PI * t) * 0.7, z0 + (z1 - z0) * t); lamps.push(s.toNonIndexed()); }
  }
  G.add(new Mesh(mergeGeometries(lamps), lampM));
  const glow = new Sprite(new SpriteMaterial({ map: U.glowTex, color: 0xffd8a0, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }));
  glow.position.set(0, 3.0, 0); glow.scale.set(8, 6.5, 1); G.add(glow);

  G.position.set(SAQQA.x, 0, SAQQA.z); G.scale.setScalar(0.9);   // width 0.88 of the iwan frame, as in the day photo
  return {
    group: G, sprites: [glow],
    setNight(k) { marble.emissiveIntensity = 0.45 * k; lampM.opacity = k; glow.material.opacity = 0.3 * k; ceilM.emissiveIntensity = 0.9 * k; },
  };
}
