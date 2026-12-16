// The buoys that mark the wreck, as the 2008 photo from the water shows one: a squat pale float with a black
// four-legged lattice tower on it, a lantern and a topmark of two black balls (a mark for an isolated danger). They
// ride the swell, leaning with the slope of the waves. By night each lantern flashes white, two flashes every five
// seconds, and lays a broken path of light on the water towards the viewer.
import {
  Group, Mesh, CylinderGeometry, SphereGeometry, BoxGeometry, MeshStandardMaterial, MeshBasicMaterial, Sprite, SpriteMaterial,
  AdditiveBlending, Color, Vector3, Matrix4, Quaternion, Euler, InstancedMesh, Object3D, PlaneGeometry, ShaderMaterial, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { waveH } from './water.js';
import { glowTexture } from '../../tex.js';

function strut(a, b, r) {   // a thin cylinder from a to b
  const d = new Vector3().subVectors(b, a), L = d.length();
  const g = new CylinderGeometry(r, r, L, 6, 1, true);
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new Vector3(1, 1, 1)));
  return g;
}

// an open, ladder-like frame (as the 2008 photo shows it): four slim legs, a ring at each of three levels, diagonal
// bracing only in the lowest bay
function towerGeometry() {
  const parts = [], H = 4.0, rb = 0.62, rt = 0.34;
  const leg = (i, y) => { const r = rb + (rt - rb) * (y / H), a = Math.PI / 4 + i * Math.PI / 2; return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r); };
  for (let i = 0; i < 4; i++) {
    parts.push(strut(leg(i, 0), leg(i, H), 0.05));
    for (const y of [1.3, 2.6, H]) parts.push(strut(leg(i, y), leg((i + 1) % 4, y), 0.03));
    parts.push(strut(leg(i, 0.1), leg((i + 1) % 4, 1.3), 0.022));
  }
  const plat = new CylinderGeometry(0.45, 0.45, 0.06, 12); plat.translate(0, H, 0); parts.push(plat);
  const lant = new CylinderGeometry(0.13, 0.15, 0.42, 10); lant.translate(0, H + 0.24, 0); parts.push(lant);
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}
function topmarkGeometry() {   // two black balls on a short pole
  const H = 4.0, parts = [];
  const mast = new CylinderGeometry(0.025, 0.025, 0.9, 6); mast.translate(0, H + 0.85, 0); parts.push(mast);
  for (const y of [H + 0.95, H + 1.32]) { const s = new SphereGeometry(0.15, 10, 8); s.translate(0, y, 0); parts.push(s); }
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}

export function buoys(ctx) {
  const group = new Group();
  const float = new CylinderGeometry(1.25, 1.1, 1.3, 24, 2); float.translate(0, 0.25, 0);
  const deck = new CylinderGeometry(1.0, 1.25, 0.2, 24); deck.translate(0, 1.0, 0);
  const floatGeo = mergeGeometries([float.toNonIndexed(), deck.toNonIndexed()]);
  // white-painted (the reports speak of white warning buoys), lit a little by the bright sky around them
  const floatMat = new MeshStandardMaterial({ color: 0xe4e2da, roughness: 0.7, emissive: 0x6a737a });
  const floatDirt = new MeshStandardMaterial({ color: 0x5e6a5c, roughness: 0.9 });   // the weed line at the water
  const band = new CylinderGeometry(1.26, 1.2, 0.35, 24, 1, true); band.translate(0, -0.1, 0);
  const towerMat = new MeshStandardMaterial({ color: 0xdedcd4, roughness: 0.6, metalness: 0.1, emissive: 0x5a6268 });
  const markMat = new MeshStandardMaterial({ color: 0x141517, roughness: 0.5 });
  const tower = towerGeometry(); tower.translate(0, 1.1, 0);
  const mark = topmarkGeometry(); mark.translate(0, 1.1, 0);
  const lampOn = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });
  const glow = glowTexture();

  // positions (x, z) around the wreck; the camera floats among them
  const AT = [[-26, -128], [96, -310], [-210, -560], [260, -900], [-470, -1150]];
  const items = AT.map(([x, z], i) => {
    const g = new Group();
    g.add(new Mesh(floatGeo, floatMat), new Mesh(band, floatDirt), new Mesh(tower, towerMat), new Mesh(mark, markMat));
    const lamp = new Mesh(new SphereGeometry(0.11, 8, 6), lampOn.clone()); lamp.position.y = 1.1 + 4.0 + 0.26; g.add(lamp);
    const halo = new Sprite(new SpriteMaterial({ map: glow, color: 0xfff4dc, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false, toneMapped: false }));
    halo.position.copy(lamp.position); g.add(halo);
    g.position.set(x, 0, z);
    const sc = 1; g.scale.setScalar(sc);
    group.add(g);
    // the light's path on the water: a long thin quad lying on the sea between the buoy and the viewer
    const path = new Mesh(new PlaneGeometry(1, 1, 1, 1), new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
      uniforms: { uA: { value: 0 }, uT: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uA, uT; varying vec2 vUv;
        float h(float n){ return fract(sin(n) * 43758.5453); }
        void main(){
          float across = 1.0 - abs(vUv.x * 2.0 - 1.0);
          float row = floor(vUv.y * 90.0), sp = step(0.55, h(row + floor(uT * 7.0) * 13.1));
          float a = uA * pow(across, 3.0) * sp * (1.0 - vUv.y) * 0.9;
          gl_FragColor = vec4(vec3(1.0, 0.95, 0.85) * a, 1.0); }`,
    }));
    path.rotation.x = -Math.PI / 2; path.renderOrder = 3; group.add(path);
    return { g, x, z, lamp, halo, path, ph: i * 1.37 };
  });

  let night = 0;
  const q = new Quaternion(), e = new Euler(), n = new Vector3();
  return {
    group,
    update(t, dt, cam) {
      for (const b of items) {
        const h = waveH(b.x, b.z, t), hx = waveH(b.x + 1.2, b.z, t), hz = waveH(b.x, b.z + 1.2, t);
        b.g.position.y = h * 0.8 - 0.1;
        b.g.rotation.set(-(hz - h) / 1.2 * 0.7, 0, (hx - h) / 1.2 * 0.7);
        // Fl(2) 5 s: two half-second flashes a second apart
        const c = (t + b.ph) % 5, on = (c < 0.45 || (c > 1.0 && c < 1.45)) ? 1 : 0;
        const k = on * night;
        b.lamp.material.color.setScalar(0.22 + k * 2.5); b.lamp.scale.setScalar(1 + k * 0.6);
        const d = Math.hypot(b.x - cam.position.x, b.z - cam.position.z);
        b.halo.material.opacity = k; b.halo.scale.setScalar(0.004 * d + 0.9);
        // the path: from just in front of the buoy towards the camera, narrow, broken by the waves
        const len = d * 0.85;
        b.path.position.set(b.x + (cam.position.x - b.x) * 0.45, 0.03, b.z + (cam.position.z - b.z) * 0.45);
        b.path.rotation.z = Math.atan2(-(cam.position.x - b.x), -(cam.position.z - b.z));
        b.path.scale.set(1.2 + d * 0.004, len * 0.9, 1);
        b.path.material.uniforms.uA.value = k * 0.7; b.path.material.uniforms.uT.value = t;
      }
    },
    applyColors(col, nt) {
      night = nt;
      floatMat.emissive.setHex(0x6a737a).multiplyScalar(1 - nt * 0.985); towerMat.emissive.setHex(0x5a6268).multiplyScalar(1 - nt * 0.985);
    },
  };
}
