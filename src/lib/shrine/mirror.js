// Mirror mosaic (aine-kari), as on the walls, vaults and domes inside the shrines: thousands of small pieces of
// mirror glass set in white plaster in geometric patterns, each piece at its own small tilt, so the surface breaks
// into glints that shift as one walks; between them the white (or pale) plaster lines of the pattern. Made in the
// shader from world position: facets of `facet` metres on a diamond lattice, the plaster lines every `cell` metres.
//
//   const m = mirrorMaterial(S, { facet: 0.035, cell: 0.42, tint: '#dfe6ee' });
//   const m = mirrorMaterial(S, { girih: 0.5 });   real girih: six-pointed stars 0.5 m apart, the hexagons and kites
//     between them cut into flat triangles of glass, dark cames between; `blue`: a tint for the small stars
//   const m = mirrorMaterial(S, { glass: 0.07, frame: 0.8, frameCol: '#3a57a8' });   the brilliant kind (Najaf, d02, d08, d11):
//     small triangles of silvered glass, each flashing or dark by its own tilt as one moves, and never finer than a few
//     pixels, so a far wall still glitters; `frame`: the net of six-pointed stars drawn over them in thin painted cames;
//     `glint`, `flash`: how many and how bright the flashes are; `low`: the dimmest glass; `glow`: a steady share of light;
//     `salt` (0.45): how much darker the tenth of the pieces is that shows a dark corner; a `map` set on the material is
//     `depth` (0): 0-1, most pieces dark, few bright, with dark gaps between the pieces (d02, d11); a `map` is also
//     multiplied in, so a painted sheet (star nets, scrolls, coloured pieces) can say how the glass is cut
//   const m = mirrorMaterial(S, { glass: 0.06, strap: 0.62, frameCol: '#27408c' });   strapwork (Najaf's riwaqs, d02): hexagons, six-pointed
//     stars and small triangles edged in thin painted lines, `strap` metres from star to star, the bands between them set with
//     bright teeth of glass; `crisp` (0): 0-1, evens the glass within each figure and rounds the bands, so that the pattern reads; stars are cut as raised points, hexagons filled with small dim facets; `frameW`: the lines' width
//   const m = mirrorMaterial(S, { cut: 0.075 });   real cut glass (mirror-cut.js, which lists its options): every triangle a low pyramid of three plane
//     mirrors, each with its own sharp scrap of the room, between dark cames; for walls and vaults one can stand close to
//   any of the above with contrast: 2.1, calm: 0.7   so that the pattern reads at once and not the single panes (mirror-tone.js); the wall keeps its mean
//     brightness, near and far. `contrast` (1): the power the drawn sheet's tones (`map`), or the figures of `strap`, are raised to; `calm` (0): 0-1, how
//     far the panes' random tones are evened out (their leaning is `tilt`: less of it is calmer too, but the wall then mirrors less of the room and dims by some percent); `pieces` (0): 0-1, with a `map` of flat-toned pieces: each drawn piece leans and flashes
//     as one pane (every piece needs a tone of its own: a ground of one tone would become one great pane); `mirrors` (0): 0-1, with `pieces`: each
//     piece shows its own sharp scrap of the hall instead of a blurred one, `room` as for `cut`; `edge` (0): 0-1, with a `map`: the ground edges of the glass beside the cames, bright on one side, dim on the other
import { MeshStandardMaterial, Color, Group, Mesh, PlaneGeometry, BoxGeometry } from 'three';
import { shrineShared } from './context.js';
import { ROOM, cutMirror, cutRoom } from './mirror-cut.js';
import { TONE_HEAD, edgeGlsl, evenGain, mirrorsGlsl, pieceGlsl, raise, toneGains, toneGlsl } from './mirror-tone.js';

export const meta = {
  id: 'shared/mirror-mosaic', name: { fa: 'آینه‌کاری', en: 'Mirror mosaic' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 2.6, d: 0.08, h: 3 },
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#materials'],
};

