// The bands along the top of the courtyard fronts and of the portal (r14, r30, r38): white inscriptions on cobalt strewn with small roses,
// between two narrow gold borders. bandText(): one inscription at its true length, its words (./script-data.js) set as on the building in
// two storeys, the first words of a group below, the next above them, tall uprights running through both, a pale joint along the
// middle. Only texts read on the photos and checked against the Quran (NOTES.md#inscriptions). friezeTexture(): the same band
// without writing, where the text has not been read. Metres; 0.66 m high.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { TAU, INK, blossom, leaf, glaze } from "./arabesque.js";
import { GLYPHS, WORDS, TEXTS } from "./script-data.js";

const H = 0.66, EDGE = 0.075;
function ground(g, W, R, dense = 1) {
  g.fillStyle = '#22408c'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < W * 190 * dense; k++) {   // the little sprays between the letters: a curl, two leaves, a rose
    const x = R() * W, y = EDGE + R() * (H - 2 * EDGE), a = R() * TAU, r = 0.012 + R() * 0.007; for (const X of [x, x - W, x + W]) { if (X < -0.06 || X > W + 0.06) continue;
      g.strokeStyle = '#7f9fc4'; g.lineWidth = 0.003; g.beginPath(); g.arc(X, y, 0.026, a, a + 3); g.stroke(); leaf(g, X + Math.cos(a) * 0.026, y + Math.sin(a) * 0.026, 0.022, a + 1, INK.aqua); leaf(g, X + Math.cos(a + 3) * 0.026, y + Math.sin(a + 3) * 0.026, 0.02, a + 4, '#8fb06a');
      blossom(g, X, y, r, k % 3 ? '#cf8093' : '#d9b45c', INK.cream, 5, a); }
  }
}
function borders(g, W) {
  for (const y of [EDGE / 2, H - EDGE / 2]) {
    g.fillStyle = '#c3a765'; g.fillRect(0, y - EDGE / 2, W, EDGE); g.fillStyle = '#5d3a2c'; for (const e of [-1, 1]) g.fillRect(0, y + e * EDGE * 0.46 - 0.0025, W, 0.005);
    const n = Math.max(1, Math.round(W / 0.1)), s = W / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * s; blossom(g, x, y, 0.017, i % 2 ? '#b9607a' : '#3e5f9c', INK.cream, 5, i); leaf(g, x + 0.022, y, 0.03, 0.5, '#5b7a4e'); leaf(g, x + 0.078, y, 0.03, Math.PI + 0.5, '#5b7a4e'); }
  }
}
// w: the inscription's length in metres
export function bandText(name, w) {
  const PX = Math.min(330, 4096 / w), [c, g] = canvas(Math.round(w * PX), Math.round(H * PX)), R = rng(61); g.scale(c.width / w, c.height / H); ground(g, w, R, 0.55);
  const P = GLYPHS.map((d) => new Path2D(d)), words = TEXTS[name].map((i) => WORDS[i]), sp = 26, wid = (l) => l.reduce((s, x) => s + x[0] + sp, -sp);
  // groups of about six words, each cut where its two storeys come out nearly as long
  const groups = []; for (let i = 0; i < words.length;) { let n = 6; if (words.length - i - n < 4) n = words.length - i; const l = words.slice(i, i + n); let cut = 1, best = 1e9; for (let k = 1; k < l.length; k++) { const d = Math.abs(wid(l.slice(0, k)) - wid(l.slice(k))); if (d < best) { best = d; cut = k; } } groups.push([l.slice(0, cut), l.slice(cut)]); i += n; }
  const gap = 40, len = (q) => Math.max(wid(q[0]), wid(q[1])), total = groups.reduce((s, q) => s + len(q) + gap, -gap), k = (w - 0.16) / total, ky = 0.00142;
  let x = w - 0.08;                                        // from the right
  for (const q of groups) {
    const L = len(q); [[q[0], H - EDGE - 0.1], [q[1], H / 2 - 0.055]].forEach(([l, base]) => {
      const s = L / wid(l); let X = x; for (const [ww, gl] of l) { X -= ww * k * s; for (let i = 0; i < gl.length; i += 3) { g.save(); g.translate(X + gl[i + 1] * k * s, base); g.scale(k * s, ky); g.translate(0, gl[i + 2]); g.fillStyle = '#f2ecdc'; g.fill(P[gl[i]]); g.lineWidth = 3.2; g.strokeStyle = '#f2ecdc'; g.stroke(P[gl[i]]); g.restore(); } X -= sp * k * s; }
    }); x -= (L + gap) * k;
  }
  g.fillStyle = 'rgba(236,228,208,0.7)'; g.fillRect(0, H / 2 - 0.0025, w, 0.005); borders(g, w);
  glaze(g, w, H, R, 0.22); return tex(c, true, false);
}
export function friezeTexture() {
  const W = 1.6, PX = 400, [c, g] = canvas(W * PX, Math.round(H * PX)), R = rng(89); g.scale(PX, PX); ground(g, W, R, 0.8); borders(g, W);
  g.fillStyle = 'rgba(236,228,208,0.5)'; g.fillRect(0, H / 2 - 0.004, W, 0.008); glaze(g, W, H, R); return tex(c);
}
// a short text in one line, W wide and at most H high, about the origin of a drawing whose y runs up (the vestibule's tablet)
export function setWords(g, name, W, H, col = '#f4eedc') {
  const P = GLYPHS.map((d) => new Path2D(d)), l = TEXTS[name].map((i) => WORDS[i]), sp = 22, L = l.reduce((s, x) => s + x[0] + sp, -sp), k = Math.min(W / L, H / 230) , ky = Math.min(H / 230, k * 1.5); let X = L * k / 2;
  g.fillStyle = g.strokeStyle = col; for (const [ww, gl] of l) { X -= ww * k; for (let i = 0; i < gl.length; i += 3) { g.save(); g.translate(X + gl[i + 1] * k, -H * 0.24); g.scale(k, -ky); g.translate(0, gl[i + 2]); g.fill(P[gl[i]]); g.lineWidth = 4; g.stroke(P[gl[i]]); g.restore(); } X -= sp * k; }
}
