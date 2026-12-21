// The low pale-grey cupola in front of the gold drum with the white octagonal lantern on it (c2, c5, c14): eight
// white piers with arched glazed windows (a mullion and a transom in each), a projecting cornice slab and a low cap;
// by night the windows glow warm from inside.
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
  id: 'imam-reza-shrine/lantern', name: { fa: 'گنبدچهٔ فانوس', en: 'Lantern cupola' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 9.2, d: 9.2, h: 5.9 },
  sources: ['places/imam-reza-shrine/NOTES.md#dome-and-lantern', 'reference photos c2, c5, c14 (SOURCES.md)'],
  budget: { tris: 8000 },
};

export function build(ctx) {
  const { U, env } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  {
    const { x, z } = DOME;
    // the low pale-grey cupola in front of the drum with the white octagonal lantern on it (c2 x 330-450, c5, c14):
    // measured against the drum in c2: cupola ~9 m across showing a low cap over the parapet, the lantern ~5 m across
    // and ~2.2 m tall, eight white piers with arched glazed windows (a mullion and a transom in each), a thin
    // projecting cornice slab and a low cap; it stands on the line from the camera to the drum's middle
    const LX = x + 3.6, LZ = z + 12.5;
    const wm = new MeshStandardMaterial({ color: 0xe2ded4, roughness: 0.62, emissive: new Color(0x1a1d22) });
    const cupM = new MeshStandardMaterial({ color: 0xbfc3c4, roughness: 0.45, metalness: 0.0, envMap: env.day, envMapIntensity: 0.55 });
    const wp = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; wp.push([Math.cos(t) * 4.6 + 0.001, 14.6 + Math.pow(Math.sin(t), 0.8) * 2.9]); }
    const wd = new Mesh(lathe(wp, 64), cupM); wd.position.set(LX, 0, LZ); wd.receiveShadow = true; G.add(wd);
    G.userData.cupola = cupM;
    const att = new Group();
    const KR = 2.45, K0 = 17.15, K1 = 19.15;
    const kParts = [];
    for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8 * Math.PI * 2; const c = new CylinderGeometry(0.2, 0.22, K1 - K0, 6); c.translate(Math.sin(t) * KR, (K0 + K1) / 2, Math.cos(t) * KR); kParts.push(c.toNonIndexed()); }
    const sill = new CylinderGeometry(KR + 0.12, KR + 0.22, 0.32, 8); sill.rotateY(Math.PI / 8); sill.translate(0, K0 - 0.16, 0); kParts.push(sill.toNonIndexed());
    const frieze = new CylinderGeometry(KR + 0.14, KR + 0.14, 0.32, 8); frieze.rotateY(Math.PI / 8); frieze.translate(0, K1 + 0.16, 0); kParts.push(frieze.toNonIndexed());
    const slab = new CylinderGeometry(KR + 0.62, KR + 0.5, 0.2, 8); slab.rotateY(Math.PI / 8); slab.translate(0, K1 + 0.42, 0); kParts.push(slab.toNonIndexed());
    const cap = new CylinderGeometry(0.45, KR * 0.9, 0.5, 8); cap.rotateY(Math.PI / 8); cap.translate(0, K1 + 0.77, 0); kParts.push(cap.toNonIndexed());
    const knob = new SphereGeometry(0.22, 8, 6); knob.translate(0, K1 + 1.1, 0); kParts.push(knob.toNonIndexed());
    const lm = new Mesh(mergeGeometries(kParts), wm); lm.castShadow = true; att.add(lm);
    const PW = 2 * KR * Math.tan(Math.PI / 8) * 0.86, PH = K1 - K0;
    const lp2 = painter(256, 320, PW, PH, 0, 88);
    lp2.fill(rectPts(0, PW, 0, PH), '#e8e5de', 0, 0.6, 0.6);
    lp2.fill(archPts(0.12, PW - 0.12, 0.12, PH * 0.62, 10, 0.08), '#232a36', 1, 0.12, 0.3);
    for (const xx of [PW * 0.5]) lp2.stroke([[xx, 0.12], [xx, PH - 0.2]], '#efece4', 0.07, 0.6, true);
    lp2.stroke([[0.12, PH * 0.5], [PW - 0.12, PH * 0.5]], '#efece4', 0.06, 0.6, true);
    lp2.stroke(archPts(0.12, PW - 0.12, 0.12, PH * 0.62, 10, 0.08), '#f2efe8', 0.08, 0.6);
    const lt = tex(lp2.ca, true);
    { const g = lp2.cd.getContext('2d'), im = g.getImageData(0, 0, lp2.cd.width, lp2.cd.height), d = im.data; for (let i = 0; i < d.length; i += 4) d[i + 1] = d[i + 2] = d[i]; g.putImageData(im, 0, 0); }
    const wmat = new MeshStandardMaterial({ map: lt, roughness: 0.25, emissive: new Color(0xffd9a0), emissiveMap: tex(lp2.cd, false), emissiveIntensity: 0, envMap: env.day, envMapIntensity: 0.7 });
    const ws = []; for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; const g = new PlaneGeometry(PW, PH); g.rotateY(t); g.translate(Math.sin(t) * KR * 0.93, (K0 + K1) / 2, Math.cos(t) * KR * 0.93); ws.push(g); }
    att.add(new Mesh(mergeGeometries(ws), wmat));
    att.position.set(LX, 0, LZ); G.add(att);
    G.userData.atticWin = wmat; G.userData.lanternBox = wm;
  }
  G.userData.applyColors = nightHook(ctx, G, (k) => {
    G.userData.atticWin.emissiveIntensity = 1.6 * k; G.userData.cupola.emissive.setRGB(0.1, 0.09, 0.08).multiplyScalar(k);
    G.userData.lanternBox.emissiveIntensity = 1 + 1.6 * k; G.userData.lanternBox.emissive.setRGB(0.06 + 0.45 * k, 0.07 + 0.35 * k, 0.08 + 0.2 * k);
  });
  return G;
}
