// The long shadow people throw in the sun: one flat picture of a figure per person, laid on the ground from the feet away from the sun, as long as the
// sun is low, softer toward its end. Two triangles each. Off unless a crowd asks for it (option sunShadow of makePeople): scenes whose people already
// cast into the shadow map must not have both. o: { strength (0.42), shade(x, z) → 0 in shade .. 1 in the sun, max: longest, metres }
import { InstancedMesh, InstancedBufferAttribute, PlaneGeometry, MeshBasicMaterial, CanvasTexture, Matrix4, Quaternion, Vector3, Euler } from 'three';

let tex = null;
function silhouettes() {   // four figures side by side, feet at the bottom: in trousers, in a long garment, striding, sitting
  if (tex) return tex; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000';
  const body = (i, f) => { for (let k = 0; k < 14; k++) { x.save(); x.beginPath(); x.rect(i * 128 + 2, 0, 124, 256 * (1 - k / 14)); x.clip(); x.filter = 'none'; x.translate(i * 128 + 64, 250); x.globalAlpha = 0.16; const b = 1 + k * 0.012; x.scale(b, 1); f(); x.restore(); } };
  const oval = (cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); }, poly = (p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); };
  const top = () => { oval(0, -222, 13, 19); poly([[-12, -206], [12, -206], [34, -190], [38, -110], [29, -108], [26, -168], [25, -112], [-25, -112], [-26, -168], [-29, -108], [-38, -110], [-34, -190]]); };
  body(0, () => { top(); poly([[-25, -116], [-1, -116], [-6, 0], [-24, 0]]); poly([[25, -116], [1, -116], [6, 0], [24, 0]]); });
  body(1, () => { oval(0, -220, 17, 22); poly([[-16, -212], [16, -212], [38, -178], [42, -110], [36, -6], [-36, -6], [-42, -110], [-38, -178]]); poly([[-16, -8], [16, -8], [18, 0], [-18, 0]]); });
  body(2, () => { top(); poly([[-24, -116], [6, -116], [-16, -58], [-34, 0], [-50, 0], [-32, -60]]); poly([[24, -116], [-6, -116], [16, -58], [30, 0], [48, 0], [32, -60]]); });
  body(3, () => { oval(0, -212, 22, 34); poly([[-20, -186], [20, -186], [44, -150], [48, -60], [62, 0], [-62, 0], [-48, -60], [-44, -150]]); });
  return (tex = new CanvasTexture(c));
}
export function sunShadows(recs, o) {
  const g = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), n = recs.length, kind = new Float32Array(n * 2); g.attributes.uv.array.set([0, 1, 1, 1, 0, 0, 1, 0]);   // v runs from the feet (z = 0) to the head
  { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) + 0.5, P.getZ(i)); }
  recs.forEach((r, i) => { kind[i * 2] = o.low(r.pose) ? 3 : o.long(r) ? 1 : r.walking ? 2 : 0; kind[i * 2 + 1] = 1; });
  const at = new InstancedBufferAttribute(kind, 2); g.setAttribute('aKind', at);
  const m = new MeshBasicMaterial({ map: silhouettes(), color: 0x05070c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false }), k = o.strength ?? 0.42;
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aKind; varying float vK;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x = (vMapUv.x * 0.97 + 0.015 + aKind.x) * 0.25; vK = aKind.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = diffuse; diffuseColor.a *= vK;'); };
  const mesh = new InstancedMesh(g, m, n); mesh.name = 'people-sun-shadows'; mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.visible = false; mesh.userData.noCollide = true;
  const q = new Quaternion(), e = new Euler(0, 0, 0, 'YXZ'), v = new Vector3(), s = new Vector3(), M = new Matrix4(); let az = 0, len = 0;
  function write(r, i) {
    if (!mesh.visible) return; const low = o.low(r.pose), h = (low ? 0.85 : 1.72) * r.scale * (/boy|girl/.test(r.body) ? 0.74 : 1), L = Math.min(o.max ?? 9, h * len), dx = Math.sin(az), dz = Math.cos(az), up = o.ground ? (o.ground(r.x + dx * L, r.z + dz * L) ?? r.y) - r.y : 0;
    const flat = r.pose === 'sitLedge' || Math.abs(up) > L * 0.5; e.set(flat ? 0 : -Math.atan2(up, L), az, 0); v.set(r.x - dx * 0.05, r.y + (r.pose === 'sitLedge' ? -9 : 0.014), r.z - dz * 0.05); s.set((low ? 0.8 : 0.86) * r.scale, 1, L); mesh.setMatrixAt(i, M.compose(v, q.setFromEuler(e), s)); mesh.instanceMatrix.needsUpdate = true;
    if (o.shade) { const f = o.shade(r.x, r.z); if (f !== kind[i * 2 + 1]) { kind[i * 2 + 1] = f; at.needsUpdate = true; } }
  }
  return { mesh, write, setSun(d, strength) { const flat = Math.hypot(d.x, d.z), up = d.y / (Math.hypot(flat, d.y) || 1), on = strength * Math.min(1, Math.max(0, (up - 0.05) / 0.12)); mesh.visible = on > 0.01; m.opacity = k * on; const a = Math.atan2(-d.x, -d.z), l = flat / Math.max(0.05, d.y); if (Math.abs(a - az) + Math.abs(l - len) > 0.002 || mesh.userData.fresh !== true) { az = a; len = l; if (mesh.visible) { mesh.userData.fresh = true; recs.forEach(write); } } } };
}
