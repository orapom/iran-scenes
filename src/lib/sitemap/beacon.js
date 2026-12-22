// The goal in the scene itself: a soft pin over the place with its distance, kept at the edge while it is out of view.
import { metres } from './words.js';
export function beacon(container) {
  const el = document.createElement('div'); el.className = 'sm-beacon'; el.hidden = true; el.innerHTML = '<i></i><span><b lang="fa"></b><small></small></span>'; container.append(el);
  const fa = el.querySelector('b'), en = el.querySelector('small'); let last = '', name = null;
  return {
    name(a) { name = a; },
    // cam: the scene's camera; p: [x, y, z] in scene metres; m: metres to go
    show(cam, p, m) {
      const e = cam.matrixWorld.elements, q = cam.projectionMatrix.elements, dx = p[0] - e[12], dy = p[1] - e[13], dz = p[2] - e[14], x = dx * e[0] + dy * e[1] + dz * e[2], y = dx * e[4] + dy * e[5] + dz * e[6], z = dx * e[8] + dy * e[9] + dz * e[10];
      const W = innerWidth, H = innerHeight, back = z > -0.1, w = Math.max(0.1, Math.abs(z)); let u = x * q[0] / w, v = y * q[5] / w; const wide = 1 - 90 / W, hi = 1 - 170 / H, low = 1 - 240 / H;
      if (back) { u = Math.sign(u || 1) * wide; v = Math.max(-low, Math.min(hi, v)); } const out = back || Math.abs(u) > wide || v > hi || v < -low; u = Math.max(-wide, Math.min(wide, u)); v = Math.max(-low, Math.min(hi, v));
      el.hidden = false; el.classList.toggle('sm-out', out); el.style.transform = `translate(${((u + 1) / 2 * W).toFixed(1)}px,${((1 - v) / 2 * H).toFixed(1)}px)`;
      const [a, b] = metres(m), t = a + b; if (t !== last) { last = t; fa.textContent = a; en.textContent = b; el.title = name ? `${name.fa} · ${name.en}` : ''; }
    },
    hide() { el.hidden = true; }, destroy() { el.remove(); },
  };
}
