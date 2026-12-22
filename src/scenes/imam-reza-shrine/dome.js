// The gold dome over the tomb chamber (c2, itto day): the tall gilded drum with its four big cartouches, the
// inscription girdle at the dome's foot (only its known opening words, texts.js), the onion-shaped bulb clad in gilded
// plates (about 17.6 m across, its point 35 m up), the gilded ledges, the finial with its lamp (a star by night), the
// flagpole with its dark flag stirring in the wind, and the plain mass of the drum's base on the roofs.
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
  id: 'imam-reza-shrine/dome', name: { fa: 'گنبد طلا', en: 'Gold dome' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 18.6, d: 18.6, h: 33.7 },
  sources: ['places/imam-reza-shrine/NOTES.md#dome-and-lantern', 'reference photos c2, itto day (SOURCES.md)'],
  budget: { tris: 60000 },
};

export function build(ctx) {
  const { U, env, goldTex } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  const plates = goldMaterial(U, goldTex, env, { key: 'gold-dome-even', even: 0.72, color: 0xe4c286, rough: 0.17, white: 0.6, flood: 1.45, floodY: new Vector3(22, 14, 0.85), env: 1.35, upMin: 0.3 });
  plates.normalScale.set(0.05, 0.05);   // the plates sit almost flush: broad calm highlights from the courtyard (c2)
  {
    const { x, z, r } = DOME;
    // Proportions from c2 (the dome over the drum, in drum diameters D = 16.6 m): the bulb 0.41 D tall as seen from below (10 m, the low view foreshortens it), its sides near
    // upright for its lower third and swelling ~2% past the drum, then a broad shoulder and a short point; under it a
    // gilded ledge, the inscription girdle (0.19 D) on the top of the drum, and the tall gilded drum with four big
    // gilded cartouches just under the girdle. The bulb's point stands at 35 m.
    const YB = 25.0, YG = 22.4;               // the bulb's foot; the girdle's foot (= the drum's painted top)
    const drumH = YG - 12.0;
    const camAng = Math.atan2(-2.8 - x, 57 - z);
    const dp = paintDrum(2 * Math.PI * r, drumH, 'drum', { front: (1 - camAng / (2 * Math.PI)) * 2 * Math.PI * r });
    const dmat = bandMaterial(U, dp, env, 'gold-drum', new Vector3(12, 14, 0.7));
    dmat.roughness = 0.13;
    const drum = new CylinderGeometry(r, r, drumH, 96, 1, true); drum.translate(0, 12 + drumH / 2, 0);
    { const uv = drum.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
    const dm = new Mesh(drum, dmat); dm.position.set(x, 0, z); dm.castShadow = true; G.add(dm);
    // the bulb, measured off c2 (radius, height above its foot)
    // (round 7) re-measured on c2 (x230-610): with R the widest radius, r/R = 1.0 at 0.15 of the bulb's height, 0.98
    // at 0.42, 0.92 at 0.6, 0.75 at 0.79, 0.49 at 0.93, then a short point: fuller shoulders than a hemisphere
    // (round 8) c7, taken from far off, and c14: the crown runs up in two near-straight slopes to a clear point; from
    // close by (c2) that point hides behind the shoulder and the dome looks rounder than it is
    const RW = r + 0.2, prof = [[r + 0.05, YB], [r + 0.18, YB + 0.5], [RW, YB + 1.5], [r + 0.18, YB + 3.0], [RW * 0.98, YB + 4.2], [RW * 0.955, YB + 5.1], [RW * 0.92, YB + 6.0],
      [RW * 0.855, YB + 6.9], [RW * 0.74, YB + 7.7], [RW * 0.6, YB + 8.4], [RW * 0.45, YB + 9.0], [RW * 0.3, YB + 9.55], [RW * 0.155, YB + 10.03], [RW * 0.065, YB + 10.3], [0.2, YB + 10.4], [0, YB + 10.45]];
    const dome = new Mesh(lathe(prof, 128), plates); dome.position.set(x, 0, z); dome.castShadow = true; G.add(dome);
    // the inscription girdle on the drum's top, a plain upright band
    const circB = 2 * Math.PI * (r + 0.04);
    const uFront = (((camAng - Math.PI) / (2 * Math.PI)) % 1 + 1) % 1;
    const bp = paintDrum(circB, YB - YG, 'band', { text: DOME_OPENING, front: uFront * circB, textW: 16 });
    const bmat = bandMaterial(U, bp, env, 'gold-band', new Vector3(14, 22, 0.7), 2.2);
    const bg = new CylinderGeometry(r + 0.04, r + 0.04, YB - YG, 128, 1, true); bg.translate(0, (YB + YG) / 2, 0);
    const band = new Mesh(bg, bmat); band.position.set(x, 0, z); band.rotation.y = Math.PI; G.add(band);
    // the gilded ledges: a rounded lip at the bulb's foot, a thin fillet under the girdle; and the finial
    const fin = [];
    fin.push(lathe([[r + 0.04, YB - 0.12], [r + 0.3, YB - 0.05], [r + 0.34, YB + 0.08], [r + 0.12, YB + 0.18]], 128).toNonIndexed());
    fin.push(lathe([[r + 0.04, YG - 0.1], [r + 0.16, YG - 0.04], [r + 0.16, YG + 0.04], [r + 0.04, YG + 0.1]], 128).toNonIndexed());
    const F0 = YB + 10.1 - 35.75, FT = 40.8;   // FT: the finial's tip before F0
    const fl = lathe([[0.5, 35.75], [0.55, 36.0], [0.3, 36.3], [0.18, 36.5], [0.42, 36.85], [0.42, 37.1], [0.15, 37.45], [0.3, 37.7], [0.3, 37.95], [0.08, 38.2], [0.05, 38.7], [0, 38.9]].map(([a, b]) => [a, 35.75 + (b - 35.75) * 1.6 + F0]), 24)   /* c7: the stacked finial stands about a third of the drum's width */;
    fin.push(fl.toNonIndexed());
    const fm = new Mesh(mergeGeometries(fin), goldMaterial(U, null, env, { key: 'gold-fin', rough: 0.14, flood: 1.3, floodY: new Vector3(20, 18, 0.5) })); fm.position.set(x, 0, z); G.add(fm);
    G.userData.finTop = new Vector3(x, FT + F0, z);
    // the flagpole and its flag (dark, plain), stirring a little in the wind
    const pole = new Mesh(new CylinderGeometry(0.06, 0.08, 6.5, 6), new MeshStandardMaterial({ color: 0x6d6a62, roughness: 0.5, metalness: 0.6 }));
    pole.position.set(x + 0.15, FT - 0.3 + F0 + 3.2, z); G.add(pole);
    const flagG = new PlaneGeometry(2.6, 1.6, 14, 6); flagG.translate(1.3, 0, 0);
    const flag = new Mesh(flagG, new MeshStandardMaterial({ color: 0x18181a, roughness: 0.9, side: DoubleSide }));
    flag.position.set(x + 0.2, FT + 5.1 + F0, z); flag.rotation.y = -0.5; G.add(flag);
    G.userData.flag = flag; G.userData.flagBase = Float32Array.from(flagG.attributes.position.array);
    // the drum's base: a plain mass on the roofs
    const base = new Mesh(mergeGeometries([box(x - r - 1, x + r + 1, 10.5, 12.0, z - r - 1, z - r + 0.4), box(x - r - 1, x + r + 1, 10.5, 12.0, z + r - 0.4, z + r + 1), box(x - r - 1, x - r + 0.4, 10.5, 12.0, z - r + 0.4, z + r - 0.4), box(x + r - 0.4, x + r + 1, 10.5, 12.0, z - r + 0.4, z + r - 0.4)]), new MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.85 })); G.add(base);
    // the lamp on the finial: a bright star by night (c5)
    const fs = new Sprite(new SpriteMaterial({ map: U.glowTex, color: 0xffe6b0, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    fs.position.copy(G.userData.finTop).y -= 1.4; fs.scale.set(2.4, 2.4, 1); G.add(fs); G.userData.finStar = fs;
  }
  G.userData.update = (t) => {
    const f = G.userData.flag, b = G.userData.flagBase, p = f.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x0 = b[i * 3], y0 = b[i * 3 + 1], k = x0 / 2.6; p.setZ(i, Math.sin(x0 * 2.2 - t * 3.1) * 0.22 * k + Math.sin(y0 * 3 + t * 2.3) * 0.05 * k); p.setY(i, y0 - k * k * 0.25); }
    p.needsUpdate = true; f.geometry.computeVertexNormals();
  };
  G.userData.applyColors = nightHook(ctx, G, (k) => { G.userData.finStar.material.opacity = k; });
  return G;
}
