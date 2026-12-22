// The square's lantern posts: a black iron pole on a stepped foot, two curved arms, and on each a tapering glazed lantern under a pointed cap
// (051, 003: about 3.7 m, twice a man's height). At night the glass glows, with a soft halo and a faint pool on the paving; no real lights.
import { AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Points, PointsMaterial, SphereGeometry, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'arg-karim-khan/lantern-post', name: { fa: 'چراغ دوشاخهٔ میدان', en: 'Twin lantern post' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 1.1, d: .34, h: 3.75 },
  sources: ['pass 2 photos 051 (close), 003, 021 (height beside people, places)'], budget: { tris: 1100 },
};
const H = 3.05, ARM = .38, LAMP = 3.12;
function soft() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [t, a] of [[0, 1], [.2, .42], [.5, .1], [1, 0]]) r.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}
export function build(ctx, places = [{ x: 0, z: 0, along: 'x' }]) {
  const iron = [], glass = [], pools = [], heads = [], root = new Group(); root.name = 'Lantern posts';
  const one = () => {
    const I = [new CylinderGeometry(.13, .15, .12, 8).translate(0, .06, 0), new CylinderGeometry(.085, .115, .42, 8).translate(0, .33, 0), new CylinderGeometry(.095, .095, .05, 8).translate(0, .56, 0), new CylinderGeometry(.042, .06, H - .55, 8).translate(0, .55 + (H - .55) / 2, 0), new CylinderGeometry(.06, .06, .05, 8).translate(0, H - .32, 0), new SphereGeometry(.055, 8, 6).translate(0, H + .02, 0)], G = [];
    for (const s of [-1, 1]) {
      // an S-shaped arm: a quarter ring out from the pole, and a stub up under the lantern
      for (const [R, y] of [[ARM, H - .02], [ARM * .62, H - .02]]) I.push(new TorusGeometry(R, .014, 5, 9, Math.PI / 2).rotateZ(s > 0 ? -Math.PI / 2 : Math.PI).translate(0, y, 0));
      const x = s * ARM, y = LAMP - .1;
      I.push(new CylinderGeometry(.03, .018, .1, 6).translate(x, y + .03, 0), new CylinderGeometry(.075, .045, .05, 4, 1).rotateY(Math.PI / 4).translate(x, y + .1, 0));
      G.push(new CylinderGeometry(.158, .075, .32, 4, 1, true).rotateY(Math.PI / 4).translate(x, y + .285, 0));
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, b = new BoxGeometry(.016, .33, .016).rotateZ(-.25).translate(.119, 0, 0).rotateY(a); I.push(b.translate(x, y + .285, 0)); }
      I.push(new CylinderGeometry(.185, .185, .025, 4).rotateY(Math.PI / 4).translate(x, y + .455, 0), new CylinderGeometry(.045, .18, .15, 4).rotateY(Math.PI / 4).translate(x, y + .54, 0), new CylinderGeometry(.03, .045, .04, 6).translate(x, y + .63, 0), new SphereGeometry(.024, 6, 5).translate(x, y + .67, 0));
    }
    return [mergeGeometries(I), mergeGeometries(G)];
  }, [I, G] = one();
  for (const { x, z, along } of places) {
    const t = along === 'z' ? Math.PI / 2 : 0; iron.push(I.clone().rotateY(t).translate(x, 0, z)); glass.push(G.clone().rotateY(t).translate(x, 0, z)); pools.push(new PlaneGeometry(9, 9).rotateX(-Math.PI / 2).translate(x, .02, z));
    for (const s of [-1, 1]) heads.push(x + (t ? 0 : s * ARM), LAMP + .18, z + (t ? s * ARM : 0));
  }
  const metal = new MeshStandardMaterial({ color: 0x1b1c1d, roughness: .5, metalness: .35 }), pane = new MeshStandardMaterial({ color: 0xcfc8b4, roughness: .3, emissive: 0xffc57a, emissiveIntensity: 0, transparent: true, opacity: .82, side: 2 }), map = soft();
  const poles = new Mesh(mergeGeometries(iron), metal), panes = new Mesh(mergeGeometries(glass), pane); poles.name = 'Lantern poles'; panes.name = 'Lantern glass'; poles.castShadow = true;
  const halo = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(heads, 3)), new PointsMaterial({ map, color: 0xffbe72, size: 1.5, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  const pool = new Mesh(mergeGeometries(pools), new MeshBasicMaterial({ map, color: 0xffa85a, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); halo.name = 'Lantern halos'; pool.name = 'Lantern pools'; halo.visible = pool.visible = false;
  root.add(poles, panes, halo, pool); for (const o of [halo, pool]) o.userData.noCollide = true;
  root.userData.posts = places.map(({ x, z }) => [x, z, .17]);
  root.userData.applyColors = (col, n) => { pane.emissiveIntensity = 2.2 * n; halo.visible = pool.visible = n > .02; halo.material.opacity = .85 * n; pool.material.opacity = .42 * n; };
  return root;
}
