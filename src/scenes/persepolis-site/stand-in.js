// A part whose own shader is still being made is drawn with a plain matt stone in the meantime, instead of making the page wait for it. On a first visit the graphics driver needs 0.1 to 0.6 seconds for each of the place's 250
// shaders; ahead.js asks for them all, but who flies off in the first ten seconds is faster. Until now three.js waited wherever such a part came into view: stops of 1 to 3 seconds. A second visit finds them made, and this
// never shows.
//   - it stands between three.js and each drawing (renderer.renderBufferDirect): the first picture is let through as it is, and so are shadows and pictures drawn into textures;
//   - what is on the screen and has no shader yet is asked for at once, before all that is not;
//   - flames, glass and points have no stand-in: they come when they are ready.
import { MeshLambertMaterial, Color } from 'three';
import { kind } from '../../warm.js';

const MOST = 4, MADE = Symbol('made');
export function standIns(renderer, scene, era) {
  const STONE = era === 'complete' ? new Color(0.66, 0.61, 0.53) : new Color(0.4, 0.355, 0.3);   // plastered walls, or weathered stone
  const own = renderer.renderBufferDirect, seen = new WeakMap(), plain = new Map(), asked = []; let on = false, room = 0, used = 0, drawn = 0, cam = null;
  const program = (m) => renderer.properties.get(m).currentProgram;
  const ask = (o, m) => { const one = Object.create(o, { material: { value: m } }); renderer.compile({ traverse: (f) => f(one), traverseVisible() {} }, cam, scene); return program(m); };
  const state = (m, k) => { let s = seen.get(m); if (!s) seen.set(m, s = new Map()); let e = s.get(k); if (!e) s.set(k, e = { ok: !on, p: null }); return e; };
  // made? The first questions about a new shader wait for all the card has to do, so only a few milliseconds of them a frame
  const done = (e) => { if (!e.p || !e.p.program || used > 4) return false; const t = performance.now(); if (e.p.isReady()) { e.p.getUniforms(); e.p.getAttributes(); e.ok = true; const i = asked.indexOf(e); if (i >= 0) asked.splice(i, 1); } used += performance.now() - t; return e.ok; };
  const standIn = (m) => { const c = m.color && m.color.r + m.color.g + m.color.b < 2.4 ? m.color : STONE, k = c.getHexString() + m.side + (m.vertexColors ? 'v' : ''); let q = plain.get(k); if (!q) { q = new MeshLambertMaterial({ color: c, side: m.side, vertexColors: m.vertexColors }); if (m.vertexColors && c === STONE) q.color.setScalar(0.85); plain.set(k, q); } return q; };
  renderer.renderBufferDirect = function (camera, sc, geometry, material, object, group) {
    if (sc !== scene || renderer.getRenderTarget() || camera.isOrthographicCamera) return own.call(this, camera, sc, geometry, material, object, group);
    if (object[MADE] === material) return own.call(this, camera, sc, geometry, material, object, group);   // (nearly all, nearly always)
    cam = camera; const k = kind(object), e = state(material, k); if (e.ok) object[MADE] = material;
    if (!e.ok) {
      if (!e.p && room > 0 && asked.length < MOST) { room--; scene.userData.warm?.(object, false); e.p = ask(object, material); asked.push(e); }   // (warm: the sky's grade goes into the material first, or its shader would be made twice)
      if (!e.p || e.t !== drawn && ((e.t = drawn), !done(e)) || !e.ok) {
        if (material.transparent || !material.isMeshStandardMaterial && !material.isMeshLambertMaterial) return;
        const q = standIn(material), f = state(q, k); if (!f.ok) { if (!f.p) f.p = ask(object, q); if (!done(f)) return; }
        return own.call(this, camera, sc, geometry, q, object, group);
      }
    }
    return own.call(this, camera, sc, geometry, material, object, group);
  };
  // once a frame; the first pictures are not to be touched
  return { start() { on = true; }, tick() { drawn++; room = 4; used = 0; for (const e of [...asked]) done(e); }, get waiting() { return asked.length; } };
}
export const meta = {
  id: 'persepolis-site/stand-in', name: { fa: 'سنگ ساده تا آماده شدن', en: 'Plain stone until ready' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/README.md#no-stops'],
};
export function build() { return new MeshLambertMaterial({ color: 0xa89b88 }); }
