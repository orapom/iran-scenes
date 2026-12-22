// The gypsum muqarnas of the ceremonial building: rings of small pointed niches that carry a square room up to its
// dome, each ring stepping inward over the one below and half a cell round (gardesh-02), and the net-vaulted dome above.
import { BufferGeometry, Float32BufferAttribute } from 'three';

// The room's half-width toward angle a at blend t: 0 the square (half-side h), 1 a circle of radius r.
export function outline(h, r, t) {
  return (a) => {
    const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
    const n = 14 - 12 * Math.min(1, t);                                        // a superellipse from square to round
    const e = h / Math.pow(Math.pow(c, n) + Math.pow(s, n), 1 / n);
    return e * (1 - t) + r * t;
  };
}

function mesh(rows, tone, closed) {
  const pos = [], col = [], idx = [], n = rows[0].length;
  rows.forEach((row, j) => row.forEach((p, i) => { pos.push(...p); const c = tone(j, i); col.push(c, c, c); }));
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
    idx.push(a, b, d, a, d, c);                                              // seen from inside (angle grows to +z)
  }
  void closed;
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// One ring of `cells` niches between heights y0 and y1; `lo` and `hi`: the outlines at its foot and at the next ring.
export function ring({ cells, y0, y1, lo, hi, shift = 0, from = 0, to = Math.PI * 2, fan = 5 }) {
  const PH = 10, V = 9, rows = [], tones = [], h = y1 - y0;
  for (let j = 0; j <= V + 3; j++) { rows.push([]); tones.push([]); }
  for (let c = 0; c < cells; c++) for (let p = 0; p <= PH; p++) {
    const u = -1 + 2 * p / PH, a = from + (c + 0.5 + u / 2 + shift) / cells * (to - from);
    const A = lo(a), B = hi(a), step = Math.max(0.03, A - B);
    const top = 0.88 * (Math.sqrt(1 - Math.min(1, u * u)) * 0.55 + (1 - Math.abs(u)) * 0.45);   // a pointed niche
    rows[0].push([Math.cos(a) * (A + 0.05), y0, Math.sin(a) * (A + 0.05)]); tones[0].push(0.6);   // the ledge under the ring
    for (let j = 0; j <= V + 2; j++) {
      let y, r, t;
      if (j <= V) {
        // the niche: its back stands on the lower outline and curls forward to the front edge under its arch
        const v = j / V, cu = Math.sin(v * Math.PI / 2), depth = Math.cos(v * Math.PI / 2) * Math.pow(1 - Math.pow(Math.abs(u), 3), 0.6);
        const flute = 0.10 * step * Math.abs(Math.sin((u + 1) * Math.PI * fan / 2)) * v * (1 - v) * 4;
        y = y0 + h * top * cu; r = B + (step + 0.04) * depth - flute; t = 0.97 - 0.42 * depth * (0.3 + 0.7 * v);
      } else { y = y0 + h * (top + (1 - top) * (j - V) / 2); r = B; t = 1; }
      rows[j + 1].push([Math.cos(a) * r, y, Math.sin(a) * r]); tones[j + 1].push(t);
    }
  }
  return mesh(rows, (j, i) => tones[j][i]);
}

// A shallow dome from radius r0 at y0 up to the opening r1 at y1, its face cut into a net of small lozenges.
export function netDome({ r0, r1, y0, y1, ribs = 16, tiers = 7, relief = 0.045, sides = 0 }) {
  const N = ribs * 8, M = tiers * 6, rows = [], tones = [];
  for (let j = 0; j <= M; j++) {
    const v = j / M, row = [], tr = [];
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2;
      const w = v * v;                                                         // the crown meets an octagon
      const oct = sides ? r1 * Math.cos(Math.PI / sides) / Math.cos(((a + Math.PI / sides) % (2 * Math.PI / sides)) - Math.PI / sides) : r1;
      const r = r0 + (oct * w + r1 * (1 - w) - r0) * Math.pow(v, 1.7), y = y0 + (y1 - y0) * Math.sin(v * Math.PI / 2) ** 0.9;
      const p = Math.abs(((a / (2 * Math.PI) * ribs + v * tiers / 2) % 1 + 1) % 1 - 0.5) * 2, q = Math.abs(((a / (2 * Math.PI) * ribs - v * tiers / 2) % 1 + 1) % 1 - 0.5) * 2;
      const bump = Math.min(p, q) * relief * (1 - 0.6 * v) * 2 * (v > 0.98 ? 0 : 1);   // hollow lozenges between sharp ridges
      row.push([Math.cos(a) * (r + bump), y + bump * 0.6, Math.sin(a) * (r + bump)]); tr.push(1 - 0.32 * Math.min(p, q));
    }
    rows.push(row); tones.push(tr);
  }
  return mesh(rows, (j, i) => tones[j][i]);
}

// A straight cornice of the same niches: `n` cells along x from -w/2 to w/2 at the wall plane z = 0, coming out by `out`.
export function strip({ w, n, y0, y1, out, shift = 0, fan = 3 }) {
  const PH = 8, V = 6, rows = [], tones = [], h = y1 - y0;
  for (let j = 0; j <= V + 1; j++) { rows.push([]); tones.push([]); }
  for (let c = 0; c < n; c++) for (let p = 0; p <= PH; p++) {
    const u = -1 + 2 * p / PH, x = -w / 2 + (c + 0.5 + u / 2 + shift) / n * w;
    const top = 0.9 * (Math.sqrt(Math.max(0, 1 - u * u)) * 0.5 + (1 - Math.abs(u)) * 0.5);
    for (let j = 0; j <= V + 1; j++) {
      const v = Math.min(1, j / V), depth = Math.cos(v * Math.PI / 2) * Math.pow(1 - Math.abs(u) ** 3, 0.6);
      const flute = 0.12 * out * Math.abs(Math.sin((u + 1) * Math.PI * fan / 2)) * v * (1 - v) * 4;
      const y = j <= V ? y0 + h * top * Math.sin(v * Math.PI / 2) : y1;
      rows[j].push([Math.min(w / 2, Math.max(-w / 2, x)), y, out * (1 - depth) + flute]); tones[j].push(1 - 0.45 * depth);
    }
  }
  return mesh(rows, (j, i) => tones[j][i]);
}
