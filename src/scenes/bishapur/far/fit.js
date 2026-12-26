// Which things the far levels (./index.js) can take, and from what weight on it is worth it.
export const HEAVY = 2500, PER = 1600;   // triangles worth the work; triangles in a cell
export const weight = (m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1);
export const fit = (m) => { const g = m.geometry, p = g?.attributes.position; return p && !p.isInterleavedBufferAttribute && !m.isSkinnedMesh && !m.isBatchedMesh && !g.isInstancedBufferGeometry && g.drawRange.count === Infinity && !g.morphAttributes.position && !Array.isArray(m.material) && m.material && !m.material.isShaderMaterial
    && !m.userData.far && !m.userData.whole && !m.morphTexture && (m.isInstancedMesh ? m.count > 0 && m.instanceMatrix.usage === 35044 && !Object.values(g.attributes).some((a) => a.isInstancedBufferAttribute) : !g.groups.length); };
export const phone = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 600;
