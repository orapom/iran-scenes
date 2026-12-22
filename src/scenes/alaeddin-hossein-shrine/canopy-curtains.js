// The clear plastic curtains of the entrance canopy (photos nd15, nd22): thin creased sheets hung from the front beam. The
// outer ones hang straight before the rails; the two by the way in are drawn aside and tied to the posts, their edges bound
// with dark tape. By night the warm lamp under the ridge shines through them. They never stand in the way: not in `solids`.
import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, SphereGeometry, Sprite, SRGBColorSpace } from 'three';
import { CANOPY } from './canopy.js';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { canvas } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/canopy-curtains', name: { fa: 'پرده‌های پلاستیکی سایبان', en: "The canopy's plastic curtains" },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 6.5, d: 0.4, h: 2.9 },
  sources: ['reference photos nd15, nd22 (SOURCES.md)'],
  budget: { tris: 5000, textures: 1 },
};
// creased clear plastic: a faint grey veil, long soft folds, sharp pale creases and the square marks of the folded roll
export function plasticSheet() {
  const N = 512, [c, g] = canvas(N, N); let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.clearRect(0, 0, N, N); g.fillStyle = 'rgba(200,202,196,0.2)'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 26; i++) { const x = R() * N, w = 10 + R() * 46, q = g.createLinearGradient(x - w, 0, x + w, 0), d = R() < 0.4, a = 0.05 + R() * 0.13, k = d ? '92,90,84' : '236,236,230'; q.addColorStop(0, `rgba(${k},0)`); q.addColorStop(0.5, `rgba(${k},${a})`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(x - w, 0, w * 2, N); }
  // crumpled facets: small slanting patches, each catching the light on one edge
  for (let i = 0; i < 210; i++) { const x = R() * N, y = R() * N, a = Math.PI / 2 + (R() - 0.5) * 1.5, l = 14 + R() * 44, w = 4 + R() * 15, dx = Math.cos(a) * l, dy = Math.sin(a) * l, q = g.createLinearGradient(x, y, x + Math.sin(a) * w, y - Math.cos(a) * w), k = R() < 0.35 ? '80,78,72' : '250,250,246', o = 0.08 + R() * 0.2; q.addColorStop(0, `rgba(${k},${o})`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.lineTo(x + dx * 0.55 + Math.sin(a) * w, y + dy * 0.55 - Math.cos(a) * w); g.fill(); }
  g.strokeStyle = 'rgba(250,250,244,0.2)'; g.lineWidth = 1.4; for (const y of [0.24, 0.5, 0.76]) { g.beginPath(); g.moveTo(0, y * N); g.lineTo(N, y * N + 3); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
// a hanging sheet: at(u, v) gives [x, y, z], u across, v from the top down
function hang(at, nu, nv, uw = 1) {
  const P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...at(i / nu, j / nv)); U.push(i / nu * uw, 1 - j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function build(ctx) {
  const { M } = shared(ctx), Q = CANOPY, m = (Q.x0 + Q.x1) / 2, G = new Group(), B = new Bag('canopy-curtains'), T = new Bag('canopy-tape'), top = Q.eave - 0.06, z0 = Q.z1 - 0.2; G.name = 'canopy-curtains';
  const ease = (t) => t * t * (3 - 2 * t);
  for (const s of [-1, 1]) {
    const out = s < 0 ? Q.x0 + 1.05 : Q.x1 - 0.85, post = m + s * 1.95, inn = m + s * 0.5;
    // the outer sheet, straight, before the rail
    B.add(M.plastic, hang((u, v) => [out + (post - out) * u, top + (0.07 - top) * v, z0 + 0.018 * Math.sin(u * 17 + s) * (0.4 + v) + 0.02 * Math.sin(u * 7 + v * 3)], 28, 8, 0.6));
    T.add(M.hem, box(Math.min(out, post), Math.max(out, post), 0.05, 0.11, z0 + 0.045, z0 + 0.05));
    // the leaf by the way in: its free edge swings from the beam to the tie at the post, then falls loose
    const tie = 1.22, edge = (y) => { const k = y > tie ? ease((y - tie) / (top - tie)) * 0.55 + 0.45 * (y - tie) / (top - tie) : 0; return y > tie ? post - s * 0.3 + (inn - post + s * 0.3) * k : post - s * (0.3 + 0.2 * Math.sin((tie - y) / tie * 1.7)); };
    const leaf = (u, v) => { const y = top + (0.16 - top) * v, e = edge(y), w = Math.abs(e - post), slack = 1 - w / Math.abs(inn - post), x = post + (e - post) * u; return [x, y - 0.05 * Math.sin(u * Math.PI) * (1 - v) * 2, z0 + 0.03 + (0.012 + 0.06 * slack) * Math.sin(u * 27 + v * 1.5) + 0.02 * Math.sin(u * 9)]; };
    B.add(M.plastic, hang(leaf, 48, 26));
    T.add(M.hem, hang((u, v) => { const p = leaf(1, v); return [p[0] - s * (u - 0.5) * 0.045, p[1], p[2] + 0.006]; }, 1, 26)); T.add(M.hem, box(Math.min(post, post - s * 0.36), Math.max(post, post - s * 0.36), tie - 0.02, tie + 0.02, z0 - 0.05, z0 + 0.12));
  }
  // the lamp under the ridge
  T.add(M.dark, box(m - 0.13, m + 0.13, 2.92, 3.02, Q.z1 - 1.15, Q.z1 - 0.95)); T.add(M.warmLamp, new SphereGeometry(0.1, 12, 8).scale(1, 0.7, 1).translate(m, 2.9, Q.z1 - 1.05));
  const c = B.group(false); c.children[0].renderOrder = 2; c.traverse((o) => { o.userData.noCollide = true; }); const t = T.group(false); t.traverse((o) => { o.userData.noCollide = true; });
  const glow = new Sprite(M.lampGlow); glow.position.set(m, 2.86, Q.z1 - 0.9); glow.scale.setScalar(1.7); glow.userData.noCollide = true; G.add(c, t, glow); return G;
}
