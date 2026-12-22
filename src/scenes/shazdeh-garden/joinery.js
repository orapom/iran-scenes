// The buildings' woodwork (r35, r39, r42, r57, r58): the orsi, a great round-headed sash window with a fan of coloured
// glass over three sashes of small panes in a patterned border, and the arched doors with their plain wooden fans. Each
// design is drawn once in three ways: from outside by day (wood, dark glass), the light that comes through (for the night,
// from outside) and from inside against the daylight.
import { CanvasTexture, SRGBColorSpace, MeshStandardMaterial, MeshBasicMaterial, Color } from 'three';
import { rng } from '../../tex.js';

const COL = ['#d8283a', '#2a3fc0', '#f0c22a', '#1f9a52', '#e8efe8', '#25b0c8', '#7a35b0'];
export function joinery(S, W, H, kind, seed = 1) {   // kind: 'orsi' | 'door' | 'glazed'
  const key = `${kind}-${W}-${H}`; S.join ||= {}; if (S.join[key]) return S.join[key];
  const PX = Math.min(170, 640 / H), cw = Math.round(W * PX), ch = Math.round(H * PX), r = rng(seed);
  const C = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return c.getContext('2d'); });   // outside, glow, inside
  const [o, gl, inn] = C, R = W / 2, sp = H - R, cx = cw / 2, Y = (y) => ch - y * PX;
  const wood = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * PX, Y(y + h), w * PX, h * PX); };
  for (const [g, c] of [[o, '#5d3a22'], [gl, '#000'], [inn, '#5a3515']]) { g.fillStyle = c; g.fillRect(0, 0, cw, ch); }
  for (const g of [o, inn]) for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,16,8' : '160,110,70'},${0.03 + r() * 0.07})`; g.fillRect(r() * cw, r() * ch, 1 + r() * 2, 8 + r() * 50); }
  const glass = (path, c, clear) => { for (const [g, f] of [[o, clear ? '#20262a' : mixc(c, '#14161c', 0.72)], [gl, clear ? '#ffd9a0' : mixc(c, '#ffc070', 0.25)], [inn, clear ? '#eef4f2' : mixc(c, '#ffffff', 0.12)]]) { g.fillStyle = f; g.beginPath(); path(g); g.fill(); } };
  const cell = (x, y, w, h, c, clear) => glass((g) => g.rect(x * PX, Y(y + h), w * PX, h * PX), c, clear);
  const wedge = (r0, r1, a0, a1, c, clear) => glass((g) => { g.arc(cx, Y(sp), r1 * PX, -a1, -a0); g.arc(cx, Y(sp), r0 * PX, -a0, -a1, true); g.closePath(); }, c, clear);
  const nb = Math.max(1, Math.round(W / 1.1));
  if (kind === 'orsi') {
    const n = Math.max(9, Math.round(R * 11)), m = 0.016;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI, p = (q) => a0 + (a1 - a0) * q;
      wedge(0.05, R * 0.24, p(0.06), p(0.94), COL[0]);
      wedge(R * 0.27, R * 0.52, p(0.1), p(0.48), COL[1]); wedge(R * 0.27, R * 0.52, p(0.52), p(0.9), COL[i % 2 ? 6 : 1]); wedge(R * 0.36, R * 0.44, p(0.3), p(0.7), COL[2]);
      wedge(R * 0.56, R * 0.88, p(0.08), p(0.92), COL[[4, 3, 4, 5][i % 4]]); wedge(R * 0.64, R * 0.8, p(0.24), p(0.76), COL[[0, 0, 2, 1][i % 4]]); wedge(R * 0.695, R * 0.745, p(0.4), p(0.6), COL[2]);
      for (let k = 0; k < 2; k++) wedge(R * 0.905, R * 0.945, p(k * 0.5 + 0.06), p(k * 0.5 + 0.44), COL[(i + k) % 2 ? 4 : 2]);
      void m;
    }
  } else {
    const n = Math.max(7, Math.round(R * 11));
    for (const g of [o, inn]) { g.strokeStyle = 'rgba(30,14,6,.85)'; g.lineWidth = 0.022 * PX; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; g.beginPath(); g.moveTo(cx + Math.cos(a) * 0.2 * R * PX, Y(sp) - Math.sin(a) * 0.2 * R * PX); g.lineTo(cx + Math.cos(a) * 0.93 * R * PX, Y(sp) - Math.sin(a) * 0.93 * R * PX); g.stroke(); } }
    const k = kind === 'glazed' ? 0.9 : 0.24; for (let i = 0; i < n; i++) wedge(0.06, R * k, (i + 0.12) / n * Math.PI, (i + 0.88) / n * Math.PI, COL[i % 5], kind === 'glazed');
  }
  // the head's outer band and the transom
  for (const g of [o, inn]) { g.strokeStyle = '#3f2412'; g.lineWidth = 0.07 * PX; g.beginPath(); g.arc(cx, Y(sp), (R - 0.03) * PX, Math.PI, 0); g.stroke(); }
  wood(o, 0, sp - 0.05, W, 0.09, '#452814'); wood(inn, 0, sp - 0.05, W, 0.09, '#452510'); wood(gl, 0, sp - 0.05, W, 0.09, '#000');
  // the sashes: panes in a border of little squares (the orsi), plain panes over panels (doors)
  const L = kind === 'orsi' && W > 2 ? 3 : Math.max(2, nb), lw = W / L;
  for (let i = 0; i < L; i++) {
    const x0 = i * lw + 0.06, w = lw - 0.12, b = kind === 'orsi' && W > 2 ? 0.075 : 0.03, y0 = kind === 'orsi' ? 0.12 : sp * 0.42, y1 = sp - 0.1;
    if (b > 0.05) { const m = Math.round((y1 - y0) / 0.075), q = (y1 - y0) / m; for (let j = 0; j < m; j++) for (const x of [x0, x0 + w - 0.06]) cell(x, y0 + j * q + 0.006, 0.055, q - 0.012, COL[j % 2 ? 2 : 1]); const p = Math.round(w / 0.075); for (let j = 1; j < p - 1; j++) for (const y of [y0, y1 - 0.06]) cell(x0 + j * w / p, y, w / p - 0.012, 0.055, COL[j % 2 ? 2 : 1]); }
    const gx = x0 + b + 0.02, gw = w - 2 * b - 0.04, ng = Math.max(2, Math.round(gw / 0.17)), nh = Math.max(3, Math.round((y1 - y0 - 2 * b) / 0.2)), hh = (y1 - y0 - 2 * b - 0.02) / nh;
    for (let y = 0; y < nh; y++) for (let x = 0; x < ng; x++) { const top = kind === 'orsi' && y === nh - 1; cell(gx + x * gw / ng + 0.008, y0 + b + 0.01 + y * hh + 0.008, gw / ng - 0.016, hh - 0.016, COL[(x * 2 + i) % 5], !top); }
    if (kind !== 'orsi') for (const g of [o, inn]) { g.strokeStyle = 'rgba(28,14,6,.8)'; g.lineWidth = 2; g.strokeRect((x0 + 0.05) * PX, Y(y0 - 0.1), (w - 0.1) * PX, (y0 - 0.2) * PX); g.strokeStyle = 'rgba(170,120,80,.35)'; g.strokeRect((x0 + 0.08) * PX, Y(y0 - 0.13), (w - 0.16) * PX, (y0 - 0.26) * PX); }
    for (const g of [o, inn]) { g.fillStyle = 'rgba(24,12,5,.9)'; g.fillRect(i * lw * PX - 1.5, Y(sp - 0.05), 3, (sp - 0.05) * PX); }
  }
  const T = C.map((g) => { const t = new CanvasTexture(g.canvas); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; });
  const out = new MeshStandardMaterial({ map: T[0], emissiveMap: T[1], emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.55, metalness: 0 });
  const ins = new MeshBasicMaterial({ map: T[2] });
  const M = { out, ins }; S.joinMats ||= []; S.joinMats.push(M); return S.join[key] = M;
}
export function lightJoinery(S) { const e = S.env; for (const m of S.joinMats || []) { m.out.emissiveIntensity = e.lamp * 0.95; m.ins.color.setScalar(0.95 - 0.83 * e.night); } }
const A = new Color(), B = new Color();
function mixc(a, b, k) { return '#' + A.set(a).lerp(B.set(b), k).getHexString(); }
