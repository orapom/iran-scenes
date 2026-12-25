// Rooms keep their own light. The hour's colour (grade.js) is the colour of the light under the open sky; behind walls,
// under lamps, it turned silver brown and white shirts orange before sunset. A scene names its rooms and where they open
// to the sky, and only a little of the hour gets in, more of it near a door or a window:
//
//   return { sky: { rooms: [
//     { box: [x0, y0, z0, x1, y1, z1], open: [[x0, y0, z0, x1, y1, z1], ...] },   // the air inside, wall face to wall face; its openings, flat boxes
//     { poly: [[x, z], ...], y: [y0, y1], open: [...], in: 0.3 },                  // any outline; `in`: how much of the hour gets in at its far end (0.2)
//   ] } };
//
// It goes by the point drawn, not by where the visitor stands: a court seen from a room and a room seen from the court are
// both right. The rooms are written once into a small 3D picture ("how much is this point indoors"), which a material reads
// once a point: the number of rooms costs nothing while drawing. A scene that names none gets the very shaders it had.
// `roomField(rooms)` gives the same with `.set(rooms)`, for a scene whose rooms change (ruin and whole).
import { Data3DTexture, LinearFilter, RedFormat, UnsignedByteType, Vector3 } from 'three';

const DEEP = 0.2, MOST = 6e6, GROW = 0.3;   // of the hour's colour at the far end of a room; cells (bytes) at the most; metres a room reaches into its walls, so its wall faces are wholly in it

const inPoly = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) r = !r; } return r; };
const boxOf = (r) => {
  if (r.box) { const [a, b, c, d, e, f] = r.box; return [Math.min(a, d), Math.min(b, e), Math.min(c, f), Math.max(a, d), Math.max(b, e), Math.max(c, f)]; }
  const X = r.poly.map((p) => p[0]), Z = r.poly.map((p) => p[1]); return [Math.min(...X), r.y[0], Math.min(...Z), Math.max(...X), r.y[1], Math.max(...Z)];
};
// the share of a point's light that comes in through an opening: what a disc as large as the opening gives at that distance
const off = (v, a, b) => Math.max(Math.min(a, b) - v, 0, v - Math.max(a, b));
const areaOf = (o) => { const s = [Math.abs(o[3] - o[0]), Math.abs(o[4] - o[1]), Math.abs(o[5] - o[2])].sort((a, b) => b - a); return Math.max(0.01, s[0] * s[1]); };
const across = (o) => [0, 1, 2].reduce((m, i) => (Math.abs(o[i + 3] - o[i]) < Math.abs(o[m + 3] - o[m]) ? i : m), 0);   // the axis it is looked through
// k: PI / its area; d2: the distance to it, squared; n2: the part of that square straight in (the wall beside a door sees next to nothing of it)
const share = (k, d2, n2) => (d2 < 1e-6 ? 1 : Math.sqrt(n2 / d2) / (1 + k * d2));
const through = (o, x, y, z) => { const d = [off(x, o[0], o[3]) ** 2, off(y, o[1], o[4]) ** 2, off(z, o[2], o[5]) ** 2]; return share(Math.PI / areaOf(o), d[0] + d[1] + d[2], d[across(o)]); };
// how much of the hour's colour reaches a point (1: all of it, as under the open sky)
export function hourAt(rooms, x, y, z) {
  let k = 1;
  for (const r of rooms) {
    const b = boxOf(r); if (x < b[0] || x > b[3] || y < b[1] || y > b[4] || z < b[2] || z > b[5] || (r.poly && !inPoly(r.poly, x, z))) continue;
    let shut = 1; for (const o of r.open || []) shut *= 1 - through(o, x, y, z);
    const deep = r.in ?? DEEP; k = Math.min(k, deep + (1 - deep) * (1 - shut));
  }
  return k;
}

