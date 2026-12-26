// The drawing sheet of the Nasir al-Mulk pictures, without three.js: works on the page and in a worker (OffscreenCanvas). What a finished sheet
// becomes is said by whoever draws: canvas.js makes a CanvasTexture of it, drawn.job.js hands it over from a worker.
export const canvas = (w, h) => { const c = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let become = null; export const texBy = (f) => { become = f; };
export const tex = (c, srgb = true, rep = true) => become(c, srgb, rep);
// draw f at (x, y) and at its copies one period away, so a motif crossing an edge of a repeating tile wraps round
export const wrap = (S, x, y, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -S * 0.3 && x + dx < S * 1.3 && y + dy > -S * 0.3 && y + dy < S * 1.3) f(x + dx, y + dy); };
export const flower = (g, x, y, r, n, c1, c2, rot = 0) => {
  g.fillStyle = c1;
  for (let k = 0; k < n; k++) { const a = rot + k / n * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.48, r * 0.26, a, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = c2; g.beginPath(); g.arc(x, y, r * 0.3, 0, Math.PI * 2); g.fill();
};
