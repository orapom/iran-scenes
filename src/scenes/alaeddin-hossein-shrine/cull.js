// What cannot be seen from where one stands and the way one looks is not drawn. The opening view, the square, the court and every
// room is cut into cells; for each, `unseen.js` tells of every mesh in which of eight directions round the eye it left a pixel in
// any picture taken from a grid of eyes in that cell (make-unseen.mjs beside this file finds them, by the graphics chip's own
// occlusion queries; what showed high up or at one's feet counts for all eight). Out of all cells (flying, on the roofs) everything
// is drawn. The first cells are the set view itself, and hold only while one looks that way. Birds move, so they are never listed;
// people and cars go by the ground their group keeps to; nor do plants count that change their mesh with the distance
// (`userData.grades`): the one shown from near was not there when the list was made.
import { BoxGeometry, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three';
import * as OPENING from './unseen.js';   // the cells of the set view; all the others (unseen-ground.js) come after the first picture

// thin things that show through gaps a hand wide, now here, now there (cullcheck: up to 844 pixels missed): always drawn.
// So are those that pass 30 (30 Dec 2026) set in new places after the lists were made: the long walls' lattices, the lamps by the zarih, the far city, the loudspeakers; a new run of make-unseen.mjs frees them again
const THIN = /\/(pierced|tent-planks|in-pane)(#|$)|^arcade\/arcade-trees\/|^east-court\/inscription\/|\/hall-south-side\/room#12$|^pier-hall\/pier-hall-west\/in-dark$|^minarets\/(qadr|sharh)-foot\/|^side-iwans\/\/(gold|iron|gateIron|greenGlobe|plainAll)(#|$)|^hall\/hall-long-(east|west)\/lw(LatU|LatL|Chain|Brick|Edge)(#|$)|^crystal\/|^city\/city-far\/|^pier-hall\/[^/]*\/in-(black|shoeBlack)(#|$)/, TENT = /^east-court\/tent-/;   // the tent only from its own side of the shrine
export const SKIP = ['visitors', 'pigeons', 'pilgrims', 'traffic', 'yard-trees'];
// every mesh of the parts, by a name that is the same each time: part/group/material, and a number where that repeats;
// letters by their text, for some of them stand only once they are fetched, in any order
export function named(P) {
  const L = new Map(), n = {};
  for (const [id, part] of Object.entries(P)) if (!SKIP.includes(id)) part.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isLine && !o.isPoints) return; const q = o.parent, k = q.name === 'inscription' ? `${id}/inscription/${q.userData.text}` : `${id}/${q === part ? '' : q.name}/${o.material.name || o.material.type}`; n[k] = (n[k] || 0) + 1; L.set(n[k] > 1 ? `${k}#${n[k]}` : k, o); });
  // cars and people stand or walk in groups, each with the list of its places: such a group is one thing of the list
  for (const id of ['traffic', 'visitors', 'pilgrims']) P[id]?.children.forEach((o, i) => { if (o.userData.stands) L.set(`${id}/${id === 'traffic' ? o.name : i}`, o); });
  return L;
}
// boxes as large as the cars or people of such a group, for make-unseen.mjs: if no box is ever seen, nobody of it is
export function boxes(o) { const at = o.userData.stands, { w, h, y } = o.userData.takes || { w: 5.4, h: 2.1, y: -0.03 }, m = new InstancedMesh(new BoxGeometry(w, h, w).translate(0, y + h / 2, 0), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), at.length), M = new Matrix4(); at.forEach(([x, z], i) => m.setMatrixAt(i, M.makeTranslation(x, 0, z))); m.frustumCulled = false; return m; }
// the ground a group of people keeps to: its own places, or a metre's net over the field it walks in
export function takes(group, o, y = 0) {
  const at = []; if (o.points) for (const p of o.points) at.push([p.x, p.z]); else { const P = o.area.poly || [[o.area.x[0], o.area.z[0]], [o.area.x[1], o.area.z[0]], [o.area.x[1], o.area.z[1]], [o.area.x[0], o.area.z[1]]], X = P.map((p) => p[0]), Z = P.map((p) => p[1]);
    const near = (x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; const t = Math.max(0, Math.min(1, ((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2 || 1))); if (Math.hypot(a + (d - a) * t - x, b + (e - b) * t - z) < 0.8) return true; } return c; };
    for (let x = Math.min(...X); x <= Math.max(...X) + 0.99; x++) for (let z = Math.min(...Z); z <= Math.max(...Z) + 0.99; z++) if (near(x, z)) at.push([x, z]); }
  group.userData.stands = at; group.userData.takes = { w: 2.4, h: 2.2, y: y - 0.05 }; return group;
}
// the directions a picture reaches, one bit for each eighth of the round (bit k: 45 k degrees from +z toward +x). A net of rays is laid over the picture; one that goes steeper than 48 degrees up or down asks for
// no direction: what showed overhead or underfoot (the pictures straight up and down reach 46 degrees from there) counts for all eight in the list. (Until 29 Dec 2026 a picture with the zenith near its edge
// asked for all eight: who looked up at an iwan had the streets behind the shrine drawn too.)
const NET = 8, STEEP = Math.sin(48 * Math.PI / 180), SIDE8 = Math.PI / 8 + 0.12;
export function reach(cam) {
  const e = cam.matrixWorld.elements, p = cam.projectionMatrix.elements, x0 = (p[8] - 1) / p[0], x1 = (p[8] + 1) / p[0], y0 = (p[9] - 1) / p[5], y1 = (p[9] + 1) / p[5]; let b = 0;
  for (let i = 0; i <= NET; i++) for (let j = 0; j <= NET; j++) { const x = x0 + (x1 - x0) * i / NET, y = y0 + (y1 - y0) * j / NET, X = e[0] * x + e[4] * y - e[8], Y = e[1] * x + e[5] * y - e[9], Z = e[2] * x + e[6] * y - e[10]; if (Math.abs(Y) > STEEP * Math.sqrt(X * X + Y * Y + Z * Z)) continue;
    const a = Math.atan2(X, Z); for (let k = 0; k < 8; k++) if (!(b & 1 << k)) { let d = k * Math.PI / 4 - a; d -= Math.PI * 2 * Math.round(d / (Math.PI * 2)); if (Math.abs(d) <= SIDE8) b |= 1 << k; } }
  return b;
}
const listsOf = ({ CELLS, NAMES }) => { const at = new Map(NAMES.map((n, i) => [n, i])); return CELLS.map(({ box, look, tall, seen }) => ({ box, look, tall: !!tall, seen, at, T: [] })); };   // at: name -> its place in the list
export function culler(P) {
  let files = [OPENING], lists = null, now = null, way = 0; const off = [];
  const all = () => { for (const o of off) { o.visible = true; o.userData.unseen = false; } off.length = 0; now = null; };
  const api = {
    all, off,   // (off: for the checks)
    // the lists of one part, as it comes; `ready`: all anew once everything stands (letters fetched meanwhile are in it)
    more: () => import('./unseen-ground.js').then((f) => { files = [OPENING, f]; api.ready(); }),
    add(id, part) { lists ||= files.flatMap(listsOf); const L = named({ [id]: part }); for (const [n, o] of L) { if (o.userData.grades || THIN.test(n)) continue; for (const c of lists) { const i = c.at.get(n); if (i === undefined) continue; const m = parseInt(c.seen.substr(i * 2, 2), 16); if (m !== 255 && !(c.box[1] > 10 && TENT.test(n))) c.T.push([o, m]); } } all(); },
    ready() { all(); lists = null; for (const [id, part] of Object.entries(P)) api.add(id, part); },
    // `tall`: a phone's set view, taken from further back with the street gate left out: a cell of its own
    // after the parts' own rules, right before the picture is drawn: `whole`, this one draws the shadow map too, which needs all of them
    see(e, whole, dir, cam, tall = false) {
      if (!lists) return; const c = whole ? null : lists.find(({ box: b, look: l, tall: t }) => (!t || tall) && (!l || dir.x * l[0] + dir.y * l[1] + dir.z * l[2] > 0.99) && e.x >= b[0] && e.x <= b[1] && e.y >= b[2] && e.y <= b[3] && e.z >= b[4] && e.z <= b[5]) || null, w = c ? reach(cam) : 0;
      if (c === now && c && w === way) { for (const o of off) o.visible = false; return; }
      all(); now = c; way = w; if (c) for (const [o, m] of c.T) if (!(m & w) && o.visible) { o.visible = false; o.userData.unseen = true; off.push(o); }
    },
  };
  return api;
}
