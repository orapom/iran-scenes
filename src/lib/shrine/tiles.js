// Glazed tile as on the courtyards of the Safavid and Qajar shrines: haft-rang (seven-colour) square tiles and
// mosaic. A painter for canvas sheets measured in metres: arabesque fields (islimi scrolls on a cobalt ground with
// khatai blossoms in white, yellow and turquoise), knot-and-star (girih) borders, twisted-rope edge mouldings,
// spandrels, and the grid of the 20 cm tiles themselves (the fine joints and the slight tone change tile to tile that
// make real tile read as tile, not as print). Plain bands stand where an inscription runs whose text is not confirmed.
//
//   const P = tilePainter({ W: 2048, H: 4096, w: 5, h: 10 });      // canvas px, metres
//   P.field(P.rect(0, 0, 5, 10)); P.border(P.rect(...), { kind: 'rope' }); ...
//   const tex = P.texture();                                         // CanvasTexture (sRGB, mipmapped)
//   const nrm = P.normalTexture();                                   // the joints and glaze relief
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, RepeatWrapping, MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { shrineShared } from './context.js';
import { glaze } from './glaze.js';

export const meta = {
  id: 'shared/tile-panel', name: { fa: 'کاشی هفت‌رنگ', en: 'Haft-rang tile panel' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 2.44, d: 0.05, h: 3.4 },
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#materials'],
  budget: { tris: 100, textures: 1 },
};

// colours measured from photos of the shrine courtyards by day (sRGB); `night` versions come from the lights
export const TILE = {
  cobalt: '#1d3a7a', navy: '#16285a', deep: '#0f1c42', turq: '#2c9fb4', turqL: '#5fc4cf', white: '#efeadb',
  yellow: '#e0b23e', ochre: '#b98a2e', green: '#3f8a5a', black: '#1b1a1c', brick: '#9a6a48', plaster: '#d8cdb6',
  red: '#9c3a2c', pink: '#d6a08a',
};

