// Zendan-e Soleyman: the hollow cone of an old spring, ~100 m over the plain: a broad apron of scree at its foot, steep
// flanks of grey-ochre travertine scored by gullies, a pale, ragged rim of fresh-looking crust round a crater ~65 m
// across and as deep as the hill is high. Lathed, then the gullies, the rim's notches and the apron's lobes carved in.
import { Mesh, BufferGeometry, MeshStandardMaterial, Color, LatheGeometry, Float32BufferAttribute, Vector2, DoubleSide } from 'three';
import { simplex2, fbm2, smooth } from './noise.js';
import { ZENDAN } from './geo.js';
import { hazeFrag, U } from './shade.js';

export const meta = { id: 'takht-e-soleyman/zendan', name: { fa: 'زندان سلیمان', en: 'Zendan-e Soleyman' }, kind: 'terrain', place: 'takht-e-soleyman', made: 'code',
  size: { w: 642, d: 647, h: 124 }, sources: ['places/takht-e-soleyman/NOTES.md#zendan-e-soleyman'], budget: { tris: 12000 } };

const n1 = simplex2(701), n2 = simplex2(702), n3 = simplex2(703), n4 = simplex2(704);
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function build() {
  const Z = ZENDAN;
  // profile (height 0..1 over the base, radius): the apron, the flanks steepening upward, the rim, the crater's sheer wall
  const prof = [[-0.12, Z.r0 * 1.9], [0.02, Z.r0 * 1.5], [0.12, Z.r0 * 1.12], [0.28, Z.r0 * 0.82], [0.48, Z.r0 * 0.58], [0.66, Z.r0 * 0.41], [0.8, Z.r0 * 0.31],
    [0.9, Z.r1 * 1.35], [0.97, Z.r1 * 1.08], [1.0, Z.r1 * 0.98], [0.99, Z.r1 * 0.9], [0.9, Z.r1 * 0.88], [0.4, Z.r1 * 0.85], [0.1, Z.r1 * 0.7], [0.08, 0.1]];
  const pts = prof.map(([h, r]) => new Vector2(r, Z.base + Z.h * h));
  const g = new LatheGeometry(pts, 160);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r0 = Math.hypot(x, z), hr = (y - Z.base) / Z.h;
    const outer = r0 > Z.r1 * 0.95 || hr < 0.85;
    // gullies: irregular in spacing and depth, cut deepest on the middle flanks
    const ca = Math.cos(a), sa = Math.sin(a);
    const gl = Math.pow(Math.max(0, 1 - Math.abs(n4(ca * 2.0 + hr * 1.7, sa * 2.0 - hr * 1.3))), 7) * (0.6 + 0.6 * (0.5 + 0.5 * n2(ca * 1.6, sa * 1.6)));
    const gul = outer ? gl * 0.035 * smooth(0.0, 0.35, hr) * (1 - smooth(0.85, 0.97, hr)) : 0;
    const lobe = outer ? 0.07 * fbm2(n3, ca * 3 + 2, sa * 3, 3) * (1 - smooth(0.0, 0.3, hr)) : 0;
    const k = 1 - gul + lobe + 0.03 * fbm2(n1, ca * 3 + hr * 5, sa * 3 + hr * 4, 3);
    // the rim: notched and uneven
    const rimY = smooth(0.93, 1.0, hr) * (fbm2(n2, ca * 1.1, sa * 1.1, 3) * 7 - Math.max(0, n1(ca * 0.8 + 3, sa * 0.8) - 0.15) * 12);
    p.setXYZ(i, x * k, y + rimY, z * k);
    // colour: grey-ochre flanks, darker in the gullies, pale crust on the rim, khaki scree with a little grass at the foot
    let c = mix3([0.55, 0.47, 0.35], [0.53, 0.46, 0.38], smooth(0.3, 0.8, hr));
    c = mix3(c, [0.47, 0.41, 0.33], Math.min(1, gl * 0.7) * smooth(0.05, 0.4, hr));
    c = mix3(c, [0.64, 0.58, 0.49], smooth(0.88, 0.98, hr) * 0.75);
    c = mix3(c, [0.52, 0.49, 0.33], (1 - smooth(-0.1, 0.15, hr)) * 0.7);
    if (!outer) c = [0.45, 0.42, 0.38];
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHazeK = U.uHazeK;
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = pow(diffuseColor.rgb, vec3(2.2));'));
  };
  const mesh = new Mesh(g, m); mesh.position.set(Z.x, 0, Z.z);
  return mesh;
}

