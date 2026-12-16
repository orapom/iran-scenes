// The floor of the Gulf under her, about 34 m down: pale grey-beige shell sand over mud, rippled by the swell, with
// darker silty patches. Along her buried port side the current has dug a scour hollow, with the mud heaped against
// the steel; what fell from her decks lies on the sand on that side: torn plates, gravity davits, the foremast, and
// coral heads and sponges that have settled on all of it.
import {
  Mesh, PlaneGeometry, MeshStandardMaterial, InstancedMesh, BoxGeometry, CylinderGeometry, TorusGeometry, Matrix4, Quaternion, Vector3,
  Euler, Color, Float32BufferAttribute, CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, Group, Vector2,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { underwater } from './water.js';
import { rng, noise2, fbm } from '../../tex.js';
import { lumpGeometry } from './growth.js';
import { shipSteel } from './steel.js';

export const BED = -34;

function canvas(px, S, srgb) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  c.getContext('2d').putImageData(new ImageData(px, S, S), 0, 0);
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
}
// one tile is 8 x 8 m: swell ripples about 0.6 m apart, wandering; shell grit; a few dark worm casts
function sandTextures(S = 512) {
  const n1 = noise2(501, 8), n2 = noise2(502, 64), n3 = noise2(503, 128), r = rng(504);
  const h = new Float32Array(S * S), alb = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    const warp = fbm(n1, u * 8, v * 8, 3) * 2.2;
    const rip = Math.sin((v * 13 + warp) * Math.PI * 2);
    const ripple = Math.pow(rip * 0.5 + 0.5, 1.6);
    const grit = fbm(n3, u * 128, v * 128, 2), mid = fbm(n2, u * 64, v * 64, 3);
    h[i] = ripple * 0.8 + grit * 0.25 + mid * 0.2;
    const c = 0.78 + (grit - 0.5) * 0.22 + (mid - 0.5) * 0.12 - (1 - ripple) * 0.07;   // troughs hold darker silt
    alb[i * 4] = Math.min(255, c * 0.93 * 255); alb[i * 4 + 1] = Math.min(255, c * 0.9 * 255); alb[i * 4 + 2] = Math.min(255, c * 0.8 * 255); alb[i * 4 + 3] = 255;
  }
  // shell fragments: pale specks
  for (let k = 0; k < 2600; k++) { const x = Math.floor(r() * S), y = Math.floor(r() * S), i = (y * S + x) * 4, c = 215 + r() * 40;
    alb[i] = c; alb[i + 1] = c * 0.97; alb[i + 2] = c * 0.9; h[y * S + x] += 0.2; }
  const nrm = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const at = (a, b) => h[((b + S) % S) * S + ((a + S) % S)];
    const dx = (at(x + 1, y) - at(x - 1, y)) * 2.2, dy = (at(x, y + 1) - at(x, y - 1)) * 2.2;
    const l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    nrm[i] = (-dx / l * 0.5 + 0.5) * 255; nrm[i + 1] = (dy / l * 0.5 + 0.5) * 255; nrm[i + 2] = (1 / l * 0.5 + 0.5) * 255; nrm[i + 3] = 255;
  }
  return { map: canvas(alb, S, true), normalMap: canvas(nrm, S, false) };
}

