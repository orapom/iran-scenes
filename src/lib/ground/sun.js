// The strongest light that throws shadows in a scene: found once, looked for again now and then.
const suns = new WeakMap();
export function sunOf(scene) {
  let q = suns.get(scene); if (q && --q.n > 0 && (!q.l || q.l.parent)) return q.l; let b = null;
  scene.traverse((o) => { if (o.isDirectionalLight && o.visible && (!b || (o.castShadow ? 100 : 1) * (o.intensity + 0.01) > (b.castShadow ? 100 : 1) * (b.intensity + 0.01))) b = o; }); suns.set(scene, { l: b, n: b ? 4000 : 60 }); return b;
}
