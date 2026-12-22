// The gold minaret standing on the iwan block: a gilded shaft, one blue-grey inscription ring, the stalactite corbel
// in two tiers of pendants under the balcony, the twelve-sided gilded parapet, the open gallery round a core of blue lattice (lit
// white by night), the flared brim, the upper shaft with its cap and the finial of six stacked balls; strings of lamps
// hang from the finial to the brim and from the brim down to the roof.
import {
  LatheGeometry, Vector2, Vector3, Mesh, Group, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace,
  LinearMipmapLinearFilter, CylinderGeometry, SphereGeometry, PlaneGeometry, DoubleSide, InstancedMesh, Object3D,
  BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, Color, Sprite, SpriteMaterial, AdditiveBlending, RepeatWrapping,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { goldMaterial } from './gold.js';
import { box } from './arcade.js';
import { painter, rectPts, archPts } from './paint.js';
import { DOME, MINARET, lathe, tex, paintDrum, bandMaterial } from './domes.js';
import { DOME_OPENING } from './texts.js';
import { shared, nightHook } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/minaret', name: { fa: 'منارهٔ طلا', en: 'Gold minaret' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 7.1, d: 7.1, h: 30.8 },
  sources: ['places/imam-reza-shrine/NOTES.md#minaret-behind-the-gold-iwan', 'reference photos c2, c7, molon_21 (SOURCES.md)'],
  budget: { tris: 60000 },
};

