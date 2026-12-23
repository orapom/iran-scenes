// makeLamps(ctx, { lamps, walls }) → the light of all a scene's lamps at once, and their glow. See README.md.
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { LampMap } from './map.js';
import { lampUniforms, litBy } from './light.js';
import { glows } from './glow.js';
import { posts } from './post.js';

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function makeLamps(ctx, { lamps = [], walls = [], cell, strength = 1, glow = 0.5, fill = 0.12, body = null } = {}) {
  const U = lampUniforms(), M = new LampMap(lamps, { walls, cell }), G = new Group(); G.name = 'lamps'; U.uLmA.value = M.a; U.uLmB.value = M.b; U.uLmAt.value = M.at; U.uLmFill.value = fill;
  const P = glows(M.lamps, { size: glow }); G.add(P); if (body) G.add(posts(M.lamps.filter((l) => l.post !== false), body));
  const flick = lamps.some((l) => l.flicker); let on = 0;
  const api = {
    group: G, map: M, uniforms: U,
    // what the lamps shall light: a group, a mesh or a material; call it for every part of the scene that stands near one, once it is built
    light(...what) { for (const w of what) if (w) litBy(U, w); return api; },
    update(t) { if (ctx?.STILL) return; P.material.uniforms.uT.value = t; if (flick) U.uLmOn.value = on * (0.93 + 0.07 * Math.sin(t * 11) * Math.sin(t * 6.3)); },
    // they come on as the sun goes from 4° above the horizon to 4° below it, or with `night` where no real sky runs
    applyColors(col, night = 0, sky = null) { const k = sky?.sunAlt != null ? 1 - smooth(-4, 4, sky.sunAlt) : night; on = k * strength * 9; U.uLmOn.value = on; P.material.uniforms.uOn.value = k; P.visible = k > 0.01; },
    dispose() { M.dispose(); P.geometry.dispose(); P.material.dispose(); },
  };
  return api;
}
export const meta = {
  id: 'shared/lamps', name: { fa: 'چراغ‌ها و نور آن‌ها بر زمین و دیوار', en: 'Lamps and their light on ground and walls' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 12, d: 9, h: 4.2 }, sources: ['src/lib/lamps/README.md'], budget: { tris: 8000 },
};
export function build(ctx) {
  const G = new Group(), m = new MeshStandardMaterial({ color: '#b7a488', roughness: 0.9 }), floor = new Mesh(new PlaneGeometry(12, 9).rotateX(-Math.PI / 2), m), wall = new Mesh(new BoxGeometry(12, 3.4, 0.4).translate(0, 1.7, -4.3), m), pier = new Mesh(new BoxGeometry(0.7, 2.6, 0.7).translate(1.6, 1.3, 0.4), m); G.add(floor, wall, pier);
  const L = makeLamps(ctx, { lamps: [{ x: -3, y: 3.6, z: 0, reach: 9, power: 1.6 }, { x: 4, y: 2.4, z: -3.9, reach: 7, aim: [0, 1], post: false }], walls: [[-6, -4.1, 6, -4.1], [1.25, 0.4, 1.95, 0.4], [1.6, 0.05, 1.6, 0.75]], body: {} }); L.light(floor, wall, pier); G.add(L.group); G.userData.update = (t) => L.update(t); G.userData.applyColors = (c, n) => L.applyColors(c, n); return G;
}
