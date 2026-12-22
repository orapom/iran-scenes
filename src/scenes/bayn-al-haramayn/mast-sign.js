// The number plates on the masts (p24, p02, p45, p37, p32): white frame, left half green with European figures, right half blue with Arabic ones, the same
// on both faces, reaching from the mast towards the plaza's axis. Counted from the Husayn end the south row runs 51, 52 ... and the north row 66, 65 ...
// Only numbers read on a photograph are written (READ); the plates in between stay without figures.
import { BoxGeometry, CanvasTexture, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { onNight } from './night.js';

export const meta = {
  id: 'bayn-al-haramayn/mast-sign', name: { fa: 'پلاک شمارهٔ تیرها', en: 'Number plates of the masts' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 1.1, d: 0.05, h: 0.52 }, sources: ['NOTES.md#mast-plates', 'refs p02, p24, p32, p37, p45'], budget: { tris: 250, textures: 1 },
};
export const READ = { 51: 'p02, p37', 52: 'p45', 53: 'p45', 54: 'p45', 55: 'p45', 57: 'p32', 60: 'p32', 61: 'p24', 63: 'p02', 64: 'p02', 65: 'p02', 66: 'p02' };
const N = 16, W = 1.1, H = 0.52, arabic = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
function atlas() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < N; i++) { const n = 51 + i, X = (i % 4) * 256, Y = Math.floor(i / 4) * 128; x.fillStyle = '#e9ebe6'; x.fillRect(X, Y, 256, 128); x.fillStyle = '#12805c'; x.fillRect(X + 10, Y + 10, 114, 108); x.fillStyle = '#1f4fa8'; x.fillRect(X + 132, Y + 10, 114, 108);
    if (READ[n]) { x.fillStyle = '#f7f8f4'; x.font = 'bold 82px "Arial Narrow", Arial, Helvetica, sans-serif'; x.fillText(n, X + 67, Y + 68, 100); x.font = 'bold 86px "Geeza Pro", "Noto Naskh Arabic", Arial, sans-serif'; x.fillText(arabic(n), X + 189, Y + 68, 100); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// list: [x, z, side (+1 north, -1 south), number]; ry: the plaza axis' turn (x along it); y: height of the plates' middle
export function mastSigns(list, ry, y) {
  const map = atlas(), m = new MeshStandardMaterial({ map, emissiveMap: map, emissive: '#dff5ea', emissiveIntensity: 0, roughness: 0.5 }); onNight('mast-signs', (k) => { m.emissiveIntensity = 0.75 * k; });
  const all = list.flatMap(([x, z, side, n]) => [1, -1].map((f) => {
    const g = new PlaneGeometry(W, H), i = n - 51, u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, (i % 4 + u.getX(k)) / 4, 1 - (Math.floor(i / 4) + 1 - u.getY(k)) / 4);
    return g.rotateY(f * Math.PI / 2).translate(f * 0.03, y, side * (W / 2 + 0.12)).rotateY(ry).translate(x, 0, z); }).concat([(() => { const g = new BoxGeometry(0.05, H, W + 0.24).translate(0, y, side * W / 2), u = g.attributes.uv; u.array.fill(0.004); return g.rotateY(ry).translate(x, 0, z); })()]));
  const s = new Mesh(mergeGeometries(all), m); s.name = 'mast-signs'; s.userData.noCollide = true; return s;
}
export function build() { return mastSigns([[0, 0, 1, 63]], 0, 1); }