export function build(ctx) {
  const { U, env, goldTex } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  // (round 7) measured part by part on c2 (x700-920), c7 and molon_21, in shaft diameters D = 3.9 m:
  //   shaft course gilded plates up from the iwan roof; ONE blue-grey ring 0.42 D tall whose top is 0.12 D under the
  //   corbel; the corbel 0.67 D tall in two tiers of hanging muqarnas pendants (16 + 16, the upper tier offset by
  //   half a cell) with dark gaps between them, flaring to 1.58 D; a solid twelve-sided gilded parapet 0.39 D with a
  //   framed panel and a small dark slot on each face; the gallery 0.39 D: slim gilded posts at the twelve corners
  //   and blue glazed lattice between (lit white by night, molon_21); a flared brim 1.8 D across turned up at its
  //   lip; the upper shaft 1.3 D tall tapering from 0.67 D to 0.52 D with a collar and a low round cap; and the
  //   finial of six stacked balls ~1 D tall. Lamp strings from the finial to the brim and from the brim to the roof.
  {
    const { x, z } = MINARET;
    const D = 3.9, r0 = D / 2, yb = 28.8, rc = 1.58 * D / 2;
    const yP = yb + 0.67 * D, yG = yP + 0.39 * D, yR = yG + 0.39 * D, yS = yR + 0.5, ru0 = 0.67 * D / 2, ru1 = 0.52 * D / 2, yC = yS + 1.3 * D;
    const parts = [];
    parts.push(lathe([[r0 + 0.05, 14.0], [r0, 27.2], [r0, yb + 0.02]], 48).toNonIndexed());
    // the corbel: a concave soffit, and in front of it two tiers of pendants (a block ending in a pyramid point)
    parts.push(lathe([[r0, yb], [r0 + 0.18, yb + 0.8], [r0 + 0.55, yb + 1.5], [rc - 0.45, yb + 2.2], [rc - 0.25, yP]], 64).toNonIndexed());
    const pendant = (ang, rIn, rOut, y0, y1, w) => {
      const tip = (y1 - y0) * 0.36, h = y1 - y0 - tip;
      const bx = new CylinderGeometry(w * 0.7071, w * 0.7071, h, 4, 1); bx.rotateY(Math.PI / 4); bx.scale(1, 1, (rOut - rIn) / w); bx.translate(0, y0 + tip + h / 2, 0);
      const cn = new CylinderGeometry(w * 0.7071, 0.02, tip, 4, 1); cn.rotateY(Math.PI / 4); cn.scale(1, 1, (rOut - rIn) / w); cn.translate(0, y0 + tip / 2, 0);
      const out = [];
      for (const g of [bx, cn]) { g.translate(0, 0, (rIn + rOut) / 2); g.rotateY(ang); out.push(g.toNonIndexed()); }
      return out;
    };
    const N = 16;
    for (let k = 0; k < N; k++) {
      const a = (k + 0.5) / N * Math.PI * 2;
      parts.push(...pendant(a, r0 - 0.05, r0 + 0.62, yb + 0.05, yb + 1.4, 2 * Math.PI * (r0 + 0.3) / N * 0.58));
      const a2 = k / N * Math.PI * 2;
      parts.push(...pendant(a2, r0 + 0.35, rc - 0.02, yb + 1.25, yP, 2 * Math.PI * (rc - 0.4) / N * 0.6));
    }
    const ledge = (r, y, h) => { const g = new CylinderGeometry(r, r, h, 48, 1); g.translate(0, y, 0); return g.toNonIndexed(); };
    parts.push(ledge(r0 + 0.66, yb + 1.4, 0.07), ledge(rc + 0.06, yP + 0.05, 0.1));
    // gallery: twelve corner posts, a sill and the brim (flared, turned up at the lip), the roof onto the upper shaft
    for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2; const c = new CylinderGeometry(0.09, 0.09, yR - yG, 6); c.translate(Math.sin(t) * (rc - 0.06), (yG + yR) / 2, Math.cos(t) * (rc - 0.06)); parts.push(c.toNonIndexed()); }
    { const s = new CylinderGeometry(rc + 0.08, rc + 0.08, 0.12, 12); s.translate(0, yG + 0.06, 0); parts.push(s.toNonIndexed()); }
    parts.push(lathe([[rc - 0.1, yR], [rc + 0.22, yR + 0.1], [rc + 0.4, yR + 0.24], [rc + 0.45, yR + 0.36], [rc + 0.36, yR + 0.38], [rc + 0.05, yR + 0.34], [ru0 + 0.2, yS], [ru0, yS + 0.02]], 48).toNonIndexed());
    for (let k = 0; k < 72; k++) { const t = (k + 0.5) / 72 * Math.PI * 2, c = new CylinderGeometry(0.06, 0.02, 0.2, 4); c.translate(Math.sin(t) * (rc + 0.12), yR, Math.cos(t) * (rc + 0.12)); parts.push(c.toNonIndexed()); }   // the fringe of drops under the brim (c7)
    // the upper shaft, its collar and the low round cap
    parts.push(lathe([[ru0, yS], [ru0 * 0.97, yS + 2.0], [ru1, yC], [ru1 + 0.1, yC + 0.05], [ru1 + 0.1, yC + 0.2], [ru1, yC + 0.25],
      [ru1 * 0.98, yC + 0.4], [ru1 * 0.86, yC + 0.65], [ru1 * 0.6, yC + 0.88], [ru1 * 0.3, yC + 0.98], [0, yC + 1.0]], 48).toNonIndexed());
    // the finial: six stacked balls on thin necks, getting smaller, and a short spike
    const fy = yC + 0.95;
    { const fp = [[0.1, fy]]; let yy = fy; for (const [rb, hb] of [[0.36, 0.6], [0.32, 0.54], [0.29, 0.5], [0.26, 0.46], [0.22, 0.42], [0.19, 0.38]]) { for (let i = 1; i <= 6; i++) { const t = i / 6 * Math.PI; fp.push([0.07 + Math.sin(t) * rb, yy + (1 - Math.cos(t)) / 2 * hb]); } yy += hb; fp.push([0.06, yy + 0.07]); yy += 0.07; } fp.push([0.035, yy + 0.4], [0, yy + 0.48]); parts.push(lathe(fp, 20).toNonIndexed()); }
    const gm = new Mesh(mergeGeometries(parts), goldMaterial(U, goldTex, env, { key: 'gold-min', rough: 0.14, flood: 1.4, floodY: new Vector3(14, 30, 0.6), env: 1.3, upMin: 0.25 }));
    gm.position.set(x, 0, z); gm.castShadow = true; G.add(gm);
    // the one blue-grey ring under the corbel
    const ring2 = new CylinderGeometry(r0 + 0.03, r0 + 0.03, 0.42 * D, 48, 1, true); ring2.translate(0, yb - 0.12 * D - 0.21 * D, 0);
    const bandP = paintDrum(2 * Math.PI * (r0 + 0.03), 0.42 * D, 'band', { ground: '#6f7378' });
    const ib = new Mesh(ring2, bandMaterial(U, bandP, env, 'gold-minband', new Vector3(22, 24, 0.5))); ib.position.set(x, 0, z); G.add(ib);
    // the parapet: twelve gilded faces, each a framed panel with a sunk field and a small dark slot (c2)
    const lc = document.createElement('canvas'); lc.width = 128; lc.height = 96; const q = lc.getContext('2d');
    q.fillStyle = '#e9e2d0'; q.fillRect(0, 0, 128, 96);
    q.fillStyle = '#8a7350'; q.fillRect(4, 4, 120, 3); q.fillRect(4, 89, 120, 3); q.fillRect(4, 4, 3, 88); q.fillRect(121, 4, 3, 88);
    q.fillStyle = '#c7b48e'; q.fillRect(14, 16, 100, 64);
    q.fillStyle = '#fff6e0'; q.fillRect(14, 16, 100, 3); q.fillRect(14, 16, 3, 64);
    q.fillStyle = '#2a2218'; q.fillRect(44, 42, 40, 10);
    const ptx = new CanvasTexture(lc); ptx.colorSpace = SRGBColorSpace; ptx.wrapS = RepeatWrapping; ptx.repeat.set(12, 1); ptx.anisotropy = 8;
    const par = new CylinderGeometry(rc, rc, yG - yP, 12, 1, true); par.rotateY(Math.PI / 12); par.translate(0, (yP + yG) / 2, 0);
    const balM = goldMaterial(U, { map: ptx, normalMap: null }, env, { key: 'gold-bal', rough: 0.18, flood: 1.4, floodY: new Vector3(30, 6, 0.4), env: 1.2 });
    const balMesh = new Mesh(par, balM); balMesh.position.set(x, 0, z); G.add(balMesh);
    // the gallery is open between its posts (c1, c7: the sky shows through its sides): inside, the shaft goes on up behind
    // dark blue lattice, under a teal ceiling with radial ribs; lit white by night
    const gc = document.createElement('canvas'); gc.width = 128; gc.height = 128; const gq = gc.getContext('2d');
    gq.fillStyle = '#24465c'; gq.fillRect(0, 0, 128, 128);
    const gg = gq.createLinearGradient(0, 0, 0, 128); gg.addColorStop(0, 'rgba(110,160,190,0.35)'); gg.addColorStop(1, 'rgba(20,40,60,0.4)'); gq.fillStyle = gg; gq.fillRect(0, 0, 128, 128);
    gq.strokeStyle = '#d9b46a'; gq.lineWidth = 3; gq.beginPath(); for (let i = -128; i < 256; i += 32) { gq.moveTo(i, 0); gq.lineTo(i + 128, 128); gq.moveTo(i + 128, 0); gq.lineTo(i, 128); } gq.stroke();
    gq.lineWidth = 6; gq.strokeRect(0, 0, 128, 128);
    const gtx = new CanvasTexture(gc); gtx.colorSpace = SRGBColorSpace; gtx.wrapS = RepeatWrapping; gtx.repeat.set(12, 1); gtx.anisotropy = 8;
    const rk = ru0 + 0.12, yF = yP + 0.25, glass = new CylinderGeometry(rk, rk, yR + 0.3 - yF, 24, 1, true); glass.translate(0, (yF + yR + 0.3) / 2, 0);
    const cc = document.createElement('canvas'); cc.width = 32; cc.height = 4; const cq = cc.getContext('2d'); cq.fillStyle = '#3f7280'; cq.fillRect(0, 0, 32, 4); cq.fillStyle = '#1d3a48'; cq.fillRect(0, 0, 9, 4); cq.fillStyle = '#8fb3b4'; cq.fillRect(9, 0, 3, 4);
    const ctx2 = new CanvasTexture(cc); ctx2.colorSpace = SRGBColorSpace; ctx2.wrapS = RepeatWrapping; ctx2.repeat.set(48, 1); ctx2.anisotropy = 8;
    const ceilM = new MeshStandardMaterial({ map: ctx2, roughness: 0.6, side: DoubleSide, emissive: new Color(0xfff2d8), emissiveMap: ctx2, emissiveIntensity: 0 });
    const ceil = new Mesh(new CylinderGeometry(rk, rc - 0.02, 0.26, 48, 1, true).translate(0, yR + 0.15, 0), ceilM), deck = new Mesh(new CylinderGeometry(rc - 0.03, rc - 0.03, 0.06, 12).translate(0, yF, 0), ceilM);
    for (const o of [ceil, deck]) { o.position.set(x, 0, z); G.add(o); }
    const inM = new MeshStandardMaterial({ map: gtx, roughness: 0.15, metalness: 0.35, envMap: env.day, envMapIntensity: 0.9, emissive: new Color(0xfff2d8), emissiveMap: gtx, emissiveIntensity: 0 });
    const inMesh = new Mesh(glass, inM); inMesh.position.set(x, 0, z); G.add(inMesh);
    G.userData.balcony = inM; G.userData.ceiling = ceilM;
    // lamp strings: from the finial down to the brim's lip, and from the brim down the shaft to the iwan roof
    const pts = [], bulbs = [];
    const line = (a, b, sag, n, every) => { let prev = null; for (let k = 0; k <= n; k++) { const t = k / n, p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * sag; if (prev) pts.push(prev.x, prev.y, prev.z, p.x, p.y, p.z); if (k % every === 1) bulbs.push(p.clone()); prev = p; } };
    const rb = rc + 0.45;
    for (let k = 0; k < 16; k++) {
      const t = (k + 0.25) / 16 * Math.PI * 2, cx = Math.cos(t), cz = Math.sin(t);
      line(new Vector3(x, fy + 2.4, z), new Vector3(x + cx * rb, yR + 0.42, z + cz * rb), 0.1, 26, 2);
      line(new Vector3(x + cx * rb, yR + 0.3, z + cz * rb), new Vector3(x + cx * (r0 + 0.7), 21.6, z + cz * (r0 + 0.7)), 0.05, 34, 2);
    }
    const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(pts, 3));
    const lineM = new LineBasicMaterial({ color: 0x6a6458, transparent: true, opacity: 0.22 });
    G.add(new LineSegments(lg, lineM));
    const bulbM = new MeshBasicMaterial({ color: 0xfff1c8, toneMapped: false, transparent: true, opacity: 0 });
    const bi = new InstancedMesh(new SphereGeometry(0.075, 6, 4), bulbM, bulbs.length);
    const d = new Object3D(); bulbs.forEach((p, i) => { d.position.copy(p); d.updateMatrix(); bi.setMatrixAt(i, d.matrix); }); G.add(bi);
    G.userData.bulbs = bulbM; G.userData.lines = lineM;
    const star = new Sprite(new SpriteMaterial({ map: U.glowTex, color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    star.position.set(x, fy + 3.0, z); star.scale.set(2.6, 2.6, 1); G.add(star); G.userData.star = star;
  }
  G.userData.applyColors = nightHook(ctx, G, (k) => {
    G.userData.bulbs.opacity = k; G.userData.lines.opacity = 0.22 * (1 - k) + 0.12 * k;
    G.userData.balcony.emissiveIntensity = 1.6 * k; G.userData.ceiling.emissiveIntensity = 0.9 * k; G.userData.star.material.opacity = k;
  });
  return G;
}
