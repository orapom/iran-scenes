// Trees for any scene: makeTrees(ctx, { trees, lamps, date }) → one forest of all the species asked for, with near and far levels, wind, snow, season
// and lamp light. See README.md.
import { Vector3 } from 'three';
import { Forest, season } from './forest.js';
import { shared } from './stage.js';
import * as cypress from './cypress.js';
import * as plane from './plane.js';
import * as palm from './palm.js';
import * as orange from './orange.js';
import * as pomegranate from './pomegranate.js';
import * as pine from './pine.js';
import * as broadleaf from './broadleaf.js';
import * as eucalyptus from './eucalyptus.js';

export const TREES = { cypress, plane, palm, orange, pomegranate, pine, broadleaf, eucalyptus };
const KINDS = new Map(), kindsOf = (name) => { if (!KINDS.has(name)) KINDS.set(name, TREES[name].kinds()); return KINDS.get(name); };   // (a form is grown once, however many scenes or eras use it)

// trees: [{ species, x, z, y = 0, h (metres; or s: a scale), w = 1 (wider or slimmer), rot, kind (which of its forms) }]
// lamps: [{ x, z, r (reach), k = 0.8 }]: their light on trunks and leaves by night; date: 'YYYY-MM-DD' for fruit and blossom; shade: how far round the eye trees cast shadows (m)
export function makeTrees(ctx, { trees = [], lamps = [], date = null, seed = 1, shade = 46, glow = null } = {}) {
  const S = shared(ctx), F = new Forest(S), U = S.U, at = new Vector3(1e9, 0, 0), fwd = new Vector3(); F.group.name = 'trees'; F.group.userData.noSnow = true;   // (they carry their own snow and wind, read from the weather)
 
  const by = new Map(); for (const t of trees) { if (!TREES[t.species]) throw new Error(`trees: no species "${t.species}"`); if (!by.has(t.species)) by.set(t.species, []); by.get(t.species).push({ ...t }); }
  season(S, date || '2026-06-15'); let n = 0; for (const [name, list] of by) F.add({ kinds: kindsOf(name), looks: TREES[name].looks }, list, seed + n++);
  S.trees = (S.trees || 0) + trees.length; S.sparse = S.trees < 40;   // a few trees that stand free keep all their leaves from afar
  if (lamps.length) { S.lamps.push(...lamps); S.drawPlan(); } if (glow) U.uGlowCol.value.set(glow); U.uShadow.value.z = shade;
  const api = {
    group: F.group, posts: F.posts, forest: F,   // posts: [x, z, r] of the trunks, for explore's posts
    setDate(d) { season(S, d); },
    // the trees that cast shadows: those within `shade` of (x, z); called by update as the eye moves; a scene that draws its shadow map by hand hears of it by onshade
    shadows(x, z, r = shade) { U.uShadow.value.set(x, z, r); F.shadows(x, z, r); api.onshade?.(); },
    update(t, dt, camera) {
      if (!S.still) U.uTime.value = t; const W = ctx.scene?.userData?.weather, l = W?.levels; if (l) { U.uWind.value = S.still ? 0 : 1 + 2.4 * (l.wind || 0); U.uSnow.value = l.snowCover || 0; if (W.blows) U.uBlow.value.set(W.blows.x, W.blows.z); }
      if (!camera) return; camera.getWorldDirection(fwd); const x = camera.position.x + fwd.x * shade * 0.45, z = camera.position.z + fwd.z * shade * 0.45; if (Math.hypot(x - at.x, z - at.z) > 5) { at.set(x, 0, z); api.shadows(x, z); } F.update(camera);
    },
    // sky: what the engine hands a scene's applyColors: the sun's place, its height for the lamps
    applyColors(col, night = 0, sky = null) { U.uNight.value = night; U.uLamp.value = S.lamps.length ? (sky?.sunAlt != null ? Math.min(1, Math.max(0, (4 - sky.sunAlt) / 8)) : night) : 0; if (col?.sky2) U.uSky.value.copy(col.sky2); const d = night > 0.5 ? sky?.moonDir : sky?.sunDir; if (d) S.sunDir = (S.sunDir || new Vector3()).copy(d); },
    sunFrom(v) { S.sunDir = (S.sunDir || new Vector3()).copy(v).normalize(); },
    stats() { let draws = 0, tris = 0; for (const o of F.group.children) if (o.count) { draws++; tris += o.count * o.geometry.index.count / 3; } return { trees: trees.length, draws, tris }; },
  };
  return api;
}
