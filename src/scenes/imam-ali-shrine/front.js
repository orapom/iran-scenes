// The gold iwan and the gold front between the minarets (p01, a13, a07, n13, e07, e12): a mass of gilded plates 20 m
// wide standing 4.9 m before the shrine, its sides 12.2 m high and its middle 13.6 m raised to 15.6 m under a broad
// eave with a gilded, black-painted soffit; the iwan in it 8.20 m wide and 13.7 m high (the shrine's own figures), its
// arch edged by a twisted gold cable; a hood of nine tiers of gilded muqarnas; across the whole front, at 6.4 m, a
// band of blue enamel cartouches (their verses are not confirmed: plain); in the back wall the doorway into the
// eastern riwaq under a pointed tympanum; on either side of the arch gilded blind panels, latticed windows and doors.
// Built in the front's own frame (x along the front toward north, the face at z = 0, the iwan running back into -z)
// and turned onto the shrine's east face. The minarets are minaret.js, the tiled wings beyond them block.js.
import { Group, Mesh, MeshStandardMaterial, Color, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, TubeGeometry, CatmullRomCurve3, Vector3, SphereGeometry, InstancedMesh, Object3D, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FRONT, IWAN, PLATFORM, MINARET, RIWAQ } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, ribbon, doorPts } from './arcade.js';
import { archPts, rectPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { scultaGeometry } from '../../lib/shrine/sculta-mesh.js';
import { PARTS as HOOD } from './sculta/hood-mesh.js';
import * as minaret from './minaret.js';
import { chased } from './zarih.js';

export const meta = {
  id: 'imam-ali-shrine/front', name: { fa: 'ایوان طلا و نمای شرقی', en: 'The gold iwan and the east front' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'sculta', generator: 'src/scenes/imam-ali-shrine/sculta/gen-hood.mjs',
  size: { w: 6.5, d: 28.5, h: 29.7 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-gold-iwan', 'src/scenes/imam-ali-shrine/PLAN.md#minarets', 'reference photos p01, a13, a07, n13, e07, e12 (SOURCES.md)'],
  budget: { tris: 130000 },
};

const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 8; return t; };
// the enamel band: two staggered rows of long six-sided blue cartouches with gold scrolls between gold lines (a13)
const bandTex = () => canvas(512, 256, (g, W, H) => {
  g.fillStyle = '#c79a45'; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 2; r++) for (let i = -1; i < 3; i++) {
    const x = (i + (r ? 0.5 : 0)) * W / 2 + 8, y = 18 + r * 112, w = W / 2 - 16, h = 104;
    g.fillStyle = '#1a2a74'; g.beginPath(); g.moveTo(x + 26, y); g.lineTo(x + w - 26, y); g.lineTo(x + w, y + h / 2); g.lineTo(x + w - 26, y + h); g.lineTo(x + 26, y + h); g.lineTo(x, y + h / 2); g.closePath(); g.fill();
    g.strokeStyle = '#d9b45e'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { const cx = x + 40 + k * (w - 80) / 4, cy = y + h / 2; g.beginPath(); for (let a = 0; a < 9; a += 0.3) g.lineTo(cx + Math.cos(a + k) * a * 2.7, cy + Math.sin(a + k) * a * 3.6); g.stroke(); }
  }
});
// the eave's underside: gilded boards parted by black strips, each with a black scroll medallion (a13)
const soffitTex = () => canvas(256, 256, (g, W, H) => {
  g.fillStyle = '#d8a63c'; g.fillRect(0, 0, W, H); g.fillStyle = '#17130d'; g.fillRect(0, 0, 14, H); g.fillRect(W - 14, 0, 14, H);
  g.strokeStyle = '#17130d'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, k = 1 + 0.12 * Math.cos(a * 6); g.lineTo(W / 2 + Math.cos(a) * 74 * k, H / 2 + Math.sin(a) * 104 * k); } g.stroke();
  g.fillStyle = '#17130d'; for (const [x, y, r] of [[128, 128, 30], [128, 72, 14], [128, 184, 14], [90, 128, 12], [166, 128, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#d8a63c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill();
});

export function build(ctx) {
  const { M, U } = shared(ctx);
  const root = new Group(); root.name = 'front';
  const g = new Group(); g.rotation.y = Math.PI / 2; g.position.set(FRONT.x, 0, 0); root.add(g);
  const D = FRONT.x - FRONT.back, DW = FRONT.x - 17.8, y0 = PLATFORM.h, hw = IWAN.w / 2, sp = IWAN.spring, ap = IWAN.apex, G = FRONT.gold, H = FRONT.h, m = FRONT.mid, mh = FRONT.midH;
  const gold = [], trim = [], enamel = [], band = [], soffit = [], dark = [], wood = [], silver = [];
  const bandUv = (x, y) => [x / 3.2, (y - 6.4) / 0.95];
  // ---- the face, with the iwan and the side doors and windows cut through it
  const winAt = 8.05, sideDoor = (s) => archPts(s * winAt - 0.75, s * winAt + 0.75, y0, y0 + 2.1, y0 + 2.75, 8), win = (s, y) => archPts(s * winAt - 0.45, s * winAt + 0.45, y, y + 1.25, y + 1.85, 8);
  const holes = [archPts(-hw, hw, y0, sp, ap, 18)]; for (const s of [-1, 1]) holes.push(sideDoor(s), win(s, 4.15), win(s, 8.1));
  gold.push(faceGeometry([[-G, 0], [-G, H], [-m, H], [-m, mh], [m, mh], [m, H], [G, H], [G, 0]], holes, 0));
  for (const s of [-1, 1]) {
    for (const y of [4.15, 8.1]) { dark.push(faceGeometry(win(s, y), [], -0.18)); trim.push(ribbon(win(s, y), 0.12, 0.03)); for (let i = 1; i < 6; i++) { const x = s * winAt - 0.45 + i * 0.15; trim.push(ribbon([[x, y], [x, y + 1.72 - Math.abs(i - 3) * 0.17]], 0.02, -0.12)); } for (let j = 1; j < 10; j++) trim.push(ribbon([[s * winAt - 0.44, y + j * 0.15], [s * winAt + 0.44, y + j * 0.15]], 0.02, -0.12)); }
    wood.push(faceGeometry(sideDoor(s), [], -0.3)); trim.push(ribbon(sideDoor(s), 0.14, 0.03));
    // the blind pointed panels beside the arch and round the windows, their spandrels in enamel
    for (const [x, w, a, b] of [[s * 5.35, 1.3, 7.75, 11.4], [s * winAt, 2.6, 7.75, 11.4], [s * 5.35, 1.3, y0 + 0.5, 6.1], [s * winAt, 2.6, y0 + 0.3, 6.1]]) {
      const P = archPts(x - w / 2, x + w / 2, a, b - w * 0.42, b, 8); trim.push(ribbon([...P, P[0]], 0.09, 0.05));
      for (const t of [-1, 1]) enamel.push(faceGeometry([[x + t * w * 0.5, b], [x + t * w * 0.3, b], [x + t * w * 0.5, b - w * 0.15]].sort((p, q) => t * (p[0] - q[0])), [], 0.04));
    }
    star(enamel, s * winAt, 10.55, 0.5, 0.05); star(enamel, s * winAt, 5.05 + 0.75, 0.0, 0.05);
    band.push(faceGeometry(rectPts(s < 0 ? -G : hw + 0.35, s < 0 ? -hw - 0.35 : G, 6.4, 7.35), [], 0.05, bandUv));
    // the sides of the mass, back to the wall, and the raised middle's
    gold.push(faceGeometry(rectPts(0, DW, 0, H), []).rotateY(s * Math.PI / 2).translate(s * G, 0, s > 0 ? 0 : -DW), faceGeometry(rectPts(0, DW, H, mh), []).rotateY(s * Math.PI / 2).translate(s * m, 0, s > 0 ? 0 : -DW));
  }
  for (const [a, b] of [[7.35, 7.45], [6.3, 6.4]]) for (const s of [-1, 1]) trim.push(boxGeometry(s < 0 ? -G : hw + 0.3, s < 0 ? -hw - 0.3 : G, a, b, 0, 0.1));
  gold.push(faceGeometry(rectPts(-m, m, H - 0.5, mh), [], -DW, null, true));
  // ---- the eaves: the wide one over the middle, two lower ones at the sides, pierced crests along their edges
  const eave = (a, b, y, out, h) => {
    soffit.push(boxGeometry(a, b, y, y + 0.02, 0, out)); const f = soffit[soffit.length - 1], uv = f.attributes.uv, p = f.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.05, p.getZ(i) / out);
    trim.push(boxGeometry(a - 0.04, b + 0.04, y, y + h, out - 0.05, out + 0.03), boxGeometry(a - 0.04, a + 0.04, y, y + h, 0, out), boxGeometry(b - 0.04, b + 0.04, y, y + h, 0, out), boxGeometry(a, b, y + 0.03, y + 0.08, -0.2, out));
    for (let x = a + 0.12; x < b; x += 0.24) trim.push(boxGeometry(x - 0.07, x + 0.07, y + h, y + h + 0.16, out - 0.03, out + 0.01));
  };
  eave(-m - 0.2, m + 0.2, mh - 0.55, 1.7, 0.4); eave(-G + 0.1, -m - 0.25, H - 0.5, 1.2, 0.35); eave(m + 0.25, G - 0.1, H - 0.5, 1.2, 0.35);
  // ---- the iwan: gilded side walls and back wall, the enamel band running on round it, the doorway and tympanum
  const back = doorPts(2.8, 4.4).map(([x, y]) => [x, y + y0]), tym = archPts(-1.75, 1.75, y0, 4.9, 6.15, 12);
  for (const s of [-1, 1]) {
    gold.push(faceGeometry(rectPts(-D, 0, y0, sp + 0.4), []).rotateY(-s * Math.PI / 2).translate(s * hw, 0, 0).applyMatrix4(flipZ(s, D)));
    band.push(faceGeometry(rectPts(-D, 0, 6.4, 7.35), [], 0, bandUv).rotateY(-s * Math.PI / 2).translate(s * (hw - 0.04), 0, 0).applyMatrix4(flipZ(s, D)));
  }
  gold.push(faceGeometry(rectPts(-hw, hw, y0, sp), [back], -D)); band.push(faceGeometry(rectPts(-hw, hw, 6.4, 7.35), [], -D + 0.04, bandUv));
  trim.push(ribbon(tym, 0.18, -D + 0.08), ribbon(tym.map(([x, y]) => [x * 0.88, y0 + (y - y0) * 0.955]), 0.05, -D + 0.07), ribbon(back, 0.16, -D + 0.06));
  const vase = archPts(-0.75, 0.75, 7.55, 8.9, 9.6, 8); enamel.push(faceGeometry(vase, [], -D + 0.05)); trim.push(ribbon([...vase, vase[0]], 0.12, -D + 0.08));   // the vase of gold flowers on blue enamel (TM p.91)
  for (const [x, y, r] of [[0, 8.0, 0.2], [0, 8.45, 0.26], [-0.28, 8.7, 0.15], [0.28, 8.7, 0.15], [0, 9.0, 0.18]]) star(trim, x, y, r, -D + 0.1);
  for (const s of [-1, 1]) for (const [x, y] of [[s * 2.7, 8.3], [s * 2.7, 5.2], [s * 2.7, 3.2]]) star(enamel, x, y, 0.42, -D + 0.05);
  const hoodGeo = scultaGeometry(HOOD.hood, { aoMin: 0.05, aoPow: 2.0 });   // nine tiers, modelled in sculta (sculta/gen-hood.mjs)
  const hood = new Mesh(hoodGeo, M.goldHood); hood.name = 'hood'; hood.receiveShadow = true; hood.userData.noCollide = true; g.add(hood);
  // the twisted cable along the arch
  const cable = archPts(-hw - 0.12, hw + 0.12, y0, sp, ap + 0.14, 20).map(([x, y]) => new Vector3(x, y, 0.1)), curve = new CatmullRomCurve3(cable, false, 'catmullrom', 0.02), tube = new TubeGeometry(curve, 420, 0.15, 10, false);
  { const p = tube.attributes.position, n = tube.attributes.normal; for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 11), k = i % 11, w = 0.035 * Math.sin(ring * 1.05 + k / 10 * Math.PI * 4); p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w); } tube.computeVertexNormals(); }
  const cab = new Mesh(tube, M.goldTrim); cab.name = 'cable'; cab.userData.noCollide = true; g.add(cab);
  // ---- the way in: the doors stand open in the thickness of the wall, the passage lined with mirror work
  const len = FRONT.back - RIWAQ.x1, pass = new Mesh(nicheGeometry({ w: 2.8, y0: 0, spring: y0 + 4.4 - 2.8 * 0.42, apex: y0 + 4.4, d: len + 0.02, back: false }).translate(0, 0, -D), M.mirrorGold); g.add(pass);
  for (const s of [-1, 1]) silver.push(boxGeometry(s * 1.33 - 0.04, s * 1.33 + 0.04, y0, y0 + 3.2, -D - 1.5, -D - 0.1));
  const floor = new Mesh(boxGeometry(-hw, hw, 0, y0, -D - (len - 1.8), 0), M.marble); floor.receiveShadow = true; floor.name = 'iwan-floor'; floor.userData.noCollide = true; g.add(floor);
  // ---- meshes
  const strip = (list) => mergeGeometries(list.map((x) => { for (const a of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(a)) x.deleteAttribute(a); return x.index ? x.toNonIndexed() : x; }));
  const add = (list, mat, name, cast = false) => { const q = new Mesh(strip(list), mat); q.name = name; q.castShadow = cast; q.receiveShadow = true; g.add(q); return q; };
  const bt = bandTex(), stx = soffitTex();
  const enamelM = new MeshStandardMaterial({ color: '#22357c', roughness: 0.28, metalness: 0.2 }), bandM = new MeshStandardMaterial({ map: bt, roughness: 0.3, metalness: 0.35, emissive: '#ffcf8a', emissiveMap: bt, emissiveIntensity: 0 }), soffitM = new MeshStandardMaterial({ map: stx, roughness: 0.4, metalness: 0.3, emissive: '#ffcf8a', emissiveMap: stx, emissiveIntensity: 0.15 });
  const face = add(gold, M.goldWall, 'gold', true); add(trim, M.goldTrim, 'trim'); add(enamel, enamelM, 'enamel'); add(band, bandM, 'band'); add(soffit, soffitM, 'soffit', true);
  const glass = new MeshBasicMaterial({ color: '#141a18' }); add(dark, glass, 'windows'); add(wood, M.goldTrim, 'side-doors'); const dt = chased(256, 256, '#a5a39c', '#e6e4dc', '#57544d', 64); dt.repeat.set(1.6, 1.6); const doorM = M.silver.clone(); doorM.map = dt; add(silver, doorM, 'doors');
  const roof = new Mesh(mergeGeometries([boxGeometry(-m, m, mh - 0.2, mh, -DW, 0), boxGeometry(-G, -m, H - 0.2, H, -DW, 0), boxGeometry(m, G, H - 0.2, H, -DW, 0)]), M.roof); roof.castShadow = true; g.add(roof);
  // the masonry behind the plates: it stops the light, and is what one would meet behind them
  const core = [boxGeometry(-m + 0.05, m - 0.05, 13.95, mh - 0.25, -DW + 0.05, -0.1), boxGeometry(-hw - 0.05, hw + 0.05, 5.6, 13.9, -D - len + 0.05, -D - 0.4)];
  for (const s of [-1, 1]) core.push(boxGeometry(s < 0 ? -G + 0.05 : hw + 0.06, s < 0 ? -hw - 0.06 : G - 0.05, 0, H - 0.25, -DW + 0.05, -0.4), boxGeometry(s < 0 ? -hw - 0.05 : 1.45, s < 0 ? -1.45 : hw + 0.05, 0, 5.6, -D - len + 0.05, -D - 0.05));
  const mass = new Mesh(mergeGeometries(core), M.brick); mass.name = 'core'; mass.castShadow = true; g.add(mass);
  // the chandelier of the iwan (e12) and the string of lamps between the minarets (a01, n13)
  const drops = [], d = new Object3D(); for (let t = 0; t < 4; t++) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, r = 0.95 - t * 0.2; drops.push([Math.cos(a) * r, 8.6 + t * 0.4, -D * 0.5 + Math.sin(a) * r]); }
  const S0 = drops.length; for (let i = 1; i < 60; i++) { const t = i / 60 * 2 - 1; drops.push([t * MINARET.z, MINARET.flange - 1.6 * (1 - t * t), 0]); }
  const lampM = new MeshBasicMaterial({ color: '#e8e4d8', toneMapped: false }), L = new InstancedMesh(new SphereGeometry(0.07, 6, 4), lampM, drops.length); drops.forEach((p, i) => { d.position.set(...p); d.updateMatrix(); L.setMatrixAt(i, d.matrix); }); L.frustumCulled = false; L.userData.noCollide = true; g.add(L); void S0;
  const chain = new Mesh(new CylinderGeometry(0.02, 0.02, 3.2, 5).translate(0, 11.4, -D * 0.5), M.goldTrim); chain.userData.noCollide = true; g.add(chain);
  const mins = [-1, 1].map((s) => { const q = minaret.build(ctx); q.position.set(s * MINARET.z, 0, MINARET.x - FRONT.x); g.add(q); return q; });
  root.userData.floors = [floor];
  const c0 = new Color('#d8d6cc'), c1 = new Color('#fff3d2'), gd = new Color('#141a18'), gn = new Color('#3a7a48');
  root.userData.applyColors = (...a) => { const k = U.uLamp.value; lampM.color.copy(c0).lerp(c1, k).multiplyScalar(1 + k); glass.color.copy(gd).lerp(gn, k); bandM.emissiveIntensity = 0.45 * k; soffitM.emissiveIntensity = 0.15 + 0.7 * k; for (const q of mins) q.userData.applyColors(...a); };
  void face;
  return root;
}

// the two side walls of the iwan are built from one drawing; the second is turned end for end so both face inward
function flipZ(s, D) { const m = new Object3D(); if (s < 0) m.position.z = -D; m.updateMatrix(); return m.matrix; }

// an eight-lobed medallion in the plane z
function star(list, cx, cy, r, z) {
  if (!r) return; const P = []; for (let i = 0; i < 24; i++) { const a = -i / 24 * Math.PI * 2, k = r * (0.78 + 0.22 * Math.cos(a * 4)); P.push([cx + Math.cos(a) * k * 1.25, cy + Math.sin(a) * k]); }
  list.push(faceGeometry(P, [], z));
}
