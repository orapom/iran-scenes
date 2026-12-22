// What one room shows today: a wax-figure scene of an audience, long-robed, bearded men in tall wound turbans on carved benches, a
// young attendant, a scribe on the floor and a visitor in a pale long coat bowing over a table of fruit, under crimson velvet
// swags with embroidered hangings, behind a rope (r0228). It is a museum display: the figures are the shared people library's and
// portray nobody.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, LatheGeometry, SphereGeometry, CylinderGeometry, Vector2, MeshStandardMaterial, InstancedMesh, Matrix4, Color, TorusGeometry } from 'three';
import { makePeople } from '../../../lib/people.js';
import { rng } from '../../../tex.js';
import { canvas, texture } from '../materials/canvas.js';
import { nightGlow } from '../materials/night-glow.js';
import { bar, sheet, merge } from './window-kit.js';
import { doorTimber } from '../materials/window-wood.js';

export const meta = {
  id: 'arg-karim-khan/court-tableau', name: { fa: 'صحنهٔ مومی بارعام', en: 'Wax-figure audience scene' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 4.6, d: 3, h: 2.7 }, sources: ['inventory #44: r0228'], budget: { tris: 90000 },
};
const RED = 'rgb(122,20,44)';
function hanging() {       // a velvet hanging with white embroidery, 0.5 x 2.3 m
  const g = canvas(160, 736); g.fillStyle = RED; g.fillRect(0, 0, 160, 736); g.strokeStyle = g.fillStyle = 'rgb(226,214,206)'; g.lineWidth = 3;
  for (const x of [12, 148]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 736); g.stroke(); for (let y = 14; y < 736; y += 34) { g.beginPath(); g.arc(x + (x < 80 ? 9 : -9), y, 4, 0, 7); g.fill(); } }
  const med = (y, a, b) => { for (const k of [1, .72]) { g.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80 * 6.283, q = 1 + .07 * Math.abs(Math.sin(t * 5)); g.lineTo(80 + b * k * q * Math.sin(t), y + a * k * q * Math.cos(t)); } g.stroke(); } for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; g.beginPath(); g.ellipse(80 + 13 * Math.cos(t), y + 13 * Math.sin(t), 8, 5, t, 0, 7); g.fill(); } };
  med(210, 76, 50); med(335, 34, 24); med(105, 22, 15); return new MeshStandardMaterial({ map: texture(g), roughness: .85 });
}
// swags between points along a wall: folds that sag, x along it, y the height of the rail
function swag(w, drop) {
  const pos = [], uv = [], N = 22, M = 14, P = (i, j) => { const u = i / N, v = j / M, sag = 4 * u * (1 - u), y = -drop * v * (.22 + .78 * sag), fold = .035 * Math.sin(v * 21) * (.3 + sag) + .02 * Math.sin(u * 30) * (1 - sag); return [(u - .5) * w, y, .09 + .1 * sag * Math.sin(v * 3.1) + fold]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const [a, b] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) { pos.push(...P(i + a, j + b)); uv.push((i + a) / N, (j + b) / M); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
function bench(len) { const g = [bar(-len / 2, .36, len / 2, .42, .3, .6)]; for (const x of [-len / 2 + .05, len / 2 - .05]) for (const z of [.28, -.24]) g.push(new CylinderGeometry(.032, .04, x > 0 || z < 0 ? .86 : .86, 8).translate(x, .43, z).toNonIndexed()); g.push(bar(-len / 2, .8, len / 2, .86, -.22, .05)); for (let i = 1; i < 12; i++) g.push(new CylinderGeometry(.014, .014, .4, 6).translate(-len / 2 + i * len / 12, .62, -.245).toNonIndexed()); return g; }

// local frame: the back wall at z = 0 (X along it, Z into the room), floor at y = 0, 4.6 m wide
export function build(ctx, place = null) {
  const root = new Group(); root.name = 'Wax-figure scene'; const wood = doorTimber(), lit = [], warm = (o) => { const m = nightGlow(o.isMaterial ? o : new MeshStandardMaterial(o), { wash: .4 }); lit.push(m); return m; }, velvet = warm({ color: new Color(RED), roughness: .8, side: 2 }), cloth = warm(hanging()), r = rng(9951), W = 4.56;
  const add = (g, m, name) => { const o = new Mesh(g, m); o.name = name; o.receiveShadow = true; root.add(o); return o; };
  const side = (e, g) => g.rotateY(-e * Math.PI / 2).translate(e * (W / 2), 0, 1.45), rail = 2.5;
  const swags = [], hang = []; for (const x of [-1.52, 0, 1.52]) swags.push(swag(1.54, .75).translate(x, rail, .02)); for (const e of [-1, 1]) for (const x of [-.7, .7]) swags.push(side(e, swag(1.42, .75).translate(x, rail, .02)));
  for (const x of [-2.2, -.76, .76, 2.2]) hang.push(sheet(x - .24, .16, x + .24, rail, .06)); for (const e of [-1, 1]) for (const x of [0, 1.3]) hang.push(side(e, sheet(x * -e - .24, .16, x * -e + .24, rail, .06)));
  add(merge(swags), velvet, 'velvet swags'); add(merge(hang), cloth, 'embroidered hangings');
  const seats = []; seats.push(...bench(1.7).map((g) => g.rotateY(Math.PI / 2).translate(-1.75, 0, 1.5)), ...bench(1.25).map((g) => g.translate(1.05, 0, .55)));
  add(merge(seats), wood, 'carved benches'); add(merge([bar(-2.02, .42, -1.48, .5, 2.33, 1.66), bar(.45, .42, 1.65, .5, .84, .54)]), warm({ color: 0x5b1a26, roughness: .95 }), 'bench cushions');
  // table of fruit
  const T = [.1, 1.7]; add(new LatheGeometry([[.05, .62], [.34, .62], [.35, .56], [.3, .3], [.38, .02], [.38, 0]].map((p) => new Vector2(...p)), 20).translate(T[0], 0, T[1]), warm({ color: 0x4a2a28, roughness: .95, side: 2 }), 'draped table');
  const fruit = new InstancedMesh(new SphereGeometry(.042, 10, 8), warm({ roughness: .5 }), 34), m = new Matrix4(), c = new Color(); for (let i = 0; i < 34; i++) { const l = i < 18 ? 0 : i < 29 ? 1 : 2, a = i * 2.4, q = [.17, .11, .05][l] * Math.sqrt(r() * .7 + .3); fruit.setMatrixAt(i, m.makeTranslation(T[0] + q * Math.cos(a), .665 + l * .062, T[1] + q * Math.sin(a))); fruit.setColorAt(i, c.set([0x8c1f1c, 0x9b2a20, 0xc79a34, 0x4b2436, 0xb4532a][i % 5])); } root.add(fruit);
  // the rope in front
  const post = []; for (const x of [-2.0, 0, 2.0]) post.push(new CylinderGeometry(.022, .022, .92, 10).translate(x, .46, 2.95).toNonIndexed(), new CylinderGeometry(.14, .15, .03, 16).translate(x, .015, 2.95).toNonIndexed(), new SphereGeometry(.035, 10, 8).translate(x, .94, 2.95).toNonIndexed());
  add(merge(post), new MeshStandardMaterial({ color: 0xb79b5a, roughness: .35, metalness: .5 }), 'rope posts');
  add(merge([-1, 1].map((x) => new TorusGeometry(1.35, .017, 6, 20, 1.67).rotateZ(-Math.PI / 2 - .835).translate(x, .85 + .9, 2.95).toNonIndexed())), velvet, 'rope');
  // the figures (points in the local frame), then their turbans
  const P = [
    { x: -1.62, z: 1.95, y: .5, rot: Math.PI / 2, pose: 'sitLedge', colors: { top: '#8a6f5e', bottom: '#5a2030', acc: '#7d6656', hair: '#2a1c14', beard: 1 }, t: 0x8d7b63 },
    { x: -1.62, z: 1.1, y: .5, rot: Math.PI / 2 - .25, pose: 'sitLedge', colors: { top: '#24392c', bottom: '#2b4534', acc: '#26304c', hair: '#15100d', beard: 1 }, t: 0xb3a68c },
    { x: 1.05, z: .68, y: .5, rot: 0, pose: 'sitLedge', colors: { top: '#57534c', bottom: '#6e8a72', acc: '#4a4640', hair: '#4b463f', beard: 1 }, t: 0xc9bfa9 },
    { x: -.5, z: .85, y: 0, rot: .3, pose: 'sitCross', colors: { top: '#23212a', bottom: '#23212a', acc: '#2d2a33', hair: '#15100d', beard: .5 }, t: 0x2f4a35 },
    { x: .1, z: .5, y: 0, rot: 0, pose: 'stand', colors: { top: '#b9c2cc', bottom: '#4a2430', acc: '#5b2a35', hair: '#15100d', beard: 0 }, t: 0xb4645c },
    { x: .55, z: 2.4, y: 0, rot: Math.PI + .25, pose: 'ruku', outfit: 'coat', colors: { top: '#caa766', bottom: '#b9985c', acc: '#caa766', acc2: '#caa766', hair: '#a39786', beard: 0 } },
  ];
  const crowd = makePeople({ points: P.map((p) => ({ outfit: 'robe', body: 'man', ...p })), still: true, move: false, lod: { fixed: 'near' }, seed: 5 });
  root.add(crowd.group);
  for (const p of P) if (p.t) { const h = p.pose === 'stand' ? 1.7 : p.pose === 'sitLedge' ? p.y + .84 : .84, g = new LatheGeometry([[.09, -.1], [.118, -.085], [.112, -.05], [.12, -.025], [.113, .01], [.117, .035], [.104, .065], [.106, .09], [.086, .118], [.045, .14], [0, .145]].map((q) => new Vector2(...q)), 18).scale(.92, 1, 1.08).rotateX(-.08).translate(0, h, p.pose === 'stand' ? .02 : .03).rotateY(p.rot).translate(p.x, 0, p.z); add(g, warm({ color: p.t, roughness: 1 }), 'turban'); }
  if (place) { root.applyMatrix4(place); }
  root.traverse((o) => { o.userData.noCollide = true; });
  // Drawn only from nearby. The place the frame is really drawn from is known when drawing (explore mode moves the camera
  // after the scene's update), so a point-sized mesh that is always drawn takes it down for the next frame.
  const show = new Group(); show.name = 'Wax figures'; show.add(...root.children.slice()); root.add(show);
  if (place) {
    const watch = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(9), 3)), velvet); watch.frustumCulled = false; watch.userData.noCollide = true; root.add(watch);
    watch.onBeforeRender = (a, b, cam) => { if (cam.isPerspectiveCamera) show.visible = Math.hypot(cam.position.x - place.elements[12], cam.position.z - place.elements[14]) < 16; };
  }
  root.userData.update = (t, dt, cam) => { if (show.visible) crowd.update(t, dt, cam); };
  root.userData.applyColors = (col, n) => { crowd.applyColors(col, n); crowd.setFill(.3 + .25 * n, .26 + .2 * n, .2 + .14 * n); wood.userData.setNight(n); for (const m of lit) m.userData.setNight(n); };
  return root;
}
