// The flag of the Islamic Republic of Iran, exact: the official construction (Iranian national standard ISIRI 1; drawn after its public-domain vector
// drawing, SOURCES below). Three equal bands, green, white, red, 7:4; the emblem in red in the middle of the white; «الله اکبر» eleven times in white Kufic
// along the foot of the green and eleven times along the head of the red. Use it wherever a scene shows today's flag of Iran, never a drawing of your own.
//
//   drawIranFlag(g, x, y, w)           paints it on a canvas, w wide, w * 4 / 7 high
//   iranFlagTexture(px = 1024)         a texture of it (sRGB, mipmaps)
//   iranFlag({ w, wind, still, material, px }) → Group with userData.update(t): cloth `w` metres long, hoist at x = 0, its middle at y = 0, flying to +x.
//        `wind` 0 (hangs down its pole) .. 1 (stands out). The writing reads the right way round on both faces.
import { BackSide, CanvasTexture, FrontSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

export const meta = {
  id: 'shared/iran-flag', name: { fa: 'پرچم جمهوری اسلامی ایران', en: 'Flag of the Islamic Republic of Iran' }, kind: 'prop', place: 'shared', made: 'code',
  size: { w: 1.75, d: 0.1, h: 1 }, budget: { tris: 1200, textures: 1 },
  sources: ['ISIRI 1, the national standard of the flag, by its public-domain drawing: https://commons.wikimedia.org/wiki/File:Flag_of_Iran.svg'],
};
export const GREEN = '#239f40', WHITE = '#ffffff', RED = '#da0000', RATIO = 7 / 4;
const HALF = ['M 1.015679,-0.01556 A 0.77528237,0.7752862 0 0 1 0.60199011,0.67052066 1.0040699,1.0040749 0 0 0 0.44435035,-0.74067818 q -0.0221518,-0.0177005 -0.0452767,-0.0341288 A 0.77575926,0.7757631 0 0 1 1.015679,-0.01556 Z',
  'm 0.65590144,-0.04683837 a 0.92689013,0.92689472 0 0 1 -1.21301321,0.88105983 q 0.0245198,0.00118 0.0492749,0.001178 a 1.0158759,1.0158809 0 0 0 0.84183925,-1.58419413 0.92423346,0.92423804 0 0 1 0.32189906,0.7019563 z',
  'M 0.26154437,-0.94393072 A 0.14154065,0.14154135 0 0 1 1.7299476e-6,-0.86887791 L -0.01707249,-0.88602911 1.7299476e-6,-0.96931462 A 0.1321491,0.13214975 0 0 0 0.24983482,-1.0002001 a 0.14021999,0.14022068 0 0 1 0.0117096,0.0562694 z',
  'M 0.11992727,-0.71445117 A 0.31475286,0.31475442 0 0 1 1.2855032e-6,-0.81025163 L -0.0506876,-0.01642556 1.2855032e-6,1.0001998 0.07882572,0.89166862 0.0891995,0.64144186 0.09996594,0.3809197 l 0.0014156,-0.0334002 4.7111e-4,-0.0124172 0.002279,-0.0541474 0.006758,-0.1640148 0.005501,-0.13242286 0.001571,-0.03827263 0.002042,-0.04872535 V -0.71445117 Z'];
const ALLAH_AKBAR = [['M0,1H26M1,10V5H9V9H17V5H12M4,9H6M26,9H21V5H29M29,0V9H37V0M33,0V9', 1.4], ['M0,7H9M10,7H19', 2.8]];

export function drawIranFlag(g, x, y, w) {
  const s = w / 630; g.save(); g.translate(x, y); g.scale(s, s);
  [GREEN, WHITE, RED].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 120, 630, 120); });
  g.strokeStyle = WHITE; g.lineWidth = 2;
  for (let i = 0; i < 11; i++) for (const dy of [[0, 0], [145.2, 120]]) ALLAH_AKBAR.forEach(([d, k], j) => { g.save(); g.translate(8.4 + i * 56, 100.4 + dy[j]); g.scale(k, k); g.stroke(new Path2D(d)); g.restore(); });
  g.fillStyle = RED; g.translate(315, 180); for (const m of [1, -1]) { g.save(); g.scale(45 * m, 45); for (const d of HALF) g.fill(new Path2D(d)); g.restore(); }
  g.restore();
}
const made = {};
export function iranFlagTexture(px = 1024) {
  if (made[px]) return made[px];
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px / RATIO); drawIranFlag(c.getContext('2d'), 0, 0, px);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return (made[px] = t);
}
export function iranFlag({ w = 1.75, wind = 0.75, still = false, material, px = 1024 } = {}) {
  const h = w / RATIO, nx = 24, ny = 10, geo = new PlaneGeometry(w, h, nx, ny).translate(w / 2, 0, 0), p = geo.attributes.position, rest = p.array.slice(), G = new Group(); G.name = 'iran-flag';
  // the back shows its own copy with u turned round, so the writing is never seen reversed
  const back = geo.clone(); { const uv = back.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); } back.setAttribute('position', p);
  const M = (side) => { const m = material ? material.clone() : new MeshStandardMaterial({ roughness: 0.85 }); m.map = iranFlagTexture(px); m.side = side; return m; }, mats = [M(FrontSide), M(BackSide)];
  const nrm = geo.attributes.normal; back.setAttribute('normal', nrm);
  [geo, back].forEach((g, i) => { const m = new Mesh(g, mats[i]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.noCollide = true; G.add(m); });
  const pose = (t) => {
    for (let i = 0; i < p.count; i++) {
      const u = rest[i * 3] / w, v = rest[i * 3 + 1], q = t * (1.6 + 2.4 * wind), out = 0.22 + 0.78 * wind, fall = (1 - wind) * 0.95;
      const x = rest[i * 3] * out, z = Math.sin(u * 8.2 - q + v * 1.3) * 0.075 * w * u * (0.6 + 0.4 * wind) + Math.sin(u * 15 - q * 1.7) * 0.018 * w * u + (1 - wind) * Math.sin(u * 14) * 0.06 * w * u;
      p.setXYZ(i, x, v - fall * w * u * u * 0.9, z);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  pose(1.3); G.userData.materials = mats; G.userData.update = (t) => { if (!still) pose(t); };
  return G;
}
export function build() { return iranFlag({ w: 1.75, wind: 0.8 }); }
