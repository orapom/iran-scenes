// The green letters on the frame over a gate, only where the text is read beyond doubt on photographs (sources in NOTES.md): Bab al-Shuhada
// (p02, p04, ho135), Bab al-Karama (ho115, ho116), Bab al-Imam al-Hasan (ab79, p01, p03). Dark green by day, lit at night. The other frames stay empty.
import { CanvasTexture, Color, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, DoubleSide } from 'three';
import { onNight } from './night.js';

export const meta = {
  id: 'bayn-al-haramayn/gate-sign', name: { fa: 'نوشتهٔ سبز بالای دروازه', en: 'Green letters over a gate' },
  kind: 'inscription', place: 'bayn-al-haramayn', made: 'code', size: { w: 10, d: 0.1, h: 1.8 }, sources: ['NOTES.md#gates', 'refs p02, p04, ho135, ho115, ab79, p01'], budget: { tris: 2, textures: 1 },
};
export const TEXT = {
  'bab-al-shuhada': 'السلام عليك يا أبا الشهداء', 'bab-al-karama': 'السلام عليك يابن زمزم والصفا', 'bab-al-hasan': 'السلام عليك يابن أمير المؤمنين',
};
const SMALL = { 'bab-al-shuhada': 'باب الشهداء' };      // the gate's own name in small red letters under the line, at its right end (p04, ho135)
function small(text, w) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 96px "Noto Naskh Arabic", "Geeza Pro", "Traditional Arabic", "Times New Roman", serif'; x.fillStyle = '#fff'; x.fillText(text, 256, 62, 490);
  const m = new MeshStandardMaterial({ color: '#c42026', alphaMap: new CanvasTexture(c), transparent: true, alphaTest: 0.35, emissive: '#ff2a2a', emissiveIntensity: 0, side: DoubleSide }), q = new Mesh(new PlaneGeometry(1.5, 0.36), m); onNight('sign-small', (k) => { m.emissiveIntensity = 1.3 * k; }); q.position.set(w / 2 - 0.85, -0.6, 0.02); q.userData.noCollide = true; return q;
}
export function gateSign(id, w, h) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * h / w); const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const font = (s) => `bold ${s}px "Noto Naskh Arabic", "Geeza Pro", "Traditional Arabic", "Times New Roman", serif`; const s = c.height * 0.8; x.font = font(s); const ms = x.measureText(TEXT[id]), kx = c.width * 0.95 / ms.width, ky = c.height * 0.84 / (ms.actualBoundingBoxAscent + ms.actualBoundingBoxDescent); x.translate(c.width / 2, c.height * 0.5 + (ms.actualBoundingBoxAscent - ms.actualBoundingBoxDescent) * ky / 2); x.scale(kx, Math.min(ky, kx * 1.6));      // the letters fill the frame, tall as on the photographs
  x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff'; x.lineWidth = s * 0.025; x.fillText(TEXT[id], 0, 0); x.strokeText(TEXT[id], 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const m = new MeshStandardMaterial({ color: '#0f8a58', alphaMap: t, transparent: true, alphaTest: 0.35, emissive: new Color('#35ff9a'), emissiveIntensity: 0, roughness: 0.5, side: DoubleSide }); onNight('sign-' + id, (k) => { m.emissiveIntensity = 1.5 * k; });
  const q = new Mesh(new PlaneGeometry(w, h), m); q.name = `sign-${id}`; q.userData.noCollide = true; if (SMALL[id]) q.add(small(SMALL[id], w)); return q;
}
export function build() { return gateSign('bab-al-shuhada', 10, 1.8); }
