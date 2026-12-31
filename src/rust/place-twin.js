// The live scene with the eye held wherever a tool wants it (tools/carry reads a place out of it, tools/rust/pair.mjs takes its pictures). Never shipped.
export const HOURS = [{ date: '2026-03-21', time: '12:00', clouds: 'fair' }, { date: '2026-03-21', time: '22:00', clouds: 'fair' }];
// def: a scene; at(camera): puts the eye where it is wanted; rules(): false: the scene's update() is left out
export function scene(def, at, rules = () => true) {
  const own = { ...def, *build(ctx) { const it = def.build(ctx), p = typeof it?.next === 'function' ? yield* it : it, up = p.update; own.place = { ...p, update: up }; return { ...p, update(t, dt, cam) { cam.userData.visitor = true; at(cam); cam.updateMatrixWorld(); if (rules()) up(t, dt, cam); } }; } };
  return own;
}
