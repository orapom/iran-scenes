// A tiled panel standing on its own, for the part viewer: a slab with the painted sheet on its front and bare brick-coloured edges.
import { Group, Mesh, BoxGeometry, PlaneGeometry, MeshStandardMaterial } from 'three';
export function tilePanel(P, mat) {
  const G = new Group(), b = new Mesh(new BoxGeometry(P.w + 0.04, P.h, 0.05), new MeshStandardMaterial({ color: '#a98560', roughness: 0.9 })), f = new Mesh(new PlaneGeometry(P.w, P.h), mat);
  b.position.set(0, P.h / 2, 0); f.position.set(0, P.h / 2, 0.034); b.castShadow = true; f.receiveShadow = true; G.add(b, f); if (mat.userData.applyColors) G.userData.applyColors = mat.userData.applyColors; return G;
}
