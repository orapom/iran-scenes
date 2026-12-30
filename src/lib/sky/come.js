// What has come into a scene since one asked last: const C = arrivals(scene); for (const o of C.take()) ...; C.stop().
// The sky puts the hour's colour into every material (grade.js). Until 30 Dec 2026 it looked for new ones only every two seconds of its own clock: what came late stood in noon colour first, then changed under one's eyes
// (the long band of letters of a shrine at 17:00: bright blue, then dark), and its shader was made twice. Now it is told of each thing as it is hung into the scene, before that is drawn; the round every two seconds stays, for materials changed on things already there.
// Object3D.add is wrapped once for that, only while somebody listens; it does nothing but note the thing, when what it is hung on hangs in a scene that is listened to.
import { Object3D } from 'three';

const listening = new Map(); let was = null;   // scene -> the things that came
function wrap() {
  was = Object3D.prototype.add; Object3D.prototype.add = function (...a) {
    const r = was.apply(this, a); if (a.length !== 1 || !a[0]?.isObject3D) return r;   // (several at once: three.js calls it for each)
    let q = this; while (q.parent) q = q.parent; listening.get(q)?.add(a[0]); return r;
  };
}
export function arrivals(scene) {
  if (!was) wrap(); const L = new Set(); listening.set(scene, L);
  return {
    take() { if (!L.size) return []; const out = []; for (const o of L) { let q = o.parent, inside = false, there = q === scene; while (q) { if (L.has(q)) inside = true; if (q === scene) there = true; q = q.parent; } if (there && !inside) out.push(o); } L.clear(); return out; },   // (what hangs under another that came is looked at with that one)
    stop() { if (listening.get(scene) === L) listening.delete(scene); },
  };
}
