// Flags that people carry: a hand flag on a short staff, a standard on a long pole held in both hands. The origin of what is returned is the grip, so it is
// simply added to a hand (or moved to it every frame); the cloth then feels how it is moved. `userData.grips`: where the hands hold it, `up` along the staff.
import { Group, Vector3 } from 'three';
import { Cloth } from '../cloth.js';
import { designOf } from './designs.js';
import { poles } from './pole.js';

export const meta = {
  id: 'shared/carried-flags', name: { fa: 'پرچم و علم دستی', en: 'Carried flags and standards' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 3.6, d: 0.6, h: 3.4 }, budget: { tris: 24000 },
  sources: ['ordinary hand flags; staffs with the open hand as in the mourning processions (sizes are ours)'],
};
// staff: its length; grip: metres from its foot to the (lower) hand; second: from the lower hand to the upper one, 0 when one hand holds it
export function handFlag(ctx, { design = 'green', w = 0.9, h, staff = 1.5, grip = 0.3, second = 0, kind = 'wood', r = 0.011, finial = 'ball', finialSize, gap = 0.03, look = {}, cloth = {}, still, wind, calm, rope = false, color } = {}) {
  const D = designOf(design, w, h), H = h || w / D.ratio, G = new Group(); G.name = 'carried-flag';
  const p = poles(ctx, { h: staff, kind, r, top: r * 0.8, finial, finialSize: finialSize || (finial === 'ball' ? r * 1.8 : finial === 'hand' ? r * 13 : undefined), rope, base: false, color }); p.position.y = -grip; p.userData.noCollide = true;
  const c = new Cloth(ctx, { hang: 'pole', w, h: H, pole: r, near: 1, still, wind, calm, carried: true, name: 'flag', ...D.cloth, ...cloth, look: { ...D.look, ...look }, items: [{ at: [0, staff - grip - gap - H / 2, 0] }] });
  G.add(p, c.object); G.userData.grips = [{ at: new Vector3(0, 0, 0), up: new Vector3(0, 1, 0), r }, ...(second ? [{ at: new Vector3(0, second, 0), up: new Vector3(0, 1, 0), r }] : [])];
  G.userData.cloth = c; G.userData.materials = c.mats; G.userData.update = (t, dt, cam) => c.update(t, dt, cam); delete c.object.userData.update; return G;
}
// a mourning standard: a tall staff topped by the open hand, a long cloth, held in both hands
export const standard = (ctx, o = {}) => handFlag(ctx, { design: 'black', w: 1.6, h: 1.1, staff: 3.2, grip: 0.95, second: 0.38, r: 0.017, finial: 'hand', ...o });
export function build(ctx) { const G = new Group(), a = handFlag(ctx, { design: 'green' }), b = handFlag(ctx, { design: 'red', w: 0.6 }), c = standard(ctx); a.position.set(-1.6, 1.1, 0); b.position.set(-0.4, 1.3, 0); b.rotation.z = 0.3; c.position.set(0.7, 0.95, 0); G.add(a, b, c); return G; }
