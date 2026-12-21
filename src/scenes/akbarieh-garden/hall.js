// The ground-floor central hall behind the entrance vault: the first room visitors
// enter from the court. Lime-plastered walls with tall blind niches, a brick floor,
// a plaster ceiling with a moulded cornice and rosette, a chandelier, a carpet and
// the museum's glass cases along the walls.
// Begun this pass (22 Dec 2026): the room's plan is taken from the facade (its
// width matches the entrance vault's bay, its depth the mansion's core) and the
// finish from interior photos of Qajar halls of the region; a measured plan of
// this room has not been found yet (see the scene's known gaps).
import { BoxGeometry, CanvasTexture, Group, Matrix4, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { arch, Masonry, rectangle } from './geometry.js';

// The garden front's plane (mansion.js FRONT); kept here to avoid an import cycle.
const FRONT = -23;

export const meta = {
  id: 'akbarieh-garden/hall',
  name: { fa: 'تالار میانی همکف', en: 'Ground-floor central hall' },
  kind: 'building-part',
  place: 'akbarieh-garden',
  made: 'code',
  size: { w: 8, d: 6.8, h: 4.1 },
  sources: ['facade bay widths from refs/other-01.jpg, refs/img-04.jpg; interior finish from Qajar halls (begun, plan unconfirmed)'],
  budget: { tris: 20000 },
};

// The hall's frame: floor level, wall planes and ceiling (world metres).
export const HALL = { floor: 0.75, ceiling: 4.85, x: 4.0, front: FRONT - 2.18, back: FRONT - 9.0, door: 0.5, doorTop: 3.05 };

function carpetTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 384;
  const d = c.getContext('2d');
  d.fillStyle = '#7a1f22'; d.fillRect(0, 0, 256, 384);
  d.fillStyle = '#1f2a48'; d.fillRect(10, 10, 236, 364);
  d.fillStyle = '#8b2427'; d.fillRect(26, 26, 204, 332);
  d.strokeStyle = '#d8c08a'; d.lineWidth = 3; d.strokeRect(18, 18, 220, 348);
  // central medallion and corner pieces, Khorasan style
  d.fillStyle = '#1f2a48';
  d.beginPath(); d.ellipse(128, 192, 62, 96, 0, 0, Math.PI * 2); d.fill();
  d.fillStyle = '#d8c08a';
  d.beginPath(); d.ellipse(128, 192, 22, 34, 0, 0, Math.PI * 2); d.fill();
  for (const [x, y] of [[26, 26], [230, 26], [26, 358], [230, 358]]) {
    d.fillStyle = '#1f2a48'; d.beginPath(); d.arc(x, y, 46, 0, Math.PI * 2); d.fill();
  }
  for (let i = 0; i < 600; i++) {
    d.fillStyle = ['#c58b4a', '#e2d2a8', '#3d5a7a', '#5b1416'][i % 4];
    const a = i * 2.4, r = 30 + (i % 50);
    d.fillRect(128 + Math.cos(a) * r * 0.62, 192 + Math.sin(a) * r * 0.95, 2, 2);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

export function build(m) {
  const group = new Group();
  group.name = 'Ground-floor central hall';
  const furniture = new Group();
  furniture.name = 'Hall cases and carpet';
  const b = new Masonry(group);
  const f = new Masonry(furniture);
  const { floor, ceiling, x: hx, front, back } = HALL;
  const depth = front - back, zc = (front + back) / 2, h = ceiling - floor;
  // Interior lime plaster lit by the hall's own lamps, day and night.
  // Smooth whitewash: only the plaster's fine surface relief, none of the
  // outdoor weathering blotches.
  const wall = new MeshStandardMaterial({
    name: 'Interior lime whitewash', color: 0xf1ebe0, vertexColors: true, roughness: 0.93,
    normalMap: m.plaster.normalMap, emissive: 0xfff1dc, emissiveIntensity: 0.3,
  });
  wall.normalScale.set(0.35, 0.35);
  const shade = wall.clone();
  shade.emissiveIntensity = 0.15;
  shade.color.set(0xe2dbcf);

  // Floor: brick on the flat, landing up from the entrance steps.
  b.box(m.brick, 0, floor - 0.1, zc, hx * 2, 0.2, depth, 0xd7b99a);
  b.box(m.brick, 0, floor / 2, FRONT - 1.79, 3.6, floor, 0.78, 0xcdb092);
  // Ceiling with a cornice and a rosette.
  b.box(wall, 0, ceiling + 0.08, zc, hx * 2, 0.16, depth, 0xf4efe6);
  for (const s of [-1, 1]) {
    b.box(wall, s * (hx - 0.09), ceiling - 0.1, zc, 0.18, 0.2, depth, 0xd9d1c4);
    b.box(wall, 0, ceiling - 0.1, s > 0 ? front - 0.09 : back + 0.09, hx * 2, 0.2, 0.18, 0xd9d1c4);
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    b.box(wall, Math.cos(a) * 0.34, ceiling - 0.02, zc + Math.sin(a) * 0.34, 0.16, 0.04, 0.16, 0xe5ddcf);
  }
  b.box(wall, 0, ceiling - 0.03, zc, 0.36, 0.06, 0.36, 0xd8cfbf);

  // Side walls: three tall pointed blind niches each, with a dado band.
  const niches = [-2.2, 0, 2.2].map(u => arch(u, floor + 0.12, 1.3, floor + 2.35, 0.95, true));
  for (const s of [-1, 1]) {
    b.transform = new Matrix4().makeRotationY(-s * Math.PI / 2).setPosition(s * hx, 0, zc);
    b.face(wall, rectangle(0, floor, depth, h), niches, 0, 0xefe9df);
    for (const n of niches) {
      const pts = n;
      for (let j = 0; j < pts.length; j++) {
        const [a, y] = pts[j], [c, yy] = pts[(j + 1) % pts.length];
        b.quad(shade, [a, y, 0], [c, yy, 0], [c, yy, -0.38], [a, y, -0.38], 0xd9d1c4);
      }
      b.face(shade, n, [], -0.38, 0xe0d8ca);
    }
    b.box(m.wood, 0, floor + 0.06, 0.012, depth, 0.12, 0.03);
    b.box(wall, 0, floor + 0.95, 0.02, depth, 0.05, 0.05, 0xcfc6b8);
  }
  b.transform.identity();

  // Back wall: a broad central niche (the hall's shah-neshin) between two doors.
  b.transform = new Matrix4().makeTranslation(0, 0, back);
  const big = arch(0, floor + 0.12, 2.6, floor + 2.6, 1.05, true);
  const doors = [-2.65, 2.65].map(u => arch(u, floor, 0.95, floor + 2.0, 0.35));
  b.face(wall, rectangle(0, floor, hx * 2, h), [big, ...doors], 0, 0xefe9df);
  for (let j = 0; j < big.length; j++) {
    const [a, y] = big[j], [c, yy] = big[(j + 1) % big.length];
    b.quad(shade, [a, y, 0], [c, yy, 0], [c, yy, -0.7], [a, y, -0.7], 0xd5cdbf);
  }
  b.face(shade, big, [], -0.7, 0xe4dccf);
  for (const d of doors) b.face(m.dark, d, [], -0.25);
  for (const u of [-2.65, 2.65]) {
    for (const s of [-1, 1]) b.box(m.wood, u + s * 0.5, floor + 1.1, 0.03, 0.08, 2.2, 0.08);
    b.box(m.wood, u, floor + 2.38, 0.03, 1.1, 0.08, 0.08);
  }
  b.transform.identity();

  // Front wall seen from inside, with the doorway from the vault.
  b.transform = new Matrix4().makeRotationY(Math.PI).setPosition(0, 0, front - 0.02);
  const doorway = arch(0, floor, HALL.door * 2, HALL.doorTop - 0.35, 0.35);
  const windows = [-0.91, 0.91].map(u => rectangle(u, 1.19, 0.81, 1.52));
  b.face(wall, rectangle(0, floor, hx * 2, h), [doorway, ...windows], 0, 0xefe9df);
  b.transform.identity();
  // Door reveal through the thick wall, with an open wooden frame.
  for (const s of [-1, 1]) {
    b.box(m.wood, s * (HALL.door + 0.04), (floor + HALL.doorTop - 0.35) / 2, front + 0.02, 0.08, HALL.doorTop - 0.35 - floor, 0.12);
  }

  // Chandelier on a chain.
  b.add(new BoxGeometry(0.02, 0.7, 0.02).translate(0, ceiling - 0.35, zc), m.rail);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    b.add(new BoxGeometry(0.07, 0.1, 0.07).translate(Math.cos(a) * 0.42, ceiling - 0.72, zc + Math.sin(a) * 0.42), m.fixture);
    b.add(new BoxGeometry(0.42, 0.015, 0.015).rotateY(-a).translate(Math.cos(a) * 0.21, ceiling - 0.74, zc + Math.sin(a) * 0.21), m.rail);
  }

  // A carpet and four glass cases with wooden bases along the side walls.
  const rug = new Mesh(new BoxGeometry(2.6, 0.012, 3.9).translate(0, floor + 0.006, zc),
    new MeshStandardMaterial({ map: carpetTexture(), roughness: 0.95 }));
  rug.receiveShadow = true;
  furniture.add(rug);
  const glass = new MeshStandardMaterial({ color: 0xdfe8ea, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false });
  for (const s of [-1, 1]) {
    for (const u of [-1.6, 1.6]) {
      const x = s * (hx - 0.75), z = zc + u;
      f.box(m.wood, x, floor + 0.42, z, 0.8, 0.84, 1.5, 0xb08f74);
      f.box(m.stone, x, floor + 0.86, z, 0.76, 0.03, 1.46, 0xe9e1d2);
      f.box(glass, x, floor + 1.25, z, 0.78, 0.76, 1.48);
      // objects in the case: pots and a bowl
      f.add(new BoxGeometry(0.16, 0.24, 0.16).translate(x - 0.12, floor + 1.0, z - 0.4), m.clay, true, 0xcaa47e);
      f.add(new BoxGeometry(0.22, 0.12, 0.22).translate(x + 0.1, floor + 0.94, z + 0.25), m.clay, true, 0x9e6c4c);
    }
  }
  b.finish(false);
  f.finish(false);
  group.add(furniture);
  return { group, furniture };
}
