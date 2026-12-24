// How the two mountains' rock is drawn: buff limestone in beds, each a little different, grey crust and scrub on the N sides, dark hollows under the
// ledges (relief.js has worked all that out into one picture); close by a grain of its own. GLSL for the land's shader (landscape.js).
const f = (v) => v.toFixed(1);
// box: x0, x1, z0, z1 of the sheet
export const mountainLook = ([x0, x1, z0, z1]) => `
        if (rock > 0.01) {
          vec2 mu = (vW.xz - vec2(${f(x0)}, ${f(z0)})) / vec2(${f(x1 - x0)}, ${f(z1 - z0)}); vec4 mt = texture2D(uMt, mu); vec2 mn = mt.rg * 2.0 - 1.0; nMt = normalize(vec3(mn.x, sqrt(max(0.02, 1.0 - dot(mn, mn))), mn.y));
          nMt = normalize(mix(nW0, nMt, smoothstep(0.0, 0.3, rock)));
          vec4 n1 = texture2D(uNoise, vW.xz * 0.0011 + 0.3), n2 = texture2D(uNoise, vW.xz * 0.0083);
          // warm buff to grey, in broad patches and bed by bed
          float grey = smoothstep(0.42, 0.68, n1.r * 0.55 + n2.g * 0.35 + (0.45 - mt.b) * 0.6);
          rc = mix(vec3(0.79, 0.60, 0.395), vec3(0.665, 0.55, 0.42), grey) * (mt.b / 0.405) * (0.9 + 0.2 * n2.b);
          rc = mix(rc, rc * vec3(1.06, 0.97, 0.86), smoothstep(0.55, 0.75, n2.a) * 0.7);
          rc = mix(rc, vec3(0.062, 0.068, 0.036), min(1.0, mt.a * 1.02));
          // where the rock stands upright the picture, laid on from above, runs out in streaks: there the beds are drawn along the wall
          float wall = smoothstep(0.62, 0.42, nW0.y); if (wall > 0.0) { float al = abs(nW0.x) > abs(nW0.z) ? vW.z : vW.x, hy = vW.y + al * 0.16 + (n1.g - 0.5) * 26.0 + (texture2D(uNoise, vec2(al, vW.y) * 0.013).r - 0.5) * 7.0; vec4 b1 = texture2D(uNoise, vec2(al * 0.0016, hy * 0.021)), b2 = texture2D(uNoise, vec2(al * 0.006 + 0.3, hy * 0.075)), c1 = texture2D(uNoise, vec2(al * 0.03, hy * 0.012 + 0.2)), c2 = texture2D(uNoise, vec2(al, vW.y) * 0.05);
            float k = (0.55 + 0.75 * smoothstep(0.3, 0.62, b1.g)) * (0.6 + 0.7 * smoothstep(0.36, 0.56, b2.g)) * (1.0 - 0.4 * smoothstep(0.58, 0.72, c1.b)) * (0.8 + 0.4 * c2.r); vec3 w = mix(vec3(0.70, 0.56, 0.40), vec3(0.50, 0.44, 0.37), grey) * k; w = mix(w, vec3(0.07, 0.075, 0.04), smoothstep(0.72, 0.78, c2.g) * 0.7);
            rc = mix(rc, w, wall); tH += wall * (b1.g * 5.0 + b2.g * 1.6); nMt = normalize(mix(nMt, nW0, wall)); }
          // close by: grit and cracks laid on from the side the rock looks to
          float nr = smoothstep(420.0, 60.0, vDist); if (nr > 0.0) { vec3 an = abs(nMt); vec2 tp = an.y > 0.62 ? vW.xz : an.x > an.z ? vW.zy : vW.xy; vec4 a = texture2D(uNoise, tp * 0.045), c = texture2D(uNoise, tp * 0.21 + 0.4); rc *= mix(1.0, (0.62 + 0.76 * a.g) * (0.66 + 0.68 * c.r) * (1.0 - 0.45 * smoothstep(0.62, 0.72, c.b)), nr); tH += nr * (a.g * 0.8 + c.r * 0.25); }
        }`;
