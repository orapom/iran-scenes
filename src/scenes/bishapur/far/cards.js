// Lighter crowns: a tree or shrub made of cards with a twig on each (the material cuts the leaves out). Joining the corners of different cards, or taking them for blades of grass, would lose the
// twigs' picture and with it the whole crown. Here every card stays a card with its own picture: first laid flat (two triangles in place of four), then of `k` cards one stays, wider by the root of k.
// Bark and all that is no card stays as it is. Stands alone, for the worker (jobs.js).
// A: { position, normal, uv, ...: [array, numbers a corner] }, I: the index -> { list: [{ index, position, size: metres in the shape's own size that the eye may notice }] }: the other corners' numbers stay
export function thinCards({ A, I, ks }) {
  const P = A.position[0], n = P.length / 3, cards = [], rest = [], FOUR = [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5], TWO = [0, 1, 2, 2, 1, 3], list = [];
  const fits = (i, f) => { if (i + f.length > I.length) return false; const o = I[i]; for (let j = 0; j < f.length; j++) if (I[i + j] !== o + f[j]) return false; return true; };
  for (let i = 0; i < I.length;) { const f = fits(i, FOUR) ? FOUR : fits(i, TWO) ? TWO : null; if (f) { cards.push([I[i], f === FOUR ? 6 : 4]); i += f.length; } else { rest.push(I[i], I[i + 1], I[i + 2]); i += 3; } }
  if (cards.length < 24) return { list };
  let L = 0, bend = 0; for (const [o, m] of cards) { const d = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]); L += d(o, o + m - 2) / cards.length; if (m === 6) for (let c = 0, s = 0; c < 3; c++) { s += (P[(o + 2) * 3 + c] - (P[o * 3 + c] + P[(o + 4) * 3 + c]) / 2) ** 2; if (c === 2) bend += Math.sqrt(s) / cards.length; } }
  for (const k of ks) {
    const Q = P.slice(), out = rest.slice(), f = Math.sqrt(k) * (k > 1 ? 0.96 : 1);
    cards.forEach(([o, m], j) => {
      if ((j * 7 + (j >> 5)) % k) return; if (k > 1) for (let c = 0; c < 3; c++) { let s = 0; for (let v = 0; v < m; v++) s += P[(o + v) * 3 + c] / m; for (let v = 0; v < m; v++) Q[(o + v) * 3 + c] = s + (P[(o + v) * 3 + c] - s) * f; }
      const e = o + m - 2; out.push(o, o + 1, e, e, o + 1, e + 1);
    });
    list.push({ index: n > 65535 ? Uint32Array.from(out) : Uint16Array.from(out), position: Q, size: k > 1 ? L * 0.13 * k : bend });
  }
  return { list };
}
