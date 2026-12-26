// The brick of the court parapet: courses with open joints, dark pockets where the bond leaves bricks out, and two
// patterns. `lozenge` (wings, east range): a stepped lozenge filled with a checker of half-bricks, one every eight
// half-bricks, joined below by diagonal lines of small pockets (r0327, r0481). `lattice` (over the talars): a finer
// net of diagonal slits (r0102, r0395). One tile is TILE lozenges wide and the full height of the parapet.
import { MeshStandardMaterial, RepeatWrapping, RedFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/parapet-brick', name: { fa: 'آجر جان‌پناه', en: 'Parapet brick' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #27: r0327 (course count, lozenge), r0481 (pockets), r0102 (sunlit mean rgb 168/153/131), r0395 (lattice over the talar)'],
};

export const HALF = .118, COURSE = .0675, COURSES = 22, PERIOD = 8, TILE = 4;
export const FIRST = 2, ROWS = 13;          // the lozenge's first course from the top, and its height in courses

// The bricks of one lozenge: [x0, x1, course, raised]; x in half-bricks from its middle. raised false = a pocket.
// A stepped outline of long bricks round rows of small half-bricks with an open pocket on each side of every one.
export function lozenge() {
  const out = [];
  for (let k = 0; k < ROWS; k++) {
    const w = (7 - Math.abs(k - 6)) / 2, j = FIRST + k;
    if (w <= 1) { out.push([-w, w, j, true]); continue; }
    const o = Math.min(1.5, w);
    out.push([-w, -w + o, j, true], [w - o, w, j, true]);
    const n = Math.round(2 * w - 3);
    if (n > 0) out.push([-n / 2, n / 2, j, false]);
    for (let i = 0; i < n; i++) out.push([-n / 2 + i + .22, -n / 2 + i + .78, j, true]);
  }
  return out;
}

const BRICK = [205, 178, 145], JOINT = [142, 121, 98], POCKET = [62, 44, 30];

export function parapetBrick(kind = 'lozenge') {
  const W = 1024, H = 512, g = canvas(W, H), b = canvas(W, H), r = rng(kind === 'lattice' ? 907 : 911), n = noise2(913, 32);
  const cols = PERIOD * TILE, ux = W / cols, uy = H / COURSES;
  g.fillStyle = `rgb(${JOINT})`; g.fillRect(0, 0, W, H);
  b.fillStyle = '#707070'; b.fillRect(0, 0, W, H);
  const brick = (x0, x1, j) => {
    const k = .9 + .2 * r(), red = (r() - .5) * 12, c = BRICK.map((v, i) => Math.min(255, v * k + (i === 0 ? red : i === 2 ? -red : 0)));
    const jag = r() * 1.5;
    for (const s of [0, W, -W]) {
      g.fillStyle = `rgb(${c})`; g.fillRect(x0 * ux + 2 + s, j * uy + 2.5 + jag * .5, (x1 - x0) * ux - 4, uy - 5);
      b.fillStyle = '#d8d8d8'; b.fillRect(x0 * ux + 2 + s, j * uy + 2.5, (x1 - x0) * ux - 4, uy - 5);
    }
  };
  const hole = (x0, x1, j) => { for (const s of [0, W, -W]) {
    g.fillStyle = `rgb(${POCKET})`; g.fillRect(x0 * ux + s, j * uy, (x1 - x0) * ux, uy);
    b.fillStyle = '#000'; b.fillRect(x0 * ux + s, j * uy, (x1 - x0) * ux, uy); } };
  for (let j = 0; j < COURSES; j++) for (let i = 0; i < cols; i += 2) brick(i + (j % 2), i + 2 + (j % 2), j);
  if (kind === 'lozenge') {
    for (let t = 0; t < TILE; t++) {
      const c = (t + .5) * PERIOD;
      // the shadow the raised bricks throw round themselves
      g.fillStyle = 'rgba(48,30,16,.42)';
      for (const [x0, x1, j, up] of lozenge()) if (up) g.fillRect((c + x0) * ux - 6, j * uy - 1, (x1 - x0) * ux + 12, uy + 11);
      for (const [x0, x1, j, up] of lozenge()) up ? brick(c + x0, c + x1, j) : hole(c + x0, c + x1, j);
      // the diagonals that run on below each lozenge to the eaves
      for (let m = 0; m < COURSES - FIRST - ROWS; m++) for (const s of [-1, 1]) {
        const x = c + s * (m * .5 + .75);
        hole(x - .16, x + .16, FIRST + ROWS + m);
      }
    }
  } else {
    for (let j = FIRST; j < COURSES; j++) for (let t = 0; t < cols; t += 4) for (const s of [-1, 1]) {
      const x = ((t + s * (j - FIRST) * .5) % cols + cols) % cols;
      hole(x - .15, x + .15, j);
    }
  }
  const im = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y * W + x) * 4, u = x / W * 32, l = .9 + .1 * r() + .16 * (n(u, y / 32) - .5) + .1 * (n(u * 4 % 32, y / 6) - .5);
    for (let c = 0; c < 3; c++) im.data[p + c] *= l;
  }
  g.putImageData(im, 0, 0);
  const map = texture(g), bumpMap = texture(b, false, RedFormat);
  map.wrapS = bumpMap.wrapS = RepeatWrapping; map.anisotropy = 8;
  return new MeshStandardMaterial({ map, bumpMap, bumpScale: 2.2, roughness: 1 });
}

export function build() { return parapetBrick(); }
