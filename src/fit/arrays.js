// The numbers of a shape (normals, colours, places...) are on the graphics card once it has been drawn, and three.js keeps the page's copy for ever:
// half a gigabyte in a large place. On phones the page's copy is let go some seconds after it was sent, and read back from the card, to the
// last bit, when somebody asks for `attribute.array` again; nothing in a scene has to know. What changes (or may change), what stands in
// strips of several (interleaved), instances' own numbers and small things stay.
import { StaticDrawUsage } from 'three';
const LEAST = 32768, BIG = 262144, REST = 15000, LONG = 60000, PLACES = 25000;   // bytes: any shape's numbers, and positions, which the walk reads by the hundred; ms after they were sent
// (each reading waits for the card and for every shader it is linking, a tenth of a second and more on a Mali phone: what has been read back twice stays, and where
// a scene reads back again and again, everything is kept longer. At first it was 2.5 s: many parts sort or join their shapes some seconds after they are first shown)

export function arrays(renderer, scene) {
  const gl = renderer.getContext(), was = gl.bufferData, sent = new WeakMap(), stat = { freed: 0, back: 0 }; let bound = null, dead = false, waits = 0;
  const bind = gl.bindBuffer;
  // which buffer holds which array: noted as it is sent (not the index: small, and three.js reads it itself)
  gl.bindBuffer = function (t, b) { if (t === gl.ARRAY_BUFFER) bound = b; bind.call(gl, t, b); };
  gl.bufferData = function (t, d, ...a) { if (t === gl.ARRAY_BUFFER && d && typeof d === 'object' && d.byteLength >= LEAST) sent.set(d, { b: bound, at: performance.now(), n: d.byteLength }); return was.call(gl, t, d, ...a); };

  function free(at) {
    const A = at.array, s = sent.get(A); if (!s?.b || s.n !== A.byteLength || A.byteLength !== A.buffer.byteLength) return; const { version } = at, Kind = A.constructor, n = A.length;
    stat.freed += s.n;
    const own = (v) => { Object.defineProperty(at, 'array', { value: v, writable: true, configurable: true, enumerable: true }); stat.freed -= s.n; };
    Object.defineProperty(at, 'array', { configurable: true, enumerable: true, set: own, get() {
      const v = new Kind(n), t0 = performance.now(); if (!dead && at.version === version) { const g = (k) => gl.getParameter(k), old = g(gl.COPY_READ_BUFFER_BINDING); bind.call(gl, gl.COPY_READ_BUFFER, s.b); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, v); bind.call(gl, gl.COPY_READ_BUFFER, old); }
      if (performance.now() - t0 > 20) waits++; own(v); sent.set(v, { ...s, at: performance.now() }); at.__back = (at.__back || 0) + 1; stat.back++; return v;
    } });
  }
  const plain = (at) => at && at.isBufferAttribute && !at.isInstancedBufferAttribute && at.usage === StaticDrawUsage && !at.updateRanges?.length && (at.__back || 0) < 2;
  // a few shapes each picture, round and round
  let list = [], i = 0, next = 0;
  function step() {
    const now = performance.now(); if (dead) return; if (i >= list.length) { if (now < next) return; next = now + 3000; list = []; i = 0; const had = new Set(); scene.traverse((o) => { const g = o.geometry; if (g && !had.has(g) && !o.isSkinnedMesh) { had.add(g); list.push(g); } }); return; }
    for (let n = 0; n < 60 && i < list.length; n++, i++) {
      const g = list[i]; list[i] = null; if (Object.keys(g.morphAttributes || {}).length || g.isInstancedBufferGeometry) continue;
      for (const k in g.attributes) {
        const at = g.attributes[k], d = Object.getOwnPropertyDescriptor(at, 'array'); if (!plain(at) || !d || d.get) continue; const s = sent.get(at.array); if (!s || now - s.at < (waits > 2 ? LONG : k === 'position' ? PLACES : REST) || at.__sent !== undefined && at.__sent !== at.version) { if (s) at.__sent = at.version; continue; }
        if (at.__sent === undefined) { at.__sent = at.version; continue; }   // (looked at twice, unchanged)
        if (k === 'position' && s.n < BIG) continue;
        if (k === 'position') { if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingSphere) g.computeBoundingSphere(); }
        free(at);
      }
    }
  }
  return { step, stat, dispose() { dead = true; } };
}
