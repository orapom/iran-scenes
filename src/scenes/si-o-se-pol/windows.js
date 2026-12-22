// The barred windows in the faces of the three south piers (r07), and the narrow blind windows of the downstream face.
import { ShapeGeometry, ExtrudeGeometry, Shape, Mesh, Group, MeshStandardMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PIER_LEDGE, PAVILION_SPAN, ARCH_RISE, archPts, shapeOf, ni, mirror, mergeAll } from './kit.js';
import { shared } from './context.js';
export const meta = {
  id: 'si-o-se-pol/windows', name: { fa: 'پنجره‌های پایه‌ها', en: 'Windows in the piers' }, kind: 'building-part', place: 'si-o-se-pol', made: 'code',
  size: { w: 162.4, d: 14, h: 2.6 }, sources: ['places/si-o-se-pol/NOTES.md#in-the-scene'], budget: { tris: 3000 },
};
export function grilleWindows(list, U) {
  const S = 128, c = document.createElement('canvas'); c.width = S; c.height = S * 2; const g = c.getContext('2d');
  g.fillStyle = '#17130f'; g.fillRect(0, 0, S, S * 2);
  g.strokeStyle = '#d6d0c2'; g.lineWidth = 7; g.strokeRect(4, 4, S - 8, S * 2 - 8);
  g.lineWidth = 3.5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * S / 4, 0); g.lineTo(i * S / 4, S * 2); g.stroke(); }
  for (let j = 1; j < 8; j++) { g.beginPath(); g.moveTo(0, j * S / 4); g.lineTo(S, j * S / 4); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  const geos = [], frames = [];
  for (const w of list) {
    const x0 = w.x - w.w / 2, x1 = w.x + w.w / 2, spring = w.y + w.h - ARCH_RISE * w.w;
    const p = new ShapeGeometry(shapeOf(archPts(x0, x1, w.y, spring, 10)));
    const pos = p.attributes.position, uv = p.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w.w, (pos.getY(i) - w.y) / w.h);
    p.translate(0, 0, 0.012); geos.push(p);
    const fs = shapeOf(archPts(x0 - 0.16, x1 + 0.16, w.y - 0.16, spring, 10)); fs.holes.push(shapeOf(archPts(x0, x1, w.y, spring, 10), new Shape()));
    const fg = new ExtrudeGeometry(fs, { depth: 0.06, bevelEnabled: false, curveSegments: 1 }); frames.push(ni(fg));
  }
  const m = new MeshStandardMaterial({ map: t, roughness: 0.8, metalness: 0 });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uLamp: U.uLamp }); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.6, 0.3) * uLamp * 0.6;'); };
  return { glass: new Mesh(mergeGeometries(geos), m), reveal: mergeGeometries(frames) };
}
export function build(ctx) {
  const S = shared(ctx), { piers, spans } = S.L, list = piers.filter((p) => p.landing).map((p) => ({ x: p.c, y: PIER_LEDGE + 0.15, w: 0.79, h: 1.32 }));
  const { glass, reveal } = grilleWindows(list, S.U), g = new Group();
  // the same windows look downstream (r47)
  const back = new Mesh(mirror(glass.geometry), glass.material); g.add(glass, back);
  // narrow blind windows either side of the 18th span, downstream (r50): dark recesses with pointed heads
  const s = spans[PAVILION_SPAN], slots = [s.xa - 1.85, s.xb + 1.85].map((x) => { const h = new ShapeGeometry(shapeOf(archPts(x - 0.33, x + 0.33, PIER_LEDGE + 0.3, 2.75, 8))); h.translate(0, 0, 0.012); return ni(h); });
  g.add(new Mesh(mirror(mergeGeometries(slots)), new MeshStandardMaterial({ color: 0x3a2f24, roughness: 1 })));
  const m = new Mesh(mergeAll([reveal, mirror(reveal)]), S.masonry); m.castShadow = m.receiveShadow = true; g.add(m);
  return g;
}
