// Two eras of a scene can be alive at once: the one shown, and the other being made beside it or asleep (src/pages/scene.js).
// What a scene keeps module-wide and sets anew for each era (lamp uniforms, a "which era" flag) would then be the wrong
// era's for one of them. A scene names those objects in its default export, `shared: [LAMPS, STATE]` (or a function that
// returns the list), and each view gets its own copy of what is in them: put in place whenever that view builds or draws.
// An entry is a plain object of uniforms ({ value }: numbers, vectors, colours, matrices, textures, arrays of them) or of
// plain values. A scene whose build keeps nothing of the kind says `shared: []`. Only a scene that says it is kept asleep.
const copyIn = (to, from) => {   // the value to put into place, written into the object that is there where there is one
  if (Array.isArray(from)) { if (Array.isArray(to) && to.length === from.length) { from.forEach((v, i) => { to[i] = copyIn(to[i], v); }); return to; } return from.map((v) => copyIn(null, v)); }
  if (from && typeof from === 'object' && !from.isTexture && from.copy && from.clone) return to?.copy && to.constructor === from.constructor ? to.copy(from) : from.clone();
  return from;
};
const isU = (v) => v && typeof v === 'object' && 'value' in v;
let owner = null;
export function sharedState(list) {
  const objs = (typeof list === 'function' ? list() : list) || []; if (!objs.length) return { claim() {}, release() {} };
  let kept = null;
  const me = {
    save() { kept = objs.map((o) => Object.entries(o).map(([k, v]) => (isU(v) ? [k, true, copyIn(null, v.value)] : typeof v === 'object' && v || typeof v === 'function' ? null : [k, false, v])).filter(Boolean)); },
    load() { if (kept) kept.forEach((l, i) => { for (const [k, u, v] of l) if (u) objs[i][k].value = copyIn(objs[i][k].value, v); else objs[i][k] = v; }); },
    claim() { if (owner === me) return; owner?.save(); owner = me; me.load(); },   // before this view builds a part or draws
    release() { if (owner === me) owner = null; kept = null; },
  };
  return me;
}
