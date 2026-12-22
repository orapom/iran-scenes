// The garden's cast-iron lamp standards, painted bright green (refs/m15, m09, refs3/flickr_f29): a tall moulded pedestal,
// a fluted shaft, a collar with three lanterns on short curled arms close round it, and the shaft going on up to a
// fourth lantern under a crown. One geometry for the iron, one for the glass, instanced.
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2, InstancedMesh, MeshStandardMaterial, Object3D, Group, CanvasTexture, SRGBColorSpace, Points, PointsMaterial, AdditiveBlending, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { litPatch } from './materials.js';
import { alone } from './alone.js';

export const meta = {
  id: 'golestan-palace/lamps', name: { fa: 'چراغ‌های چدنی سبز باغ', en: 'Green cast-iron garden lamps' }, kind: 'prop', place: 'golestan-palace', made: 'code',
  size: { w: 1.4, d: 1.4, h: 4.45 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 3600 },
};
const TOP = 3.5, ARMY = 2.35, ARM = 0.46;
const lathe = (P, n = 12) => new LatheGeometry(P.map(([x, y]) => new Vector2(x, y)), n).toNonIndexed();

const lantern = (x, y, z, s) => [
  new CylinderGeometry(0.15 * s, 0.05 * s, 0.14 * s, 6).translate(x, y + 0.07 * s, z), new CylinderGeometry(0.2 * s, 0.23 * s, 0.05 * s, 6).translate(x, y + 0.56 * s, z), new CylinderGeometry(0.07 * s, 0.22 * s, 0.17 * s, 6).translate(x, y + 0.67 * s, z),
  new CylinderGeometry(0.1 * s, 0.06 * s, 0.08 * s, 6).translate(x, y + 0.79 * s, z), new SphereGeometry(0.055 * s, 8, 6).translate(x, y + 0.87 * s, z), new CylinderGeometry(0.004, 0.018 * s, 0.13 * s, 4).translate(x, y + 0.97 * s, z),
  ...[0, 1, 2, 3, 4, 5].map((k) => { const t = k / 6 * Math.PI * 2; return new BoxGeometry(0.02 * s, 0.42 * s, 0.02 * s).translate(x + Math.sin(t) * 0.18 * s, y + 0.34 * s, z + Math.cos(t) * 0.18 * s); }),
  // the crown of little leaves round the roof's edge
  ...[0, 1, 2, 3, 4, 5].map((k) => { const t = (k + 0.5) / 6 * Math.PI * 2; return new CylinderGeometry(0, 0.05 * s, 0.11 * s, 4).translate(x + Math.sin(t) * 0.19 * s, y + 0.63 * s, z + Math.cos(t) * 0.19 * s); }),
].map((g) => g.toNonIndexed());
const glassOf = (x, y, z, s) => new CylinderGeometry(0.185 * s, 0.135 * s, 0.4 * s, 6).translate(x, y + 0.34 * s, z).toNonIndexed();
const arms = [0, 1, 2].map((k) => k * Math.PI * 2 / 3 + 0.35).map((t) => [Math.sin(t) * ARM, Math.cos(t) * ARM, t]);

function iron() {
  const flutes = []; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; flutes.push(new CylinderGeometry(0.014, 0.02, 1.15, 4).translate(Math.sin(t) * 0.068, 1.72, Math.cos(t) * 0.068).toNonIndexed()); }
  const acanth = []; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; acanth.push(new SphereGeometry(0.06, 6, 5).scale(0.7, 2.2, 0.6).rotateY(t).translate(Math.sin(t) * 0.17, 0.62, Math.cos(t) * 0.17).toNonIndexed()); }
  return mergeGeometries([
    new CylinderGeometry(0.27, 0.3, 0.14, 8).translate(0, 0.07, 0).toNonIndexed(),
    lathe([[0.25, 0.14], [0.25, 0.24], [0.19, 0.3], [0.2, 0.42], [0.16, 0.56], [0.19, 0.74], [0.13, 0.86], [0.15, 0.94], [0.1, 1.02], [0.085, 1.12], [0.07, 2.28], [0.12, 2.36], [0.13, 2.42], [0.08, 2.5], [0.055, 2.62], [0.05, 3.1], [0.09, 3.18], [0.09, 3.24], [0.05, 3.32], [0.07, 3.42], [0.06, TOP + 0.02]]),
    ...flutes, ...acanth, ...lantern(0, TOP, 0, 1),
    ...arms.flatMap(([x, z, t]) => [new TorusGeometry(ARM * 0.5, 0.022, 5, 10, Math.PI).rotateX(Math.PI).rotateY(t - Math.PI / 2).translate(x / 2, ARMY + 0.12, z / 2).toNonIndexed(), ...lantern(x, ARMY + 0.12, z, 0.86)]),
  ]);
}
// spots: [[x, z, scale], ...]
export function lamps(U, spots) {
  const G = new Group(), o = new Object3D();
  const mat = new MeshStandardMaterial({ color: 0x1f7a42, roughness: 0.42, metalness: 0.25 }); litPatch(mat, U, 'iron', 0.2);
  const glass = new MeshStandardMaterial({ color: 0xdfe3d6, roughness: 0.15, metalness: 0.1, emissive: 0xffd9a0, emissiveIntensity: 0, transparent: true, opacity: 0.8 });
  const mi = new InstancedMesh(iron(), mat, spots.length), mg = new InstancedMesh(mergeGeometries([glassOf(0, TOP, 0, 1), ...arms.map(([x, z]) => glassOf(x, ARMY + 0.12, z, 0.86))]), glass, spots.length), gl = [];
  spots.forEach(([x, z, s], i) => { o.position.set(x, 0, z); o.scale.setScalar(s); o.updateMatrix(); mi.setMatrixAt(i, o.matrix); mg.setMatrixAt(i, o.matrix); gl.push(x, (TOP + 0.34) * s, z); for (const [ax, az] of arms) gl.push(x + ax * s, (ARMY + 0.42) * s, z + az * s); });
  mi.castShadow = true; G.add(mi, mg);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.2, 'rgba(255,225,170,.5)'); gr.addColorStop(0.5, 'rgba(255,190,120,.1)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(gl, 3));
  const gm = new PointsMaterial({ map: t, size: 1.5, sizeAttenuation: true, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xffe0b0, opacity: 0 }), glow = new Points(pg, gm); glow.visible = false; G.add(glow);
  return { group: G, iron: mi, glow, setNight(l) { glass.emissiveIntensity = 2.6 * l; glass.opacity = 0.8 + 0.2 * l; gm.opacity = 0.7 * l; glow.visible = l > 0.02; } };
}
export function build() { return alone((U) => { const L = lamps(U, [[0, 0, 1]]); L.group.userData.night = L.setNight; return L.group; }); }
