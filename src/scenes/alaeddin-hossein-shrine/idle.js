// Nothing is worked out twice, and nothing for what is not shown: the lamps' and colours' round only when the hour, the sky or the
// materials changed; people, birds, cars and leaves of a hidden part stand still until it shows again; and an instanced mesh with
// nobody in it is not handed to the renderer (it draws nothing, yet costs a program change and all its uniforms: 110 of 133 in the trees).
export function hooksOf(root) {
  const up = [], ap = []; root.traverse((o) => { if (o.userData.update) up.push([o.userData.update, o]); if (o.userData.applyColors) ap.push(o.userData.applyColors); });
  const shown = (o) => { for (; o && o !== root; o = o.parent) if (!o.visible) return false; return true; };
  return { update(t, dt, cam) { for (const [f, o] of up) if (shown(o)) f(t, dt, cam); }, applyColors(col, n, sky) { for (const f of ap) f(col, n, sky); } };
}
// true when what the lamps and colours depend on is another than at the last round; every 15th frame in any case, for what came meanwhile
export function changed() {
  const was = new Float32Array(20), now = new Float32Array(20); let left = 0, n0 = -1;
  return (col, n, sky, count) => {
    now[0] = n; now[1] = (sky?.sunAlt ?? 0) * 0.01; let i = 2; for (const v of [sky?.sunDir, sky?.moonDir]) { now[i++] = v?.x ?? 0; now[i++] = v?.y ?? 0; now[i++] = v?.z ?? 0; } for (const c of [col.sky1, col.sky2, col.sky3]) { now[i++] = c?.r ?? 0; now[i++] = c?.g ?? 0; now[i++] = c?.b ?? 0; }
    let same = left-- > 0 && count === n0; for (let j = 0; same && j < i; j++) if (Math.abs(now[j] - was[j]) > 2e-4) same = false;
    if (same) return false; was.set(now); n0 = count; left = 15; return true;
  };
}
// (the trees' shadow sets stand at 0 too, and are filled only while the shadow map is drawn, `onBeforeShadow`: they are handed over in just those pictures, `whole`)
// by the layers, which nothing else in the scene uses for these meshes, so that `visible` stays the parts' own
export function emptyOut() {
  let list = [], frame = 0; const KEYS = ['visitors', 'pilgrims', 'pigeons', 'traffic', 'yard-trees', 'palms', 'square'];
  return (P, whole) => {
    if (frame++ % 40 === 0) { list = []; for (const k of KEYS) P[k]?.traverse((o) => { if (o.isInstancedMesh || o.geometry?.isInstancedBufferGeometry) list.push([o, Object.hasOwn(o, 'onBeforeShadow')]); }); }
    for (const [o, fills] of list) { const n = o.isInstancedMesh ? o.count : o.geometry.instanceCount; if (n === 0 && !(fills && whole)) o.layers.disable(0); else o.layers.enable(0); }
  };
}
