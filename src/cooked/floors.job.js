// Unpacks one ready walking floor beside the page (floors.js): its deflated piece (a Blob) -> { H, blk }
import { unpack } from '../explore-ready.js';
export const url = import.meta.url;
export async function run(piece, nx, nz, per, pause = null) {   // pause: on the page itself, a rest whenever it has had 6 ms
  const b = new Uint8Array(await new Response(piece.stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); let t = performance.now();
  const it = unpack(b, nx, nz, pause ? () => performance.now() - t > 6 : undefined, per); for (;;) { const r = it.next(); if (r.done) return r.value; await pause(); t = performance.now(); }
}
