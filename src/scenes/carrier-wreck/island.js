// The island: small and set far aft on the starboard side, as on the newest class and as close photos show it: ONE
// compact block with walls sloping in, the big square flat radar faces set flush high in its walls (one to each
// quarter, in pale frames), the bridge level with windows all round, a smaller upper level carrying white radomes at
// its corners, and one thick enclosed mast with three platforms, a yard, dishes and whip aerials, the big dome and a
// pole on top. 20 m long, 10 m wide, ~25 m to the upper level and ~45 m to the dome, ~49 m to the pole's tip. No hull number, name or emblem on it.
// By night some of its amber floodlights still burn; others flicker and fail.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, BoxGeometry, CylinderGeometry,
  SphereGeometry, Color, InstancedMesh, Matrix4, Sprite, SpriteMaterial, AdditiveBlending, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DECK, ISLAND } from './hull.js';
import { steelMaterial } from './hull.js';
import { glowTexture } from '../../tex.js';

// a box whose walls lean inwards: footprint x0..x1, z0..z1 at y0, inset by `ins` at y1
function frustum(x0, x1, z0, z1, y0, y1, ins = 0.6, insZ = ins) {
  const b = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], t = [[x0 + ins, z0 + insZ], [x1 - ins, z0 + insZ], [x1 - ins, z1 - insZ], [x0 + ins, z1 - insZ]];
  const pos = [];
  const quad = (a, b2, c, d) => pos.push(...a, ...b2, ...c, ...a, ...c, ...d);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad([b[i][0], y0, b[i][1]], [t[i][0], y1, t[i][1]], [t[j][0], y1, t[j][1]], [b[j][0], y0, b[j][1]]);
  }
  quad([t[0][0], y1, t[0][1]], [t[3][0], y1, t[3][1]], [t[2][0], y1, t[2][1]], [t[1][0], y1, t[1][1]]);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
const box = (cx, cy, cz, sx, sy, sz) => { const g = new BoxGeometry(sx, sy, sz); g.translate(cx, cy, cz); return g; };

