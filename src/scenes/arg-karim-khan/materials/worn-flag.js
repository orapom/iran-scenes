// Worn limestone of the court's flags (grain, veins, pits, foot-polished patches; no joints: each flag is modelled) and the earth between them.
import { MeshStandardMaterial, RGFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/worn-flag', name: { fa: 'سنگ ساییدهٔ کف حیاط', en: 'Worn paving stone' }, kind: 'material', place: 'arg-karim-khan', made: 'code',
  size: { w: 3.1, d: 3.1, h: 0 }, sources: ['inventory #21: r0103, r0132, r0149'],
};
function relief(h, w, amount) {
  const g = canvas(w, w), im = g.createImageData(w, w), d = im.data;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const p = (y * w + x) * 4, dx = (h[y * w + (x + w - 1) % w] - h[y * w + (x + 1) % w]) * amount, dy = (h[((y + 1) % w) * w + x] - h[((y + w - 1) % w) * w + x]) * amount, l = 127 / Math.sqrt(1 + dx * dx + dy * dy);
    d[p] = 128 + dx * l; d[p + 1] = 128 + dy * l; d[p + 2] = 128 + l; d[p + 3] = 255;
  }
  g.putImageData(im, 0, 0); return texture(g, false, RGFormat);
}
export function wornFlag(base = [205, 187, 168], { cracks = 1, mottle = 1 } = {}) {
  // every noise repeats exactly once per tile, so no seam shows inside a flag
  const w = 1024, g = canvas(w, w), r = rng(733), N = [6, 24, 64].map((k) => { const f = noise2(41 + k, k); return (u, v) => f(u * k, v * k); }), bed = noise2(97, 32), h = new Float32Array(w * w);
  // hairline cracks and tool scratches, wandering across the stone
  const c = canvas(w, w); c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    let x = r() * w, y = r() * w, a = r() * 6.283; const long = i < 16, n = long ? 26 : 5, P = [[x, y]];
    for (let k = 0; k < n; k++) { a += (r() - .5) * (long ? .9 : .3); x += Math.cos(a) * (long ? 13 : 9); y += Math.sin(a) * (long ? 13 : 9); P.push([x, y]); }
    c.strokeStyle = `rgba(255,255,255,${long ? .75 : .35})`; c.lineWidth = long ? 1.1 + r() : 1.2;
    for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { c.beginPath(); P.forEach(([px, py], k) => c[k ? 'lineTo' : 'moveTo'](px + ox, py + oy)); c.stroke(); }
  }
  const crack = c.getImageData(0, 0, w, w).data, im = g.createImageData(w, w), d = im.data;
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, u = x / w, v = y / w, broad = N[0](u, v), mid = N[1](u, v), fine = N[2](u, v), grain = r() - .5, layer = bed(u * 32 + mid, v * 32 + 2 * broad), cut = cracks * crack[i * 4] / 255, hollow = Math.max(0, mid * fine - .45);
    const l = 1 + mottle * (.15 * (broad - .5) + .14 * (mid - .5)) + .13 * (layer - .5) + .11 * grain - .24 * cut - .35 * hollow;
    d[i * 4] = base[0] * l; d[i * 4 + 1] = base[1] * l; d[i * 4 + 2] = base[2] * l * (1 - .05 * mottle * (broad - .5)); d[i * 4 + 3] = 255;
    h[i] = .5 * mid + .35 * layer + .1 * grain - .4 * cut - .6 * hollow;
  }
  g.putImageData(im, 0, 0);
  const map = texture(g), normalMap = relief(h, w, 1.5); map.anisotropy = normalMap.anisotropy = 8;
  return new MeshStandardMaterial({ map, normalMap, vertexColors: true, roughness: .9 });
}
export function jointEarth() {
  const w = 512, g = canvas(w, w), im = g.createImageData(w, w), d = im.data, r = rng(57), a = noise2(13, 16);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, grass = a(x / w * 16, y / w * 16) > .6 && r() < .7, l = .7 + .5 * r();
    const c = grass ? [84, 98, 46] : [150, 132, 110]; for (let k = 0; k < 3; k++) d[i + k] = c[k] * l; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const map = texture(g); map.anisotropy = 4;
  return new MeshStandardMaterial({ map, roughness: 1 });
}
export function build() { return wornFlag(); }
