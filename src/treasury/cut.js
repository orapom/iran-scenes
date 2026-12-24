// The small pictures of the treasury (tools/make-treasury-pictures.mjs): a thing cut out of its room, with the shadow it throws and
// nothing behind it, so that it can stand on the page's own ledge. Not part of what a visitor loads.
//   const { url, w, h, m } = cut(room, { px, night })   w, h: the thing in metres as it is seen; m: what the picture has round it, in shares of h, w, h, w
export function cut(room, { px = 640, most = 62e3 } = {}) {
  const v = room.view, N = 1400, r = room.renderer; room.hand.set({ ...v.set, walk: null }); r.setPixelRatio(1); room.resize(N, N, [N * 0.17, N * 0.2, N * 0.2, N * 0.2]);
  const shot = (sh) => { for (const c of v.catchers) c.visible = sh; room.touch(); room.draw(0.0001); const k = document.createElement('canvas'); k.width = k.height = N; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(r.domElement, 0, 0, N, N); return g.getImageData(0, 0, N, N); };
  const O = shot(false).data, all = shot(true), A = all.data; let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (O[(y * N + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) throw new Error('nothing to be seen'); x1++; y1++; const w = x1 - x0, h = y1 - y0, big = Math.max(w, h * 0.8), pad = { l: Math.min(x0, Math.round(big * 0.2)), r: Math.min(N - x1, Math.round(big * 0.2)), t: Math.min(y0, Math.round(big * 0.05)), b: Math.min(N - y1, Math.round(big * (v.hung ? 0.12 : 0.1))) };
  const s = (t) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
  for (let y = Math.max(0, y0 - pad.t); y < y1 + pad.b; y++) for (let x = x0 - pad.l; x < x1 + pad.r; x++) { const i = (y * N + x) * 4, o = O[i + 3] / 255, e = Math.min(s((x - x0 + pad.l) / pad.l), s((x1 + pad.r - x) / pad.r), s((y - y0 + pad.t) / (pad.t || 1)), s((y1 + pad.b - y) / pad.b)); A[i + 3] = Math.round(A[i + 3] * (o + (1 - o) * e)); }
  const a = document.createElement('canvas'), W = w + pad.l + pad.r, H = h + pad.t + pad.b; a.width = a.height = N; a.getContext('2d').putImageData(all, 0, 0);
  let k = Math.min(1, px / Math.max(w, h * 0.9)), url; const b = document.createElement('canvas');
  for (let i = 0; i < 4; i++, k *= 0.8) {   // (about 46 KB at most, unless asked for more: a tree full of leaves is drawn a little smaller)
    b.width = Math.round(W * k); b.height = Math.round(H * k); const g = b.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(a, x0 - pad.l, y0 - pad.t, W, H, 0, 0, b.width, b.height);
    let q = 0.86; do { url = b.toDataURL('image/webp', q); q -= 0.09; } while (url.length > most && q > 0.5); if (url.length <= most) break;
  }
  // metres a pixel at the thing's middle
  const mpp = 2 * room.hand.home.dist * Math.tan(room.camera.fov * Math.PI / 360) / N;
  return { url, w: +(w * mpp).toFixed(3), h: +(h * mpp).toFixed(3), m: [pad.t / h, pad.r / w, pad.b / h, pad.l / w].map((q) => +q.toFixed(3)) };
}
