// Plain modern buildings from their outlines: walls, roof with a parapet, windows and doors, posts and canopies, all merged
// into one mesh with colours at its corners and one of glass that lights up at night. Outside only.
import { BoxGeometry, BufferAttribute, Color, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial, MeshStandardMaterial, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/modern-kit', name: { fa: 'ساختمان ساده', en: 'Plain modern building' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 10, d: 7, h: 3.6 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 400 } };
const c = new Color();
export class Kit {
  constructor(height) { this.height = height; this.solid = []; this.glass = []; }
  put(g, color, x = 0, y = 0, z = 0, yaw = 0) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (yaw) g.rotateY(yaw); g.translate(x, y, z); if (color) { const n = g.attributes.position.count, a = new Float32Array(n * 3); c.set(color); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new BufferAttribute(a, 3)); this.solid.push(g); } else this.glass.push(g); return this; }
  foot(R) { let lo = 1e9, hi = -1e9; for (const [x, z] of R) { const y = this.height(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; }
  flat(R, y, color) { const g = new ShapeGeometry(new Shape(R.map(([x, z]) => ({ x, y: -z })))); g.rotateX(-Math.PI / 2); return this.put(g, color, 0, y, 0); }
  block(R, h, { wall = '#c9b491', roof = '#b9b2a4', rim = 0.35, y } = {}) {   // R: outline [x, z], either way round
    const [lo, hi] = this.foot(R), y0 = y ?? hi, g = new ExtrudeGeometry(new Shape(R.map(([x, z]) => ({ x, y: -z }))), { depth: h + y0 - lo + 0.4, bevelEnabled: false }); g.rotateX(-Math.PI / 2); this.put(g, wall, 0, lo - 0.4, 0); this.flat(R, y0 + h + 0.015, roof);
    if (rim) this.fence(R, rim, 0.2, wall, y0 + h); return y0;
  }
  fence(R, h, t, color, y) { for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = y === undefined ? Math.max(1, Math.round(L / 12)) : 1; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y0 = y ?? this.height(x, z) - 0.4; this.put(new BoxGeometry(L / n + t, h + (y === undefined ? 0.4 : 0), t), color, x, y0 + (h + (y === undefined ? 0.4 : 0)) / 2, z, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); } } return this; }
  windows(a, b, y, { gap = 3.2, w = 1.4, h = 1.3, sill = 1, from = 1.6, door } = {}) {   // along the wall from a to b
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor((L - from) / gap)), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (i === door) { this.put(new BoxGeometry(1.5, 2.3, 0.14), '#5d4a3a', x, y + 1.15, z, yaw); this.put(new BoxGeometry(2.4, 0.14, 1.5), '#b9ac94', x, y + 2.6, z, yaw); continue; } this.put(new BoxGeometry(w, h, 0.12), null, x, y + sill + h / 2, z, yaw); this.put(new BoxGeometry(w + 0.24, 0.1, 0.24), '#a89a80', x, y + sill - 0.05, z, yaw); }
    return this;
  }
  canopy(R, h, color, step = 5) {   // a roof on posts: R four corners
    const [, hi] = this.foot(R), y = hi + h; this.flat(R, y + 0.1, color); this.flat([...R].reverse(), y, color); this.fence(R, 0.16, 0.06, '#d8d8d4', y - 0.05);
    for (const [a, b] of [[R[0], R[3]], [R[1], R[2]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / step); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, g = this.height(x, z); this.put(new CylinderGeometry(0.05, 0.05, y - g, 6), '#8f9090', x, (y + g) / 2, z); } } return this;
  }
  done(name) {
    const G = new Group(), m = new Mesh(mergeGeometries(this.solid), bounced(new MeshLambertMaterial({ vertexColors: true, side: 2 }))); G.name = name; m.castShadow = m.receiveShadow = true; G.add(m);
    if (this.glass.length) { const gl = new MeshStandardMaterial({ color: '#2b3338', roughness: 0.4, emissive: new Color('#ffc98a'), emissiveIntensity: 0 }); G.add(new Mesh(mergeGeometries(this.glass), gl)); G.userData.applyColors = (col, night) => { gl.emissiveIntensity = night * 0.7; }; } return G;
  }
}
export function build() { const k = new Kit(() => 0), R = [[-5, -3.5], [5, -3.5], [5, 3.5], [-5, 3.5]], y = k.block(R, 3.6); k.windows(R[3], R[2], y, { door: 1 }); return k.done('modern'); }
