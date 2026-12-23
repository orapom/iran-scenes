// Reads the lines and rings that tools/make-home-map.mjs writes into home.json.
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!*()[]{}<>:;,?@#$%^&+=/|~', AT = new Map([...A].map((c, i) => [c, i]));
/** lines as text (parted by spaces) -> [[x, y], ...] each, divided by q */
export function readLines(text, q) {
  return text ? text.split(' ').map((t) => {
    const n = []; let u = 0, m = 1;
    for (const c of t) { const d = AT.get(c); if (d >= 45) { u += (d - 45) * m; m *= 45; } else { u += d * m; n.push(u & 1 ? -(u + 1) / 2 : u / 2); u = 0; m = 1; } }
    const p = []; let x = 0, y = 0; for (let i = 0; i < n.length; i += 2) p.push([(x += n[i]) / q, (y += n[i + 1]) / q]); return p;
  }) : [];
}
/** each province's rings: lists of line numbers, ~n for one that runs backwards */
export function readRings(texts) {
  let next = 0;
  return texts.map((t) => (t ? t.split('/').map((r) => (r.match(/\+|[-.]\d+/g) || []).map((s) => { const m = s === '+' ? next : +s.slice(1); next = Math.max(next, m + 1); return s[0] === '-' ? ~m : m; })) : []));
}
