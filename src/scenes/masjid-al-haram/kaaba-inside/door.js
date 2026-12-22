// The door of the Kaaba: two leaves of chased gold, 0.85 x 3.18 m each, set 0.42 m back in the wall between splayed gold
// reveals with roundels (five a side, three above), a gilt jamb, heart-shaped ring handles, the dark bronze lock across
// the meeting stile, and under it the granite sill with its small gold boss. The inner side of the leaves is timber.
import { Group, Mesh, MeshStandardMaterial, TorusGeometry, CylinderGeometry, PlaneGeometry, BoxGeometry, Shape, ExtrudeGeometry, Path } from 'three';
import { BODY, DOOR } from './dims.js';
import { asM } from './context.js';
import { box, geom, merge, mat } from './geo.js';
import { doorLeaf, revealTile, wood } from './textures.js';

export const meta = {
  id: 'masjid-al-haram/kaaba-door', name: { fa: 'در زرین کعبه', en: 'The gold door of the Kaaba' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 0.7, d: 2.9, h: 3.8 }, sources: ['places/masjid-al-haram/notes/kaaba-inside.md#door'], budget: { tris: 6000 },
};

export function build(M, granite) {
  M = asM(M);
  const G = new Group(); G.name = 'kaaba-door'; G.position.set(BODY.hx, DOOR.y, DOOR.z); G.rotation.y = Math.PI / 2;   // local x along the wall, z out
  const { w, h, frame: f, set: d } = DOOR, hw = w / 2;
  const L = doorLeaf(), R = revealTile();
  const lit = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.uLamp = M.U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * diffuseColor.rgb * 0.16;'); }; m.customProgramCacheKey = () => 'mah-gold-lit'; M.envMats.push(m); return m; };
  const gold = lit(new MeshStandardMaterial({ map: L.map, bumpMap: L.bump, bumpScale: 5, metalness: 1, roughness: 0.34, envMap: M.env.day, envMapIntensity: 1.25 }));
  const rev = lit(new MeshStandardMaterial({ map: R.map, bumpMap: R.bump, bumpScale: 4, metalness: 1, roughness: 0.36, envMap: M.env.day, envMapIntensity: 1.2 }));
  const timber = new MeshStandardMaterial({ map: wood(), color: 0x7a4a26, roughness: 0.55, envMap: M.env.day, envMapIntensity: 0.3 });
  // the leaves, each hinged on its outer edge
  const leaves = [];
  for (const s of [-1, 1]) {
    const p = new Group(); p.position.set(s * hw, 0, -d);
    const face = new PlaneGeometry(hw - 0.004, h); if (s < 0) { /* the canvas has its stile on the right: the left leaf as drawn */ } else { const u = face.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }
    const m = new Mesh(face, gold); m.position.set(-s * hw / 2, h / 2, 0); p.add(m);
    const slab = new BoxGeometry(hw - 0.004, h, 0.07); const b = new Mesh(slab, timber); b.position.set(-s * hw / 2, h / 2, -0.037); p.add(b);
    // the timber back: rails, a round boss, slats
    const back = []; for (const [x, y, bw, bh] of [[0, 0.09, 0.8, 0.14], [0, h - 0.09, 0.8, 0.14], [0, 1.28, 0.8, 0.12], [-0.35, h / 2, 0.12, h - 0.1], [0.35, h / 2, 0.12, h - 0.1]]) back.push(box(bw, bh, 0.03, x, y, -0.085));
    for (let k = 0; k < 6; k++) back.push(box(0.54, 0.09, 0.02, 0, 2.2 + k * 0.145, -0.08)); back.push(new CylinderGeometry(0.22, 0.24, 0.03, 28).rotateX(Math.PI / 2).translate(0, 1.72, -0.085), new CylinderGeometry(0.22, 0.24, 0.03, 28).rotateX(Math.PI / 2).translate(0, 0.72, -0.085));
    const bk = new Mesh(merge(back), timber); bk.position.x = -s * hw / 2; p.add(bk);
    // the ring handle: a heart hung from a boss
    const heart = new Shape(); heart.moveTo(0, -0.075); heart.bezierCurveTo(-0.1, -0.01, -0.075, 0.055, -0.03, 0.05); heart.quadraticCurveTo(-0.005, 0.045, 0, 0.025); heart.quadraticCurveTo(0.005, 0.045, 0.03, 0.05); heart.bezierCurveTo(0.075, 0.055, 0.1, -0.01, 0, -0.075);
    const hole = new Path(); hole.moveTo(0, -0.052); hole.bezierCurveTo(-0.07, -0.005, -0.055, 0.036, -0.03, 0.033); hole.quadraticCurveTo(-0.004, 0.03, 0, 0.008); hole.quadraticCurveTo(0.004, 0.03, 0.03, 0.033); hole.bezierCurveTo(0.055, 0.036, 0.07, -0.005, 0, -0.052); heart.holes.push(hole);
    const hg = merge([new ExtrudeGeometry(heart, { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, 0.028), box(0.05, 0.05, 0.035, 0, 0.06, 0.02)]);
    const hd = new Mesh(hg, M.gold); hd.position.set(-s * (hw - 0.13), 1.72, 0.004); p.add(hd);
    leaves.push([p, s]); G.add(p);
  }
  // the lock: a dark bronze bar with a gilt plate, hung on two staples; it goes with the right leaf when that opens
  const lock = new Group(); const bronze = new MeshStandardMaterial({ color: 0x2c1c12, metalness: 0.8, roughness: 0.42, envMap: M.env.day }); M.envMats.push(bronze);
  lock.add(new Mesh(merge([box(0.38, 0.085, 0.07, 0, 0, 0.07), new CylinderGeometry(0.014, 0.014, 0.44, 8).rotateZ(Math.PI / 2).translate(0.03, 0.09, 0.07), box(0.03, 0.07, 0.04, -0.13, 0.065, 0.07), box(0.03, 0.07, 0.04, 0.13, 0.065, 0.07), new CylinderGeometry(0.03, 0.012, 0.04, 8).rotateZ(Math.PI / 2).translate(-0.21, 0, 0.07), new CylinderGeometry(0.012, 0.03, 0.04, 8).rotateZ(Math.PI / 2).translate(0.21, 0, 0.07)]), bronze),
    new Mesh(merge([box(0.24, 0.035, 0.004, 0, 0, 0.108), box(0.035, 0.05, 0.06, -0.06, 0.09, 0.05), box(0.035, 0.05, 0.06, 0.06, 0.09, 0.05)]), M.gold));
  lock.position.set(-hw + 0.03, 1.38, 0); leaves[1][0].add(lock);
  // the splayed reveals and lintel (uv: one roundel a tile), then the gilt jamb proud of the wall
  const q = (a, b, c, e, nu, nv) => geom([...a, ...b, ...c, ...e], [0, 0, nu, 0, nu, nv, 0, nv], [0, 1, 2, 0, 2, 3]);
  const o = hw + f, z1 = 0.03, H1 = h + f;
  const revs = [q([-o, 0, z1], [-hw, 0, -d], [-hw, h, -d], [-o, H1, z1], 1, 5), q([hw, 0, -d], [o, 0, z1], [o, H1, z1], [hw, h, -d], 1, 5), q([-hw, h, -d], [hw, h, -d], [o, H1, z1], [-o, H1, z1], 3, 1)];
  G.add(new Mesh(merge(revs), rev));
  const jamb = merge([box(0.09, H1 + 0.09, 0.09, -o - 0.045, H1 / 2 + 0.045, 0.02), box(0.09, H1 + 0.09, 0.09, o + 0.045, H1 / 2 + 0.045, 0.02), box(o * 2, 0.09, 0.09, 0, H1 + 0.045, 0.02), box(0.02, H1, 0.02, -o - 0.02, H1 / 2, 0.075), box(0.02, H1, 0.02, o + 0.02, H1 / 2, 0.075)]);
  G.add(new Mesh(jamb, M.gold));
  // the threshold, the sill stone and its boss
  const th = new Mesh(new BoxGeometry(o * 2, 0.03, d + 0.03), M.gold); th.position.set(0, -0.012, -d / 2); G.add(th);
  if (granite) {   // one long stone: its face is tiled, mirrored to and fro, from inside a single block of the granite sheet
    const n = 6, l = 2.9 / n, L2 = []; for (let i = 0; i < n; i++) { const b = box(l, 0.42, 0.16, -1.45 + l * (i + 0.5), -0.21, 0.08), U = b.attributes.uv; for (let k = 0; k < U.count; k++) { const u = i % 2 ? 1 - U.getX(k) : U.getX(k); U.setXY(k, 0.022 + u * 0.121, 0.022 + U.getY(k) * 0.2); } L2.push(b); }
    const s = new Mesh(merge(L2), granite); s.receiveShadow = true; G.add(s);
  }
  const boss = new Mesh(merge([new CylinderGeometry(0.085, 0.09, 0.016, 28).rotateX(Math.PI / 2), new TorusGeometry(0.075, 0.006, 6, 28).translate(0, 0, 0.01), new CylinderGeometry(0.035, 0.05, 0.014, 20).rotateX(Math.PI / 2).translate(0, 0, 0.012)]), M.gold); boss.position.set(0, -0.2, 0.166); G.add(boss);
  let last = 0;
  G.userData.setOpen = (k) => { if (k === last) return; last = k; for (const [p, s] of leaves) p.rotation.y = -s * k * 1.63; };
  return G;
}
