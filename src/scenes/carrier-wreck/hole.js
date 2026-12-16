// The torn hole in her port side, its lower lip just above the waterline, well forward: not a painted disc but an opening with
// depth. Round its ragged edge the plates are torn into petals and bent outwards (the blast came from inside), curling
// back along the side; through it the ship's insides show: the broken edges of three decks and the hangar deck,
// drooping or bulged by the blast, the side's vertical frames and the stringers between them, some snapped and bent out,
// all dark and sooty, lit from deep inside by the fire burning there and flickering with it. The flames that come out
// of it (fire.js) rise from the upper part of the opening and lick up the plating, and the soot above is in the steel.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, BoxGeometry, PlaneGeometry, DoubleSide, BackSide, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HOLE, hb, rimR, steelMaterial, HANGAR_DECK } from './hull.js';
import { rng } from '../../tex.js';

const SRC = [[HOLE.x + 2.5, HOLE.y - 2.0, -13.5, 1.0], [HOLE.x - 6.0, HOLE.y + 2.5, -10.5, 0.7], [HOLE.x + 7.0, HOLE.y + 3.5, -15.0, 0.55]];

// the inside: dark steel lit by the fire within (its light falls off quickly and flickers), the far walls burning
function interiorMaterial(U, underwater, side) {
  const m = new MeshStandardMaterial({ color: 0x121110, roughness: 0.92, metalness: 0.15, side });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHot = U.uHot;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHL; varying vec3 vHN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHL = position; vHN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHL; varying vec3 vHN; uniform float uHot;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec3 N = normalize(vHN) * (gl_FrontFacing ? 1.0 : -1.0);
          float e = 0.0;
          ${SRC.map(([x, y, z, w]) => `{ vec3 L = vec3(${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)}) - vHL; float d = length(L);
            e += ${w.toFixed(2)} * (0.1 + 0.9 * max(0.0, dot(N, L / d))) / (1.0 + d * d * 0.3); }`).join('\n          ')}
          float n = texture2D(uNoise, vHL.xy * 0.09 + vec2(0.0, -uTime * 0.35)).r * 0.6 + texture2D(uNoise, vHL.zy * 0.13 + vec2(uTime * 0.05, -uTime * 0.5)).g * 0.6;
          // the far walls and the lower decks are burning: flames moving up them
          float deep = smoothstep(-15.0, -8.0, vHL.z);
          float burn = deep * smoothstep(0.55, 0.85, n + 0.25 * (1.0 - smoothstep(${(HOLE.y - 6).toFixed(1)}, ${(HOLE.y + 6).toFixed(1)}, vHL.y)));
          // soot: the upper parts darkest
          float soot = smoothstep(${(HOLE.y).toFixed(1)}, ${(HOLE.y + 6).toFixed(1)}, vHL.y) * 0.6;
          totalEmissiveRadiance += vec3(1.0, 0.3, 0.05) * (e * (1.0 - soot) * 0.3 + burn * 1.8) * uHot * (0.7 + 0.5 * n);
        }`);
  };
  return underwater(m, U, { tag: 'holein' + side });
}

export function buildHole(U, underwater) {
  const group = new Group();
  const r = rng(9090);
  const { x: hx, y: hy, rx, ry } = HOLE;
  const zs = (x, y) => -hb(x, y);   // the plating's surface on the port side

  // ------------------------------------------------------------ the cavity: its far walls, floor and ceiling
  const cav = new BoxGeometry(26, 12.5, 14); cav.translate(hx, hy + 0.25, -13.0);   // inside the plating everywhere
  group.add(new Mesh(cav, interiorMaterial(U, underwater, BackSide)));

  // ------------------------------------------------------------ the decks, broken off at the hole
  const inner = [];
  const zH = -hb(hx, hy);   // the plating at the hole
  const blast = (x, z) => Math.exp(-((x - hx) ** 2) / 50 - ((z - zH) ** 2) / 26);
  for (const [y, bend] of [[hy - 4.6, -1.6], [hy - 1.4, -1.1], [hy + 1.8, 1.3], [HANGAR_DECK, 1.0]]) {
    const pg = new PlaneGeometry(rx * 2 + 4, 13, 20, 13).toNonIndexed(); pg.rotateX(-Math.PI / 2); pg.translate(hx, y, -13.4);
    const p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const zEdge = zs(x, y) + 0.4;                     // the deck meets the side's plating just inside it
      const zz = Math.max(z, zEdge);
      const b = blast(x, zz);
      p.setXYZ(i, x, y + bend * b * 2.2 + (Math.sin(x * 2.1 + y) * 0.5 + Math.sin(x * 5.3) * 0.25) * b, zz);
    }
    // torn: the deck's edge is gone round the blast, raggedly
    const keep = [];
    for (let t = 0; t < p.count; t += 3) {
      let cx = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += p.getX(t + k) / 3; cz += p.getZ(t + k) / 3; }
      const rr = Math.hypot((cx - hx) / 1.25, cz - zH - 0.5) + Math.sin(cx * 1.7 + y) * 0.8 + Math.sin(cx * 4.1) * 0.5;
      if (rr < 4.2 + (y > hy ? 0.8 : 1.6)) continue;
      for (let k = 0; k < 3; k++) keep.push(p.getX(t + k), p.getY(t + k), p.getZ(t + k));
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(keep, 3));
    // its thickness, as a second sheet just below
    inner.push(g);
  }
  // the side's frames (webs) behind the plating, every 1.6 m, and the stringers between them; near the blast snapped,
  // their free ends bent outwards through the hole
  for (let x = hx - 9.6; x <= hx + 9.6; x += 1.6) {
    const near = Math.abs(x - hx) / (rx * 1.05);
    const z0 = zs(x, hy - 7) + 0.5;
    if (near < 1.0) {
      const gap = Math.sqrt(1 - near * near) * ry * 0.95 + (r() - 0.5) * 1.2;
      for (const s of [1, -1]) {
        const yEnd = hy + s * gap, yFix = hy + s * 7, len = Math.abs(yFix - yEnd);
        const w = new BoxGeometry(0.22, len, 1.1); w.translate(0, -s * len / 2, 0.55);
        w.rotateX(s * (0.25 + r() * 0.6) * (1 - near));   // bent out, about the end still fixed
        w.rotateZ((r() - 0.5) * 0.3);
        w.translate(x, yFix, z0); inner.push(w.toNonIndexed());
      }
    } else {
      const w = new BoxGeometry(0.22, 14, 1.1); w.translate(x, hy, z0 + 0.55); inner.push(w.toNonIndexed());
    }
  }
  for (const y of [hy - 3.0, hy + 0.2, hy + 3.4]) for (const s of [-1, 1]) {
    const xa = hx + s * rx * Math.sqrt(Math.max(0.05, 1 - ((y - hy) / ry) ** 2)) * 0.9, xb = hx + s * 9.5;
    const st = new BoxGeometry(Math.abs(xb - xa), 0.25, 0.7); st.translate((xa + xb) / 2, y, zs(hx, hy - 7) + 0.9); inner.push(st.toNonIndexed());
  }
  const ig = mergeGeometries(inner.map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.normal) g.deleteAttribute('normal'); return g; }));
  ig.computeVertexNormals();
  group.add(new Mesh(ig, interiorMaterial(U, underwater, DoubleSide)));

  // ------------------------------------------------------------ the petals: torn plating bent outwards
  const pos = [];
  const N = 11;
  for (let i = 0; i < N; i++) {
    if (r() < 0.3) continue;                            // some were blown away
    const a = (i + (r() - 0.5) * 0.5) / N * Math.PI * 2, da = Math.PI / N * (0.75 + r() * 0.25);
    const rim = (t) => [hx + rx * Math.cos(t) * rimR(t), hy + ry * Math.sin(t) * rimR(t)];
    const [ax, ay] = rim(a - da), [bx, by] = rim(a + da), [cx, cy] = rim(a);
    const rad = new Vector3(rx * Math.cos(a), ry * Math.sin(a), 0).normalize();
    const out = new Vector3(0, 0, -1);
    const len = 0.7 + r() * 1.4 * (0.6 + 0.4 * Math.abs(Math.cos(a))), phi0 = 0.08 + r() * 0.3, curl = 0.3 + r() * 0.7, S = 6;   // mostly bent straight out (the blast came from inside), so they stand towards us rather than fan out flat
    const tw = (r() - 0.5) * 0.6;
    // the centre line, from the rim outwards: first straight out of the hull, then curling back along it
    const c = [new Vector3(cx, cy, zs(cx, cy) - 0.02)];
    for (let k = 0; k < S; k++) {
      const phi = phi0 + curl * (k + 0.5) / S;
      c.push(c[k].clone().addScaledVector(out, Math.cos(phi) * len / S).addScaledVector(rad, Math.sin(phi) * len / S));
    }
    const half = Math.hypot(bx - ax, by - ay) / 2;
    const side = new Vector3(-rad.y, rad.x, 0);
    const edgeA = [], edgeB = [];
    for (let k = 0; k <= S; k++) {
      const u = k / S, w = half * (1 - 0.85 * Math.pow(u, 1.3)) * (1 + (r() - 0.5) * 0.35 * u);
      const sd = side.clone().applyAxisAngle(rad, tw * u);
      if (k === 0) { edgeA.push(new Vector3(ax, ay, zs(ax, ay) - 0.02)); edgeB.push(new Vector3(bx, by, zs(bx, by) - 0.02)); }
      else { edgeA.push(c[k].clone().addScaledVector(sd, -w)); edgeB.push(c[k].clone().addScaledVector(sd, w)); }
    }
    for (let k = 0; k < S; k++) {
      const a0 = edgeA[k], b0 = edgeB[k], a1 = edgeA[k + 1], b1 = edgeB[k + 1];
      pos.push(...a0.toArray(), ...a1.toArray(), ...b0.toArray(), ...b0.toArray(), ...a1.toArray(), ...b1.toArray());
    }
    // a jagged tip
    const tip = c[S].clone().addScaledVector(rad, 0.3 + r() * 0.6).addScaledVector(side, (r() - 0.5) * half * 0.5);
    pos.push(...edgeA[S].toArray(), ...tip.toArray(), ...edgeB[S].toArray());
  }
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(pos, 3)); pg.computeVertexNormals();
  group.add(new Mesh(pg, underwater(steelMaterial(U, { side: DoubleSide, tint: [0.12, 0.11, 0.1] }), U, { tag: 'petal' })));
  return { group };
}
