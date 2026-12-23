// What the parts of the cave share, made once per view and kept with its context: the light, the detail textures, the packed meshes.
import { BufferAttribute, BufferGeometry, NoColorSpace, RepeatWrapping, Texture } from 'three';
import { bytes, litAll, makeLight } from './light.js';
const TEX = { rock: () => import('./data/tex-rock.js'), gravel: () => import('./data/tex-gravel.js'), rubble: () => import('./data/tex-rubble.js') };
const PHONE = typeof window !== 'undefined' && Math.min(screen.width, screen.height) < 700;
const store = new WeakMap();
export function shared(ctx) {
  const k = ctx.scene || ctx; let s = store.get(k); if (s) return s;
  const light = makeLight(), tex = {};
  for (const [n, load] of Object.entries(TEX)) {
    const t = tex[n] = new Texture(); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = NoColorSpace; t.flipY = false; t.anisotropy = 8;
    t.userData.ready = load().then(async (m) => { const im = new Image(); im.src = m.default; await im.decode(); let src = im; if (PHONE) { src = document.createElement('canvas'); src.width = src.height = 512; src.getContext('2d').drawImage(im, 0, 0, 512, 512); } t.image = src; t.needsUpdate = true; });
  }
  s = { light, tex, era: ctx.era === 'complete' ? 'complete' : 'today', phone: PHONE, ready: Promise.all(Object.values(tex).map((t) => t.userData.ready)) }; store.set(k, s); if (ctx.scene?.userData.cave) light.load(s.era);
  if (!ctx.scene?.userData.cave) { light.U.cDay.value.setScalar(1.6); }   // seen alone in the part viewer: a plain day
  return s;
}
export const lit = (ctx, o, opt) => litAll(o, shared(ctx).light, opt);

// a packed sheet of points (gen/pack.py) -> geometry; `step` keeps every so-many-th row and column (phones, obstacles)
export function sheet(d, step = 1) {
  const p = new Uint16Array(bytes(d.pos).buffer), c = bytes(d.col), day = d.day && bytes(d.day), lamp = d.lamp && bytes(d.lamp), keep = d.keep && bytes(d.keep), stain = d.stain && bytes(d.stain);
  const R = [], C = []; for (let i = 0; i < d.rows - 1; i += step) R.push(i); R.push(d.rows - 1); for (let i = 0; i < d.cols - 1; i += step) C.push(i); C.push(d.cols - 1);
  const n = R.length * C.length, P = new Float32Array(n * 3), K = new Uint8Array(n * 3), B = day ? new Uint8Array(n * 4) : null, I = new Uint32Array((R.length - 1) * (C.length - 1) * 6); let k = 0, q = 0;
  for (const r of R) for (const s of C) { const j = r * d.cols + s; for (let a = 0; a < 3; a++) { P[k * 3 + a] = d.lo[a] + p[j * 3 + a] / 65535 * (d.hi[a] - d.lo[a]); K[k * 3 + a] = c[j * 3 + a]; } if (B) { B[k * 4] = day[j]; B[k * 4 + 1] = lamp[j]; B[k * 4 + 2] = stain ? stain[j] : 128; } k++; }
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < C.length - 1; j++) {
    if (keep) { const e = R[i] * (d.cols - 1) + C[j]; if (!(keep[e >> 3] >> (e & 7) & 1)) continue; }
    const a = i * C.length + j, b = a + 1, e = a + C.length, f = e + 1; if (d.flip) { I.set([a, f, b, a, e, f], q); } else I.set([a, b, f, a, f, e], q); q += 6;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('color', new BufferAttribute(K, 3, true)); if (B) g.setAttribute('aBake', new BufferAttribute(B, 4, true));
  g.setIndex(new BufferAttribute(I.slice(0, q), 1)); g.computeVertexNormals(); return g;
}
