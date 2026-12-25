// How fast is this device just now? The same small piece of work each time, for the processor and for the graphics card, at the start and at the end of a
// run (src/numbers.js): a phone that has grown hot gives larger numbers at the end, or at the start of the next run. About a fifth of a second in all.
export function speed() {
  let x = 1, a = performance.now(); for (let i = 0; i < 6e6; i++) x = Math.imul(x ^ (x >>> 13), 1540483477) + i | 0; const cpu = performance.now() - a; let gpu = null;
  const c = document.createElement('canvas'); c.width = c.height = 512; const gl = c.getContext('webgl2', { antialias: false }); if (gl) {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.0-1.0,0.0,1.0);}'],
      [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 o;void main(){vec3 v=gl_FragCoord.xyx*0.01;for(int i=0;i<200;i++)v=fract(v.yzx*1.37+v*v.zxy+0.11);o=vec4(v,1.0);}']]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }
    gl.linkProgram(p); gl.useProgram(p); const px = new Uint8Array(4), go = () => { const t = performance.now(); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    go(); gpu = Math.min(go(), go(), go()); gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return { cpu: x === 0.5 ? 0 : cpu, gpu };
}
