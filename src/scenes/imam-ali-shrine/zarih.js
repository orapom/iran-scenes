// The zarih: the enclosure of silver and gold round the tomb, set up in 1942 (TM p.95: 6.35 x 5.10 m, 4 m high,
// seventeen grilled windows and a door; p01: its long sides run east-west; d08, d09, d11, d13, e23, e24): a foot of green marble, five arched
// windows on each long side and four on each short one between silver half-columns with gilded capitals, each arch
// cusped and filled with a grille of turned silver knobs, green light behind its upper part; chased silver spandrels, a
// strip of pale enamel, then the gold crown: stepped mouldings, a deep vine-scroll frieze, a row of roundels, a sloping
// second storey and a crest of palmettes. The enamels and friezes carry verses in reality; none is copied: scrolls
// stand in their place. The door is the end bay of the west side.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, InstancedMesh, Object3D, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, CylinderGeometry, CanvasTexture, SRGBColorSpace, Color, LatheGeometry, Vector2, BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ZARIH } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, meshesOf, ribbon } from './arcade.js';
import { rectPts } from '../../lib/shrine/arch.js';
import { islimi, shamsaPts } from '../../lib/shrine/ornament.js';
import { basis } from './riwaq.js';

export const meta = {
  id: 'imam-ali-shrine/zarih', name: { fa: 'ضریح', en: 'The zarih' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 7.36, d: 6.15, h: 4.1 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-zarih', 'reference photos d08, d09, d11, d13, e23, e24 (SOURCES.md)'],
  budget: { tris: 170000 },
};

// chased metal: vine scrolls, leaves and bosses in relief, painted light and dark on the metal's own colour
export function chased(w, h, base, light, dark, step) {
  const u = islimi(step * 2, { ground: base, line: light, line2: dark, cols: [light, light, dark], heart: dark, weight: 1.35 }), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = g.createPattern(u, 'repeat'); g.fillRect(0, 0, w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 8; return t;
}
const metal = (S, map, o) => { const m = new MeshStandardMaterial({ map, metalness: o.metal ?? 0.85, roughness: o.rough ?? 0.3, envMap: S.env.room, envMapIntensity: o.env ?? 1.1, emissive: '#ffe2b0', emissiveMap: map, emissiveIntensity: o.glow ?? 0.22 }); return m; };

// a cusped arch (five lobes), from the springing up to the apex: outline points of an opening `w` wide
function cusped(w, y0, spring, apex) {
  const hw = w / 2, P = [[-hw, y0], [-hw, spring]], n = 32;
  for (let i = 1; i < n; i++) { const t = i / n, a = Math.PI * (1 - t), lob = 0.045 * Math.abs(Math.sin(t * Math.PI * 3.5)), x = Math.cos(a) * (hw - 0.01 + lob - 0.045), y = spring + Math.pow(Math.sin(a), 0.85) * (apex - spring) * (1 - 0.13 * (1 - Math.pow(Math.abs(Math.cos(a)), 0.6))) + lob * 0.6 + (Math.abs(t - 0.5) < 0.02 ? 0.05 : 0); P.push([x, y]); }
  P.push([hw, spring], [hw, y0]); return P;
}
// a moulding of profile [[out, y], ...] run round the box, mitred at the corners; uv along / up the profile
function run(prof, hx, hz, len = 1) {
  const P = [], U = []; let v = 0;
  for (let i = 0; i < prof.length - 1; i++) {
    const [o0, y0] = prof[i], [o1, y1] = prof[i + 1], dv = Math.hypot(o1 - o0, y1 - y0);
    for (const [a, b] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) {
      const p = ([sx, sz], o, y) => [sx * (hx + o), y, sz * (hz + o)], L = a[0] === b[0] ? hz * 2 : hx * 2, q = [[p(a, o0, y0), 0, v], [p(b, o0, y0), L, v], [p(b, o1, y1), L, v + dv], [p(a, o1, y1), 0, v + dv]];
      for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k][0]); U.push(q[k][1] / len, q[k][2] / len); }
    }
    v += dv;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}

