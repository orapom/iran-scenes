// The eaves timber: weathered orange-brown wood with open grain and dark checks (joists, wall plates, fascia), and the
// boarded soffit of each coffer between two joists: boards parallel to the wall, a carved lozenge in the inner coffer
// and a small rosette in the outer one (r0337, seen from below; r0481, r0103).
import { MeshStandardMaterial } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/eaves-wood', name: { fa: 'چوب طره', en: 'Eaves timber' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #26: r0337 (soffit from below), r0481 (joists at a corner), r0103 (sunlit soffit about rgb 170/95/55)'],
};

const WOOD = [158, 88, 50];

function grain(g, w, h, seed, along = true) {
  const r = rng(seed), n = noise2(seed, 16), im = g.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (y * w + x) * 4, u = x / w, v = y / h;
    const s = along ? v : u, t = along ? u : v;
    const ring = Math.sin((s * 38 + 3 * n(t * 3, s * 6)) * Math.PI);
    const check = Math.pow(Math.abs(Math.sin((s * 11 + 2 * n(t * 2, s * 2)) * Math.PI)), 40);
    const l = .9 + .09 * ring + .12 * (n(t * 6, s * 2) - .5) + .06 * (r() - .5) - .35 * check;
    for (let c = 0; c < 3; c++) im.data[p + c] *= l;
  }
  g.putImageData(im, 0, 0);
}

// Joists and beams: grain along u (the timber's length is mapped to u).
export function eavesTimber() {
  const g = canvas(256, 256);
  g.fillStyle = `rgb(${WOOD})`; g.fillRect(0, 0, 256, 256);
  grain(g, 256, 256, 2641, true);
  return new MeshStandardMaterial({ map: texture(g), roughness: .82 });
}

// One coffer: u across the joist pitch, v from the wall (0) out to the fascia (1). The cross beam sits at v = .56.
export function eavesSoffit() {
  const W = 256, H = 384, g = canvas(W, H), r = rng(2659);
  g.fillStyle = `rgb(${WOOD.map((c) => c * .92)})`; g.fillRect(0, 0, W, H);
  // boards parallel to the wall, about 0.12 m wide
  for (let y = 0; y < H; y += 26) {
    g.fillStyle = `rgba(${r() < .5 ? '40,18,6' : '255,214,170'},${.05 + .07 * r()})`; g.fillRect(0, y, W, 26);
    g.fillStyle = 'rgba(40,16,4,.55)'; g.fillRect(0, y, W, 1.6);
  }
  grain(g, W, H, 2677, true);
  const lozenge = (cx, cy, rx, ry) => {
    g.beginPath(); g.moveTo(cx, cy - ry); g.quadraticCurveTo(cx + rx * .35, cy - ry * .35, cx + rx, cy);
    g.quadraticCurveTo(cx + rx * .35, cy + ry * .35, cx, cy + ry); g.quadraticCurveTo(cx - rx * .35, cy + ry * .35, cx - rx, cy);
    g.quadraticCurveTo(cx - rx * .35, cy - ry * .35, cx, cy - ry); g.closePath();
  };
  // inner coffer (near the wall, the top of the canvas is v = 1: the fascia) and outer coffer
  const inner = H * (1 - .28), outer = H * (1 - .79);
  for (const [cy, rx, ry] of [[inner, 30, 54], [outer, 18, 22]]) {
    lozenge(cx0(W), cy + 4, rx + 3, ry + 3); g.fillStyle = 'rgba(25,10,3,.8)'; g.fill();
    lozenge(cx0(W), cy, rx, ry); g.fillStyle = `rgb(${WOOD.map((c) => c * 1.25)})`; g.fill();
    lozenge(cx0(W), cy, rx * .45, ry * .45); g.fillStyle = 'rgba(50,20,6,.75)'; g.fill();
  }
  // a scalloped moulding where each coffer meets the cross beam and the fascia
  for (const y of [H * (1 - .56) + 6, 10]) for (let x = 0; x < W; x += 21) {
    g.beginPath(); g.arc(x + 10.5, y, 9, 0, Math.PI); g.fillStyle = 'rgba(35,14,4,.45)'; g.fill();
  }
  return new MeshStandardMaterial({ map: texture(g), roughness: .85 });
}
const cx0 = (W) => W / 2;

export function build() { return eavesSoffit(); }