export function buildIsland(U, underwater) {
  const group = new Group();
  const { x0, x1, z0, z1 } = ISLAND, Y = DECK;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const steel = [], dark = [], glass = [], white = [], radar = [];
  // ONE compact block with walls sloping in (the stealthy shape every photo of the newest class shows), 17 m high
  steel.push(frustum(x0, x1, z0, z1, Y, Y + 17, 1.1, 0.9));
  // the bridge level: a little wider than the block's top, windows all round in tilted panes
  const bx0 = x0 + 0.6, bx1 = x1 - 0.6, bz0 = z0 + 0.4, bz1 = z1 - 0.4;
  steel.push(frustum(bx0, bx1, bz0, bz1, Y + 17, Y + 17.6, -0.2, -0.2));
  steel.push(frustum(bx0 - 0.2, bx1 + 0.2, bz0 - 0.2, bz1 + 0.2, Y + 20.4, Y + 21.0, 0.3, 0.3));
  const winBand = (xa, xb, z, y0, y1, out, alongZ = false) => {
    const n = Math.max(2, Math.round((xb - xa) / 1.5)), w = (xb - xa) / n, parts = [];
    for (let k = 0; k < n; k++) {
      const g = new BoxGeometry(w - 0.25, y1 - y0, 0.25); g.rotateX(out * 0.25);
      if (alongZ) { g.rotateY(Math.PI / 2); g.translate(z, (y0 + y1) / 2, xa + w * (k + 0.5)); } else g.translate(xa + w * (k + 0.5), (y0 + y1) / 2, z);
      parts.push(g);
    }
    return mergeGeometries(parts);
  };
  glass.push(winBand(bx0 + 0.3, bx1 - 0.3, bz0 + 0.1, Y + 17.7, Y + 20.3, -1));
  glass.push(winBand(bx0 + 0.3, bx1 - 0.3, bz1 - 0.1, Y + 17.7, Y + 20.3, 1));
  glass.push(winBand(bz0 + 0.3, bz1 - 0.3, bx1 - 0.1, Y + 17.7, Y + 20.3, 1, true));
  glass.push(winBand(bz0 + 0.3, bz1 - 0.3, bx0 + 0.1, Y + 17.7, Y + 20.3, 1, true));
  steel.push(frustum(bx0 + 0.3, bx1 - 0.3, bz0 + 0.3, bz1 - 0.3, Y + 17.6, Y + 20.4, 0.0, 0.0));   // the bridge's inner wall behind the panes
  // the upper level over the bridge: a smaller block carrying the radomes at its corners
  steel.push(frustum(x0 + 3.0, x1 - 3.0, z0 + 1.8, z1 - 1.6, Y + 21, Y + 25, 0.5, 0.4));
  // catwalks round the block at two levels and round the bridge, each a ledge with a dark rail
  for (const [y, k] of [[Y + 8.5, 0.55], [Y + 13, 0.84], [Y + 17.1, 1.0]]) {
    const ix = 1.1 * k, iz = 0.9 * k;
    steel.push(box(cx, y, z0 + iz - 0.6, x1 - x0 - 2 * ix + 0.6, 0.25, 1.3)); dark.push(box(cx, y + 0.55, z0 + iz - 1.2, x1 - x0 - 2 * ix + 0.6, 0.06, 0.06));
    steel.push(box(x1 - ix + 0.6, y, cz, 1.3, 0.25, z1 - z0 - 2 * iz)); dark.push(box(x1 - ix + 1.2, y + 0.55, cz, 0.06, 0.06, z1 - z0 - 2 * iz));
    steel.push(box(x0 + ix - 0.6, y, cz, 1.3, 0.25, z1 - z0 - 2 * iz)); dark.push(box(x0 + ix - 1.2, y + 0.55, cz, 0.06, 0.06, z1 - z0 - 2 * iz));
    dark.push(box(cx, y - 0.2, z0 + iz - 0.45, x1 - x0 - 2 * ix + 0.4, 0.15, 0.9));   // the ledge's shaded underside
  }
  // the flat radar faces: big square panels set flush in the block's sloping walls, one to each quarter (fore and aft
  // faces and both sides), each in a pale frame, as the photos show them high on the block
  const face = (x, z, ry, s) => {
    const g = new BoxGeometry(s, s, 0.25); g.rotateX(-0.08); g.rotateY(ry); g.translate(x, Y + 12.2, z); radar.push(g);
    const f = new BoxGeometry(s + 0.6, s + 0.6, 0.18); f.rotateX(-0.08); f.rotateY(ry); f.translate(x - Math.sin(ry) * 0.06, Y + 12.2, z - Math.cos(ry) * 0.06); white.push(f);
  };
  face(x1 - 0.55, cz, Math.PI / 2, 5.0); face(x0 + 0.55, cz, -Math.PI / 2, 5.0);
  face(cx + 2.5, z0 + 0.42, Math.PI, 4.6); face(cx + 2.5, z1 - 0.42, 0, 4.6);
  // small square windows low down, few and dark; doors at deck level
  for (let k = 0; k < 5; k++) glass.push(box(x0 + 3 + k * 3.4, Y + 5.2, z0 + 0.62, 1.0, 0.8, 0.15));
  for (let k = 0; k < 3; k++) dark.push(box(x0 + 4 + k * 6, Y + 1.2, z0 + 0.05, 1.2, 2.2, 0.1));
  // the mast: one thick enclosed tower rising from the upper level, tapering, with three platforms; above it a slimmer
  // pole carrying the big dome, the yards and the whip aerials
  const mx = cx + 1.2, mz = cz + 0.4;
  steel.push(frustum(mx - 2.4, mx + 2.4, mz - 2.2, mz + 2.2, Y + 25, Y + 36, 0.8, 0.75));
  steel.push(frustum(mx - 1.4, mx + 1.4, mz - 1.3, mz + 1.3, Y + 36, Y + 41, 0.45, 0.4));
  for (const [yy, w, d] of [[Y + 29, 9.6, 8.4], [Y + 33.5, 8.2, 7.2], [Y + 37.8, 5.0, 4.4]]) {   // two broad platforms low on the mast, a small one above
    steel.push(box(mx, yy, mz, w, 0.35, d)); dark.push(box(mx, yy - 0.35, mz, w - 0.4, 0.3, d - 0.4)); dark.push(box(mx, yy + 0.55, mz - d / 2, w, 0.05, 0.05)); dark.push(box(mx + w / 2, yy + 0.55, mz, 0.05, 0.05, d));
  }
  steel.push(box(mx + 0.4, Y + 35.4, mz, 0.9, 0.45, 13.5));   // the yard, athwartships
  steel.push(box(mx + 0.4, Y + 39.6, mz, 0.6, 0.35, 8.5));
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = new CylinderGeometry(0.04, 0.04, 2.2 + k * 0.5, 4); a.translate(mx + 0.4, Y + 34.4 - k * 0.2, mz + s * (2.2 + k * 1.9)); dark.push(a); }
  { const p = new CylinderGeometry(0.2, 0.35, 4.5, 8); p.translate(mx, Y + 43.2, mz); steel.push(p); }
  { const p = new CylinderGeometry(0.06, 0.12, 3.5, 6); p.translate(mx, Y + 47.0, mz); dark.push(p); }
  // radomes and dishes
  const dome = (x, y, z, r) => { const g = new SphereGeometry(r, 20, 12); g.translate(x, y, z); white.push(g); const st = new CylinderGeometry(r * 0.5, r * 0.6, 1.0, 10); st.translate(x, y - r * 0.85, z); steel.push(st); };
  dome(mx, Y + 42.6, mz, 1.6);                                       // the big dome over the mast
  dome(x0 + 3.6, Y + 26.4, z0 + 2.7, 1.3); dome(x1 - 3.6, Y + 26.4, z0 + 2.7, 1.3);
  dome(x0 + 3.6, Y + 26.4, z1 - 2.4, 1.3); dome(x1 - 3.4, Y + 26.4, z1 - 2.4, 1.15);
  dome(mx + 2.6, Y + 30.2, mz - 2.4, 0.8); dome(mx - 2.6, Y + 34.7, mz + 2.2, 0.7);
  for (const [x, y, z, r, ry] of [[x1 - 1.2, Y + 22.5, z0 + 2.2, 0.9, 0.4], [x0 + 1.4, Y + 22.5, z1 - 2.0, 0.8, 2.6], [mx - 2.8, Y + 30.1, mz - 2.0, 0.6, -0.8]]) {
    const d = new CylinderGeometry(r, r * 0.3, 0.35, 16); d.rotateZ(Math.PI / 2); d.rotateY(ry); d.translate(x, y, z); white.push(d);   // dishes
  }
  // small gear on the upper level: aerials, a funnel-like uptake grille, lamps
  for (let i = 0; i < 7; i++) { const a = new CylinderGeometry(0.05, 0.07, 2.5 + (i % 3), 5); a.translate(x0 + 4 + i * 2.1, Y + 26.6 + (i % 3) * 0.4, z0 + 2 + (i % 2) * 6); dark.push(a); }
  dark.push(box(x0 + 5.5, Y + 25.3, cz + 1.5, 3.0, 0.6, 3.0));
  steel.push(box(x0 - 0.5, Y + 1.8, cz, 1.2, 3.6, 6));   // a store on the deck at the block's after end

  const steelM = underwater(steelMaterial(U, { tint: [0.8, 0.81, 0.83] }), U, { tag: 'isl' });
  const darkM = underwater(new MeshStandardMaterial({ color: 0x2c2e31, roughness: 0.6, metalness: 0.3 }), U, { tag: 'isd' });
  const glassM = underwater(new MeshStandardMaterial({ color: 0x0b1216, roughness: 0.08, metalness: 0.6, emissive: 0x000000 }), U, { tag: 'isg' });
  const whiteM = underwater(new MeshStandardMaterial({ color: 0xd6d5cf, roughness: 0.55 }), U, { tag: 'isw' });
  const radarM = underwater(new MeshStandardMaterial({ color: 0x3c4046, roughness: 0.4, metalness: 0.25 }), U, { tag: 'isr' });
  for (const [list, m] of [[steel, steelM], [dark, darkM], [glass, glassM], [white, whiteM], [radar, radarM]]) {
    const g = mergeGeometries(list.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; })); group.add(new Mesh(g, m));
  }

  // the floodlights: amber lamps on the island's faces and the mast; by night some burn, some flicker, some fail
  const lamps = [];
  const lampAt = [[x0 + 0.6, Y + 13.4, z0 + 3], [x0 + 0.6, Y + 13.4, z0 + 7], [x0 + 6, Y + 9, z0 + 0.1], [x0 + 14, Y + 9, z0 + 0.1],
    [x1 - 5, Y + 13.5, z0 + 0.4], [x1 + 0.2, Y + 21, cz], [x0 + 3, Y + 4.2, z0 + 0.1], [x0 + 16, Y + 5.6, z0 + 0.1], [x0 + 9, Y + 17.3, z0 - 0.3]];
  const glow = glowTexture();
  for (const [i, p] of lampAt.entries()) {
    const s = new Sprite(new SpriteMaterial({ map: glow, color: 0xffb35a, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
    s.position.set(...p); s.scale.setScalar(5); s.userData = { seed: i * 1.37, mode: [0, 0, 1, 0, 2, 0, 1, 2, 0][i] };   // 0 burning, 1 flickering, 2 dead
    lamps.push(s); group.add(s);
  }
  const red = new Sprite(new SpriteMaterial({ map: glow, color: 0xff3020, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  red.position.set(mx, Y + 48.8, mz); red.scale.setScalar(3.5); group.add(red);
  let night = 0;
  return {
    group,
    update(t, n) {
      night = n;
      for (const s of lamps) {
        const { seed, mode } = s.userData;
        let on = mode === 0 ? 1 : mode === 1 ? (Math.sin(t * 7.3 + seed * 9) + Math.sin(t * 13.1 + seed * 4) > 0.6 ? 1 : 0.12) * (Math.sin(t * 0.31 + seed) > -0.3 ? 1 : 0) : 0;
        s.material.opacity = on * night * 0.95; s.visible = night > 0.02 && on > 0;
      }
      red.material.opacity = night * (Math.sin(t * 2.2) > 0 ? 0.9 : 0.15); red.visible = night > 0.02;
      glassM.emissive.setRGB(0.12, 0.065, 0.025).multiplyScalar(night * (0.6 + 0.4 * Math.sin(t * 9.1) * Math.sin(t * 3.7)));
    },
    applyColors() {},
  };
}
