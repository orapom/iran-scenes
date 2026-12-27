// No stop in a walk or a flight: what is made ahead of need, and shown only when it is ready. A shader costs a tenth to half a second when it is first drawn; asked for ahead, the graphics driver makes it beside the page
// (src/warm.js, ctx.warm). This place has some 250 of them:
//   - soon after the first picture all that stand in the place already are asked for, the nearest first;
//   - what a part makes later (the signs of a text as one comes near, the stones round the feet) is asked for by the part itself: whenReady(object, then).
import { Box3, Object3D } from 'three';
import { standIns } from './stand-in.js';
import { pouring, poured, inLine } from './sheet-size.js';

const warmOf = (o) => { let r = o; while (r.parent) r = r.parent; return r.userData.warm; };
// asks for the shaders of o (it must hang in the scene, hidden) and calls then() when they are there; at once where there is nothing to ask (the part viewer, tests)
export function whenReady(o, then, soon = false) { const w = warmOf(o); if (w) w(o, soon).then(then); else then(); }
// A big picture goes to the card a few rows a frame (33 MB at once stop the page for a tenth of a second). feed(texture, era): a promise, kept when all of it is there. A texture not yet known to the card shows nothing till then,
// one that is there already is written over from the top.
const LINE = [], BYTES = 2.5e6;
// only: by that state's view alone (its numbers are dropped once they are there); else by whichever view is awake: another one that needs it takes it whole from its numbers
export const feed = (t, era, only = false) => new Promise((ok) => { inLine(t, true); LINE.push({ t, era, only, ok, y: -1, data: t.image.data }); });   // (its numbers are kept here till its turn: the sheets' own keeper let them go while one waited behind another, and the page stood still for good, 27 Dec 2026)
// the state is being built anew: what was still on its way to its old view is let go (its paint is sent again: repaint(), relief-paint.js)
export const feedsOff = (era) => { for (let i = LINE.length; i--;) if (LINE[i].era === era) inLine(LINE.splice(i, 1)[0].t, false); };
function pour(renderer, era) {
  const q = LINE.find((e) => !e.only || e.era === era); if (!q) return; const { t, data } = q, { width: w, height: h } = t.image, gl = renderer.getContext(), of = () => renderer.properties.get(t).__webglTexture;
  if (q.y >= 0 && !of()) q.y = -1;   // (another view has taken over meanwhile: begin again)
  if (q.y < 0) { q.y = 0; pouring(renderer, t); if (!t.version) t.needsUpdate = true; if (!of()) { t.source.dataReady = false; renderer.initTexture(t); t.source.dataReady = true; } return; }   // its room on the card, empty
  // (by hand: three.js writes part of a texture one row a call, and only the first of them arrived)
  const n = data.length / h, rows = Math.max(8, Math.floor(BYTES / (data.byteLength / h))), e = Math.min(h, q.y + rows), S = renderer.state;
  S.activeTexture(gl.TEXTURE0); S.bindTexture(gl.TEXTURE_2D, of()); for (const [k, v] of [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_ALIGNMENT, t.unpackAlignment], [gl.UNPACK_ROW_LENGTH, 0], [gl.UNPACK_SKIP_ROWS, 0], [gl.UNPACK_SKIP_PIXELS, 0]]) S.pixelStorei ? S.pixelStorei(k, v) : gl.pixelStorei(k, v);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, q.y, w, e - q.y, n / w === 2 ? gl.RG : gl.RGBA, data instanceof Uint16Array ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, data.subarray(q.y * n, e * n));
  q.y = e; if (e === h) { if (t.generateMipmaps) gl.generateMipmap(gl.TEXTURE_2D); S.unbindTexture(); LINE.splice(LINE.indexOf(q), 1); poured(t); q.ok(); }
}
// all the place's shaders, what stands nearest to the opening view first: three at a time, as the engine does it (a dozen at once are done sooner but hold up a first visitor's page for seconds on end)
function inTurn(scene, warm, eye) {
  const box = new Box3(), L = scene.children.map((o) => ({ o, d: o.userData.noWarm ? 1e9 : box.setFromObject(o).isEmpty() ? 0 : box.distanceToPoint(eye) })).sort((a, b) => b.d - a.d); let last;   // (each goes before those asked for so far: the farthest first)
  for (const { o } of L) last = warm(o, false); return Promise.resolve(last).then(() => warm(scene, false));
}
//   more: what else is to be made ahead, a piece a call until it says true; only before one sets off (still(): the opening view is shown), for each piece costs a frame or two
export function warmAll(scene, warm, renderer, era, eye, opened = null) {   // opened(): the first picture is on the screen (src/engine.js)
  scene.userData.warm = warm; const S = standIns(renderer, scene, era); let frames = 0, over = false;
  return (more = null, still = true) => { S.tick(); if (opened?.() !== false && ++frames === 12) S.start(), inTurn(scene, warm, eye); pour(renderer, era); if (!over && more && still && frames > 60 && frames % 6 === 0 && more()) { over = true; warm(scene, false); } };
}
export const meta = {
  id: 'persepolis-site/ahead', name: { fa: 'آماده‌سازی پیش از نیاز', en: 'Made ahead of need' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new Object3D(); }
