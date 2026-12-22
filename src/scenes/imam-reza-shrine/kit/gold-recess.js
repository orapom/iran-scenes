// The inside of the gold iwan of the Azadi courtyard: a marble dado, gilded sheets with small lapis enamel flowers in
// framed panels, a great enamel roundel in its square over the door, a lapis band under the vault (photo
// emam-reza-holy-shrine-mashad-2020). The band is scrollwork: its text is not confirmed.
import { CanvasTexture, DoubleSide, Group, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { archPts, painter, rectPts } from '../paint.js';
import { mats } from './mats.js';
import { scrolls } from './scrolls.js';
export const meta = {
  id: 'imam-reza-shrine/gold-recess', name: { fa: 'درون ایوان طلای صحن آزادی', en: 'Inside of the Azadi gold iwan' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#iwans', 'places/imam-reza-shrine/SOURCES.md'],
};
const GOLD = '#f2c25e', DEEP = '#c98d2c', LAPIS = '#1f2c5c', PALE = '#e8dfc6', MARBLE = '#b9aca4';
// w x h metres; door: [width, height] of the opening in its middle, or null (the side walls)
export function goldSheet(K, w, h, door) {
  return K.memo(`gold-recess-${w.toFixed(2)}-${!!door}`, () => {
    const p = painter(1024, 1024, w, h, -w / 2, 131), a = p.a, b = w / 2, dado = 1.5, top = h - 1.35, m = document.createElement('canvas'); m.width = m.height = 512; const g = m.getContext('2d'); g.fillStyle = '#0000ff'; g.fillRect(0, 0, 512, 512);
    const off = (x0, x1, y0, y1) => { g.fillStyle = '#009000'; g.fillRect((x0 + b) / w * 512, (1 - y1 / h) * 512, (x1 - x0) / w * 512, (y1 - y0) / h * 512); };
    const dot = (x, y, r) => { a.fillStyle = LAPIS; a.beginPath(); for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8, q = i % 2 ? r * 0.78 : r; a.lineTo(p.X(x + Math.cos(t) * q), p.Y(y + Math.sin(t) * q)); } a.fill(); a.fillStyle = PALE; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; a.beginPath(); a.arc(p.X(x + Math.cos(t) * r * 0.5), p.Y(y + Math.sin(t) * r * 0.5), r * 0.13 * p.P, 0, 7); a.fill(); } a.fillStyle = '#4fa0b4'; a.beginPath(); a.arc(p.X(x), p.Y(y), r * 0.24 * p.P, 0, 7); a.fill(); };
    p.fill(rectPts(-b, b, 0, h), GOLD, 0, 0.25, 0.6);
    // chased scrolls all over the sheet: thin darker spirals
    a.strokeStyle = 'rgba(120,72,10,0.42)'; a.lineWidth = Math.max(1, 0.02 * p.P); for (let y = dado; y < h; y += 0.34) for (let x = -b; x < b; x += 0.34) { const s = (Math.round(x / 0.34) + Math.round(y / 0.34)) % 2 ? 1 : -1; a.beginPath(); for (let i = 0; i <= 18; i++) { const t = i / 18, q = 0.17 * (1 - t * 0.85), n = s * t * 8; a.lineTo(p.X(x + 0.17 + Math.cos(n) * q), p.Y(y + 0.17 + Math.sin(n) * q)); } a.stroke(); }
    const panel = (x0, x1, y0, y1, arch) => { const q = arch ? archPts(x0 + 0.1, x1 - 0.1, y0 + 0.1, y1 - (x1 - x0) * 0.62, 10, 0.15) : rectPts(x0 + 0.1, x1 - 0.1, y0 + 0.1, y1 - 0.1); if (arch) p.arabesque(rectPts(x0, x1, y1 - (x1 - x0) * 0.62, y1), { bg: LAPIS, S: 0.35, style: 1, border: false }); if (arch) p.fill(q, GOLD, 0, 0.25, 0.6); p.stroke(rectPts(x0, x1, y0, y1), DEEP, 0.09, 0.8); p.stroke(q, '#fbe3a0', 0.05, 0.9); const n = Math.max(2, Math.round((y1 - y0) / 1.5)); for (let i = 0; i < n; i++) dot((x0 + x1) / 2, y0 + (y1 - y0) * (i + 0.6) / (n + (arch ? 0.6 : 0.2)), Math.min(0.27, (x1 - x0) * 0.16)); };
    if (door) { const d = door[0] / 2 + 0.12; for (const s of [-1, 1]) { const u0 = Math.min(s * d, s * b), u1 = Math.max(s * d, s * b), yq = top - Math.min(1.5, (u1 - u0) * 0.9); panel(u0, u1, dado, yq, true); // one arched panel a side, a square of five flowers over it
      p.stroke(rectPts(u0, u1, yq, top), DEEP, 0.09, 0.8); p.stroke(rectPts(u0 + 0.12, u1 - 0.12, yq + 0.12, top - 0.12), '#fbe3a0', 0.05, 0.9); for (const [i, j] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) dot((u0 + u1) / 2 + i * (u1 - u0) * 0.26, (yq + top) / 2 + j * (top - yq) * 0.25, 0.13); }
      // the roundel over the door: rings of enamel flowers round a dark disc
      const y0 = door[1] + 0.1, R = Math.min(d, (top - y0) / 2), cy = (y0 + top) / 2; p.arabesque(rectPts(-d, d, y0, top), { bg: LAPIS, S: 0.4, style: 1, borderCol: GOLD, bw: 0.1 }); off(-d, d, y0, top); for (const [q, n, r] of [[0.86, 20, 0.15], [0.6, 14, 0.15]]) for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; a.fillStyle = (i % 2) === (q > 0.8 ? 1 : 0) ? PALE : '#5a3f52'; a.beginPath(); for (let k = 0; k < 6; k++) a.lineTo(p.X(Math.cos(t) * R * q + Math.cos(k * 1.047 + t) * R * r), p.Y(cy + Math.sin(t) * R * q + Math.sin(k * 1.047 + t) * R * r)); a.fill(); } a.fillStyle = '#3a2440'; a.beginPath(); a.arc(p.X(0), p.Y(cy), R * 0.44 * p.P, 0, 7); a.fill(); p.stroke(Array.from({ length: 33 }, (_, i) => [Math.cos(i / 16 * Math.PI) * R * 0.44, cy + Math.sin(i / 16 * Math.PI) * R * 0.44]), GOLD, 0.05, 0.9, true); dot(0, cy, R * 0.34);
    } else { const n = Math.max(1, Math.round(w / 3.4)); for (let i = 0; i < n; i++) panel(-b + i * w / n, -b + (i + 1) * w / n, dado, top, false); }
    scrolls(p, -b, b, top + 0.08, top + 0.92, { bg: LAPIS, stem: '#d9d6cc', leaves: ['#efece0', '#efece0', '#8f93b8'], flower: ['#efece0', LAPIS], S: 0.27, seed: 5 }); p.stroke(rectPts(-b, b, top + 0.08, top + 0.92), '#f6dc9a', 0.08, 0.9); off(-b, b, top + 0.08, top + 0.92);
    p.fill(rectPts(-b, b, 0, dado), MARBLE, 0, 0.35, 0.6); off(-b, b, 0, dado); for (let x = -b; x < b; x += 1.2) p.stroke([[x, 0], [x, dado]], '#8d8079', 0.02, 0.5, true); p.stroke([[-b, dado], [b, dado]], '#8d8079', 0.06, 0.6, true);
    const T = (c, s) => { const t = new CanvasTexture(c); if (s) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; }, mr = T(m, false);
    return K.lit(new MeshStandardMaterial({ map: T(p.ca, true), metalnessMap: mr, roughness: 0.27, metalness: 1, envMap: K.S.env.room, envMapIntensity: 1.5, side: DoubleSide }), 0.5);
  });
}
// the gilded skin of the half-vault: chased scrolls and small enamel flowers in a diagonal net (same photo)
export function vaultTex(K) {
  return K.memo('gold-vault-tex', () => { const c = document.createElement('canvas'); c.width = c.height = 512; const a = c.getContext('2d'), N = 512; a.fillStyle = '#ffffff'; a.fillRect(0, 0, N, N);
    a.strokeStyle = 'rgba(120,72,10,0.5)'; a.lineWidth = 3; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { a.beginPath(); const s = (x + y) % 2 ? 1 : -1; for (let i = 0; i <= 18; i++) { const t = i / 18, q = 31 * (1 - t * 0.85), n = s * t * 8; a.lineTo(x * 64 + 32 + Math.cos(n) * q, y * 64 + 32 + Math.sin(n) * q); } a.stroke(); }
    a.strokeStyle = '#a8772a'; a.lineWidth = 7; a.beginPath(); a.moveTo(0, 0); a.lineTo(N, N); a.moveTo(N, 0); a.lineTo(0, N); a.stroke(); a.strokeStyle = '#fff3cf'; a.lineWidth = 2; a.stroke();
    for (const [x, y] of [[256, 256], [0, 0], [512, 0], [0, 512], [512, 512]]) { a.fillStyle = '#3a4a8c'; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; a.beginPath(); a.ellipse(x + Math.cos(t) * 24, y + Math.sin(t) * 24, 17, 9, t, 0, 7); a.fill(); } a.fillStyle = '#f4ecd6'; a.beginPath(); a.arc(x, y, 11, 0, 7); a.fill(); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; });
}
export function build(ctx) { const K = mats(ctx), G = new Group(); G.add(new Mesh(new PlaneGeometry(9, 8.5).translate(0, 4.25, 0), goldSheet(K, 9, 8.5, [3.6, 4.8]))); G.name = meta.id; return G; }
