// The pilgrims round a visitor who walks on the mataf: real people from the shared library (src/lib/people.js, the
// `haram` palette: men in ihram, women in black abayas or white) in a bubble about the visitor, circling the Kaaba
// anticlockwise along the same rounded lanes as the far crowd (pilgrims.js HULL), at a walking pace. The far crowd's
// cheap figures are hidden inside the bubble (pilgrims.js uHide). When someone drifts out of the bubble, they step back
// in at its far side, so the bubble stays full wherever the visitor goes. Off (hidden, free) from the set view and
// when flying: it wakes only while the eye is low over the mataf.
import { Group, Vector3 } from 'three';
import { makePeople } from '../../lib/people.js';
import { rng } from '../../tex.js';
import { HULL } from './pilgrims.js';
import { MAQAM, COURT } from './plan.js';

export const meta = {
  id: 'masjid-al-haram/tawaf-near', name: { fa: 'طواف‌کنندگانِ نزدیک', en: 'Pilgrims near the visitor' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 28, d: 28, h: 1.75 }, sources: ['places/masjid-al-haram/NOTES.md#pilgrims'], budget: { tris: 1500000 },
};

const P = HULL.p;
// the lane level: 0 on the hull round the Kaaba and the Hijr, metres outward beyond it (as pilgrims.js lays its lanes)
function hullR(x, z) {
  const dz = z - HULL.cz, d = Math.hypot(x, dz) || 1e-6, ux = x / d, uz = dz / d;
  const h = Math.pow(Math.pow(Math.abs(ux) / HULL.ax, P) + Math.pow(Math.abs(uz) / HULL.az, P), -1 / P);
  return d - h;
}
// the anticlockwise heading (rotation about y, local frame) along the lane through (x, z)
function laneRot(x, z) {
  const dz = z - HULL.cz;
  const gx = Math.sign(x) * Math.pow(Math.abs(x) / HULL.ax, P - 1) / HULL.ax, gz = Math.sign(dz) * Math.pow(Math.abs(dz) / HULL.az, P - 1) / HULL.az;
  return Math.atan2(gz, -gx);   // the outward normal turned a quarter: east of the Kaaba walks north
}

export function build(ctx = {}, { count = 520, radius = 13, seed = 31 } = {}) {
  const G = new Group(); G.name = 'tawaf-near';
  const r = rng(seed), maxR = COURT.hx - HULL.ax - 4;
  // a spot in the bubble round (cx, cz), denser near the Kaaba (as the far crowd), never in the hull or the Maqam
  const spot = (cx, cz, far) => {
    for (let i = 0; i < 40; i++) {
      const a = r() * Math.PI * 2, d = far ? radius * (0.8 + 0.2 * r()) : radius * Math.sqrt(r());
      const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, R = hullR(x, z);
      if (R < 0.25 || R > maxR || Math.hypot(x - MAQAM.x, z - MAQAM.z) < 1.5) continue;
      if (r() > Math.pow(Math.max(0.2, R) / maxR, -0.45) * 0.18) continue;   // the far crowd's density, R^-0.44
      return [x, z];
    }
    return null;
  };
  const pts = [];
  for (let i = 0; i < count; i++) { const s = spot(0, 0, false) || [0, -40]; pts.push({ x: s[0], y: 0, z: s[1] }); }
  const crowd = makePeople({ points: pts, palette: 'haram', poses: { walk: 1 }, seed, area: { center: [0, 0], r: 5000 }, minGap: 0.55, lod: { near: 6, far: 16 }, shadow: true });
  for (const p of crowd.people) if (p.walking) { p.rot = laneRot(p.x, p.z); p.speed *= 0.75; }
  G.add(crowd.group); G.visible = false;
  const camL = new Vector3(), fake = { position: camL };
  let on = false;
  G.userData = {
    crowd, radius,
    // camLocal: the eye in the site's local frame; returns whether the bubble is on
    update(t, dt, camLocal) {
      const want = camLocal.y < 8 && hullR(camLocal.x, camLocal.z) < maxR + 2;
      if (want && !on) {   // wake: gather everyone round the visitor
        for (const p of crowd.people) { const s = spot(camLocal.x, camLocal.z, false); if (s) { p.x = s[0]; p.z = s[1]; if (p.walking) p.rot = laneRot(p.x, p.z); } }
      }
      on = want; G.visible = on;
      if (!on) return false;
      camL.copy(camLocal);
      crowd.update(t, dt, fake);
      for (const p of crowd.people) {
        if (Math.hypot(p.x - camLocal.x, p.z - camLocal.z) > radius || hullR(p.x, p.z) < 0.15) {
          const s = spot(camLocal.x, camLocal.z, true); if (s) { p.x = s[0]; p.z = s[1]; }
        }
        if (p.walking) p.rot = laneRot(p.x, p.z) + (p.drift ?? (p.drift = (r() - 0.5) * 0.15));
      }
      return true;
    },
  };
  return G;
}
