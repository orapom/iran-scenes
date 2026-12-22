// A picker's printed cotton headscarf, close round the head and neck, its corners over the collar and the back (photos 01, 09, 11).
// Cut on the body's own frames, head, neck and shoulders, so it lies right on someone bent over, where the people library's
// scarf, which falls straight down, opens at the nape. For a figure with one of the library's poses.
import { Mesh, Group, Vector3, Quaternion, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, DoubleSide } from 'three';
import { BODIES } from '../../lib/people.js';
import { torsoSec } from '../../lib/people/body.js';
import { skeleton } from '../../lib/people/pose.js';
import { hash, smooth, vnoise } from './shade.js';

export const meta = {
  id: 'saffron-fields/headscarf', name: { fa: 'روسری گل‌دار', en: 'Printed headscarf' }, kind: 'prop', place: 'saffron-fields',
  made: 'code', size: { w: 0.28, d: 0.3, h: 0.4 }, sources: ['NOTES.md'], budget: { tris: 2400 },
};
function print(base, ink, seed) {   // small flowers strewn on plain cotton
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
    const a = hash(i, seed, 1) * 256 + ox, b = hash(i, seed, 2) * 256 + oy, r = 7 + 9 * hash(i, seed, 3); x.fillStyle = ink[i % ink.length];
    for (let k = 0; k < 5; k++) { const t = k * 1.2566 + i; x.beginPath(); x.arc(a + Math.cos(t) * r * 0.6, b + Math.sin(t) * r * 0.6, r * 0.42, 0, 7); x.fill(); }
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
export function build({ body = 'woman', pose = 'stand', color = '#d9c9a0', ink = ['#8c2f4c', '#3f5a48', '#b86a3a'], seed = 1 } = {}) {
  const b = BODIES[body], sk = skeleton(b, pose), k = b.head.hh / 0.118, { hw, hh, hd } = b.head, J = 40, rows = [];
  const HEAD = 18, NECK = 5, CAPE = 7, q = new Quaternion(), p = new Vector3();
  // on the head: rings about its own upright axis; what lies over the face is drawn back round its edge
  for (let i = 0; i <= HEAD; i++) {
    const v = i / HEAD, ph = v * 2.3, y = Math.cos(ph) * (hh + 0.013), sc = Math.max(Math.sin(ph), 0.001), low = smooth(1.5, 2.3, ph), row = [];
    for (let j = 0; j <= J; j++) {
      const th = j / J * 6.28318, s = Math.sin(th), c = Math.cos(th), a = Math.min(th, 6.28318 - th), n = 0.0035 * Math.sin(a * 5 + y * 60 + seed) * smooth(0.3, 0.9, sc);
      let x = s * (hw + 0.019 + n) * Math.max(sc, 0.88 * low), z = c * (c > 0 ? hd + 0.012 : hd + 0.022 + n) * Math.max(sc, 0.86 * low);
      const e = (x / (0.066 * k)) ** 2 + ((y + 0.024 * k) / (0.1 * k)) ** 2, m = z > 0 ? 1 - smooth(0.7, 1.05, e) : 0;
      if (m > 0) z += (0.02 * k - z) * m;
      row.push(p.set(x, y, z).applyQuaternion(sk.qH).add(sk.head).clone());
    }
    rows.push(row);
  }
  // from under the chin to the foot of the neck, turning from the head's frame into the chest's
  const end = rows[HEAD], r0 = end.map((w) => w.clone());
  const collar = sk.spine(0.985), ringAt = (t, ease, th) => { const f = sk.spine(t), r = torsoSec(b, t)(th) + ease; return p.set(Math.sin(th) * r, 0, Math.cos(th) * r).applyQuaternion(f.q).add(f.c).clone(); };
  for (let i = 1; i <= NECK; i++) { const u = i / NECK; rows.push(r0.map((w, j) => { const th = j / J * 6.28318, t = ringAt(0.985, 0.03, th), g = w.clone().lerp(t, u), mid = q.copy(sk.qN) && sk.neckBase.clone().lerp(sk.neckTop, 1 - u); return g.lerp(mid, 0.13 * Math.sin(u * 3.1416)); })); }
  // the cape: over the collar, longer in front and behind than on the shoulders
  for (let i = 1; i <= CAPE; i++) rows.push(r0.map((w, j) => {
    const th = j / J * 6.28318, c = Math.cos(th), long = c > 0 ? 0.075 + 0.17 * c ** 3 : 0.075 + 0.2 * c * c * c * c, t = 0.985 - long * i / CAPE;
    return ringAt(t, 0.034 + 0.012 * Math.sin(th * 7 + seed) * i / CAPE + 0.01 * vnoise(th * 2, i * 0.4, 61) + (Math.abs(Math.sin(th)) ** 3) * 0.012, th);
  }));
  const P = [], T = [], ix = [], M = rows.length; rows.forEach((r, i) => r.forEach((w, j) => { P.push(w.x, w.y, w.z); T.push(j / J * 4, i / M * 3.2); }));
  for (let i = 0; i < M - 1; i++) for (let j = 0; j < J; j++) { const a = i * (J + 1) + j; ix.push(a, a + J + 1, a + 1, a + 1, a + J + 1, a + J + 2); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(T, 2)); g.setIndex(ix); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i < M; i++) { const a = i * (J + 1), z = a + J, x = [0, 1, 2].map((o) => N.array[a * 3 + o] + N.array[z * 3 + o]), l = Math.hypot(...x) || 1; for (let o = 0; o < 3; o++) N.array[a * 3 + o] = N.array[z * 3 + o] = x[o] / l; }   // no seam down the front
  const m = new Mesh(g, new MeshStandardMaterial({ map: print(color, ink, seed), roughness: 0.9, side: DoubleSide })); m.name = 'headscarf'; m.castShadow = m.receiveShadow = true;
  const o = new Group(); o.add(m); return o;
}
