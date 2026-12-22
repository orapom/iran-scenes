// The windows as the rooms see them: behind the outside lattice each wide window shows its coloured glass (head, border
// along the arch, strip over the panels, three lower panels), the clear sashes and the arched lights over the doors
// show bright panes, and daylight lies in soft patches on the floor inside (r0251, r0255).
import { Group, MeshBasicMaterial, AdditiveBlending, PlaneGeometry } from 'three';
import { WIDE, DOOR, FLOOR } from '../wing-layout.js';
import { orosiField, orosiStrip, orosiPanel, brightPane } from '../materials/orosi-glass.js';
import { canvas, texture } from '../materials/canvas.js';
import { archSheet, archBand, sheet, merge, bayPlaces, instances } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/orosi-inside', name: { fa: 'ارسی از درون', en: 'Orosi seen from inside' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 4, d: 3.2, h: 6.1 },
  sources: ['inventory #41: r0251, r0255'], budget: { tris: 3000 },
};
const Z = -.36, M = .72;
// turn a sheet made facing out so that it faces the room
const inward = (g, z = Z) => g.rotateY(Math.PI).translate(0, 0, z);

function floorLight() {
  const g = canvas(256, 256); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  const blob = (x, y, rx, ry, c) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c); q.addColorStop(.5, c.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) * .55})`)); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  for (const x of [46, 128, 210]) { blob(x, 60, 34, 50, 'rgba(150,172,205,.8)'); blob(x, 60, 46, 62, 'rgba(70,60,140,.35)'); }
  for (const [x, y, c] of [[60, 170, 'rgba(190,60,50,.3)'], [110, 190, 'rgba(60,80,190,.35)'], [150, 165, 'rgba(210,170,80,.3)'], [200, 185, 'rgba(60,70,180,.35)'], [128, 215, 'rgba(180,60,60,.22)']]) blob(x, y, 42, 34, c);
  return new MeshBasicMaterial({ map: texture(g), blending: AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}

export function build(ctx, wings = null) {
  const root = new Group(); root.name = 'Orosi inside';
  const field = orosiField(), strip = orosiStrip(), panel = orosiPanel(), bright = brightPane(), light = floorLight();
  const h = WIDE.w / 2, up = 4.06, xp = (M + h - .05) / 2;
  const head = inward(archSheet(WIDE, .3, up + .26, 0, (x, y) => [x / .92 + .5, (y - 5.2) / .84]));
  const flat = sheet(-h + .33, up, h - .33, up + .26, 0), fu = flat.attributes.uv; for (let i = 0; i < 6; i++) fu.setX(i, fu.getX(i) * 14);
  const low = sheet(-h + .12, 3.69, h - .12, 3.97, 0), lu = low.attributes.uv; for (let i = 0; i < 6; i++) lu.setX(i, lu.getX(i) * 14);   // behind the balusters
  const sides = [-1, 1].map((s) => { const g = sheet(s * (h - .225) - .105, up, s * (h - .225) + .105, WIDE.spring, 0), uv = g.attributes.uv; for (let i = 0; i < 6; i++) uv.setXY(i, uv.getY(i) * 4, uv.getX(i)); return g; });
  const border = inward(merge([flat, low, ...sides, archBand(WIDE, .12, .33, 0, .25)]));
  const panels = inward(merge([-xp, 0, xp].map((x) => sheet(x - .62, FLOOR + .2, x + .62, 3.55, 0))));
  const clear = inward(archSheet(WIDE, .1, up, 0, (x, y) => [x / WIDE.w + .5, (y - up) / 3.3])), door = inward(archSheet(DOOR, .07, 4.27, 0, (x, y) => [x / DOOR.w + .5, (y - 4.27) / 2.75]));
  const patch = new PlaneGeometry(4, 3.4).toNonIndexed().rotateX(-Math.PI / 2).translate(0, FLOOR + .034, -2.7);
  const one = (u) => bayPlaces({ west: { bays: [{ u, k: 1 }] } }, () => true);
  const lattice = wings ? bayPlaces(wings, (b) => b.kind === 'wide' && b.sash === 'lattice') : one(0), glass = wings ? bayPlaces(wings, (b) => b.sash === 'glass' && b.kind === 'wide') : [], doors = wings ? bayPlaces(wings, (b) => b.kind === 'door') : [];
  instances(root, lattice, [['coloured glass', head, field], ['glass border', border, strip], ['glass panels', panels, panel]]);
  if (glass.length) instances(root, glass, [['clear panes inside', clear, bright], ['glass panels', panels.clone(), panel]]);
  if (doors.length) instances(root, doors, [['door lights inside', door, bright]]);
  instances(root, [...lattice, ...glass], [['daylight on the floor', patch, light]]);
  root.traverse((o) => { o.userData.noCollide = true; });
  root.children.at(-1).renderOrder = 2;
  root.userData.applyColors = (col, n) => {
    field.color.setScalar(1.12 - 1.0 * n); strip.color.setScalar(1 - .88 * n); panel.color.setScalar(1 - .88 * n); bright.color.setRGB(1.1 - 1.04 * n, 1.1 - 1.03 * n, 1.1 - .98 * n); light.color.setScalar(.55 * (1 - n));
  };
  return root;
}
