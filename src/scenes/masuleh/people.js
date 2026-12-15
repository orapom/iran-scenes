// Tiny people on the roofs and the stairs of Masuleh: a few hundred metres away they are only a few pixels tall, so
// each is a simple figure (legs, a body, sometimes a long dark chador, a head). Some stand, some walk slowly to and fro
// along the roof they are on. One instanced draw.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, InstancedBufferAttribute, MeshStandardMaterial, Object3D, Color, CylinderGeometry, SphereGeometry, BoxGeometry } from 'three';
import { rng } from '../../tex.js';

function merge(parts) {
  const p = [], n = [], c = [];
  for (const [g, col] of parts) {
    const gi = g.index ? g.toNonIndexed() : g, pa = gi.attributes.position, na = gi.attributes.normal;
    for (let i = 0; i < pa.count; i++) { p.push(pa.getX(i), pa.getY(i), pa.getZ(i)); n.push(na.getX(i), na.getY(i), na.getZ(i)); c.push(...col); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3));
  return g;
}

export function people(scene, spots, patchMist, seed = 1501) {
  const r = rng(seed);
  // vertex colour: 1 = clothes (the instance colour), skin and dark hair are fixed by a second channel trick:
  // the figure's colour is instanceColor * vertex colour, so skin parts carry their own tone and clothes are white.
  const skin = [0.62 / 0.3, 0.45 / 0.3, 0.34 / 0.3];   // divided by the darkest clothes so skin stays skin-toned (clamped later)
  const legs = new BoxGeometry(0.32, 0.85, 0.2); legs.translate(0, 0.43, 0);
  const body = new CylinderGeometry(0.17, 0.22, 0.7, 6); body.translate(0, 1.2, 0);
  const head = new SphereGeometry(0.12, 6, 4); head.translate(0, 1.66, 0);
  const robe = new CylinderGeometry(0.16, 0.3, 1.55, 6); robe.translate(0, 0.8, 0);
  const hood = new SphereGeometry(0.135, 6, 4); hood.translate(0, 1.66, 0);
  const man = merge([[legs, [0.55, 0.55, 0.6]], [body, [1, 1, 1]], [head, skin]]);
  const woman = merge([[robe, [1, 1, 1]], [hood, [1, 1, 1]]]);
  const clothes = ['#1c1c20', '#25262c', '#3a3f4a', '#5a4a3a', '#7d2e2a', '#c8c3b5', '#2e4a6a', '#4a5a3a', '#8a7a62', '#16161a'].map((h) => new Color(h));
  const out = [];
  for (const kind of [man, woman]) {
    const list = spots.filter(() => true).filter((s, i) => (i % 2 === 0) === (kind === man));
    if (!list.length) continue;
    const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    const uT = { value: 0 };
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec4 aWalk;')
        .replace('#include <project_vertex>', `
          vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
          float ph = uTime * aWalk.z + aWalk.w;
          mvPosition.xz += vec2(aWalk.x, aWalk.y) * sin(ph);
          mvPosition.y += abs(sin(ph * 9.0)) * 0.04 * step(0.001, aWalk.z);
          mvPosition = modelViewMatrix * mvPosition;
          gl_Position = projectionMatrix * mvPosition;`)
        .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = min(vColor.rgb, vec3(0.75));');
    };
    patchMist(mat, { key: 'people' });
    const m = new InstancedMesh(kind, mat, list.length), o = new Object3D(), walk = new Float32Array(list.length * 4);
    list.forEach((s, i) => {
      o.position.set(s.x, s.y, s.z); o.rotation.set(0, r() * 6.28, 0); o.scale.setScalar(0.9 + r() * 0.2); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      const c = kind === woman ? clothes[r() < 0.7 ? 0 : Math.floor(r() * 4)] : clothes[Math.floor(r() * clothes.length)];
      m.setColorAt(i, c);
      const walker = s.walk && r() < 0.5, range = s.range || 2;
      walk.set([walker ? s.dx * range : 0, walker ? s.dz * range : 0, walker ? 1.2 / range * (0.6 + r() * 0.4) : 0, r() * 6.28], i * 4);
    });
    kind.setAttribute('aWalk', new InstancedBufferAttribute(walk, 4));
    m.frustumCulled = false; scene.add(m); out.push(uT);
  }
  return { update: (t) => { for (const u of out) u.value = t; } };
}
