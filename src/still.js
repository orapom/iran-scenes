// Parts of a place where nothing moves are not gone through for every picture (27 Dec 2026). For each picture three.js goes to every thing there is, to work out where it stands: a thousand things
// were 3 to 4 ms of 12 to 22 (Imam Ali, Kazerun's bazaar, a processor slowed four times), and it is the going there that costs, not the sums. Alaeddin's own way of leaving that out (idle.js there), found out here by itself:
// the scene falls into groups of up to 80 things; a group that stood still for 40 pictures is looked at only in every eighth from then on. When something in it moves after all it is gone through every time again,
// and for good when that happens twice. A new thing hung into it, another place of what it hangs in, a new shadow map and updateMatrixWorld(true) wake it at once. Groups with lights, cameras or bones never rest, nor do the single things of the scene itself (the sky, the sun: they go with the eye).
//   const s = standStill(scene, renderer);  s.count(): how many rest, for the checks. The engine calls it on phones; ?still=0 leaves it out
const MOST = 80, LEARN = 40, EVERY = 8;

export function standStill(scene, renderer) {
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('still') === '0') return null;
  const stems = new WeakMap(), told = new WeakMap(); let walking = false, whole = false, turn = 0;   // stems: what is gone through itself, with a list of its groups; told: whom a thing tells of new children
  const count = (o) => { let n = 1; for (const c of o.children) n += count(c); return n; };
  const alive = (o) => o.isLight || o.isCamera || o.isBone || o.isSkinnedMesh || o.isLOD || Object.hasOwn(o, 'updateMatrixWorld') || o.children.some(alive);
  // where everything in the group stands, laid down; true when it is as it was
  function same(S) {
    let i = 0, ok = true; const n = count(S.o) * 16; if (n !== S.M?.length) { S.M = new Float64Array(n); ok = false; } const M = S.M;
    const p = S.o.position, q = S.o.quaternion; S.x = p.x; S.y = p.y; S.z = p.z; S.qy = q.y; S.qw = q.w; S.on = S.o.visible; const a = S.o.matrix.elements; S.m0 = a[0]; S.m12 = a[12]; S.m13 = a[13]; S.m14 = a[14];
    const go = (o) => { const e = o.matrixWorld.elements; for (let k = 0; k < 16; k++, i++) if (M[i] !== e[k]) { ok = false; M[i] = e[k]; } for (const c of o.children) go(c); }; go(S.o); return ok;
  }
  // has the group itself been moved, turned or shown? Asked in every picture; what moves inside it is found within EVERY pictures
  const stirred = (S) => { const o = S.o, p = o.position, a = o.matrix.elements; return o.matrixWorldNeedsUpdate || a[12] !== S.m12 || a[13] !== S.m13 || a[14] !== S.m14 || a[0] !== S.m0 || p.x !== S.x || p.y !== S.y || p.z !== S.z || o.quaternion.y !== S.qy || o.quaternion.w !== S.qw || o.visible !== S.on; };
  const hear = (o, to) => { const was = told.has(o); told.set(o, to); if (!was) for (const k of ['childadded', 'childremoved']) o.addEventListener(k, (e) => { const T = told.get(o); T.list = T.list && null; T.fresh?.(); if (k === 'childadded' && T.fresh) deep(e.child, T); }); };
  const deep = (o, to) => { hear(o, to); for (const c of o.children) deep(c, to); };
  function stem(o) {
    const own = o.updateMatrixWorld, T = { o, list: null, at: new Float64Array(16), all: new Map() }; stems.set(o, T); hear(o, T);
    const sort = () => {
      T.list = { live: [], rest: [] }; const had = T.all; T.all = new Map();
      for (const c of o.children) {
        const mixed = alive(c) || o === scene && !c.children.length, big = c.children.length && (mixed || count(c) > MOST) && !Object.hasOwn(c, 'updateMatrixWorld');
        if (stems.has(c) || mixed && !big) { T.list.live.push({ o: c, plain: true }); continue; } if (big) { stem(c); T.list.live.push({ o: c, plain: true }); continue; }
        let S = had.get(c); if (!S) { S = { o: c, plain: false, still: 0, moved: 0, M: null, fresh: null }; const Q = S; S.fresh = () => { Q.still = 0; T.list = null; }; deep(c, S); } T.all.set(c, S); (S.still >= LEARN ? T.list.rest : T.list.live).push(S);
      }
    };
    o.updateMatrixWorld = function (force) {
      if (!walking) return own.call(this, force);
      if (this.matrixAutoUpdate) this.updateMatrix();   // (as three.js does it, for this one)
      if (this.matrixWorldNeedsUpdate || force) { if (this.matrixWorldAutoUpdate === true) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); } this.matrixWorldNeedsUpdate = false; force = true; }
      let all = whole; const e = this.matrixWorld.elements, at = T.at; for (let k = 0; k < 16; k++) if (at[k] !== e[k]) { at[k] = e[k]; all = true; }
      if (!T.list) sort(); const { live, rest } = T.list; let again = false;
      for (const S of live) { S.o.updateMatrixWorld(force); if (S.plain || S.moved > 1) continue; if (same(S)) { if (++S.still >= LEARN) again = true; } else S.still = 0; }
      for (let i = 0; i < rest.length; i++) { const S = rest[i]; if (!all && (turn + i) % EVERY && !stirred(S)) continue; S.o.updateMatrixWorld(force); if (!same(S) && !all) { S.moved++; S.still = 0; again = true; if (S.moved > 1) S.M = null; } }
      if (again) T.list = null;
    };
  }
  stem(scene); const walk = scene.updateMatrixWorld;
  scene.updateMatrixWorld = function (force) { walking = true; whole = force === true || renderer.shadowMap.needsUpdate; turn++; try { walk.call(this, force); } finally { walking = false; } };
  return { count() { const r = { stems: 0, rest: 0, live: 0 }; scene.traverse((o) => { const T = stems.get(o); if (!T?.list) return; r.stems++; for (const S of T.list.rest) r.rest += count(S.o); for (const S of T.list.live) if (!S.plain) r.live += count(S.o); }); return r; } };
}
