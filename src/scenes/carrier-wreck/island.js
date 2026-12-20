// The island: small and set far aft on the starboard side, as on the newest class and as close photos show it: ONE
// compact block on the deck edge, near-vertical walls; above it two bridge tiers standing a little proud forward and
// inboard, each with its band of tilted windows and a railed gallery round it; on top the radar house with a big square
// flat array in each face; then one thick enclosed mast with one platform, a yard of aerials, the big dome and a slim
// pole. 20 m long, 10 m wide, ~21 m to the bridge roof, ~27 m to the radar house's roof, ~42 m to the dome, ~47 m to the
// pole's tip. No hull number, name or emblem on it.
// By night some of its amber floodlights still burn; others flicker and fail.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, BoxGeometry, CylinderGeometry,
  SphereGeometry, Color, InstancedMesh, Matrix4, Sprite, SpriteMaterial, AdditiveBlending, Vector3, Vector4,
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
  // a gallery: a ledge standing out from a wall, its shaded underside and a rail along its edge
  const ledge = (xa, xb, za, zb, y, out) => {
    const sx = xb - xa + 2 * out, sz = zb - za + 2 * out, mx = (xa + xb) / 2, mz = (za + zb) / 2;
    steel.push(box(mx, y, mz, sx, 0.22, sz));
    dark.push(box(mx, y - 0.25, mz, sx - 0.3, 0.3, sz - 0.3));
    for (const [px, pz, lx, lz] of [[mx, za - out + 0.05, sx, 0.06], [mx, zb + out - 0.05, sx, 0.06], [xa - out + 0.05, mz, 0.06, sz], [xb + out - 0.05, mz, 0.06, sz]]) {
      dark.push(box(px, y + 1.05, pz, lx, 0.07, lz)); dark.push(box(px, y + 0.6, pz, lx, 0.05, lz));
    }
  };
  const winBand = (xa, xb, z, y0, y1, out, alongZ = false, pitch = 1.6) => {
    const n = Math.max(2, Math.round((xb - xa) / pitch)), w = (xb - xa) / n, parts = [];
    for (let k = 0; k < n; k++) {
      const g = new BoxGeometry(w - 0.22, y1 - y0, 0.2); g.rotateX(out * 0.22);
      if (alongZ) { g.rotateY(Math.PI / 2); g.translate(z, (y0 + y1) / 2, xa + w * (k + 0.5)); } else g.translate(xa + w * (k + 0.5), (y0 + y1) / 2, z);
      parts.push(g);
    }
    return mergeGeometries(parts);
  };
  const bandAll = (xa, xb, za, zb, y0, y1, pitch) => {
    glass.push(winBand(xa + 0.3, xb - 0.3, za - 0.06, y0, y1, -1, false, pitch)); glass.push(winBand(xa + 0.3, xb - 0.3, zb + 0.06, y0, y1, 1, false, pitch));
    glass.push(winBand(za + 0.3, zb - 0.3, xb + 0.06, y0, y1, 1, true, pitch)); glass.push(winBand(za + 0.3, zb - 0.3, xa - 0.06, y0, y1, 1, true, pitch));
  };
  // ONE compact block, as close photos of the newest class show it: near-vertical walls from the deck up to the bridge
  // levels, the full 20 x 10 m footprint, with doors and a few small ports low down
  // the block rises in three steps, each set back a little, with a railed walkway round each step (the silhouette breaks
  // that close photos show from every side): deck to +5.2, to +9.4, to +13.6
  steel.push(frustum(x0, x1, z0, z1, Y, Y + 5.2, 0.12, 0.1));
  steel.push(frustum(x0 + 0.5, x1 - 0.2, z0 + 0.3, z1 - 0.1, Y + 5.2, Y + 9.4, 0.12, 0.1));
  steel.push(frustum(x0 + 0.9, x1 - 0.4, z0 + 0.5, z1 - 0.2, Y + 9.4, Y + 13.6, 0.12, 0.1));
  for (let k = 0; k < 3; k++) dark.push(box(x0 + 4 + k * 6, Y + 1.2, z0 - 0.02, 1.2, 2.2, 0.1));
  // small square ports, set in (a dark recess with a pale sill under it)
  for (let k = 0; k < 6; k++) { const xx = x0 + 2.5 + k * 3.1, yy = Y + 6.3 + (k % 2) * 3.4, zz = z0 + 0.35 + (yy > Y + 9.4 ? 0.2 : 0);
    glass.push(box(xx, yy, zz, 0.9, 0.7, 0.12)); white.push(box(xx, yy - 0.42, zz - 0.08, 1.1, 0.08, 0.2)); }
  for (let k = 0; k < 3; k++) glass.push(box(x1 - 0.3, Y + 7.5, z0 + 2.5 + k * 2.6, 0.12, 0.7, 0.9));
  // the flat radar arrays on the block's upper step, one on each face (the big pale square panels of close photos),
  // standing just proud of the wall in a frame
  const arr = (x, z, ry, s) => { const g = new BoxGeometry(s, s, 0.25); g.rotateX(-0.05); g.rotateY(ry); g.translate(x, Y + 11.2, z); radar.push(g);
    const f = new BoxGeometry(s + 0.45, s + 0.45, 0.16); f.rotateX(-0.05); f.rotateY(ry); f.translate(x - Math.sin(ry) * 0.08, Y + 11.2, z - Math.cos(ry) * 0.08); white.push(f); };
  arr(x1 - 0.35, cz + 0.2, Math.PI / 2, 3.6); arr(cx + 2, z0 + 0.5, Math.PI, 3.6); arr(x0 + 0.8, cz, -Math.PI / 2, 3.2);
  // the bridge levels above it, standing a little proud of the block forward and inboard: two tiers, each with its band
  // of tilted windows all round and a gallery with rails round it (the flag bridge, then the navigation bridge)
  const bx0 = x0 + 0.2, bx1 = x1 + 0.8, bz0 = z0 - 0.6, bz1 = z1 - 0.1;
  steel.push(frustum(bx0, bx1, bz0, bz1, Y + 13.6, Y + 17.0, 0.0, 0.0));
  bandAll(bx0, bx1, bz0, bz1, Y + 14.6, Y + 16.3, 1.4);
  ledge(bx0, bx1, bz0, bz1, Y + 13.6, 0.9);
  // the walkways round the lower steps
  ledge(x0 + 0.5, x1 - 0.2, z0 + 0.3, z1 - 0.1, Y + 5.2, 0.85);
  ledge(x0 + 0.9, x1 - 0.4, z0 + 0.5, z1 - 0.2, Y + 9.4, 0.85);
  // window hoods: a dark visor over each bridge band, so the glass reads set in, not painted on
  for (const [a0, a1, b0, b1, yy] of [[bx0, bx1, bz0, bz1, Y + 16.45], [x0 + 0.6, x1 + 1.2, z0 - 0.9, z1 - 0.3, Y + 20.05]]) {
    steel.push(box((a0 + a1) / 2, yy, b0 - 0.25, a1 - a0 + 0.4, 0.12, 0.6)); steel.push(box(a1 + 0.25, yy, (b0 + b1) / 2, 0.6, 0.12, b1 - b0 + 0.4));
    steel.push(box(a0 - 0.25, yy, (b0 + b1) / 2, 0.6, 0.12, b1 - b0 + 0.4));
  }
  const nx0 = x0 + 0.6, nx1 = x1 + 1.2, nz0 = z0 - 0.9, nz1 = z1 - 0.3;
  steel.push(frustum(nx0, nx1, nz0, nz1, Y + 17.0, Y + 20.6, 0.0, 0.0));
  bandAll(nx0, nx1, nz0, nz1, Y + 17.7, Y + 19.9, 1.3);
  ledge(nx0, nx1, nz0, nz1, Y + 17.0, 1.1);
  steel.push(box((nx0 + nx1) / 2, Y + 20.75, (nz0 + nz1) / 2, nx1 - nx0 + 0.8, 0.3, nz1 - nz0 + 0.8));   // the bridge's roof, a little overhanging
  // the radar house on top: a smaller block, walls leaning in, a big square flat array set in each of its four faces
  const rx0 = x0 + 2.2, rx1 = x1 - 1.6, rz0 = z0 + 0.8, rz1 = z1 - 1.0;
  steel.push(frustum(rx0, rx1, rz0, rz1, Y + 20.9, Y + 27.0, 0.7, 0.6));
  const face = (x, z, ry, s) => {
    const g = new BoxGeometry(s, s, 0.22); g.rotateX(-0.11); g.rotateY(ry); g.translate(x, Y + 24.0, z); radar.push(g);
    const f = new BoxGeometry(s + 0.5, s + 0.5, 0.14); f.rotateX(-0.11); f.rotateY(ry); f.translate(x - Math.sin(ry) * 0.05, Y + 24.0, z - Math.cos(ry) * 0.05); white.push(f);
  };
  face(rx1 - 0.35, (rz0 + rz1) / 2, Math.PI / 2, 4.4); face(rx0 + 0.35, (rz0 + rz1) / 2, -Math.PI / 2, 4.4);
  face((rx0 + rx1) / 2, rz0 + 0.3, Math.PI, 4.4); face((rx0 + rx1) / 2, rz1 - 0.3, 0, 4.4);
  dark.push(box((rx0 + rx1) / 2 - 3, Y + 27.3, (rz0 + rz1) / 2 + 1.5, 3.0, 0.6, 2.6));   // a grille over the uptakes
  // the mast: one thick enclosed tower, square and tapering, with one platform part way up, a yard of aerials athwartships
  // and the big dome on top, then a slim pole with whips
  const mx = cx + 1.0, mz = cz;
  steel.push(frustum(mx - 1.8, mx + 1.8, mz - 1.7, mz + 1.7, Y + 27, Y + 39.5, 0.5, 0.45));
  steel.push(box(mx, Y + 33.0, mz, 6.4, 0.3, 5.6)); dark.push(box(mx, Y + 32.7, mz, 6.0, 0.3, 5.2));
  dark.push(box(mx, Y + 34.0, mz - 2.8, 6.4, 0.05, 0.05)); dark.push(box(mx, Y + 34.0, mz + 2.8, 6.4, 0.05, 0.05));
  dark.push(box(mx + 3.2, Y + 34.0, mz, 0.05, 0.05, 5.6)); dark.push(box(mx - 3.2, Y + 34.0, mz, 0.05, 0.05, 5.6));
  steel.push(box(mx + 0.3, Y + 37.4, mz, 0.8, 0.4, 11.5));   // the yard
  // the broad upper platform under the dome, railed, with its small domes and boxes at the corners (the mast's widest
  // break in close photos), and a smaller one low on the mast
  steel.push(box(mx, Y + 38.6, mz, 7.6, 0.3, 6.6)); dark.push(box(mx, Y + 38.3, mz, 7.2, 0.35, 6.2));
  for (const [lx, lz, sx, sz] of [[0, -3.3, 7.6, 0.05], [0, 3.3, 7.6, 0.05], [3.8, 0, 0.05, 6.6], [-3.8, 0, 0.05, 6.6]]) { dark.push(box(mx + lx, Y + 39.6, mz + lz, sx, 0.06, sz)); dark.push(box(mx + lx, Y + 39.1, mz + lz, sx, 0.05, sz)); }
  for (const [ox, oz, rr] of [[3.0, -2.6, 0.75], [-3.0, 2.6, 0.75], [3.0, 2.5, 0.55], [-2.9, -2.5, 0.6]]) { const d = new SphereGeometry(rr, 14, 9); d.translate(mx + ox, Y + 39.2 + rr * 0.8, mz + oz); white.push(d); }
  steel.push(box(mx, Y + 29.0, mz, 5.0, 0.25, 4.6));
  for (const [ox, oz] of [[2.3, 2.0], [-2.3, -2.0]]) { const d = new SphereGeometry(0.6, 12, 8); d.translate(mx + ox, Y + 29.6, mz + oz); white.push(d); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = new CylinderGeometry(0.04, 0.04, 2.2 + k * 0.5, 4); a.translate(mx + 0.3, Y + 36.3 - k * 0.2, mz + s * (1.8 + k * 1.6)); dark.push(a); }
  // flat panels on the mast's faces (the smaller arrays) and two dishes on the platform
  for (const [ry, ox, oz] of [[Math.PI / 2, 1.55, 0], [-Math.PI / 2, -1.55, 0], [0, 0, 1.45], [Math.PI, 0, -1.45]]) { const g = new BoxGeometry(2.0, 2.4, 0.15); g.rotateY(ry); g.translate(mx + ox, Y + 30.2, mz + oz); radar.push(g); }
  for (const [x, z, r, ry] of [[mx + 2.4, mz - 2.0, 0.7, 0.5], [mx - 2.4, mz + 1.9, 0.6, 2.6]]) { const d = new CylinderGeometry(r, r * 0.3, 0.3, 14); d.rotateZ(Math.PI / 2); d.rotateY(ry); d.translate(x, Y + 33.9, z); white.push(d); }
  { const st = new CylinderGeometry(0.7, 0.9, 1.0, 10); st.translate(mx, Y + 40.0, mz); steel.push(st); }
  { const d = new SphereGeometry(1.7, 22, 14); d.translate(mx, Y + 41.9, mz); white.push(d); }
  { const pl = new CylinderGeometry(0.07, 0.14, 4.0, 6); pl.translate(mx, Y + 45.2, mz); dark.push(pl); }
  // two small domes on the radar house's after corners, whips along its roof
  for (const [x, z] of [[rx0 + 1.2, rz0 + 1.0], [rx0 + 1.2, rz1 - 1.0]]) { const d = new SphereGeometry(0.95, 16, 10); d.translate(x, Y + 28.0, z); white.push(d); const st = new CylinderGeometry(0.4, 0.5, 0.8, 8); st.translate(x, Y + 27.2, z); steel.push(st); }
  for (let i = 0; i < 5; i++) { const a = new CylinderGeometry(0.04, 0.06, 2.4 + (i % 3), 5); a.translate(rx0 + 3 + i * 2.6, Y + 28.4 + (i % 3) * 0.4, (i % 2 ? rz0 + 0.6 : rz1 - 0.6)); dark.push(a); }
  steel.push(box(x0 - 0.5, Y + 1.8, cz, 1.2, 3.6, 6));   // a store on the deck at the block's after end
  // the gear on the block's inboard face at deck level, as close photos show it: lockers, hose reels, a ladder up to the
  // first gallery, pipes and cable runs up the wall
  for (const [xx, w, h] of [[x0 + 2.2, 1.6, 1.8], [x0 + 7.5, 1.1, 1.4], [x0 + 11.2, 2.0, 1.9], [x0 + 16.5, 1.3, 1.6]]) steel.push(box(xx, Y + h / 2, z0 - 0.45, w, h, 0.8));
  for (const xx of [x0 + 5.5, x0 + 14.2]) { const r = new CylinderGeometry(0.55, 0.55, 0.4, 12); r.rotateX(Math.PI / 2); r.translate(xx, Y + 1.1, z0 - 0.3); dark.push(r); }
  dark.push(box(x0 + 9.4, Y + 6.8, z0 - 0.35, 0.5, 13.6, 0.08)); for (let k = 0; k < 24; k++) dark.push(box(x0 + 9.4, Y + 0.6 + k * 0.55, z0 - 0.4, 0.5, 0.05, 0.12));
  for (const xx of [x0 + 1.0, x0 + 4.2, x0 + 18.8]) dark.push(box(xx, Y + 7, z0 - 0.12, 0.18, 14, 0.18));
  const lampY = [Y + 13.4, Y + 9, Y + 20.4];
  const steelM = underwater(steelMaterial(U, { tint: [0.8, 0.81, 0.83] }), U, { tag: 'isl' });
  // the floodlights' pools: each burning lamp throws a warm fan of light down the wall and onto the deck below it (as night
  // photos show: lit patches under dark fixtures, not glowing dots)
  const uLamp = { value: Array.from({ length: 9 }, () => new Vector4(0, 0, 0, 0)) };
  steelM.onBeforeCompile = ((prev) => (sh, r) => {
    prev(sh, r);
    sh.uniforms.uLamp = uLamp;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uLamp[9];')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 pool = vec3(0.0);
          for (int i = 0; i < 9; i++) { vec4 Lp = uLamp[i]; if (Lp.w <= 0.0) continue; vec3 d = vSL - Lp.xyz;
            if (d.y > 0.8) continue;
            pool += vec3(1.0, 0.6, 0.24) * Lp.w * exp(-(d.x * d.x + d.z * d.z) / (2.2 + 0.9 * -d.y) - max(0.0, -d.y) / 4.5); }
          totalEmissiveRadiance += diffuseColor.rgb * pool * 1.8; }`);
  })(steelM.onBeforeCompile);
  const darkM = underwater(new MeshStandardMaterial({ color: 0x2c2e31, roughness: 0.6, metalness: 0.3 }), U, { tag: 'isd' });
  const glassM = underwater(new MeshStandardMaterial({ color: 0x0b1216, roughness: 0.08, metalness: 0.6, emissive: 0x000000 }), U, { tag: 'isg' });
  const whiteM = underwater(new MeshStandardMaterial({ color: 0xd6d5cf, roughness: 0.55 }), U, { tag: 'isw' });
  const radarM = underwater(new MeshStandardMaterial({ color: 0x80858c, roughness: 0.45, metalness: 0.2 }), U, { tag: 'isr' });
  for (const [list, m] of [[steel, steelM], [dark, darkM], [glass, glassM], [white, whiteM], [radar, radarM]]) {
    const g = mergeGeometries(list.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; })); group.add(new Mesh(g, m));
  }

  // the floodlights: amber lamps on the island's faces and the mast; by night some burn, some flicker, some fail
  const lamps = [];
  const lampAt = [[x0 + 0.3, lampY[0], z0 + 3], [x0 + 0.3, lampY[0], z0 + 7], [x0 + 6, lampY[1], z0 - 0.2], [x0 + 14, lampY[1], z0 - 0.2],
    [x1 - 5, lampY[0], z0 - 0.5], [x1 + 1.4, lampY[2], cz], [x0 + 3, Y + 4.2, z0 - 0.2], [x0 + 16, Y + 5.6, z0 - 0.2], [x0 + 9, Y + 16.9, z0 - 1.6]];
  const glow = glowTexture();
  for (const [i, p] of lampAt.entries()) {
    const s = new Sprite(new SpriteMaterial({ map: glow, color: 0xffb35a, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
    s.position.set(...p); s.scale.setScalar(3); s.userData = { seed: i * 1.37, mode: [0, 0, 1, 0, 2, 0, 1, 2, 0][i] };   // 0 burning, 1 flickering, 2 dead
    lamps.push(s); group.add(s);
  }
  const red = new Sprite(new SpriteMaterial({ map: glow, color: 0xff3020, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  red.position.set(mx, Y + 47.3, mz); red.scale.setScalar(3.5); group.add(red);
  let night = 0;
  return {
    group,
    update(t, n) {
      night = n;
      for (const s of lamps) {
        const { seed, mode } = s.userData;
        let on = mode === 0 ? 1 : mode === 1 ? (Math.sin(t * 7.3 + seed * 9) + Math.sin(t * 13.1 + seed * 4) > 0.6 ? 1 : 0.12) * (Math.sin(t * 0.31 + seed) > -0.3 ? 1 : 0) : 0;
        s.material.opacity = on * night * 0.55; s.visible = night > 0.02 && on > 0;
        const k = lamps.indexOf(s); uLamp.value[k].set(s.position.x, s.position.y, s.position.z, on * night);
      }
      red.material.opacity = night * (Math.sin(t * 2.2) > 0 ? 0.9 : 0.15); red.visible = night > 0.02;
      glassM.emissive.setRGB(0.12, 0.065, 0.025).multiplyScalar(night * (0.6 + 0.4 * Math.sin(t * 9.1) * Math.sin(t * 3.7)));
    },
    applyColors() {},
  };
}