export function mirrorMaterial(S, o = {}) {
  if (o.cut) return cutMirror(S, o);
  const m = new MeshStandardMaterial({ color: new Color(o.tint ?? '#e4e9ef'), metalness: 1, roughness: o.rough ?? 0.08, envMap: o.outdoor ? S.env.night : S.env.room, envMapIntensity: o.env ?? 1.15 });
  m.userData.shrineEnv = !!o.outdoor; m.userData.envDay = o.env ?? 1.3; m.userData.envNight = o.envNight ?? 1.3;   // indoors it keeps the room's own light, day and night
  const F = (o.facet ?? 0.035).toFixed(4), C = (o.cell ?? 0.42).toFixed(3), line = (o.line ?? 0.022).toFixed(3);
  const plaster = new Color(o.frameCol ?? o.plaster ?? '#c9c6bd'), gold = o.gold ? new Color(o.gold) : null;
  // evened panes: the random number behind their tone pulled toward its middle, and the mean given back
  const calm = o.glass ? o.calm ?? 0 : 0, con = o.contrast ?? 1, onMap = con !== 1 || !!o.pieces || !!o.edge, glassy = o.glass && o.pieces && o.mirrors, Z = calm ? 'mZ' : 'mFac.z', low = o.low ?? 0.5, dep = o.depth ?? 0;
  const even = calm ? evenGain((z) => (low + (1.05 - low) * z) * (1 - dep + dep * (0.12 + 1.1 * z * z) * 0.8), calm) : 1;
  // shares of a wall of `strap`: bands, stars, hexagons, small triangles
  const figs = o.strap && con !== 1 ? (() => { const c = o.crisp ?? 0, h = o.hexTone ?? 0.62, a = [1.22, 1.1, h, 0.4], b = [1.0, 0.83, h * 0.68, 0.2]; return raise(a.map((v, i) => v + (b[i] - v) * c), [0.35, 0.216, 0.283, 0.017], con); })() : null;
  m.onBeforeCompile = (sh) => {
    if (glassy) { sh.uniforms.uCmN = { value: S.U.noise }; }
    const tone = (con !== 1 || o.pieces) && m.map ? toneGains(m.map, con) : null; if (tone) { sh.uniforms.mtMean = { value: tone.mean }; sh.uniforms.mtG = { value: tone.gains }; sh.uniforms.mtF = { value: tone.flash }; }
    sh.uniforms.uPlaster = { value: plaster }; sh.uniforms.uGlow = S.U.uGlow; sh.uniforms.uLamp = S.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#endif\nvWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform vec3 uPlaster, uGlow; uniform float uLamp; varying vec3 vWp; varying vec3 vWn; vec3 mFac = vec3(0.5); float mLine = 0.0; float mSeam = 0.0, mGlint = 0.0;${onMap ? '\n        ' + TONE_HEAD : ''}${calm ? ' float mZ = 0.5;' : ''}${o.pieces ? ' float mPk = 0.0;' : ''}${glassy ? `\n        uniform sampler2D uCmN;\n${cutRoom({ ...ROOM, ...(o.room || {}) })}` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>${tone && con !== 1 ? toneGlsl(con) : ''}${o.edge ? edgeGlsl(o.edge) : ''}
        {
          vec3 aw = abs(normalize(vWn));
          vec2 p = (aw.x > aw.y && aw.x > aw.z) ? vWp.zy : (aw.y > aw.z ? vWp.xz : vWp.xy);
          // the plaster lines of the pattern: squares turned 45 degrees with an eight-point star at each crossing
          ${o.glass ? `{
            vec3 kBase = diffuseColor.rgb; float fw = length(fwidth(p)), lv = max(0.0, floor(log2(max(fw * 3.5 / ${o.glass.toFixed(4)}, 1.0)))), fs = ${o.glass.toFixed(4)} * exp2(lv);
            vec2 fp = p / fs, fi = floor(fp), ff = fp - fi; float dg = mod(fi.x + fi.y, 2.0); float half_ = dg < 0.5 ? step(ff.x, ff.y) : step(1.0, ff.x + ff.y);
            vec3 id = vec3(fi + 0.5, half_ * 7.0 + lv * 13.0);
            ${o.strap ? `vec2 kp = p / ${o.strap.toFixed(3)}; const vec2 ks = vec2(1.0, 1.7320508); vec2 ka = mod(kp, ks) - ks * 0.5, kb = mod(kp + ks * 0.5, ks) - ks * 0.5; bool k1 = dot(ka, ka) < dot(kb, kb); vec2 kq = k1 ? ka : kb;
            vec2 kid = floor((k1 ? kp : kp + ks * 0.5) / ks) * 2.0 + (k1 ? 0.0 : 1.0);
            float kan = atan(kq.y, kq.x), kr = length(kq), kr6 = floor(kan / 1.0471976 + 0.5), kf = kan - kr6 * 1.0471976; vec2 kv = kr * vec2(cos(kf), abs(sin(kf)));
            // the star: from a notch toward the neighbour (r .2) to a tip between two neighbours (r .36); the hexagon half way to it; the triangle between three
            vec2 sA = vec2(0.2, 0.0), sE = normalize(0.36 * vec2(0.8660254, 0.5) - sA); float sStar = dot(kv - sA, vec2(sE.y, -sE.x));
            vec2 hx = kv - vec2(0.5, 0.0); float sHex = max(abs(hx.x), abs(hx.x) * 0.5 + abs(hx.y) * 0.8660254) - 0.165;
            vec2 tr = kv - vec2(0.5, 0.2886751); float sTri = max(-tr.y, max(tr.x * 0.8660254 + tr.y * 0.5, -tr.x * 0.8660254 + tr.y * 0.5)) - 0.04;
            float kReg = sStar < 0.0 ? 1.0 : (sHex < 0.0 ? 2.0 : (sTri < 0.0 ? 3.0 : 0.0)), kEdge = min(abs(sStar), min(abs(sHex), abs(sTri)));
            float kgp = length(fwidth(kp)), kk = 1.0 - smoothstep(0.05, 0.25, kgp); if (kReg == 1.0 || kReg == 3.0) id = mix(id, vec3(kid * 3.0 + (kReg == 3.0 ? 40.0 : 0.0), kr6 + (kf > 0.0 ? 9.0 : 0.0) + 0.5), step(0.4, kk));` : ''}
            mFac = fract(sin(vec3(dot(id, vec3(12.99, 78.23, 3.71)), dot(id, vec3(39.35, 11.13, 7.13)), dot(id, vec3(73.1, 27.9, 1.93)))) * 43758.55);
            ${o.pieces ? (tone ? pieceGlsl(o.pieces) : 'float mPc = 1.0;') : ''}${calm ? `mZ = mix(mFac.z, 0.5, ${calm.toFixed(3)}); diffuseColor.rgb *= ${even.toFixed(4)};` : ''}
            vec3 vw = normalize(cameraPosition - vWp); float sw = fract(mFac.x * 7.0 + dot(vw, vec3(2.3, 3.1, 2.7)) * (1.0 + mFac.y));
            mGlint = smoothstep(${(1 - 0.16 * (o.glint ?? 1)).toFixed(3)}, 1.0, sw) * (0.4 + 0.6 * mFac.z)${o.pieces ? ' * mPc' : ''};
            // tone: facet by facet, and broad slow changes of light over the wall; some glass leans to blue, some to warm
            float br = 0.5 + 0.5 * sin(p.x * 1.7 + 2.0 * sin(p.y * 0.9)) * sin(p.y * 1.3 + 1.6 * sin(p.x * 0.7));
            diffuseColor.rgb *= mix(${(o.low ?? 0.5).toFixed(2)}, 1.05, ${Z}) * mix(0.72, 1.12, br)${calm ? ` * ${(1 - (o.salt ?? 0.45) * 0.1 * calm).toFixed(4)}` : ''} * (1.0 - ${((o.salt ?? 0.45) * (1 - calm)).toFixed(2)} * step(mFac.y, 0.1)) * mix(vec3(0.90, 0.97, 1.10), vec3(1.08, 1.0, 0.86), mFac.x);
            ${o.depth ? `{ float ed = min(min(min(ff.x, 1.0 - ff.x), min(ff.y, 1.0 - ff.y)), 0.7071 * (dg < 0.5 ? abs(ff.x - ff.y) : abs(ff.x + ff.y - 1.0))), gw = fw / fs;
              float cut = smoothstep(0.03, 0.03 + max(0.05, gw), ed); diffuseColor.rgb *= mix(1.0, (0.12 + 1.1 * ${Z} * ${Z}) * mix(0.25, 1.0, cut), ${o.depth.toFixed(2)}); mGlint *= cut; }` : ''}
            ${o.strap ? `diffuseColor.rgb *= mix(1.0, kReg < 0.5 ? 1.22 : (kReg < 1.5 ? 1.1 : (kReg < 2.5 ? ${(o.hexTone ?? 0.62).toFixed(2)} : 0.4)), kk);
            mLine = (1.0 - smoothstep(${(o.frameW ?? 0.012).toFixed(3)}, ${(o.frameW ?? 0.012).toFixed(3)} + kgp * 1.2, kEdge)) * (1.0 - smoothstep(0.04, 0.2, kgp));` : ''}
            ${o.strap && o.crisp ? `{ float kt = kReg < 0.5 ? mix(0.74, 1.18, smoothstep(0.0, 0.05, kEdge)) * (0.86 + 0.2 * mFac.z) : (kReg < 1.5 ? 0.45 + 0.75 * mFac.z : (kReg < 2.5 ? ${(o.hexTone ?? 0.62).toFixed(2)} * (0.35 + 1.0 * mFac.z * mFac.z) : 0.2));
              diffuseColor.rgb = mix(diffuseColor.rgb, kBase * kt, ${o.crisp.toFixed(2)} * kk); mGlint *= mix(1.0, kReg < 0.5 ? 0.5 : 0.8, ${o.crisp.toFixed(2)} * kk); }` : ''}
            ${figs ? `diffuseColor.rgb *= mix(1.0, kReg < 0.5 ? ${figs[0].toFixed(3)} : (kReg < 1.5 ? ${figs[1].toFixed(3)} : (kReg < 2.5 ? ${figs[2].toFixed(3)} : ${figs[3].toFixed(3)})), kk);` : ''}
            ${gold ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${gold.r.toFixed(3)}, ${gold.g.toFixed(3)}, ${gold.b.toFixed(3)}), step(0.8, mFac.y) * 0.75);` : ''}
            ${o.frame ? `vec2 hp = p / ${o.frame.toFixed(3)}; const vec2 hs = vec2(1.0, 1.7320508); vec2 ha = mod(hp, hs) - hs * 0.5, hb = mod(hp + hs * 0.5, hs) - hs * 0.5, hq = dot(ha, ha) < dot(hb, hb) ? ha : hb;
            float an = atan(hq.y, hq.x), rr = length(hq), af = abs(mod(an, 1.0471976) - 0.5235988); vec2 sp = rr * vec2(cos(af), sin(af)), tA = vec2(0.27, 0.0), tB = 0.46 * vec2(0.8660254, 0.5), te = normalize(tB - tA);
            float sd = abs(dot(sp - tA, vec2(te.y, -te.x))), hx = abs(0.5 - rr * cos(mod(an + 0.5235988, 1.0471976) - 0.5235988)), inn = abs(0.155 - rr * cos(mod(an + 0.5235988, 1.0471976) - 0.5235988));
            float gp = length(fwidth(hp)), lw = ${(o.frameW ?? 0.012).toFixed(3)}; mLine = (1.0 - smoothstep(lw, lw + gp * 1.3, min(sd, min(hx, inn)))) * (1.0 - smoothstep(0.05, 0.22, gp));` : ''}
          }` : o.girih ? `{
            float gs = ${o.girih.toFixed(3)}; vec2 hp = p / gs; const vec2 hs = vec2(1.0, 1.7320508);
            vec2 ha = mod(hp, hs) - hs * 0.5, hb = mod(hp + hs * 0.5, hs) - hs * 0.5; bool first = dot(ha, ha) < dot(hb, hb);
            vec2 hq = first ? ha : hb; vec2 hid = floor((first ? hp : hp + hs * 0.5) / hs) * 2.0 + (first ? 0.0 : 1.0);
            float an = atan(hq.y, hq.x), sec = floor(an / 0.5235988 + 0.0001), rr = length(hq), af = abs(mod(an, 1.0471976) - 0.5235988);
            // the star's edge: a line from a tip (af = pi/6, r = .46) in to a notch (af = 0, r = .27)
            vec2 fp = rr * vec2(cos(af), sin(af)); vec2 tA = vec2(0.27, 0.0), tB = 0.46 * vec2(0.8660254, 0.5); vec2 te = normalize(tB - tA); float sd = dot(fp - tA, vec2(te.y, -te.x));
            float inner = 0.155 - rr * cos(mod(an + 0.5235988, 1.0471976) - 0.5235988);     // the hexagon in the star's heart
            float reg = inner > 0.0 ? 0.0 : (sd < 0.0 ? 1.0 : 2.0);
            float edge = min(min(abs(sd), abs(inner)), reg > 1.5 ? min(abs(0.5 - rr * cos(mod(an + 0.5235988, 1.0471976) - 0.5235988)), 1.0) : 1.0);
            float ray = rr * min(abs(sin(mod(an, 0.5235988))), abs(sin(0.5235988 - mod(an, 0.5235988))));
            float gp = length(fwidth(hp)), gk = 1.0 - smoothstep(0.06, 0.3, gp);
            mLine = (1.0 - smoothstep(0.018, 0.018 + gp * 1.2, edge)) * gk; mSeam = (1.0 - smoothstep(0.003, 0.003 + gp, ray)) * gk;
            vec3 id = vec3(hid + 0.5, sec + reg * 17.0);
            mFac = mix(vec3(0.5), fract(sin(vec3(dot(id, vec3(12.99, 78.23, 3.71)), dot(id, vec3(39.35, 11.13, 7.13)), dot(id, vec3(73.1, 27.9, 1.93)))) * 43758.55), gk);
            diffuseColor.rgb *= mix(0.86, (reg < 0.5 ? 1.0 : (reg < 1.5 ? 1.1 : 0.68)) * (0.82 + 0.3 * mFac.z), gk) * (1.0 - 0.35 * mSeam);
            ${o.blue ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${new Color(o.blue).toArray().map((v) => v.toFixed(3)).join(', ')}), (reg < 0.5 ? 0.85 : 0.0) * gk);` : ''}
          }` : `
          vec2 c = p / ${C}; vec2 q = fract(c) - 0.5; vec2 r = vec2(q.x + q.y, q.x - q.y) * 0.7071;
          float dl = min(abs(abs(r.x) - 0.25), abs(abs(r.y) - 0.25));
          float ds = abs(max(abs(q.x), abs(q.y)) - 0.36);
          float px = length(fwidth(p)) / ${C};
          mLine = 1.0 - smoothstep(${line} * 0.5, ${line} * 0.5 + px * 1.5, min(dl, ds));
          mLine *= 1.0 - smoothstep(0.05, 0.2, px);
          // the facets
          vec2 fc = p / ${F}; vec2 fid = floor(vec2(fc.x + fc.y, fc.x - fc.y));
          mFac = fract(sin(vec3(dot(fid, vec2(12.99, 78.23)), dot(fid, vec2(39.35, 11.13)), dot(fid, vec2(73.1, 27.9)))) * 43758.55);
          float fk = 1.0 - smoothstep(0.25, 0.6, length(fwidth(p)) / ${F});
          mFac = mix(vec3(0.5), mFac, fk);
          diffuseColor.rgb *= 0.62 + 0.62 * mFac.z;
          ${gold ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${gold.r.toFixed(3)}, ${gold.g.toFixed(3)}, ${gold.b.toFixed(3)}), step(0.86, mFac.y) * 0.8);` : ''}`}
          ${o.girih && gold ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${gold.r.toFixed(3)}, ${gold.g.toFixed(3)}, ${gold.b.toFixed(3)}), step(0.72, mFac.y) * 0.75);` : ''}
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 pw = (mFac - 0.5) * ${(o.tilt ?? 0.55).toFixed(2)}; vec3 pv = mat3(viewMatrix) * pw; normal = normalize(normal + pv - dot(pv, normal) * normal); }`)
      .replace('#include <emissivemap_fragment>', o.glass ? `#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.97, 0.9) * mGlint * (1.0 - mLine) * ${(o.flash ?? 0.9).toFixed(2)} * envMapIntensity + diffuseColor.rgb * ${(o.glow ?? 0).toFixed(3)} * envMapIntensity;` : '#include <emissivemap_fragment>')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.85, mLine);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(metalness, 0.0, mLine);')
      .replace('#include <opaque_fragment>', `${glassy ? mirrorsGlsl(o.mirrors, o.tilt ?? 0.55) + '\n        ' : ''}diffuseColor.rgb = mix(diffuseColor.rgb, uPlaster, mLine);
        outgoingLight = mix(outgoingLight, uPlaster * (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + 0.18 * vec3(0.9)) , mLine * 0.85);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `shrine-mirror-${F}-${C}-${!!gold}-${o.girih ?? 0}-${o.blue ?? ''}${o.glass ? `-glass${o.glass}-${o.frame ?? 0}-${o.frameW ?? 0}-${o.glint ?? 1}-${o.flash ?? 0}-${o.tilt ?? 0}-${o.low ?? 0}-${o.glow ?? 0}-${o.strap ?? 0}-${o.hexTone ?? 0}${o.salt != null ? `-salt${o.salt}` : ''}${o.depth ? `-depth${o.depth}` : ''}${o.crisp ? `-crisp${o.crisp}` : ''}` : ''}${calm ? `-calm${calm}` : ''}${onMap ? `-tone${con}-${o.pieces ?? 0}-${o.edge ?? 0}-${!!m.map}` : ''}${glassy ? `-mirrors${o.mirrors}${JSON.stringify(o.room ?? '')}` : ''}`;
  return m;
}

// alone in the part viewer: a bay of a shrine's hall, 2.6 x 3 m, cut glass in a gilded moulding
export function build(ctx) {
  const S = shrineShared(ctx), G = new Group(), wall = new Mesh(new PlaneGeometry(2.4, 2.8), mirrorMaterial(S, { cut: 0.075 })), gold = new MeshStandardMaterial({ color: '#c99a4c', metalness: 1, roughness: 0.35, envMap: S.env.room });
  wall.position.set(0, 1.5, 0); G.add(wall); const bar = (w, h, x, y) => { const b = new Mesh(new BoxGeometry(w, h, 0.08), gold); b.position.set(x, y, 0); b.castShadow = true; G.add(b); };
  bar(2.6, 0.1, 0, 0.05); bar(2.6, 0.1, 0, 2.95); bar(0.1, 2.8, -1.25, 1.5); bar(0.1, 2.8, 1.25, 1.5); const back = new Mesh(new BoxGeometry(2.4, 2.8, 0.03), new MeshStandardMaterial({ color: '#cfc8ba' })); back.position.set(0, 1.5, -0.025); G.add(back);
  G.userData.applyColors = (c, night) => S.setNight(night); return G;
}
