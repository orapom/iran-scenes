import * as T from 'three';
import * as S from '../../../../src/scenes/shapur-cave/statue.js';
import * as F from '../../../../src/scenes/shapur-cave/fragments.js';
window.go = async (era, eye, at, fov) => {
  document.body.innerHTML = '';
  const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.toneMapping = T.NeutralToneMapping; document.body.append(r.domElement);
  const s = new T.Scene(); s.background = new T.Color(0x3a332c); s.add(new T.HemisphereLight(0xdfe6ee, 0x6b5a48, 1.6)); const k = new T.DirectionalLight(0xfff3e0, 3.2); k.position.set(-4, 9, 9); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -5, right: 5, top: 8, bottom: -4, far: 30 }); k.shadow.normalBias = .02; s.add(k);
  const g = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ color: 0x7a6a58, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
  const c = new T.PerspectiveCamera(fov, innerWidth / innerHeight, .1, 100); c.position.set(...eye); c.lookAt(...at);
  const ctx = { era, renderer: r, scene: s, camera: c, warm: (o) => r.compileAsync(o, c, s) }; const a = S.build(ctx), b = era === 'today' ? F.build(ctx) : null; s.add(a); if (b) s.add(b);
  await a.userData.ready; if (b) await b.userData.ready; s.updateMatrixWorld(true); r.render(s, c); r.render(s, c);
  const z = new T.Box3().setFromObject(a).getSize(new T.Vector3()); return { tris: r.info.render.triangles, size: z.toArray().map((v) => +v.toFixed(2)) };
};
