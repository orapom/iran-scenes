// The other domes seen over the west arcade: the broad, muted pinkish-grey dome just behind it with its small round
// lantern (itto day), and far behind the gold dome a glimpse of the great mosque's turquoise dome.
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
  id: 'imam-reza-shrine/far-domes', name: { fa: 'گنبدهای دوردست', en: 'Far domes' },
  kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 43.6, d: 102.6, h: 26.4 },
  sources: ['reference photos itto day, c2 (SOURCES.md)'],
  budget: { tris: 6000 },
};

export function build(ctx) {
  const { env } = shared(ctx);
  const G = new Group(); G.name = meta.id;
  {
    // far left (itto day, Codex): a broad, muted pinkish-grey dome just behind the west arcade, as wide as the gold one but
    // low, its cap showing over the parapet, with a small lantern box on its top
    const bro = new MeshStandardMaterial({ color: 0xbaa89e, roughness: 0.6, metalness: 0.0, emissive: new Color(0x000000) });
    const bp = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * Math.PI / 2; bp.push([Math.cos(t) * 8.6 + 0.001, 14.0 + Math.pow(Math.sin(t), 0.85) * 7.4]); }
    const bd = new Mesh(lathe([[8.6, 11.6], ...bp], 96), bro); bd.position.set(-47, 0, -27); bd.castShadow = true; G.add(bd);
    // (round 7) its top: a small round lantern with a low cap (itto day), not a box
    const lan = new Mesh(lathe([[0.95, 21.2], [0.95, 21.9], [1.1, 21.95], [1.05, 22.05], [0.6, 22.35], [0.15, 22.5], [0, 22.55]], 16), new MeshStandardMaterial({ color: 0xc9bfb4, roughness: 0.75 })); lan.position.set(-47, 0, -27); G.add(lan);
    G.userData.farDome = bro;
    // the small white dome in front of the gold drum

    // the turquoise dome far behind (the great mosque's), mostly hidden by the gold one
    const tp = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; tp.push([Math.cos(t) * 11 + 0.001, 27 + Math.sin(t) * 13 * (1 - 0.1 * t)]); }
    const tq = new Mesh(lathe([[11, 20], ...tp], 64), new MeshStandardMaterial({ color: 0x3fa7b3, roughness: 0.35, envMap: env.day, envMapIntensity: 0.6 })); tq.position.set(-23, 0, -110); G.add(tq);
  }
  G.userData.applyColors = nightHook(ctx, G, (k) => { G.userData.farDome.emissive.setRGB(0.07, 0.055, 0.05).multiplyScalar(k); });
  return G;
}
