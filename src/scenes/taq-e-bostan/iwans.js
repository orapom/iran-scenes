// The two rock-cut iwans and the open relief panel. The big iwan: a carved front slab 11.6 m wide with the arch
// (7.7 m across, springing at 4.95 m) through it, five stepped merlons on top, the tree-of-life pilasters, the
// winged victories and the crescent drawn into its texture, a proud bead moulding round the arch; behind it the
// barrel vault 7.6 m deep, the hunting scenes on the side walls and the investiture over the armoured horseman on the
// back wall. The small iwan to its right: a plain front with a thin moulding, its vault 3.8 m deep and the two kings
// on its back wall. The relief panel further right, framed and set into the rock. A low stone platform with steps in
// front, white iron railings across the openings, and the flood fittings on the floor.
import {
  Group, Mesh, Shape, ShapeGeometry, MeshStandardMaterial, TorusGeometry, PlaneGeometry, CanvasTexture, SRGBColorSpace,
  DoubleSide, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, LinearMipmapLinearFilter,
} from 'three';
import { SITE } from './cliff.js';
import { bigFront, bigBack, huntWall, smallBack, panelRelief } from './tex.js';
import { Geo, V } from './geo.js';
import { rng } from '../../tex.js';

// a planar shape (x, y) with uv from a box, placed at depth z, facing +z (or -z with flip)
function shapeMesh(shape, uvBox, z, flip) {
  const g = new ShapeGeometry(shape, 24), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { uv.setXY(i, (p.getX(i) - uvBox[0]) / uvBox[2], (p.getY(i) - uvBox[1]) / uvBox[3]); p.setZ(i, z); }
  if (flip) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setZ(i, -1); }
  return g;
}
// an arched opening as a U-shaped outline inside a w x h rectangle
function frontShape(w, h, ow, spring) {
  const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(-ow / 2, 0); s.lineTo(-ow / 2, spring);
  s.absarc(0, spring, ow / 2, Math.PI, 0, true); s.lineTo(ow / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); return s;
}
function archShape(ow, spring) { const s = new Shape(); s.moveTo(-ow / 2, 0); s.lineTo(ow / 2, 0); s.lineTo(ow / 2, spring); s.absarc(0, spring, ow / 2, 0, Math.PI, false); s.closePath(); return s; }
// the inside of a tunnel: two jamb walls and a half-cylinder vault, normals inward; uv in metres
function tunnel(ow, spring, depth, segs = 32) {
  const P = [], N = [], UV = [], C = [], I = [];
  const ring = [];
  ring.push([-ow / 2, 0, 1, 0]); ring.push([-ow / 2, spring, 1, 0]);
  for (let k = 1; k < segs; k++) { const a = Math.PI - k / segs * Math.PI; ring.push([Math.cos(a) * ow / 2, spring + Math.sin(a) * ow / 2, -Math.cos(a), -Math.sin(a)]); }
  ring.push([ow / 2, spring, -1, 0]); ring.push([ow / 2, 0, -1, 0]);
  let s = 0; const sl = [0]; for (let k = 1; k < ring.length; k++) { s += Math.hypot(ring[k][0] - ring[k - 1][0], ring[k][1] - ring[k - 1][1]); sl.push(s); }
  const nz = 6;
  for (let j = 0; j <= nz; j++) for (let k = 0; k < ring.length; k++) {
    const z = -depth * j / nz, [x, y, nx, ny] = ring[k];
    P.push(x, y, z); N.push(nx, ny, 0); UV.push(sl[k] / 3, -z / 3);
    // darker deep in the vault and up in its crown (the floods light it from below; by day it is in shade)
    const ao = 0.35 + 0.5 * (1 - j / nz) * (1 - Math.max(0, y - spring) / ow * 0.9);
    C.push(ao, ao * 0.98, ao * 0.95);
  }
  const R = ring.length;
  for (let j = 0; j < nz; j++) for (let k = 0; k < R - 1; k++) { const a = j * R + k, b = a + 1, c = a + R, d = c + 1; I.push(a, d, b, a, c, d); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new Float32BufferAttribute(UV, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(new Uint32BufferAttribute(I, 1));
  return g;
}

function railTexture() {
  // white-painted iron railing: posts, a top and bottom rail, scrolled panels between
  const W = 512, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.strokeStyle = '#fff'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 4); g.lineTo(W, 4); g.moveTo(0, H - 6); g.lineTo(W, H - 6); g.stroke();
  g.lineWidth = 2;
  for (let x = 0; x < W; x += 16) { g.beginPath(); g.moveTo(x + 8, 4); g.lineTo(x + 8, H - 6); g.stroke(); }
  for (let x = 0; x < W; x += 32) { g.beginPath(); g.arc(x + 16, 16, 7, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x + 16, 2); g.lineTo(x + 16, -6); g.stroke(); }
  for (let x = 0; x < W; x += 128) { g.lineWidth = 5; g.beginPath(); g.moveTo(x + 2, 0); g.lineTo(x + 2, H); g.stroke(); g.lineWidth = 2; }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = 1000; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

export function iwans(rock, patch) {
  const group = new Group(), B = SITE.big, S = SITE.small, P = SITE.panel, r = rng(5301);
  const meshes = [];
  const add = (g, m, cast = true) => { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; group.add(o); meshes.push(o); return o; };
  const stoneMat = (t, o) => patch(new MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 0.88, metalness: 0 }), o.key);

  // ---------------------------------------------------------------- big iwan
  const fT = bigFront(B), fMat = stoneMat(fT, { key: 'bigfront' });
  const slabTop = B.h - B.merlonH, back = B.z - 1.75;
  add(shapeMesh(frontShape(B.w, slabTop, B.ow, B.spring), [-B.w / 2, 0, B.w, B.h], B.z, false), fMat);
  // the slab's returns and top, dressed stone
  const dressed = patch(new MeshStandardMaterial({ map: rock.map, normalMap: rock.normalMap, vertexColors: true, roughness: 0.9, metalness: 0, color: 0xd8c8b4 }), 'dressed');
  const geo = new Geo(); const cD = [0.95, 0.92, 0.88], cS = [0.78, 0.75, 0.72];
  geo.setFrame(V(B.x, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1));
  const uvm = (f, x, y, z) => (f === 'l' || f === 'r' ? [z / 3, y / 3] : f === 't' || f === 'd' ? [x / 3, z / 3] : [x / 3, y / 3]);
  geo.box(-B.w / 2, B.w / 2, 0, slabTop, back, B.z, 'lrt', uvm, () => cS);
  // five stepped merlons, each a stack of four narrowing blocks, a few steps broken back
  const pitch = B.w / 5;
  for (let m = 0; m < 5; m++) {
    const cx = -B.w / 2 + pitch * (m + 0.5);
    for (let k = 0; k < 4; k++) {
      const hw = (pitch * 0.8) / 2 * (1 - k * 0.27), y0 = slabTop + k * B.merlonH / 4, y1 = y0 + B.merlonH / 4 * (r() < 0.12 ? 0.6 : 1);
      const dz = r() < 0.15 ? -0.25 : 0;
      geo.box(cx - hw + (r() - 0.5) * 0.08, cx + hw + (r() - 0.5) * 0.08, y0, y1, back + 0.3, B.z + dz, 'flrt', uvm, (f) => (f === 'f' ? cD : cS));
    }
  }
  // the pilaster capitals: shallow projecting blocks at the springing band
  for (const sd of [-1, 1]) geo.box(sd < 0 ? -B.w / 2 : B.ow / 2 + 0.05, sd < 0 ? -B.ow / 2 - 0.05 : B.w / 2, B.pil, B.pil + 0.35, B.z, B.z + 0.18, 'fltrd', uvm, (f) => (f === 'f' ? cD : cS));
  // the platform before the iwans: stone slabs, two steps
  const pav = [0.82, 0.79, 0.74];
  geo.box(-B.w / 2 - 0.6, S.x + S.w / 2 + 0.4, -0.5, 0.36, -B.depth, 1.0, 'ft', uvm, () => pav);
  geo.box(-B.w / 2 - 0.9, S.x + S.w / 2 + 0.7, -0.5, 0.18, 1.0, 1.55, 'ft', uvm, () => pav);
  add(geo.build(), dressed);
  // the bead moulding round the arch (proud of the face)
  const tor = new TorusGeometry(B.ow / 2 + 0.24, 0.17, 8, 64, Math.PI); tor.translate(0, 0, 0);
  const torM = add(tor, dressed); torM.position.set(B.x, B.spring, B.z + 0.05);
  tor.setAttribute('color', new Float32BufferAttribute(new Float32Array(tor.attributes.position.count * 3).fill(0.96), 3));
  // inside: vault and jambs (with the hunts on the jambs), back wall
  const vault = tunnel(B.ow, B.spring, B.depth);
  const vMat = patch(new MeshStandardMaterial({ map: rock.map, normalMap: rock.normalMap, vertexColors: true, roughness: 0.95, metalness: 0, color: 0x7d7064 }), 'vault');
  add(vault, vMat).position.set(B.x, 0, B.z);
  const hT = huntWall(B.depth, B.spring), hMat = stoneMat(hT, { key: 'hunt' });
  for (const sd of [-1, 1]) {
    const pg = new PlaneGeometry(B.depth, B.spring - 0.36); pg.rotateY(sd < 0 ? Math.PI / 2 : -Math.PI / 2);
    add(pg, hMat, false).position.set(B.x + sd * (B.ow / 2 - 0.02), 0.36 + (B.spring - 0.36) / 2, B.z - B.depth / 2);
  }
  const bk = { w: B.ow, h: B.spring + B.ow / 2, ledge: 4.0 };
  const bT = bigBack(bk), bMat = stoneMat(bT, { key: 'bigback' });
  add(shapeMesh(archShape(B.ow, B.spring), [-B.ow / 2, 0, B.ow, bk.h], 0, false), bMat, false).position.set(B.x, 0, B.z - B.depth);

  // ---------------------------------------------------------------- small iwan
  const sFront = patch(new MeshStandardMaterial({ map: rock.map, normalMap: rock.normalMap, roughness: 0.9, metalness: 0, color: 0xcdbca6 }), 'sfront');
  const sf = shapeMesh(frontShape(S.w, S.h, S.ow, S.spring), [-S.w / 2, 0, 3, 3], S.z, false);
  add(sf, sFront).position.x = S.x;
  const g2 = new Geo(); g2.setFrame(V(S.x, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1));
  g2.box(-S.w / 2, S.w / 2, 0, S.h, S.z - 0.85, S.z, 'lrt', uvm, () => cS);
  add(g2.build(), dressed);
  const stor = new TorusGeometry(S.ow / 2 + 0.1, 0.09, 6, 48, Math.PI); stor.setAttribute('color', new Float32BufferAttribute(new Float32Array(stor.attributes.position.count * 3).fill(0.95), 3));
  add(stor, dressed).position.set(S.x, S.spring, S.z + 0.03);
  const sv = tunnel(S.ow, S.spring, S.depth); add(sv, vMat).position.set(S.x, 0, S.z);
  const sbk = { w: S.ow, h: S.spring + S.ow / 2 };
  const sT = smallBack(sbk), sMat = stoneMat(sT, { key: 'smallback' });
  add(shapeMesh(archShape(S.ow, S.spring), [-S.ow / 2, 0, S.ow, sbk.h], 0, false), sMat, false).position.set(S.x, 0, S.z - S.depth);

  // ---------------------------------------------------------------- the open relief panel, framed, with a ledge on top
  const pT = panelRelief(P), pMat = stoneMat(pT, { key: 'panel' });
  const pg = new PlaneGeometry(P.w, P.h); add(pg, pMat).position.set(P.x, P.y + P.h / 2, P.z);
  const g3 = new Geo(); g3.setFrame(V(P.x, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1));
  g3.box(-P.w / 2, P.w / 2, P.y, P.y + P.h, P.z - 0.55, P.z - 0.01, 'lrd', uvm, () => cS);
  g3.box(-P.w / 2 - 0.25, P.w / 2 + 0.25, P.y + P.h, P.y + P.h + 0.32, P.z - 0.6, P.z + 0.22, 'flrtd', uvm, (f) => (f === 'f' ? cD : cS));
  g3.box(-P.w / 2 - 0.2, P.w / 2 + 0.2, -0.4, P.y, P.z - 0.6, P.z + 0.3, 'ft', uvm, () => [0.8, 0.76, 0.7]);
  add(g3.build(), dressed);

  // ---------------------------------------------------------------- railings and flood fittings
  const rail = new MeshStandardMaterial({ map: railTexture(), alphaTest: 0.4, side: DoubleSide, roughness: 0.6, metalness: 0.2, color: 0xe8e6e0 });
  patch(rail, 'rail');
  const rt = rail.map;
  for (const [x0, x1, z] of [[-B.ow / 2 - 0.4, B.ow / 2 + 0.4, B.z + 0.5], [S.x - S.ow / 2 - 0.2, S.x + S.ow / 2 + 0.2, S.z + 0.35]]) {
    const w = x1 - x0, g = new PlaneGeometry(w, 1.05), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / 4);
    add(g, rail, false).position.set((x0 + x1) / 2, 0.36 + 0.52, z);
  }
  void rt;
  const fx = new Geo(); fx.setFrame(V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1));
  const dark = [0.12, 0.12, 0.13];
  for (const x of [-2.6, 0, 2.6, 8.4, 11.4]) fx.box(x - 0.18, x + 0.18, 0.36, 0.62, (x > 6 ? S.z : B.z) + 0.05, (x > 6 ? S.z : B.z) + 0.35, 'flrt', uvm, () => dark);
  for (const x of [-3.5, 3.5, 7, 26]) fx.box(x - 0.2, x + 0.2, 0, 0.3, (x === 26 ? 4.4 : 3.0), (x === 26 ? 4.8 : 3.4), 'flrt', uvm, () => dark);
  add(fx.build(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.5 }), false);

  return { group, meshes };
}
