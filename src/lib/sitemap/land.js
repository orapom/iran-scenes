// The land of a nature scene's 3D map: the relief as a block cut out of the ground, painted from above with the map's
// own flat areas and paths, with contour lines (./materials.js, landMat).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, CanvasTexture, SRGBColorSpace, MeshLambertMaterial, DoubleSide, LineSegments, LineBasicMaterial } from 'three';
import { landMat } from './materials.js';
import { tint, fillOf } from './colours.js';
import { WIDE } from './shape.js';

export function* buildLand({ M, S, land, O, half, U, K }) {
  // the grid lies along the relief's own box (which may be turned against north), so its cut sides are clean
  const [w, d] = [half[0] * 2, half[1] * 2], C = land.corners.map((c) => [c[0] - O[0], O[1] - c[1]]), Lx = Math.hypot(C[1][0] - C[0][0], C[1][1] - C[0][1]), Lz = Math.hypot(C[3][0] - C[0][0], C[3][1] - C[0][1]), n = 200, nx = Lx >= Lz ? n : Math.round(n * Lx / Lz), nz = Lx >= Lz ? Math.round(n * Lz / Lx) : n, V = (nx + 1) * (nz + 1);
  const P = new Float32Array(V * 3), uv = new Float32Array(V * 2), I = []; let lo = Infinity, hi = -Infinity, top = null;
  for (let j = 0; j <= nz; j++) { if (j % 8 === 0) yield 'land rows'; for (let i = 0; i <= nx; i++) {
    const q = j * (nx + 1) + i, u = i / nx, v = j / nz, x = C[0][0] + (C[1][0] - C[0][0]) * u + (C[3][0] - C[0][0]) * v, z = C[0][1] + (C[1][1] - C[0][1]) * u + (C[3][1] - C[0][1]) * v, y = land.at(x + O[0], O[1] - z);
    P.set([x, y, z], q * 3); uv.set([(x + half[0]) / w, (z + half[1]) / d], q * 2); lo = Math.min(lo, y); if (y > hi) { hi = y; top = [x, y, z]; }
    if (i < nx && j < nz) I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2);
  } }
  yield 'land grid';
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals();
  // the cut sides, down to a level foot
  yield 'land sides';
  const foot = lo - Math.max(3, 0.02 * Math.max(w, d)), Q = [], L = [], N = [], at = (i, j) => { const q = (j * (nx + 1) + i) * 3; return [P[q], P[q + 1], P[q + 2]]; };
  const side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, sx = (b[2] - a[2]) / l, sz = -(b[0] - a[0]) / l; Q.push(...a, ...b, b[0], foot, b[2], ...a, b[0], foot, b[2], a[0], foot, a[2]); for (let k = 0; k < 6; k++) N.push(sx, 0, sz); L.push(...a, ...b); };
  for (let i = 0; i < nx; i++) { side(at(i, 0), at(i + 1, 0)); side(at(i + 1, nz), at(i, nz)); } for (let j = 0; j < nz; j++) { side(at(nx, j), at(nx, j + 1)); side(at(0, j + 1), at(0, j)); }
  const sg = new BufferGeometry(); sg.setAttribute('position', new Float32BufferAttribute(Q, 3)); sg.setAttribute('normal', new Float32BufferAttribute(N, 3));
  const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(L, 3));

  yield 'land sheet';
  const T = 2048, c = document.createElement('canvas'); c.width = w >= d ? T : Math.round(T * w / d); c.height = w >= d ? Math.round(T * d / w) : T;
  const tex = new CanvasTexture(c); tex.flipY = false; tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  const mat = landMat(U, tex), span = hi - lo, nice = [1, 2, 5, 10, 20, 50, 100, 200].find((s) => span / s <= 26) || 500; mat.userData.step.value = nice; mat.userData.range.value.set(lo, hi);
  const mesh = new Mesh(g, mat), cut = new Mesh(sg, new MeshLambertMaterial({ side: DoubleSide })), rim = new LineSegments(lg, new LineBasicMaterial({ transparent: true, opacity: 0.7 })), group = new Group();
  mesh.castShadow = mesh.receiveShadow = true; group.add(mesh, cut, rim);

  function paint(theme) {
    const q = c.getContext('2d'), s = c.width / w, X = (e) => (e - O[0] + half[0]) * s, Y = (v) => (O[1] - v + half[1]) * s, css = (k, a = 1) => { const t = (k[0] === '#' ? fillOf(theme, k) : tint(theme, k)).getStyle(SRGBColorSpace); return a < 1 ? t.replace('rgb(', 'rgba(').replace(')', `,${a})`) : t; };
    q.globalAlpha = 1; q.fillStyle = css(M.map.relief.fill || 'land0'); q.fillRect(0, 0, c.width, c.height);
    q.lineJoin = q.lineCap = 'round';
    const ring = (R) => { q.beginPath(); R.forEach((p, i) => (i ? q.lineTo(X(p[0]), Y(p[1])) : q.moveTo(X(p[0]), Y(p[1])))); q.closePath(); };
    for (const it of S.items.filter((o) => o.ground).sort((a, b) => b.A - a.A)) {
      ring(it.P); q.lineWidth = Math.max(1.5, 0.35 * s);
      if (it.a.built) { q.globalAlpha = it.a.kind === 'park' || it.a.kind === 'hill' ? 0.55 : 0.9; q.fillStyle = css(it.a.fill || it.a.kind); q.fill(); if (it.a.built === 'shell') { q.globalAlpha = 0.45; q.fillStyle = css('none'); q.fill(); } q.globalAlpha = 0.6; q.strokeStyle = css('lineSoft'); q.stroke(); q.globalAlpha = 1; } else {
        q.save(); q.clip(); q.strokeStyle = css('none'); q.globalAlpha = 0.4; q.lineWidth = Math.max(1, 0.22 * s); q.beginPath(); const xs = it.P.map((p) => X(p[0])), ys = it.P.map((p) => Y(p[1])), a = Math.min(...xs), b = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), st = Math.max(7, 2.2 * s); for (let t = a - (y1 - y0); t < b; t += st) { q.moveTo(t, y1); q.lineTo(t + (y1 - y0), y0); } q.stroke(); q.restore();
        q.globalAlpha = 0.8; q.setLineDash([8, 6]); q.strokeStyle = css('none'); ring(it.P); q.stroke(); q.setLineDash([]); q.globalAlpha = 1; }
    }
    for (const p of M.paths) { if (p.L.length < 2) continue; const wide = Math.max(3, (p.width || WIDE[p.kind] || 1.8) * s); q.beginPath(); p.L.forEach((v, i) => (i ? q.lineTo(X(v[0]), Y(v[1])) : q.moveTo(X(v[0]), Y(v[1])))); q.strokeStyle = css('lineSoft'); q.lineWidth = wide + 2; q.stroke(); q.strokeStyle = css(p.kind === 'water' ? 'water' : p.kind === 'wall' ? 'wall' : p.kind === 'street' ? 'street' : 'path'); q.lineWidth = wide; q.stroke(); }
    tex.needsUpdate = true;
    mat.userData.line.value.copy(tint(theme, 'line')); mat.userData.hi.value.copy(tint(theme, 'land2')); mat.userData.mid.value.copy(tint(theme, 'land1')); mat.userData.high.value = hi - lo > 60 ? 1 : 0; cut.material.color.copy(tint(theme, 'land1')); rim.material.color.copy(tint(theme, 'line'));
  }
  return { group, mesh, corners: land.corners, lo, hi, top, foot, step: nice, paint, at: land.at };
}
