// Textures of the plaza's parts, drawn on canvases: the palm frond and the light-strip wrap of the ribs.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';

// leaflets on both sides of a pale midrib; base at the bottom of the picture
export function frondTexture() {
  const W = 256, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(8);
  for (let pass = 0; pass < 1; pass++) for (let i = 0; i < 74; i++) for (const s of [-1, 1]) {
    const t = 0.10 + 0.9 * (i + r() * 0.6) / 74, y = H * (1 - t), L = (W / 2 - 3) * Math.min(1, 0.35 + 2.6 * (t - 0.08)) * (1 - 0.62 * Math.max(0, t - 0.55) / 0.45) * (0.7 + 0.3 * r()), up = L * (0.55 + 0.5 * t) * (0.9 + 0.2 * r()), w = 2.6 + 1.5 * r();
    const k = r(), g = x.createLinearGradient(W / 2, y, W / 2 + s * L, y - up); g.addColorStop(0, k > 0.5 ? '#7f8064' : '#5a5f45'); g.addColorStop(0.7, k < 0.5 ? '#9c9c7e' : '#7f8465'); g.addColorStop(1, '#b9ae8a');
    x.fillStyle = g; x.beginPath(); x.moveTo(W / 2, y + w * 0.6); x.quadraticCurveTo(W / 2 + s * L * 0.55, y - up * 0.42 + w * 0.7, W / 2 + s * L, Math.max(2, y - up)); x.quadraticCurveTo(W / 2 + s * L * 0.5, y - up * 0.55 - w * 0.5, W / 2, y - w * 0.6); x.fill();
  }
  const g = x.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#b79f6a'); g.addColorStop(1, '#a9a574'); x.fillStyle = g; x.beginPath(); x.moveTo(W / 2 - 8, H); x.lineTo(W / 2 + 8, H); x.lineTo(W / 2 + 1.5, 0); x.lineTo(W / 2 - 1.5, 0); x.fill();
  x.globalCompositeOperation = 'source-atop'; const sh = x.createLinearGradient(0, H, 0, 0); sh.addColorStop(0, 'rgba(26,30,16,0.74)'); sh.addColorStop(0.3, 'rgba(32,38,20,0.38)'); sh.addColorStop(0.75, 'rgba(30,32,20,0)'); x.fillStyle = sh; x.fillRect(0, 0, W, H);      // the shade inside the crown
  // fill the clear pixels with leaf colour, so that small mip levels do not turn dark at the edges
  const d = x.getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] < 8) { d.data[i] = 104; d.data[i + 1] = 106; d.data[i + 2] = 78; d.data[i + 3] = 1; } x.putImageData(d, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

// the upper ribs: LED strips wound round a grey pole (p02), as slanting light dashes; lit = four rows of bright green-white points on dark, for the night
export function wrapTexture(lit) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = lit ? '#0c3a1f' : '#9c9276'; x.fillRect(0, 0, 512, 128);
  if (lit) for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const X = i * 64 + (j % 2) * 32, Y = 16 + j * 32, g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.34, '#dcffe8'); g.addColorStop(0.55, 'rgba(70,235,130,0.75)'); g.addColorStop(1, 'rgba(20,120,60,0)'); x.save(); x.translate(X, Y); x.scale(34, 15); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }      // rows of small lamps (p32, p37)
  else  for (let i = -1; i < 9; i++) { x.fillStyle = '#bcb394'; x.beginPath(); x.moveTo(i * 64 + 6, 0); x.lineTo(i * 64 + 30, 0); x.lineTo(i * 64 + 58, 128); x.lineTo(i * 64 + 34, 128); x.fill(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(5, 1); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// a clump of small leaves for the shrubs; white-grey, tinted per shrub
export function leafTexture() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = rng(5);
  for (let i = 0; i < 150; i++) { const a = r() * 6.283, R = Math.sqrt(r()) * 104, u = N / 2 + R * Math.cos(a), v = N / 2 + R * Math.sin(a), l = 9 + 8 * r(), k = Math.round(120 + 125 * (i / 150) * (0.6 + 0.4 * r())); x.save(); x.translate(u, v); x.rotate(r() * 6.283); x.fillStyle = `rgb(${k},${k},${Math.round(k * 0.92)})`; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * 0.75, l, 0); x.quadraticCurveTo(0, l * 0.75, -l, 0); x.fill(); x.restore(); }
  const d = x.getImageData(0, 0, N, N); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] < 8) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 165; d.data[i + 3] = 1; } x.putImageData(d, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
// the pierced stone panel of the water niches: a net of eight-pointed stars; in metres of the panel, 0.3 m a repeat
export function netTexture() {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#3f5a50'; x.fillRect(0, 0, N, N); x.strokeStyle = '#e6e3da'; x.lineWidth = 11;
  for (const [u, v] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) for (const t of [0, Math.PI / 4]) { x.save(); x.translate(u, v); x.rotate(t); x.strokeRect(-31, -31, 62, 62); x.restore(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(3.3, 3.3); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
// boards of the timber kiosk, upright, with grain
export function boardTexture() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = rng(17);
  for (let i = 0; i < 8; i++) { const k = 0.8 + 0.35 * r(); x.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(104 * k)},${Math.round(70 * k)})`; x.fillRect(i * 32, 0, 32, N); for (let j = 0; j < 16; j++) { x.fillStyle = `rgba(50,26,12,${0.05 + 0.12 * r()})`; x.fillRect(i * 32 + 30 * r(), 0, 1 + r(), N); } x.fillStyle = 'rgba(25,12,6,0.75)'; x.fillRect(i * 32, 0, 2, N); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.repeat.set(4, 1); t.anisotropy = 4; return t;
}