export function build(ctx) {
  const { M, S, I } = shared(ctx), root = new Group(); root.name = 'zarih';
  const hx = ZARIH.x / 2 - 0.12, hz = ZARIH.z / 2 - 0.12, Y0 = 0.28, FOOT = 0.46, TOP = 2.42;
  const silverT = chased(512, 512, '#8d8b84', '#f0eee6', '#4c4a45', 128), goldT = chased(512, 512, '#b07a20', '#ffdc86', '#6e4712', 128), enamelT = chased(512, 64, '#d9dcea', '#33479a', '#7d90cf', 32), blueT = chased(256, 256, '#22399a', '#f0ead8', '#8fa3e0', 64);
  enamelT.repeat.set(1, 8);
  const chasedS = metal(S, silverT, { glow: 0.2 }), chasedG = metal(S, goldT, { glow: 0.3 }), enamel = metal(S, enamelT, { metal: 0.1, glow: 0.35 }), blueE = metal(S, blueT, { metal: 0.1, glow: 0.4 });
  const acc = { foot: [], panel: [], back: [], trim: [], gold: [], enamel: [], bar: [], fillet: [], blue: [] };
  // the marble foot, wider than the grille (p02: 7.36 x 6.15 m)
  acc.foot.push(run([[0.55, 0], [0.55, 0.1], [0.45, 0.16], [0.36, Y0 - 0.06], [0.3, Y0], [-0.4, Y0]], hx, hz, 1));
  acc.panel.push(run([[0.12, Y0], [0.12, Y0 + 0.1], [0.05, FOOT - 0.02], [0, FOOT]], hx, hz, 0.5));
  const knobs = [], cols = [], caps = [], bosses = [], palms = [], o = new Object3D();
  const side = (n, hw, t, nn, at) => {
    const m = basis(t, nn, at), w = hw * 2 / n;
    for (let i = 0; i < n; i++) {
      const cx = -hw + (i + 0.5) * w, ow = w - 0.34, A = cusped(ow, FOOT + 0.06, 1.62, 2.16).map(([x, y]) => [x + cx, y]);
      const isDoor = nn[0] === -1 && i === n - 1;
      acc.panel.push(faceGeometry(rectPts(cx - w / 2, cx + w / 2, FOOT, TOP), [A], 0, (x, y) => [x / 0.5, y / 0.5]).applyMatrix4(m));
      acc.trim.push(ribbon([...A], 0.045, 0.02).applyMatrix4(m));
      // the green light behind, brighter above
      acc.back.push(faceGeometry(rectPts(cx - w / 2, cx + w / 2, FOOT, TOP), [], -0.09).applyMatrix4(m));
      // the grille: turned knobs on a lattice of bars
      const step = 0.071, inside = (x, y) => { let hit = false; for (let a = 0, b = A.length - 1; a < A.length; b = a++) { const [xa, ya] = A[a], [xb, yb] = A[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) hit = !hit; } return hit; };
      const nx = Math.floor(ow / step);
      for (let a = 0; a <= nx; a++) { const x = cx - ow / 2 + (ow - nx * step) / 2 + a * step; let y1 = FOOT; for (let b = 0; b < 27; b++) { const y = FOOT + 0.08 + b * step * 0.94; if (inside(x, y)) { o.position.set(x, y, -0.03); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); knobs.push(o.matrix.clone().premultiply(m)); y1 = y; } } acc.bar.push(boxGeometry(x - 0.005, x + 0.005, FOOT, y1 + 0.02, -0.035, -0.025).applyMatrix4(m)); }
      if (isDoor) { acc.trim.push(boxGeometry(cx - 0.03, cx + 0.03, FOOT, 1.65, -0.02, 0.03).applyMatrix4(m), boxGeometry(cx - ow / 2, cx + ow / 2, 1.6, 1.67, -0.02, 0.03).applyMatrix4(m), boxGeometry(cx - ow / 2, cx + ow / 2, 1.0, 1.06, -0.02, 0.03).applyMatrix4(m)); }
      for (const s of [-1, 1]) { o.position.set(cx + s * (w / 2 - 0.2), 2.22, 0.02); o.updateMatrix(); bosses.push(o.matrix.clone().premultiply(m)); }
    }
    for (let i = 0; i <= n; i++) { o.scale.set(1, 1, 1); o.rotation.set(0, 0, 0); for (const e of i === 0 || i === n ? [] : [-0.052, 0.052]) { o.position.set(-hw + i * w + e, 0, 0.045); o.updateMatrix(); cols.push(o.matrix.clone().premultiply(m)); } }
    // the corner posts (e24): gold leaf-work with a long blue enamel panel, plain bright edges
    for (const e of [-1, 1]) { const x = e * (hw - 0.07); acc.gold.push(boxGeometry(x - 0.1, x + 0.1, FOOT, TOP, -0.02, 0.05).applyMatrix4(m)); for (const k of [-1, 1]) acc.fillet.push(boxGeometry(x + k * 0.1 - 0.014, x + k * 0.1 + 0.014, FOOT, TOP, 0, 0.062).applyMatrix4(m)); acc.blue.push(faceGeometry([...shamsaPts(x, 1.35, 0.06, 0.34, 4, 0.1)].reverse(), [], 0.055, (a, b) => [a / 0.3, b / 0.3]).applyMatrix4(m)); }
    // the crown's roundels and the crest of palmettes
    for (let x = -hw - 0.1; x <= hw + 0.12; x += 0.27) { o.position.set(x, 3.2, 0.31); o.updateMatrix(); caps.push(o.matrix.clone().premultiply(m)); }
    for (let x = -hw + 0.42; x <= hw - 0.4; x += 0.19) { o.position.set(x, 3.79, -0.27); o.updateMatrix(); palms.push(o.matrix.clone().premultiply(m)); }
    // the pierced lace under the knops (e23): a row of small pointed loops
    { const n = Math.round((hw * 2 - 0.84) / 0.095), q = (hw * 2 - 0.84) / n; for (let i = 0; i < n; i++) { const x = -hw + 0.42 + (i + 0.5) * q; acc.fillet.push(ribbon([[x - q / 2, 3.78], [x - q * 0.45, 3.84], [x, 3.91], [x + q * 0.45, 3.84], [x + q / 2, 3.78]], 0.014, -0.235).applyMatrix4(m)); } }
  };
  side(5, hx, [1, 0], [0, 1], [0, hz]); side(5, hx, [-1, 0], [0, -1], [0, -hz]); side(4, hz, [0, -1], [1, 0], [hx, 0]); side(4, hz, [0, 1], [-1, 0], [-hx, 0]);
  acc.enamel.push(run([[0.02, TOP], [0.03, TOP + 0.02], [0.03, TOP + 0.15], [0.02, TOP + 0.17]], hx, hz, 1.36));
  // the crown (d13, e23): an upright band, a deep hollow frieze leaning out, a band with the roundels, then the sloping
  // second storey: a swelling, a step, a small cornice under the palmettes; plain fillets part them
  const frieze = (prof) => acc.gold.push(run(prof, hx, hz, 0.42)), fil = (o, y, t = 0.025) => acc.fillet.push(run([[o - 0.03, y], [o + t, y + 0.004], [o + t, y + 0.028], [o - 0.03, y + 0.034]], hx, hz, 1));
  frieze([[0.05, 2.6], [0.05, 2.78]]); fil(0.06, 2.585); fil(0.06, 2.78, 0.04);
  frieze([[0.08, 2.815], [0.09, 2.88], [0.14, 2.96], [0.22, 3.03], [0.3, 3.07]]); fil(0.3, 3.07, 0.035);
  frieze([[0.29, 3.1], [0.29, 3.3]]); fil(0.3, 3.3, 0.04); frieze([[0.32, 3.334], [0.02, 3.36]]);
  frieze([[0.0, 3.36], [0.02, 3.44], [-0.04, 3.52], [-0.14, 3.57], [-0.2, 3.58]]); fil(-0.2, 3.58); frieze([[-0.22, 3.61], [-0.26, 3.76]]); fil(-0.26, 3.76, 0.05); frieze([[-0.22, 3.79], [-0.95, 3.82]]);
  acc.gold.push(boxGeometry(-hx - 0.28, hx + 0.28, 3.3, 3.345, -hz - 0.28, hz + 0.28));
  acc.gold.push(boxGeometry(-hx + 0.8, hx - 0.8, 3.8, 3.84, -hz + 0.8, hz - 0.8));
  const green = new MeshBasicMaterial({ color: '#17a35c', toneMapped: false });
  const out = meshesOf(acc, { foot: I.onyx, panel: chasedS, back: green, trim: M.silver, gold: chasedG, fillet: M.goldIn, enamel, blue: blueE, bar: M.silver }, { shadow: [], noCollide: [], name: 'zarih' });
  root.add(...Object.values(out));
  { // the light behind the grille: bright green in the upper half, dark below (d11, e24)
    const p = out.back.geometry.attributes.position, c = new Float32Array(p.count * 3), a = new Color('#0a2216'), b = new Color('#27d67f'), q = new Color();
    for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, Math.min(1, Math.max(0, (p.getY(i) - 0.9) / 0.8))); c.set([q.r, q.g, q.b], i * 3); } out.back.geometry.setAttribute('color', new Float32BufferAttribute(c, 3)); green.vertexColors = true; green.color.set('#ffffff');
  }
  const inst = (geo, mat, list) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); m.userData.noCollide = true; m.frustumCulled = false; root.add(m); return m; };
  const knob = new SphereGeometry(0.0235, 5, 4); inst(knob, M.silver, knobs);
  const col = new LatheGeometry([[0.09, 0.28], [0.09, 0.4], [0.065, 0.46], [0.055, 0.6], [0.055, 1.5], [0.05, 1.52]].map(([r, y]) => new Vector2(r, y)), 12); inst(col, M.silver, cols);
  inst(new LatheGeometry([[0.052, 1.48], [0.062, 1.5], [0.05, 1.54], [0.074, 1.64], [0.08, 1.66], [0.046, 1.69], [0.046, 2.3], [0.066, 2.36], [0.066, 2.42]].map(([r, y]) => new Vector2(r, y)), 12), M.goldIn, cols);
  inst(new CylinderGeometry(0.05, 0.06, 0.03, 12).rotateX(Math.PI / 2), M.goldIn, bosses);
  { const sun = Array.from({ length: 40 }, (_, i) => { const a = -i / 40 * 6.2832, r = i % 2 ? 0.088 : 0.128; return [Math.cos(a) * r, Math.sin(a) * r]; }); inst(mergeGeometries([faceGeometry(sun, [], 0.03), new SphereGeometry(0.06, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed().rotateX(Math.PI / 2).translate(0, 0, 0.03)]), M.goldIn, caps); }   // sunflower rosettes (e23)
  inst(new LatheGeometry([[0.05, 0], [0.03, 0.05], [0.075, 0.13], [0.085, 0.19], [0.03, 0.25], [0.001, 0.3]].map(([r, y]) => new Vector2(r, y)), 8), M.goldIn, palms);
  const corners = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { o.position.set(sx * (hx + 0.24), 3.36, sz * (hz + 0.24)); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); corners.push(o.matrix.clone()); }
  inst(new LatheGeometry([[0.08, 0], [0.04, 0.08], [0.11, 0.18], [0.12, 0.24], [0.05, 0.34], [0.03, 0.45], [0.001, 0.52]].map(([r, y]) => new Vector2(r, y)), 12), M.goldIn, corners);
  // the box within, under its cover, hardly seen through the grille
  const box = new Mesh(new BoxGeometry(3.6, 1.5, 2.4).translate(0, 1.0, 0), new MeshStandardMaterial({ color: '#0f2f20', roughness: 0.9 })); root.add(box);
  void Mesh;
  return root;
}
