// The gold dome over the tomb chamber, outside (HAYD p.1, ALMERJA-D, IMAMALI p.27, b10, a14, e16): a pointed bulb
// 16.6 m across, 18.15 m from the foot of its blue band to the top of the finial, its top 32.6 m over the courtyard
// (p01, a08; the 42 m often quoted does not fit any drawing or photo); plated in gilded copper tiles laid in courses;
// round its foot a band of blue enamel 1.46 m high (Surat al-Fath in gold: the verses are not confirmed word for word,
// so the band carries scrolls and no letters); under it the drum with 12 arched, latticed windows, gilded; the finial:
// a gilded rod with orbs and a rayed disc of 14 rays. Built about the tomb chamber's axis (x = z = 0).
import { Group, Mesh, LatheGeometry, CylinderGeometry, Vector2, MeshStandardMaterial, Color, MeshBasicMaterial, DoubleSide, TorusGeometry, Object3D, SplineCurve } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DOME } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, ribbon } from './arcade.js';
import { archPts } from '../../lib/shrine/arch.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { band as bandOf } from '../../lib/shrine/ornament.js';

export const meta = {
  id: 'imam-ali-shrine/dome', name: { fa: 'گنبد طلا', en: 'The gold dome' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 17, d: 17, h: 21 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-dome', 'reference photos b10, a14, a08, e16, n07 (SOURCES.md)'],
  budget: { tris: 30000 },
};

// the bulb's profile, as [drop below the tip, radius], both over the greatest radius: the mean of the outlines measured on b10 (long
// lens) and a08 (raised, in front), which differ by 0.03 at most: a full round shoulder, near straight sides, a short blunt tip
const OUTLINE = [[0, 0.004], [0.012, 0.03], [0.05, 0.082], [0.1, 0.143], [0.2, 0.264], [0.3, 0.385], [0.4, 0.5], [0.5, 0.606], [0.6, 0.699], [0.7, 0.785], [0.8, 0.861], [0.9, 0.918], [1.0, 0.957], [1.1, 0.984], [1.2, 0.997], [1.28, 1.0], [1.4, 0.988], [1.494, 0.964]];
const FLAT = 0.98;   // tip to band, over the radius: 1.48 on b10 and 1.45 on a08, both read at the band's sides
export const TIP = DOME.base + 1.494 * FLAT * DOME.rMax;   // 28.11 m; the finial takes the rest, so the top stays where NOTES.md puts it
const CURVE = new SplineCurve(OUTLINE.map(([d, r]) => new Vector2(r * DOME.rMax, TIP - d * FLAT * DOME.rMax)).reverse());
// [radius, height] from the band up, evenly spaced along the curve so that the plates keep one size
export const bulbProfile = () => CURVE.getSpacedPoints(48).map((p) => [p.x, p.y]);

export function build(ctx) {
  const { M, U } = shared(ctx);
  const g = new Group(); g.name = 'dome';
  const prof = bulbProfile();
  const bulb = new LatheGeometry(prof.map(([r, y]) => new Vector2(Math.max(0.001, r), y)), 96);
  // plates: about 0.42 m square on the bulb at its widest (photo b05: ~120 courses round), uv in sheets of 14
  const uv = bulb.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * DOME.rMax / 5.9, uv.getY(i) * CURVE.getLength() / 5.9);
  const bm = new Mesh(bulb, M.goldDome); bm.castShadow = true; bm.name = 'bulb'; g.add(bm);
  // the enamel band
  const [b0, b1] = DOME.band, P = tilePainter({ W: 2048, H: 468, w: 6.4, h: 1.46 });
  bandOf(P, P.rect(0, 0, 6.4, 1.46), { ground: '#2a3f9c', line: '#e2bd66', line2: '#8fa0d8', cols: ['#d3a850', '#e4cf9a', '#d3a850'], rep: 0.64, weight: 1.35, guard: 0.13, gcol: '#c9a04a', gdot: '#2a3f9c', grid: false });
  for (const y of [0.13, 1.29]) P.fill(P.rect(0, y, 6.4, y + 0.05), '#3aa6b4'); const bt = P.texture(true); bt.repeat.set(8, 1);
  const blue = new MeshStandardMaterial({ map: bt, roughness: 0.3, metalness: 0.05, emissive: '#ffeed2', emissiveMap: bt, emissiveIntensity: 0 });
  const band = new Mesh(new CylinderGeometry(DOME.drumR + 0.02, DOME.drumR + 0.02, b1 - b0, 96, 1, true), blue); band.position.y = (b0 + b1) / 2; g.add(band);
  for (const y of [b0, b1]) { const t = new Mesh(new TorusGeometry(DOME.drumR + 0.03, 0.05, 6, 96), M.goldTrim); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
  // the drum: gilded, with 12 arched windows (a dark lattice, lit from inside by night) in deep reveals
  const [d0, d1] = DOME.drum, dr = DOME.drumR, W = DOME.win;
  const drum = new CylinderGeometry(dr, dr, d1 - d0, 96, 1, true);
  const du = drum.attributes.uv; for (let i = 0; i < du.count; i++) du.setXY(i, du.getX(i) * 2 * Math.PI * dr / 5.9, du.getY(i) * (d1 - d0) / 5.9);
  const dm = new Mesh(drum, M.goldDome); dm.position.y = (d0 + d1) / 2; dm.castShadow = true; g.add(dm);
  const glass = new MeshBasicMaterial({ color: new Color('#1d2421'), side: DoubleSide });
  const hw = W.w / 2, A = archPts(-hw, hw, 0, W.h * 0.56, W.h, 8), win = faceGeometry(A, [], 0), bars = [ribbon([...A, A[0]], 0.16, 0.05)];
  for (let i = 1; i < 5; i++) { const x = -hw + i * W.w / 5; bars.push(ribbon([[x, 0], [x, W.h - Math.abs(x) * 0.95]], 0.06, 0.04)); }
  for (let j = 1; j < 5; j++) { const y = j * W.h / 5; bars.push(ribbon([[-hw * (y > W.h * 0.6 ? 0.72 : 1), y], [hw * (y > W.h * 0.6 ? 0.72 : 1), y]], 0.06, 0.04)); }
  const barG = mergeGeometries(bars), wins = [], frames = [];
  for (let i = 0; i < DOME.windows; i++) {
    const a = i / DOME.windows * Math.PI * 2, m = new Object3D(); m.position.set(Math.cos(a) * (dr + 0.0), W.sill, Math.sin(a) * (dr + 0.0)); m.rotation.y = Math.PI / 2 - a; m.updateMatrix();
    wins.push(win.clone().translate(0, 0, 0.03).applyMatrix4(m.matrix)); frames.push(barG.clone().applyMatrix4(m.matrix));
  }
  g.add(new Mesh(mergeGeometries(wins), glass), new Mesh(mergeGeometries(frames), M.goldTrim));
  // the finial: rod, three orbs, and the rayed disc (ALMERJA-D: 14 rays)
  const fin = new Group(); fin.position.y = TIP - 0.1; fin.scale.setScalar((DOME.top - TIP + 0.1) / 3.2);
  const rod = new Mesh(new CylinderGeometry(0.05, 0.09, 3.0, 10), M.goldTrim); rod.position.y = 1.5; fin.add(rod);
  for (const [y, r] of [[0.3, 0.32], [0.9, 0.24], [1.45, 0.18]]) { const o = new Mesh(new LatheGeometry([new Vector2(0.001, -r), new Vector2(r * 0.8, -r * 0.6), new Vector2(r, 0), new Vector2(r * 0.8, r * 0.6), new Vector2(0.001, r)], 16), M.goldTrim); o.position.y = y; fin.add(o); }
  const disc = new Group(); disc.position.y = 2.55;
  const dd = new Mesh(new CylinderGeometry(0.42, 0.42, 0.05, 24), M.goldTrim); dd.rotation.x = Math.PI / 2; disc.add(dd);
  for (let i = 0; i < 14; i++) { const ray = new Mesh(new CylinderGeometry(0.012, 0.04, 0.45, 5), M.goldTrim); const a = i / 14 * Math.PI * 2; ray.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0); ray.rotation.z = a - Math.PI / 2; disc.add(ray); }
  fin.add(disc); g.add(fin);
  // the floodlights that stand round the shoulder over the blue band (a08, b05), and the lamp on the finial (a08, n13)
  const lamp = new MeshBasicMaterial({ color: '#6b675c', toneMapped: false }), LG = []; for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2, r = DOME.drumR + 0.42; LG.push(new CylinderGeometry(0.07, 0.09, 0.12, 6).toNonIndexed().translate(Math.cos(a) * r, b1 + 0.12, Math.sin(a) * r)); } LG.push(new CylinderGeometry(0.09, 0.09, 0.18, 8).toNonIndexed().translate(0, DOME.top + 0.05, 0)); g.add(new Mesh(mergeGeometries(LG), lamp));
  const l0 = new Color('#6b675c'), l1 = new Color('#ffe9b8');
  // night: the drum's windows green from the lamps inside (a08, n13), the band lit with the gold
  const lit = new Color('#4fae62'), dark = new Color('#1d2421');
  g.userData.applyColors = () => { const k = U.uLamp.value; glass.color.copy(dark).lerp(lit, k * 0.9); blue.emissiveIntensity = 0.5 * k; lamp.color.copy(l0).lerp(l1, k).multiplyScalar(1 + 1.6 * k); };
  return g;
}
