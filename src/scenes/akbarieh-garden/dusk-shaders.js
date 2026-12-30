// On a computer the garden's lamps are in the shaders only by night and the sun's shadow only by day (3 ms a picture on a large screen), so every lit shader is made anew at dusk, twice:
// 1.4 and 1.3 s of standstill at the first one. Here they are asked for ahead, one surface a picture, some seconds after the opening; the driver makes them beside the page and three.js keeps them.
//   duskShaders(ctx, [() => { ...set the lights as at that hour...; return () => { ...as they were... }; }, ...])
export function duskShaders(ctx, states) {
  const { renderer, scene, camera } = ctx; if (ctx.STILL || !ctx.shown || !renderer.getContext().getExtension('KHR_parallel_shader_compile')) return;
  ctx.shown.then(() => setTimeout(() => {
    const seen = new Set(), todo = []; scene.traverse((o) => { if (!o.isMesh && !o.isPoints && !o.isSprite && !o.isLine) return; for (const m of [].concat(o.material)) { if (!m) continue;   // (unlit ones too: three.js counts the lamps for each, and the clouds' shader alone took a second)
      const k = `${m.uuid} ${!!o.isInstancedMesh} ${!!o.instanceColor} ${!!o.receiveShadow} ${Object.keys(o.geometry.attributes)}`; if (!seen.has(k)) { seen.add(k); for (const s of states) todo.push([s, Object.create(o, { material: { value: m } })]); } } });
    const step = () => { const q = todo.pop(); if (!q) return; const back = q[0](); try { renderer.compile({ traverse: (f) => f(q[1]), traverseVisible() {} }, camera, scene); } catch { todo.length = 0; } finally { back(); } if (todo.length) requestAnimationFrame(step); };
    step();
  }, 6000));
}