// the seabed's height: flat sand with long low swells, the scour hollow along her port side, mud heaped on the steel
export function seabed(U, ship, cam) {
  // her buried bilge line, stern to bow, in the world (both halves)
  const line = [];
  for (let x = 0; x <= 276; x += 12) { const p = ship.world(x, 0, -14); line.push(new Vector2(p.x, p.z)); }
  const side = ship.world(100, 30, -14).sub(ship.world(100, 0, -14)); const sv = new Vector2(side.x, side.z).normalize();   // towards where her decks face
  const nB = noise2(511, 64);
  const q = new Vector2(), ab = new Vector2(), aq = new Vector2();
  function nearest(x, z) {   // distance to the bilge line and how far along it
    q.set(x, z); let best = 1e9, along = 0;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1]; ab.subVectors(b, a); aq.subVectors(q, a);
      const t = Math.max(0, Math.min(1, aq.dot(ab) / ab.lengthSq())), d = aq.sub(ab.multiplyScalar(t)).length();
      if (d < best) { best = d; along = (i + t) / (line.length - 1); }
    }
    return [best, along];
  }
  function height(x, z) {
    const [d, along] = nearest(x, z);
    const inside = along > 0.002 && along < 0.998 ? 1 : 0.35;
    let h = BED + (fbm(nB, x * 0.004 + 9, z * 0.004 + 9, 3) - 0.5) * 2.4;
    h -= 2.6 * Math.exp(-Math.pow((d - 13) / 9, 2)) * inside;   // the scour hollow
    h += 2.2 * Math.exp(-Math.pow(d / 6, 2)) * inside;         // mud heaped against her side
    return h;
  }

  const T = sandTextures();
  T.map.repeat.set(1, 1);
  const W = 2000, D = 1500, nx = 240, nz = 200;
  const g = new PlaneGeometry(W, D, nx, nz); g.rotateX(-Math.PI / 2); g.translate(0, 0, -D / 2 + 70);
  const p = g.attributes.position, uv = new Float32Array(p.count * 2), col = new Float32Array(p.count * 3);
  const nC = noise2(512, 32), c = new Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, height(x, z));
    uv[i * 2] = x / 8; uv[i * 2 + 1] = z / 8;
    // darker silt in patches and in the hollow; paler shell sand on the swells
    const k = fbm(nC, x * 0.03 + 3, z * 0.03 + 3, 3), [d] = nearest(x, z);
    const s = 0.82 + (k - 0.5) * 0.45 - 0.12 * Math.exp(-Math.pow((d - 13) / 9, 2));
    c.setRGB(s, s * 0.98, s * 0.92); col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const mat = underwater(new MeshStandardMaterial({ map: T.map, normalMap: T.normalMap, normalScale: new Vector2(0.9, 0.9), vertexColors: true, roughness: 1, color: 0xf2ead6 }), U, { caustic: 1.25 });
  const bed = new Mesh(g, mat);

  // ---------------------------------------------------------------- what fell from her
  const group = new Group(); group.add(bed);
  const r = rng(77);
  const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), Sv = new Vector3();
  const along = (t, off) => { const p = ship.world(t * 276, 0, -14); return new Vector3(p.x + sv.x * off, 0, p.z + sv.y * off); };
  // torn plates and pieces of the houses, thickest below the break and the fallen-in house amidships
  const plates = [];
  for (let k = 0; k < 120; k++) {
    const hot = r() < 0.55 ? (r() < 0.6 ? 150 + (r() - 0.5) * 40 : 123 + (r() - 0.5) * 30) / 276 : r();
    const at = along(hot, 6 + Math.pow(r(), 1.6) * 45);
    at.x += (r() - 0.5) * 8; at.z += (r() - 0.5) * 8; at.y = height(at.x, at.z) + 0.05;
    E.set((r() - 0.5) * 0.14, r() * 6.3, (r() - 0.5) * 0.14);
    plates.push(M.compose(at, Q.setFromEuler(E), Sv.set(1.5 + r() * 6, 0.12 + r() * 0.2, 1 + r() * 3.5)).clone());
  }
  const plateMat = underwater(shipSteel(ship.steel, U, 'plain', { white: 0.3, color: 0xc4bca8 }), U);   // fouled steel, no cut-outs
  const plateMesh = new InstancedMesh(new BoxGeometry(1, 1, 1), plateMat, plates.length);
  plates.forEach((m, i) => plateMesh.setMatrixAt(i, m)); group.add(plateMesh);
  // the gravity davits that tore away with the boat deck, lying on their sides
  const dav = [];
  for (let k = 0; k < 9; k++) {
    const at = along((70 + r() * 120) / 276, 4 + r() * 22); at.y = height(at.x, at.z) + 0.15;
    E.set(Math.PI / 2 + (r() - 0.5) * 0.4, r() * 6.3, (r() - 0.5) * 0.4);
    dav.push(M.compose(at, Q.setFromEuler(E), Sv.set(1.3, 1.3, 1.3)).clone());
  }
  const davMesh = new InstancedMesh(ship.dGeo, ship.solidMat, dav.length); dav.forEach((m, i) => davMesh.setMatrixAt(i, m)); group.add(davMesh);
  // the foremast, fallen from in front of the bridge, lying out across the sand with its crosstree
  {
    const base = along(214 / 276, 10), dir = new Vector3(sv.x, 0, sv.y).applyAxisAngle(new Vector3(0, 1, 0), 0.5);
    const len = 24, mid = base.clone().addScaledVector(dir, len / 2);
    mid.y = height(mid.x, mid.z) + 0.5;
    const m = new CylinderGeometry(0.35, 0.65, len, 12, 6, true); m.rotateZ(Math.PI / 2);
    const cross = new CylinderGeometry(0.18, 0.18, 7, 8); cross.rotateX(Math.PI / 2); cross.translate(len * 0.3, 0.3, 0);
    const g2 = mergeGeometries([m.toNonIndexed(), cross.toNonIndexed()]);
    const mesh = new Mesh(g2, ship.solidMat);
    mesh.position.copy(mid); mesh.rotation.set(0, Math.atan2(-dir.z, dir.x), 0.05); group.add(mesh);
  }
  // coral heads, sponges and rubble on the sand, most of them near the steel
  const heads = [];
  for (let k = 0; k < 300; k++) {
    const t = r(), at = along(t, 3 + Math.pow(r(), 2.2) * 50);
    at.x += (r() - 0.5) * 14; at.z += (r() - 0.5) * 14; at.y = height(at.x, at.z);
    const s = 0.25 + Math.pow(r(), 2.6) * 1.4;
    heads.push([M.compose(at, Q.setFromEuler(E.set(0, r() * 6.3, 0)), Sv.set(s * (0.8 + r() * 0.7), s * (0.5 + r() * 0.6), s * (0.8 + r() * 0.7))).clone(), r()]);
  }
  for (let k = 0; k < 70; k++) {   // and scattered further out towards the viewer, small
    const at = new Vector3(cam.x + (r() - 0.5) * 160, 0, cam.z - 30 - r() * 90); at.y = height(at.x, at.z);
    const s = 0.15 + Math.pow(r(), 3) * 0.6;
    heads.push([M.compose(at, Q.setFromEuler(E.set(0, r() * 6.3, 0)), Sv.set(s, s * 0.6, s * (0.8 + r() * 0.5))).clone(), r()]);
  }
  // three kinds, each a real shape: knobbly domes of massive coral and encrusted rubble, flat-topped plate corals on a
  // short foot, and open barrel sponges; all bedded into the sand (the instance origin is at the base)
  const headMat = underwater(new MeshStandardMaterial({ normalMap: ship.steel.normalMap, normalScale: new Vector2(0.6, 0.6), roughness: 0.95 }), U);
  const spongeMat = underwater(new MeshStandardMaterial({ roughness: 1 }), U);
  const dome = lumpGeometry(61, 0.75, 0.3), rubble = lumpGeometry(62, 0.45);
  const plate = (() => {   // a wavy-edged table on a stalk
    const top = new CylinderGeometry(1, 0.85, 0.16, 28, 1); const pp = top.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
      const k = 1 + 0.14 * Math.sin(a * 5 + 1) + 0.08 * Math.sin(a * 11); pp.setXYZ(i, x * k, pp.getY(i) + 0.08 * Math.sin(a * 7) * rr, z * k); }
    top.translate(0, 0.62, 0);
    const foot = new CylinderGeometry(0.16, 0.3, 0.6, 10).translate(0, 0.3, 0);
    const g = mergeGeometries([top.toNonIndexed(), foot.toNonIndexed()]); g.computeVertexNormals(); return g;
  })();
  const barrel = (() => {   // an open vase, thick-walled, ribbed, with a rounded lip; the inner wall faces inwards
    const rib = (g) => { const pp = g.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), a = Math.atan2(z, x), k = 1 + 0.06 * Math.sin(a * 9); pp.setX(i, x * k); pp.setZ(i, z * k); } return g; };
    const outer = rib(new CylinderGeometry(0.62, 0.42, 1.0, 20, 4, true)).translate(0, 0.5, 0).toNonIndexed();
    const inner = rib(new CylinderGeometry(0.5, 0.3, 0.9, 20, 4, true)).translate(0, 0.55, 0).toNonIndexed();
    const ip = inner.attributes.position;   // reverse the winding so its faces look inwards
    for (let i = 0; i < ip.count; i += 3) { const x = ip.getX(i), y = ip.getY(i), z = ip.getZ(i); ip.setXYZ(i, ip.getX(i + 2), ip.getY(i + 2), ip.getZ(i + 2)); ip.setXYZ(i + 2, x, y, z); }
    const lip = new TorusGeometry(0.56, 0.065, 6, 24).rotateX(Math.PI / 2).translate(0, 1.0, 0).toNonIndexed();
    const floor = new CylinderGeometry(0.3, 0.3, 0.05, 16).translate(0, 0.12, 0).toNonIndexed();
    const m = mergeGeometries([outer, inner, lip, floor].map((g) => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); return g; }));
    m.computeVertexNormals(); return m;
  })();
  const kinds = { dome: [], rubble: [], plate: [], barrel: [] };
  heads.forEach(([m, h]) => { const k = h < 0.45 ? 'dome' : h < 0.75 ? 'rubble' : h < 0.9 ? 'plate' : 'barrel'; kinds[k].push([m, h]); });
  const tones = {
    dome: [[0.66, 0.6, 0.48], [0.6, 0.55, 0.45], [0.7, 0.62, 0.5]],          // massive coral: pale ochre-beige
    rubble: [[0.55, 0.52, 0.46], [0.5, 0.47, 0.43], [0.6, 0.5, 0.44]],      // encrusted rubble and oyster clumps
    plate: [[0.62, 0.6, 0.5], [0.56, 0.6, 0.52]],                          // plate coral, grey-green-beige
    barrel: [[0.82, 0.55, 0.38], [0.78, 0.66, 0.42], [0.72, 0.46, 0.44]],         // sponges: rust-orange, ochre, wine
  };
  const geos = { dome, rubble, plate, barrel };
  for (const [k, list] of Object.entries(kinds)) {
    const H = new InstancedMesh(geos[k], k === 'barrel' ? spongeMat : headMat, list.length);
    list.forEach(([m, h], i) => {
      const mm = m.clone(); if (k === 'plate' || k === 'barrel') { const e = mm.elements; const s0 = Math.hypot(e[0], e[1], e[2]); mm.scale(new Vector3(1, (k === 'plate' ? 0.9 : 1.3) / (Math.hypot(e[4], e[5], e[6]) / s0), 1)); if (k === 'barrel' && s0 > 0.8) mm.scale(new Vector3(0.8 / s0, 0.8 / s0, 0.8 / s0)); }
      mm.elements[13] -= 0.12 * Math.hypot(m.elements[4], m.elements[5], m.elements[6]);   // bedded in
      H.setMatrixAt(i, mm); const t = tones[k][Math.floor(((h * 97.3) % 1) * tones[k].length)]; H.setColorAt(i, c.setRGB(t[0], t[1], t[2]));
    });
    group.add(H);
  }
  return { group, height };
}