export function roomField(rooms) {
  const U = { uSkyRooms: { value: null }, uSkyRoomsAt: { value: new Vector3() }, uSkyRoomsBy: { value: new Vector3(1, 1, 1) } };
  const field = {
    uniforms: U, cell: 0, size: [0, 0, 0],
    set(list) {
      U.uSkyRooms.value?.dispose();
      const B = list.map(boxOf), lo = [0, 1, 2].map((i) => Math.min(...B.map((b) => b[i]))), hi = [0, 1, 2].map((i) => Math.max(...B.map((b) => b[i + 3])));
      if (!list.length) { lo.fill(0); hi.fill(0); }
      // cells of 0.4 m, larger over a large place; one empty cell all round, so what lies outside reads "open sky"
      let c = 0.4, n; const count = () => lo.map((v, i) => Math.min(1024, Math.ceil((hi[i] - v) / c) + 3)); while ((n = count())[0] * n[1] * n[2] > MOST) c *= 1.06;
      const [nx, ny, nz] = n, D = new Uint8Array(nx * ny * nz), at = lo.map((v) => v - c);   // `at`: the middle of the first cell
      list.forEach((r, q) => {
        const b = B[q], deep = r.in ?? DEEP, i0 = [0, 1, 2].map((i) => Math.max(1, Math.ceil((b[i] - GROW - at[i]) / c))), i1 = [0, 1, 2].map((i) => Math.min(n[i] - 2, Math.floor((b[i + 3] + GROW - at[i]) / c)));
        const in_ = (x, z) => !r.poly || [[0, 0], [GROW, 0], [-GROW, 0], [0, GROW], [0, -GROW]].some(([a, e]) => inPoly(r.poly, x + a, z + e));
        // each opening's distance split by axis, so a large place is written in a tenth of a second
        const O = (r.open || []).map((o) => ({ dy: Float32Array.from({ length: ny }, (_, j) => off(at[1] + j * c, o[1], o[4]) ** 2), k: Math.PI / areaOf(o), o, a: across(o), xz: 0, n: 0 })), full = 255 * (1 - deep);
        for (let k = i0[2]; k <= i1[2]; k++) for (let i = i0[0]; i <= i1[0]; i++) {
          const x = at[0] + i * c, z = at[2] + k * c; if (!in_(x, z)) continue;
          for (const e of O) { const a = off(x, e.o[0], e.o[3]) ** 2, b = off(z, e.o[2], e.o[5]) ** 2; e.xz = a + b; e.n = e.a ? b : a; }
          for (let j = i0[1], h = (k * ny + j) * nx + i; j <= i1[1]; j++, h += nx) {
            let shut = 1; for (let q = 0; q < O.length; q++) { const e = O[q]; shut *= 1 - share(e.k, e.xz + e.dy[j], e.a === 1 ? e.dy[j] : e.n); }
            const v = full * shut + 0.5 | 0; if (v > D[h]) D[h] = v;
          }
        }
      });
      const t = new Data3DTexture(D, nx, ny, nz); t.format = RedFormat; t.type = UnsignedByteType; t.minFilter = t.magFilter = LinearFilter; t.unpackAlignment = 1; t.generateMipmaps = false; t.needsUpdate = true;
      U.uSkyRooms.value = t; U.uSkyRoomsBy.value.set(1 / (nx * c), 1 / (ny * c), 1 / (nz * c)); U.uSkyRoomsAt.value.set(at[0] - c / 2, at[1] - c / 2, at[2] - c / 2);
      field.cell = c; field.size = n; return field;
    },
    dispose() { U.uSkyRooms.value?.dispose(); U.uSkyRooms.value = null; },
  };
  return field.set(rooms);
}

// ---- for grade.js: the same line as before, with the room's share. The point is asked for a hand's breadth in front of the
// face drawn, so the two sides of one wall stand in two different places however thin it is.
export const HEAD = 'uniform highp sampler3D uSkyRooms;\nuniform vec3 uSkyRoomsAt, uSkyRoomsBy;\n';
export const line = (fs) => {
  const n = /<normal_fragment_begin>|nonPerturbedNormal\s*=/.test(fs) ? ' + nonPerturbedNormal * 0.3' : '';
  return `gl_FragColor.rgb *= mix(uSkyGrade, vec3(1.0), texture(uSkyRooms, ((-vViewPosition${n}) * mat3(viewMatrix) + cameraPosition - uSkyRoomsAt) * uSkyRoomsBy).r);\n`;
};
export const knows = (fs) => /varying\s+(?:highp\s+|mediump\s+)?vec3\s+vViewPosition/.test(fs);   // a scene's own shader without it keeps the hour's full colour
