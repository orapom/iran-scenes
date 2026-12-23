// The hands' own examples stand on a slab, for the part viewer.
import { BoxGeometry, CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { shrineShared } from '../shrine/context.js';
import { tilePainter, tileMaterial } from '../shrine/tiles.js';
import { haftRang } from '../shrine/haft-rang.js';
import * as D from './demo/lines.js';
import { bandSheet } from './ink.js';
import { letters } from './relief.js';
export { D };
export function sheetTexture(c, aniso = 8) { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return t; }
// thin scrolls behind the letters, quieter than they are: one call for bandSheet's `scrolls`
export const vine = (pal, o = {}) => (g, x, y, w, h, px) => { const P = tilePainter({ W: Math.round(w), H: Math.round(h), w: w / px, h: h / px, seed: o.seed ?? 3 }); haftRang(P, P.rect(0, 0, w / px, h / px), { pal, sym: null, pitch: o.pitch ?? 0.2, islimi: false, grid: false }); g.drawImage(P.cv, x, y); };
export function paintedBand(ctx, T, id, o, y = 1.1) {
  const s = bandSheet(T, id, o), S = shrineShared(ctx), m = tileMaterial(S, sheetTexture(s.canvas, ctx.renderer?.capabilities?.getMaxAnisotropy?.() ?? 8), null, { rough: 0.16, env: 0.8, glaze: o.joint ? null : { w: s.w, h: s.h, tile: 0.2 } });
  return onSlab(new Mesh(new PlaneGeometry(s.w, s.h), m), s.w, s.h, y);
}
export function raisedBand(T, id, mat, back, o = {}, y = 1.1) { const l = T.LINES[id], g = letters(T, id, o); g.translate(-l.w / 2, -l.h / 2, 0); return onSlab(new Mesh(g, mat), l.w + 0.24, l.h + 0.2, y, back); }
function onSlab(f, w, h, y, back) { const G = new Group(), b = new Mesh(new BoxGeometry(w + 0.04, h + 0.04, 0.06), back ?? new MeshStandardMaterial({ color: '#a98560', roughness: 0.9 })); b.position.set(0, y + h / 2, 0); f.position.set(0, y + h / 2, 0.0315); b.castShadow = b.receiveShadow = f.castShadow = f.receiveShadow = true; G.add(b, f); if (f.material.userData.applyColors) G.userData.applyColors = f.material.userData.applyColors; return G; }
