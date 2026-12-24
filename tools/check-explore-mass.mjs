// Checks src/explore-mass.js (is a landing place inside a wall?) on made-up walls and rooms.   node tools/check-explore-mass.mjs
import { Scene, Mesh, InstancedMesh, Matrix4, Group, BoxGeometry, CylinderGeometry, PlaneGeometry, MeshBasicMaterial, DoubleSide, BackSide } from 'three';
import { inMass } from '../src/explore-mass.js';
let bad = 0; const ok = (name, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', name); };
const mat = new MeshBasicMaterial(), box = (w, h, d, x, y, z, m = mat) => { const b = new Mesh(new BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
const scene = (...o) => { const s = new Scene(); s.add(...o); return s; };
const thick = () => box(3, 6, 20, 0, 3, 0);
ok('the middle of a wall 3 m thick', inMass(scene(thick()), 0, 0, 0)); ok('and near its face', inMass(scene(thick()), 1.1, 0, 4)); ok('beside it is outside', !inMass(scene(thick()), 2, 0, 0)); ok('on top of it too', !inMass(scene(thick()), 0, 6, 0));
{ const m = thick(); m.geometry = m.geometry.toNonIndexed(); m.rotation.y = 0.6; ok('without an index, turned', inMass(scene(m), 0, 0, 0)); m.scale.x = -1; ok('mirrored', inMass(scene(m), 0, 0, 0)); }
{ const m = new InstancedMesh(new CylinderGeometry(1.5, 1.5, 8, 24), mat, 2); m.setMatrixAt(0, new Matrix4().makeTranslation(0, 4, 0)); m.setMatrixAt(1, new Matrix4().makeTranslation(9, 4, 0)); ok('a pier among instanced ones', inMass(scene(m), 9, 0, 0)); ok('and between two', !inMass(scene(m), 4.5, 0, 0)); }
// a closed room 6 x 6 m of four thick walls; one of plain sheets turned inward inside a thick shell
const four = () => [box(1, 4, 8, -3.5, 2, 0), box(1, 4, 8, 3.5, 2, 0), box(8, 4, 1, 0, 2, -3.5), box(8, 4, 1, 0, 2, 3.5)];
ok('a closed room is a room', !inMass(scene(...four()), 0, 0, 0)); ok('its wall is not', inMass(scene(...four()), 3.5, 0, 0));
ok('a wall of blocks that touch', inMass(scene(...[-4, -2, 0, 2, 4].map((z) => box(3, 6, 2, 0, 3, z))), 0, 0, 0));
const sheets = () => { const g = new Group(); for (let k = 0; k < 4; k++) { const p = new Mesh(new PlaneGeometry(6, 4), mat); p.rotation.y = k * Math.PI / 2; p.position.set(-Math.sin(p.rotation.y) * 3, 2, -Math.cos(p.rotation.y) * 3); g.add(p); } return g; };
ok('a shell with sheets inside is a room', !inMass(scene(box(8, 4, 8, 0, 2, 0), sheets()), 0, 0, 0));
{ const s = sheets(); s.visible = false; ok('also while its inside is hidden', !inMass(scene(box(8, 4, 8, 0, 2, 0), s), 0, 0, 0)); }
ok('a box drawn from inside is a room', !inMass(scene(box(8, 4, 8, 0, 2, 0, new MeshBasicMaterial({ side: BackSide }))), 0, 0, 0)); ok('one drawn on both sides: in doubt a room', !inMass(scene(box(8, 4, 8, 0, 2, 0, new MeshBasicMaterial({ side: DoubleSide }))), 0, 0, 0));
ok('open ground', !inMass(scene(new Mesh(new PlaneGeometry(50, 50).rotateX(-Math.PI / 2), mat)), 0, 0, 0));
console.log(bad ? `${bad} failed` : 'all well'); process.exit(bad ? 1 : 0);
