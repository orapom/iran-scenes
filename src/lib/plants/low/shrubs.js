// Low plants (and a palm) for any scene: makeShrubs(ctx, { plants, ground, date, lamps }) → { group, update, applyColors, setDate, ... }. See ../README.md, "Low plants".
import { Group, Vector2, Vector3 } from 'three';
import { shared } from '../stage.js';
import { Bed } from './bed.js';
import { pots } from './pot.js';
import * as almond from './wild-almond.js';
import * as tuft from './dry-tuft.js';
import * as reed from './reed.js';
import * as oleander from './oleander.js';
import * as geranium from './geranium.js';
import * as palm from './date-palm.js';

export const SHRUBS = { 'wild-almond': almond, 'dry-tuft': tuft, reed, oleander, geranium, 'date-palm': palm };
const GROWN = new Map(), grown = (name, form, stage) => { const k = `${name}-${form}-${stage}`; if (!GROWN.has(k)) GROWN.set(k, SHRUBS[name].grow(100 + form * 37 + name.length * 7, form, stage)); return GROWN.get(k); };
const when = (date) => [Number((date || '').slice(5, 7)) || 6, Number((date || '').slice(8, 10)) || 15], size = new Vector2();

// growing takes 10 to 100 ms a form: a scene that rests between its steps runs through this first: for (const _ of growing(plants, date)) yield;
export function* growing(plants, date = '2026-06-15') { const [m, d] = when(date); for (const t of plants) { const q = SHRUBS[t.species], st = q.stage?.(m, d) ?? ''; for (const f of t.kind == null ? Array.from({ length: q.forms }, (_, i) => i) : [t.kind % q.forms]) if (!GROWN.has(`${t.species}-${f}-${st}`)) { grown(t.species, f, st); yield; } } }

// plants: [{ species, x, z, y (else from ground), h (metres; or s: a scale), rot, kind (which of its forms), tone (0.8..1.2 lighter or darker), slope: [dx, dz] }]
// ground: (x, z) => height: gives the height and the slope under each plant; shade: metres round the eye within which they cast shadows; cast: false: none in the shadow map
export function makeShrubs(ctx, { plants = [], ground = null, lamps = [], date = null, seed = 1, shade = 40, cast = true, feet = true } = {}) {
  const S = shared(ctx), U = S.U, group = new Group(), at = new Vector3(1e9, 0, 0), fwd = new Vector3(); group.name = 'low-plants'; group.userData.noSnow = true; if (lamps.length) { S.lamps.push(...lamps); S.drawPlan(); }
  for (const t of plants) if (!SHRUBS[t.species]) throw new Error(`shrubs: no species "${t.species}"`);
  const list = plants.map((t, i) => { const q = SHRUBS[t.species], y = t.y ?? (ground ? ground(t.x, t.z) : 0), e = 0.25, sl = t.slope || (ground && !q.look.pot ? [(ground(t.x + e, t.z) - ground(t.x - e, t.z)) / (2 * e), (ground(t.x, t.z + e) - ground(t.x, t.z - e)) / (2 * e)] : [0, 0]); return { ...t, y, form: (t.kind ?? i) % q.forms, sx: sl[0], sz: sl[1] }; });
  let bed = null, potted = null, key = '';
  const sow = (d) => { const [m, day] = when(d), names = [...new Set(list.map((t) => t.species))], st = Object.fromEntries(names.map((n) => [n, SHRUBS[n].stage?.(m, day) ?? ''])), k = JSON.stringify(st), over = (n) => SHRUBS[n].season(m, day); if (bed && k === key) { for (const K of bed.kinds) K.over = over(K.name); bed.looks(); return; }
    key = k; const kinds = [], index = new Map(), P = list.map((t) => { const id = `${t.species}-${t.form}`; if (!index.has(id)) { index.set(id, kinds.length); const q = SHRUBS[t.species]; kinds.push({ name: t.species, body: grown(t.species, t.form, st[t.species]), look: q.look, types: q.types, over: over(t.species) }); } const n = index.get(id); return { ...t, kind: n, s: t.s ?? (t.h ? t.h / kinds[n].body.h : 1) }; });
    if (bed) { group.remove(bed.group); bed.dispose(); } bed = new Bed(S, kinds, P, { shade, cast, feet, seed }); group.add(bed.group); if (!potted) { const p = bed.mine.filter((t) => t.K.look.pot); if (p.length) group.add(potted = pots(S, p)); } at.x = 1e9; };
  sow(date || S.date || '2026-06-15');
  return {
    group, get bed() { return bed; }, setDate: sow, posts: list.filter((t) => ['wild-almond', 'oleander', 'date-palm', 'geranium'].includes(t.species)).map((t) => [t.x, t.z, t.species === 'geranium' ? 0.14 : 0.22]),
    update(t, dt, camera) {
      if (!S.still) U.uTime.value = t; const W = ctx.scene?.userData?.weather, l = W?.levels; if (l) { U.uWind.value = S.still ? 0 : 1 + 2.4 * (l.wind || 0); U.uSnow.value = l.snowCover || 0; if (W.blows) U.uBlow.value.set(W.blows.x, W.blows.z); }
      if (!camera) return; const high = ctx.renderer ? ctx.renderer.getDrawingBufferSize(size).y : 1600; bed.update(camera, high); camera.getWorldDirection(fwd); const x = camera.position.x + fwd.x * shade * 0.45, z = camera.position.z + fwd.z * shade * 0.45; if (Math.hypot(x - at.x, z - at.z) > 3) { at.set(x, 0, z); this.shadows(x, z); }
    },
    shadows(x, z, r = shade) { bed.shadows(x, z, r); this.onshade?.(); },
    applyColors(col, night = 0, sky = null) { U.uNight.value = night; U.uLamp.value = S.lamps.length ? (sky?.sunAlt != null ? Math.min(1, Math.max(0, (4 - sky.sunAlt) / 8)) : night) : 0; if (col?.sky2) U.uSky.value.copy(col.sky2); const d = night > 0.5 ? sky?.moonDir : sky?.sunDir; if (d) S.sunDir = (S.sunDir || new Vector3()).copy(d); },
    sunFrom(v) { S.sunDir = (S.sunDir || new Vector3()).copy(v).normalize(); },
    stats() { let draws = 0, tris = 0; bed.group.traverse((o) => { if (o.count && o.isInstancedMesh) { draws++; tris += o.count * o.geometry.index.count / 3; } }); return { plants: list.length, draws, tris, bodies: bed.kinds.reduce((n, k) => n + k.body.count, 0) }; },
  };
}
