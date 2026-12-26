// Courtyard brick: the pale buff brick of the wing piers and spandrels, in fine courses with pale lime joints
// (finish `courtBrick`), and the zigzag (chevron) brick that fills the panel round each arch head (`courtChevron`).
// One 4 m tile of each, colour + normal, drawn brick by brick.
import { MeshStandardMaterial, RGFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/court-brick', name: { fa: 'آجر حیاط', en: 'Courtyard brick' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #24, #62: r0103 (sunlit piers about rgb 205-218/170-180/115-130, zigzag brick in the panels round the arch heads), r0132, r0105'],
};

// Bricks about 0.21 x 0.05 m with 0.016 m joints: 19 bricks and 60 courses per 4 m.
const S = 1024, M = 4;
// Honey-buff bricks and warm lime joints, close in tone, so the wall reads as one buff surface from the garden.
const BASE = [212, 172, 121], MORTAR = [225, 199, 158];

function draw(chevron, seed) {
  const r = rng(seed), n = noise2(seed, 32);
  const a = canvas(S, S), b = canvas(S, S), im = a.createImageData(S, S), nm = b.createImageData(S, S);
  const height = new Float32Array(S * S), shades = new Map();
  const shade = (i, j) => {
    const k = i * 4099 + j;
    if (!shades.has(k)) shades.set(k, [(r() - .5) * .15, r() - .5]);
    return shades.get(k);
  };
  // Straight courses, or columns 0.115 m wide whose bricks lean 45 degrees one way and then the other.
  const rows = 60, cols = 19, cw = M / 34.8, rh = .072;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S * M, v = (1 - (y + .5) / S) * M, ix = y * S + x, p = ix * 4;
    const wave = n(u * 8, v * 8), grain = r() - .5;
    let fx, fy, cell;
    if (chevron) {
      const c = Math.floor(u / cw), lean = c % 2 ? -1 : 1, t = v + lean * (u - c * cw), j = Math.floor(t / rh);
      fx = Math.min(u / cw - c, 1 - (u / cw - c)) * cw / .016;
      fy = Math.min(t / rh - j, 1 - (t / rh - j)) * rh * .707 / .016;
      cell = shade(c, j);
    } else {
      const row = v / M * rows, j = Math.floor(row), col = u / M * cols + (j % 2 ? .5 : 0), i = Math.floor(col);
      fy = Math.min(row - j, 1 - (row - j)) * (M / rows) / .016;
      fx = Math.min(col - i, 1 - (col - i)) * (M / cols) / .016;
      cell = shade(((i % cols) + cols) % cols, j);
    }
    const joint = Math.min(1, Math.min(fx, fy) * 2.2 - .9 + .25 * wave);
    const rim = Math.max(0, Math.min(1, joint));
    const k = 1 + cell[0] + .1 * grain + .12 * (wave - .5);
    for (let c = 0; c < 3; c++) {
      const brick = BASE[c] * k + (c === 0 ? cell[1] * 10 : c === 2 ? -cell[1] * 8 : 0);
      im.data[p + c] = brick * rim + MORTAR[c] * (.93 + .1 * grain) * (1 - rim);
    }
    im.data[p + 3] = 255;
    height[ix] = .3 * rim + cell[0] * .3 + .05 * grain;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, p = i * 4;
    const dx = (height[y * S + (x + S - 1) % S] - height[y * S + (x + 1) % S]) * 2.2;
    const dy = (height[((y + 1) % S) * S + x] - height[((y + S - 1) % S) * S + x]) * 2.2;
    const l = 127 / Math.sqrt(1 + dx * dx + dy * dy);
    nm.data[p] = 128 + dx * l; nm.data[p + 1] = 128 + dy * l; nm.data[p + 2] = 128 + l; nm.data[p + 3] = 255;
  }
  a.putImageData(im, 0, 0); b.putImageData(nm, 0, 0);
  return { map: texture(a), normalMap: texture(b, false, RGFormat) };
}

export function courtBrick(chevron = false) {
  return new MeshStandardMaterial({ roughness: 1, ...draw(chevron, chevron ? 733 : 731) });
}

// The infill of the east range's blind arches (finish `courtInfill`): the same brick, only a little darker in its
// recess (r0328).
export function courtInfill(brick) {
  return new MeshStandardMaterial({ roughness: 1, map: brick.map, normalMap: brick.normalMap, color: 0xf0e6d8 });
}

export function build() { return courtBrick(false); }
