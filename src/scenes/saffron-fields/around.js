// The neighbouring plots, tracks and pond where the site map has them, painted as plain land colour into one picture that
// the land takes its tone from (about 0.8 m a pixel). What grows on them is only as much as the satellite image tells.
import { CanvasTexture, LinearMipmapLinearFilter, NoColorSpace } from 'three';
import { ptsToScene } from '../../lib/sitemap/geo.js';
import { sitemap } from './sitemap.js';
import { NE } from './plan.js';

export const meta = {
  id: 'saffron-fields/around', name: { fa: 'زمین‌های اطراف', en: 'Neighbouring land' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 1200, d: 1200, h: 0 }, sources: ['SOURCES.md'], budget: { tris: 0, textures: 1 },
};
export const AREA = { x: 0, z: -100, size: 1200 };
const TONE = { 'strip-n1': [0.20, 0.205, 0.085], 'strip-n2': [0.43, 0.335, 0.205], 'strip-n3': [0.29, 0.20, 0.125], 'strip-s1': [0.36, 0.27, 0.165], 'strip-s2': [0.29, 0.20, 0.125], 'strip-e1': [0.43, 0.335, 0.205], 'green-s': [0.17, 0.19, 0.075], orchard: [0.31, 0.25, 0.14], pond: [0.10, 0.14, 0.13] };
export const EARTH = [0.40, 0.30, 0.19];
export const outline = (id) => { const a = sitemap.areas.find((q) => q.id === id); return ptsToScene(sitemap, a, a.poly); };
// which mapped plot a point lies in
const rings = {}; const inRing = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const areaAt = (x, z) => Object.keys(TONE).find((id) => inRing(rings[id] ??= outline(id), x, z)) || null;
export function aroundTexture(px = 1536) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), k = px / AREA.size;
  const css = (t) => `rgb(${t.map((v) => Math.round(255 * Math.sqrt(v))).join(',')})`;   // square roots: finer steps in the dark tones
  g.fillStyle = css(EARTH); g.fillRect(0, 0, px, px); g.translate(px / 2, px / 2); g.scale(k, k); g.translate(-AREA.x, -AREA.z); g.lineJoin = g.lineCap = 'round';
  const path = (p, close) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); if (close) g.closePath(); };
  for (const [id, t] of Object.entries(TONE)) { path(outline(id), true); g.fillStyle = css(t); g.fill(); g.lineWidth = 1.2; g.strokeStyle = css(id === 'pond' ? [0.5, 0.42, 0.32] : [0.44, 0.33, 0.215]); g.stroke(); }
  for (const p of sitemap.paths) {
    const pts = p.id === 'track-ne' ? NE : ptsToScene(sitemap, p, p.line); path(pts); g.lineWidth = p.id === 'rail' ? 6 : 5; g.strokeStyle = css(p.id === 'rail' ? [0.27, 0.23, 0.19] : [0.44, 0.34, 0.215]); g.stroke();
    if (p.id === 'rail') continue; g.lineWidth = 2.6; g.strokeStyle = css([0.56, 0.44, 0.305]); g.stroke(); g.lineWidth = 0.8; g.strokeStyle = css([0.45, 0.35, 0.22]); g.stroke();
  }
  const t = new CanvasTexture(c); t.flipY = false; t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; return t;
}
