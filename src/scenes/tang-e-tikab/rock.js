// The gorge's rock: both walls, the apron, the big cave, the twin cave, the slot and the fallen blocks in one solid,
// meshed ahead of time from field.js (bake/bake-rock.mjs) and unpacked here, chunk by chunk.
import { Group, Mesh, BufferGeometry, BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute, Sphere, Vector3 } from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { DATA, TABLE, PLANTS, Q, OFF, CHUNK } from './rock-data.js';
import { build as rockMaterial, modeAt, byHole } from './rock-material.js';
import { nearRock } from './rock-near.js';

export const meta = {
  id: 'tang-e-tikab/rock', name: { fa: 'سنگ تنگ', en: 'The gorge rock' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 370.6, d: 226.7, h: 132.4 }, sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/NOTES.md#photos-solved', 'places/tang-e-tikab/NOTES.md#rock'],
  budget: { tris: 420000 },
};
await MeshoptDecoder.ready;
export const bytes = (b64) => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b64); const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; };

export function build(ctx) {
  const g = new Group(), mats = {}, mat = (x, z) => { const at = (rest) => { const k = modeAt(x - 1, z - 1, x + CHUNK + 1, z + CHUNK + 1, rest); return mats[k] ||= rockMaterial(ctx, false, k); }, a = at(false), b = at(true); return a === b ? a : [a, b]; }, chunks = []; unpack({ DATA, TABLE, Q, OFF, CHUNK }, mat, g, chunks);
  if (!ctx.standalone) { const n = nearRock(ctx, chunks, innerWidth / Math.max(1, innerHeight) < 0.8); g.add(n); }
  // the valley upstream is a file of its own, fetched when somebody walks up the slot or flies high; until then the coarse land stands there (land.js)
  let asked = false; const up = new Group(); up.name = 'rock-up'; g.add(up); const fetchUp = () => { asked = true; return import('./rock-up-data.js').then((B) => { unpack(B, mat, up, chunks); g.userData.upPlants = places(B); up.userData.ready = true; }, () => { asked = false; }); };
  g.userData.loadUp = fetchUp;
  g.userData.update = (t, dt, cam) => { const p = cam.position; if (!asked && ((p.x > 150 && p.z < 60) || p.y > 88)) fetchUp(); up.visible = p.x > 120 || p.y > 62; };
  return g;
}
export function unpack({ DATA, TABLE, Q, OFF, CHUNK }, mat, g, chunks) {
  const D = bytes(DATA); let o = 0;
  for (const [x, z, nv, ni, bv, bi] of TABLE) {
    const V = new Uint8Array(nv * 12), I = new Uint8Array(ni * 4);
    MeshoptDecoder.decodeVertexBuffer(V, nv, 12, D.subarray(o, o + bv)); o += bv; MeshoptDecoder.decodeIndexBuffer(I, ni, 4, D.subarray(o, o + bi)); o += bi;
    const s = new Int16Array(V.buffer), P = new Float32Array(nv * 3), geo = new BufferGeometry(); let lo = 1e9, hi = -1e9;
    for (let i = 0; i < nv; i++) { P[i * 3] = (s[i * 6] + 32768) / Q + OFF[0] - x - CHUNK / 2; const y = P[i * 3 + 1] = (s[i * 6 + 1] + 32768) / Q + OFF[1]; P[i * 3 + 2] = (s[i * 6 + 2] + 32768) / Q + OFF[2] - z - CHUNK / 2; if (y < lo) lo = y; if (y > hi) hi = y; }
    const ib8 = new InterleavedBuffer(V, 12), is8 = new InterleavedBuffer(new Int8Array(V.buffer), 12);
    geo.setAttribute('position', new BufferAttribute(P, 3)); geo.setAttribute('normal', new InterleavedBufferAttribute(is8, 3, 8, true));
    geo.setAttribute('aSky', new InterleavedBufferAttribute(ib8, 2, 6, true)); geo.setAttribute('aUp', new InterleavedBufferAttribute(ib8, 1, 11, true));
    geo.setIndex(new BufferAttribute(nv < 65536 ? Uint16Array.from(new Uint32Array(I.buffer)) : new Uint32Array(I.buffer), 1));
    geo.boundingSphere = new Sphere(new Vector3(0, (lo + hi) / 2, 0), Math.hypot(CHUNK * 0.75, (hi - lo) / 2));
    const mt = typeof mat === 'function' ? mat(x, z) : mat;
    if (Array.isArray(mt)) {   // only the triangles by the hole get its costly look: they come first in the list
      const J = geo.index.array, A = [], B = []; for (let i = 0; i < J.length; i += 3) (([0, 1, 2].some((e) => byHole(P[J[i + e] * 3] + x + CHUNK / 2, P[J[i + e] * 3 + 2] + z + CHUNK / 2))) ? A : B).push(J[i], J[i + 1], J[i + 2]);
      J.set(A); J.set(B, A.length); if (A.length) geo.addGroup(0, A.length, 0); geo.addGroup(A.length, B.length, 1);
    }
    const m = new Mesh(geo, mt); m.position.set(x + CHUNK / 2, 0, z + CHUNK / 2);   // at its middle, so near ones are drawn first
    m.castShadow = m.receiveShadow = true; m.userData.chunk = [x, z]; g.add(m); chunks.push({ mesh: m, x: m.position.x, z: m.position.z, P, N: new Int8Array(V.buffer, 8), A: V, I: geo.index.array });
  }
}

// the wild plants' places on it: [x, y, z, kind 0 grass 1 herb 2 cushion, chance 0..1]
export const plantPlaces = () => places({ PLANTS, Q, OFF });
function places({ PLANTS, Q, OFF }) {
  const B = bytes(PLANTS), v = new DataView(B.buffer), out = [];
  for (let i = 0; i < B.length; i += 8) out.push([(v.getInt16(i, true) + 32768) / Q + OFF[0], (v.getInt16(i + 2, true) + 32768) / Q + OFF[1], (v.getInt16(i + 4, true) + 32768) / Q + OFF[2], B[i + 6], B[i + 7] / 255]);
  return out;
}
