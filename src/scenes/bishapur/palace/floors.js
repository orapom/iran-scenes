// The palace's floors, walked on in explore mode. Today: the hall's gypsum floor, pale grey, cracked and worn through to
// earth in places with short grass (b052, b014, f222, a trodden cross in the satellite picture); trodden dust and grit in the
// passages and courts, green at their edges (f183, f190). Complete: whole gypsum floors, and mosaic borders round the
// mosaic iwan and in the court's portico: the strips' places are published, their patterns only in part (heads and figures, now in
// museums), so the strips here carry a plain geometric border and no figures.
import { Group, Mesh, CanvasTexture, RepeatWrapping, SRGBColorSpace, MeshStandardMaterial, PlaneGeometry } from 'three';
import { buffer } from './masonry.js';
import { roomAt } from './shade.js';
import { FLOORS } from './plan.js';
import { fbm } from '../site.js';

export const meta = {
  id: 'bishapur/palace-floors', name: { fa: 'کف تالار، راهروها و حیاط‌ها', en: 'Palace: the floors' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 118, d: 80, h: 0.1 },
  sources: ['b052', 'b014', 'f222', 'f183', 'f190', 'satellite picture z18', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 30000 },
};

const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function mosaicTex() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), n = 64, q = S / n;
  // small cut stones laid in a border: a guilloche of two bands between dark lines and a row of steps
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const w = Math.sin(i / n * Math.PI * 4) * 9, d1 = Math.abs(j - 32 - w), d2 = Math.abs(j - 32 + w), e = Math.min(j, n - 1 - j); let k = [226, 214, 190];
    if (e < 2 || (e > 5 && e < 8)) k = [62, 54, 50]; else if (e < 6) k = (i >> 1) % 2 ? [152, 66, 46] : [214, 178, 110]; else if (e < 12) k = (Math.floor(i / 4) % 2) === (Math.floor((e - 8) / 2) % 2) ? [118, 118, 112] : [226, 214, 190];
    else if (d1 < 2.6 && (d1 <= d2 || Math.sin(i / n * Math.PI * 4) > 0)) k = d1 < 1.2 ? [196, 120, 78] : [92, 48, 42]; else if (d2 < 2.6) k = d2 < 1.2 ? [150, 156, 142] : [70, 74, 72];
    const v = 0.86 + ((i * 73 + j * 151) % 29) / 29 * 0.2; g.fillStyle = `rgb(${k.map((a) => Math.min(255, a * v)).join(',')})`; g.fillRect(i * q + 0.3, j * q + 0.3, q - 0.6, q - 0.6);
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function build(ctx = {}) {
  const complete = ctx.era === 'complete', B = buffer(), G = new Group(); G.name = 'palace-floors';
  const cols = (kind, dark) => (p) => {
    const [x, , z] = p, f = fbm(x * 0.22 + 3, z * 0.22, 3), g = fbm(x * 0.9, z * 0.9 + 7, 2);
    if (complete) { const k = (0.9 + (f - 0.5) * 0.14) * dark * (kind === 'plaster' ? 0.55 + 0.7 * (roomAt(x, z, 1, 0) + roomAt(x, z, -1, 0) + roomAt(x, z, 0, 1) + roomAt(x, z, 0, -1)) / 4 : 1); return kind === 'plaster' ? [k * 1.12, k * 0.98, k * 0.79] : kind === 'earth' ? [k * 1.02, k * 0.89, k * 0.72] : [k * 0.92, k * 0.87, k * 0.78]; }
    if (kind === 'plaster') {
      let c = [0.93, 0.895, 0.87].map((v) => v * (0.84 + g * 0.32)); const edge = Math.max(0, Math.hypot(x, z) - 9) * 0.012, bare = sm(0.5, 0.66, f + edge), gr = sm(0.58, 0.7, fbm(x * 0.4 + 40, z * 0.4, 3) + edge * 1.4);
      c = mix(c, [0.58, 0.52, 0.45], bare * 0.55); return mix(c, [0.27, 0.33, 0.11], gr * 0.8);
    }
    let c = [0.68, 0.62, 0.54].map((v) => v * (0.8 + g * 0.4)); if (kind === 'grass') return mix(c, [0.25, 0.33, 0.08], sm(0.34, 0.5, f) * 0.92); if (kind === 'court') c = mix(c, [0.28, 0.33, 0.13], sm(0.47, 0.62, f) * 0.65); return c;
  };
  // one grid over all of them, the first kind that covers a cell wins
  const xs = [...new Set(FLOORS.flatMap((r) => [r[0], r[2]]))].sort((a, b) => a - b), zs = [...new Set(FLOORS.flatMap((r) => [r[1], r[3]]))].sort((a, b) => a - b);
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2, F = FLOORS.find((r) => cx > r[0] && cx < r[2] && cz > r[1] && cz < r[3]); if (!F || xs[i + 1] - xs[i] < 1e-3 || zs[j + 1] - zs[j] < 1e-3) continue;
    const open = F[4] === 'court' || F[4] === 'grass', c = cols(F[4], open ? 0.95 : 0.55), w = xs[i + 1] - xs[i], d = zs[j + 1] - zs[j], q = complete ? 0.9 : 0.6, nx = Math.ceil(w / q), nz = Math.ceil(d / q), y = (x, z) => (complete ? 0 : F[4] === 'plaster' ? (fbm(x * 0.5, z * 0.5, 2) - 0.5) * 0.05 : (fbm(x * 0.6, z * 0.6, 2) - 0.5) * 0.1 - 0.02);
    for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) {
      const x0 = xs[i] + w * a / nx, x1 = xs[i] + w * (a + 1) / nx, z0 = zs[j] + d * b / nz, z1 = zs[j] + d * (b + 1) / nz;
      B.quad([x0, y(x0, z0), z0], [x1, y(x1, z0), z0], [x1, y(x1, z1), z1], [x0, y(x0, z1), z1], [0, 1, 0], c);
    }
  }
  const m = B.mesh(ctx.floor || ctx.plaster, 'palace-ground'); m.castShadow = false; G.add(m);
  if (complete) {
    const mat = new MeshStandardMaterial({ map: mosaicTex(), roughness: 0.7 });
    const strip = (x0, z0, x1, z1) => { const X = x1 - x0 > z1 - z0, l = X ? x1 - x0 : z1 - z0, w = X ? z1 - z0 : x1 - x0, g = new PlaneGeometry(l, w), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * Math.round(l / w)); g.rotateX(-Math.PI / 2); if (!X) g.rotateY(Math.PI / 2); const s = new Mesh(g, mat); s.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); s.receiveShadow = true; s.userData.noCollide = true; G.add(s); };
    for (const s of [[34, -6.4, 46, -5.2], [34, 6.1, 46, 7.3], [33.2, -5.2, 34.4, 6.1], [45.6, -5.2, 46.8, 6.1],   // the iwan's border
      [-44.2, 3.1, -42.8, 16.8], [-26.2, 3.1, -25.1, 16.8], [-42.4, 12.3, -26.3, 13.6]]) strip(...s);            // the portico's
  }
  return G;
}
