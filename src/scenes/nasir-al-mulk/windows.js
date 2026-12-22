// The seven orosi windows of the west prayer hall (Nasir al-Mulk), each filling its pointed recess: a wooden frame of
// coloured glass, four door leaves, a transom and a head in three lights (./tex/window.js; r03, r05, r10, r14, r27, p02).
// Inside, the glass glows by day; outside, by day the wooden lattice and the glass read dark and deep (r14), by night
// the glass glows with the lamps behind it (r27, r28, r29). The middle bay's two inner leaves stand open (the way in).
import { Group, Mesh, PlaneGeometry, MeshBasicMaterial, MeshStandardMaterial, Color, AdditiveBlending, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from './light.js';
import { haloTexture } from './tex.js';
import { DESIGNS, designOf } from './tex/window.js';
import * as frame from './window-frame.js';
import { HALL, WIN, bayX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/orosi', name: { fa: 'ارسی‌های شیشه‌رنگی', en: 'Stained-glass orosi windows' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'code', size: { w: 3.06, d: 0.1, h: 4.3 }, sources: ['SOURCES.md r05 r10 r12 r14 r27 r28', 'NOTES.md#windows'],
  budget: { tris: 60, textures: 'glass atlas: look 7714x1548, light 3857x774' },
};

export function build(ctx = {}) {
  const U = ctx.U || lightUniforms(), W = U.windows, g = new Group(); g.name = 'orosi';
  const DOOR = 1.99, vD = DOOR / WIN.crown;
  // a pane of the window i (or the part of it from v0 to v1, u0 to u1), its uvs in the atlas
  const pane = (i, flip, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => {
    const geo = new PlaneGeometry(WIN.w * (u1 - u0), WIN.crown * (v1 - v0)), uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) { const u = u0 + uv.getX(k) * (u1 - u0); uv.setXY(k, ((flip ? 1 - u : u) + designOf(i)) / DESIGNS, v0 + uv.getY(k) * (v1 - v0)); }
    return geo.translate(WIN.w * ((u0 + u1) / 2 - 0.5), WIN.crown * (v0 + v1) / 2, 0);
  };
  // the middle bay: the lower leaves are left out of the fixed glass and stand open, swung into the hall
  const panes = (flip) => bayX.map((x, i) => (i === 3 ? pane(i, flip, 0, 1, vD, 1) : pane(i, flip)));
  // inside: the glass as seen from the hall, glowing by day
  const inMat = new MeshBasicMaterial({ map: W.look, alphaTest: 0.5, toneMapped: true, color: new Color(1, 1, 1), side: DoubleSide });
  // the glass glows (the colour x3.4 by day), the wooden frames stay dark brown against it (r05, r10): where the
  // `light` picture is black (wood) the brightness is cut to a quarter
  const blow = { value: 1 };
  inMat.onBeforeCompile = (sh) => {
    sh.uniforms.tLight = { value: W.light }; sh.uniforms.uBlow = blow;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tLight; uniform float uBlow;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 lt = texture2D(tLight, vMapUv).rgb; diffuseColor.rgb *= mix(0.13, 1.0, smoothstep(0.02, 0.12, max(lt.r, max(lt.g, lt.b)))) * (1.0 + 1.5 * uBlow * smoothstep(0.25, 0.75, min(lt.r, min(lt.g, lt.b)))); }`);   // the clear panes all but white out (r07, r12)
  };
  inMat.customProgramCacheKey = () => 'nasir-orosi-in';
  const inside = new Mesh(mergeGeometries(panes(false).map((p, i) => p.translate(bayX[i], 0, -WIN.y + 0.01))), inMat);
  inside.name = 'orosi-inside';
  // outside: the same frames seen from the courtyard, lit by the sun; their glass glows at night
  const outMat = glassPatch(new MeshStandardMaterial({ map: W.look, emissiveMap: W.light, emissive: new Color(0, 0, 0), alphaTest: 0.5, roughness: 0.55, color: new Color(1, 1, 1) }), U, { key: 'orosi-out2', out: true, uniforms: { tLightO: { value: W.light } }, decl: 'uniform sampler2D tLightO;',
    map: `vec4 lk = texture2D(map, vMapUv); vec3 lo = texture2D(tLightO, vMapUv).rgb; float gl = smoothstep(0.05, 0.3, max(lo.r, max(lo.g, lo.b)));
      vec3 wood = vec3(0.50, 0.19, 0.055) * (0.55 + 3.2 * dot(lk.rgb, vec3(0.4, 0.4, 0.2)) * (1.0 - gl) + 0.25 * gl);
      diffuseColor.rgb = diffuse * mix(wood, lo * 0.045 + 0.008, gl); diffuseColor.a = lk.a;` });
  const outside = new Mesh(mergeGeometries(panes(true).map((p, i) => p.rotateY(Math.PI).translate(bayX[i], 0, -WIN.y - 0.03))), outMat);
  outside.name = 'orosi-outside'; outside.receiveShadow = true;
  // the open leaves: each half of the doorway's glass on its hinge at the jamb, turned 70° into the hall
  const lv = [0, 1].map((h) => { const s = h ? 1 : -1, p = pane(3, false, h * 0.5, h * 0.5 + 0.5, 0, vD);
    p.translate(-s * WIN.w / 2, 0, 0).rotateY(s * 1.22).translate(bayX[3] + s * WIN.w / 2, 0, -WIN.y + 0.02); return p; });
  const leaves = new Mesh(mergeGeometries(lv), inMat); leaves.name = 'orosi-open-leaves';
  // the six shut doorways, for walking only (invisible); the glass planes themselves are not solids
  const shut = new Mesh(mergeGeometries(bayX.filter((_, i) => i !== 3).map((x) => new PlaneGeometry(WIN.w, DOOR).translate(x, DOOR / 2, -WIN.y - 0.01))), new MeshBasicMaterial({ visible: false }));
  shut.name = 'orosi-shut';
  inside.userData.noCollide = outside.userData.noCollide = leaves.userData.noCollide = true;
  // the glare round each window (inside, by day): a soft arch-shaped glow, added over the recess and the piers
  const haloMat = new MeshBasicMaterial({ map: haloTexture(), color: new Color('#ffe9d0'), transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: true });
  const halo = new Mesh(mergeGeometries(bayX.map((x) => new PlaneGeometry(4.6, 6).translate(x, 2.15, -HALL.WALL_Y + 0.04))), haloMat);
  halo.renderOrder = 2; halo.name = 'orosi-glare'; halo.userData.noCollide = true;
  g.add(inside, outside, shut, leaves, halo, frame.build(ctx));
  g.userData = { blow, inMat, outMat, haloMat, halo };
  return g;
}