export function tilePainter(o) {
  const W = o.W, H = o.H, w = o.w, h = o.h, seed = o.seed ?? 11;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const hv = document.createElement('canvas'); hv.width = W; hv.height = H;   // relief: grey = height
  const gh = hv.getContext('2d'); gh.fillStyle = '#808080'; gh.fillRect(0, 0, W, H);
  const sx = W / w, sy = H / h, R = rng(seed);
  const X = (m) => m * sx, Y = (m) => (h - m) * sy;            // metres (y up) to px
  const rect = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
  const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); };
  const clipTo = (r, pts) => { g.save(); if (pts) path(pts); else { g.beginPath(); g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); } g.clip(); };

  // a field of arabesque: scrolls of stems with leaves, blossoms at the eyes, all on a ground colour
  function field(r, f = {}) {
    const pts = f.pts; clipTo(r, pts);
    const ground = f.ground ?? TILE.cobalt, s = f.scale ?? 0.42, dens = f.dens ?? 1;
    g.fillStyle = ground; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1));
    const cols = f.cols ?? [TILE.white, TILE.yellow, TILE.turq, TILE.turqL];
    // stems: spirals seeded on a lattice so the field is even, as a pattern repeat is on real tile
    const step = s, lw = Math.max(1, X(0.012) * (f.weight ?? 1));
    for (let yy = r.y0 - step; yy < r.y1 + step; yy += step) for (let xx = r.x0 - step; xx < r.x1 + step; xx += step) {
      const odd = Math.round((yy - r.y0) / step) % 2;
      const cx = xx + (odd ? step / 2 : 0), cy = yy, dir = (Math.round(xx / step) + odd) % 2 ? 1 : -1;
      g.strokeStyle = f.stem ?? TILE.white; g.lineWidth = lw; g.globalAlpha = 0.95;
      g.beginPath();
      for (let a = 0; a <= Math.PI * 2.6; a += 0.12) { const rr = step * 0.46 * (1 - a / (Math.PI * 3.2)); const px = cx + Math.cos(a * dir) * rr, py = cy + Math.sin(a * dir) * rr; a ? g.lineTo(X(px), Y(py)) : g.moveTo(X(px), Y(py)); }
      g.stroke();
      // leaves along the stem
      for (let k = 0; k < 4 * dens; k++) {
        const a = R() * Math.PI * 2.4, rr = step * 0.42 * (1 - a / (Math.PI * 3.2));
        leaf(cx + Math.cos(a * dir) * rr, cy + Math.sin(a * dir) * rr, a * dir + Math.PI / 2, step * 0.13, cols[(k + 1) % cols.length]);
      }
      // a blossom (khatai) in the eye of the scroll, and a small one between scrolls
      blossom(cx, cy, step * 0.14, cols[Math.floor(R() * cols.length)], f.heart ?? TILE.red);
      if (R() < 0.6) blossom(cx + step / 2, cy + step / 2, step * 0.07, cols[Math.floor(R() * cols.length)], TILE.yellow);
    }
    g.globalAlpha = 1; g.restore();
    if (f.grid !== false) tileGrid(r, f.tile ?? 0.2, pts);
  }
  function leaf(x, y, ang, L, col) {
    g.save(); g.translate(X(x), Y(y)); g.rotate(-ang); g.fillStyle = col;
    const l = X(L) - X(0);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.35, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.35, 0, 0); g.fill(); g.restore();
  }
  function blossom(x, y, r0, col, heart) {
    const n = 6 + Math.floor(R() * 3), rp = X(r0) - X(0);
    g.save(); g.translate(X(x), Y(y)); g.fillStyle = col;
    for (let i = 0; i < n; i++) { g.rotate(Math.PI * 2 / n); g.beginPath(); g.ellipse(rp * 0.55, 0, rp * 0.5, rp * 0.26, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = heart; g.beginPath(); g.arc(0, 0, rp * 0.3, 0, Math.PI * 2); g.fill(); g.restore();
  }
  // the grid of square tiles: fine pale joints and a slight tone change from tile to tile (and the joints sunk in the relief)
  function tileGrid(r, t, pts) {
    clipTo(r, pts);
    for (let y = r.y0; y < r.y1; y += t) for (let x = r.x0; x < r.x1; x += t) {
      const v = R() - 0.5; g.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.07})` : `rgba(0,0,20,${-v * 0.1})`;
      g.fillRect(X(x), Y(y + t), X(t) - X(0), Y(0) - Y(t));
    }
    g.strokeStyle = 'rgba(210,205,190,0.45)'; g.lineWidth = Math.max(1, X(0.004));
    g.beginPath();
    for (let x = r.x0; x <= r.x1 + 1e-6; x += t) { g.moveTo(X(x), Y(r.y0)); g.lineTo(X(x), Y(r.y1)); }
    for (let y = r.y0; y <= r.y1 + 1e-6; y += t) { g.moveTo(X(r.x0), Y(y)); g.lineTo(X(r.x1), Y(y)); }
    g.stroke(); g.restore();
    gh.save(); gh.strokeStyle = '#5a5a5a'; gh.lineWidth = Math.max(1, X(0.005));
    gh.beginPath();
    for (let x = r.x0; x <= r.x1 + 1e-6; x += t) { gh.moveTo(X(x), Y(r.y0)); gh.lineTo(X(x), Y(r.y1)); }
    for (let y = r.y0; y <= r.y1 + 1e-6; y += t) { gh.moveTo(X(r.x0), Y(y)); gh.lineTo(X(r.x1), Y(y)); }
    gh.stroke(); gh.restore();
  }
  // a border strip: 'rope' (a twisted turquoise and white moulding), 'girih' (ten-point knots on black), 'plain'
  function border(r, b = {}) {
    const kind = b.kind ?? 'rope';
    clipTo(r);
    const horiz = (r.x1 - r.x0) >= (r.y1 - r.y0), L = horiz ? r.x1 - r.x0 : r.y1 - r.y0, T = horiz ? r.y1 - r.y0 : r.x1 - r.x0;
    if (kind === 'rope') {
      g.fillStyle = b.ground ?? TILE.turq; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1));
      const n = Math.max(1, Math.round(L / (T * 1.4)));
      g.strokeStyle = b.col ?? TILE.white; g.lineWidth = Math.max(1, (horiz ? Y(0) - Y(T) : X(T) - X(0)) * 0.22);
      for (let i = 0; i < n; i++) {
        const a = i / n * L, c = (i + 0.5) / n * L, e = (i + 1) / n * L;
        g.beginPath();
        if (horiz) { g.moveTo(X(r.x0 + a), Y(r.y0)); g.quadraticCurveTo(X(r.x0 + c), Y(r.y0 + T * 0.5), X(r.x0 + e), Y(r.y1)); }
        else { g.moveTo(X(r.x0), Y(r.y0 + a)); g.quadraticCurveTo(X(r.x0 + T * 0.5), Y(r.y0 + c), X(r.x1), Y(r.y0 + e)); }
        g.stroke();
      }
      relief(r, 0.6);
    } else if (kind === 'girih') {
      g.fillStyle = b.ground ?? TILE.black; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1));
      const n = Math.max(1, Math.round(L / T));
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) / n * L, cx = horiz ? r.x0 + c : r.x0 + T / 2, cy = horiz ? r.y0 + T / 2 : r.y0 + c;
        star(cx, cy, T * 0.42, 10, b.col ?? TILE.turq, b.col2 ?? TILE.white);
      }
    } else {
      g.fillStyle = b.ground ?? TILE.navy; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1));
      if (b.edge) { g.strokeStyle = b.edge; g.lineWidth = Math.max(1, X(0.02)); g.strokeRect(X(r.x0) + 2, Y(r.y1) + 2, X(r.x1) - X(r.x0) - 4, Y(r.y0) - Y(r.y1) - 4); }
    }
    g.restore();
  }
  function star(cx, cy, r0, n, col, col2) {
    g.save(); g.translate(X(cx), Y(cy));
    const rp = X(r0) - X(0);
    g.fillStyle = col; g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? rp * 0.55 : rp; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(rr, 0); }
    g.closePath(); g.fill();
    g.strokeStyle = col2; g.lineWidth = Math.max(1, rp * 0.08); g.stroke();
    g.fillStyle = col2; g.beginPath(); g.arc(0, 0, rp * 0.22, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  // a flat colour (plaster, brick, a plain band where unconfirmed text would run)
  function fill(r, col, pts) { clipTo(r, pts); g.fillStyle = col; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.restore(); }
  function outline(pts, col, wM) { path(pts); g.strokeStyle = col; g.lineWidth = Math.max(1, X(wM) - X(0)); g.stroke(); gh.save(); gh.beginPath(); pts.forEach(([x, y], i) => (i ? gh.lineTo(X(x), Y(y)) : gh.moveTo(X(x), Y(y)))); gh.closePath(); gh.strokeStyle = '#b0b0b0'; gh.lineWidth = Math.max(1, X(wM) - X(0)); gh.stroke(); gh.restore(); }
  function relief(r, k) { gh.save(); gh.fillStyle = `rgba(255,255,255,${0.25 * k})`; gh.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); gh.restore(); }
  // brick in courses (stretchers), as the bare brick behind and between tile fields
  function brick(r, col = TILE.brick) {
    clipTo(r); g.fillStyle = col; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1));
    const bh = 0.065, bw = 0.25; let row = 0;
    for (let y = r.y0; y < r.y1; y += bh, row++) for (let x = r.x0 - (row % 2) * bw / 2; x < r.x1; x += bw) {
      const v = R(); g.fillStyle = `rgba(${v > 0.5 ? '255,230,200' : '40,20,10'},${Math.abs(v - 0.5) * 0.25})`; g.fillRect(X(x) + 1, Y(y + bh) + 1, X(bw) - X(0) - 2, Y(0) - Y(bh) - 2);
    }
    g.restore();
  }
  function texture(rep = false) {
    const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter;
    if (rep) t.wrapS = t.wrapT = RepeatWrapping;
    return t;
  }
  function normalTexture(k = 2.5, rep = false) {
    const src = gh.getImageData(0, 0, W, H).data, out = new ImageData(W, H), d = out.data;
    const at = (x, y) => src[((Math.min(H - 1, Math.max(0, y))) * W + Math.min(W - 1, Math.max(0, x))) * 4] / 255;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4;
      d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; c2.getContext('2d').putImageData(out, 0, 0);
    const t = new CanvasTexture(c2); t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8;
    if (rep) t.wrapS = t.wrapT = RepeatWrapping;
    return t;
  }
  return { g, gh, cv, X, Y, rect, field, border, star, fill, outline, brick, tileGrid, relief, texture, normalTexture, R, w, h };
}

// a glazed tile material for a painted sheet: glossy, a faint mirror of the environment, a little night fill
// `glaze`: { w, h, tile } draws each tile's own tilt, tone, joints and chips in the shader (glaze.js; needs no normal map; leave P.tileGrid out)
export function tileMaterial(S, map, normalMap, o = {}) {
  const m = new MeshStandardMaterial({ map, normalMap, roughness: o.rough ?? 0.32, metalness: 0, envMap: S.env.day, envMapIntensity: o.env ?? 0.55 });
  m.userData.shrineEnv = true; m.userData.envDay = o.env ?? 0.55; m.userData.envNight = o.envNight ?? 0.5;
  if (normalMap) m.normalScale.set(0.6, 0.6);
  if (o.glaze) glaze(m, S, o.glaze);
  return m;
}

// alone in the part viewer: the wall panel of haft-rang.js, scrolls and flowers drawn as on the real thing (loaded when asked for: it draws with this painter)
export async function build(ctx) { return (await import('./haft-rang.js')).panel(ctx); }
