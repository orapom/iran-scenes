// What gilding and glazed tile reflect: two small prefiltered environments for a shrine courtyard, made at start-up.
// Gilded copper only reads as gold when it mirrors something, and what it mirrors in a shrine is always the same: the
// sky above, a ring of dark glazed-tile arcades round the horizon with pale frames and lit niches, other gold here and
// there, and the pale marble paving below. By night: a black sky, the courtyard's lamps as bright warm specks round
// the horizon and the floodlit paving below.
//
//   const env = shrineEnvironments(renderer, { sunDir, wallTop: 0.2, tile: '#16233f', floor: '#9c9a94' });
//   material.envMap = night ? env.night : env.day;
//   sky: [horizon, zenith] as linear rgb triples: a deeper blue sky than the default, so that polished gold facing it turns
//   silver-blue (photo a13)
//   floorVary: 0..1, sunlit paving and dark carpets by turns on the floor round about: streaks on a gilded shaft
//   env.room: the inside of a lamp-lit, mirror-lined room (chandeliers overhead, pale walls, a warm floor), day or night
import { Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide, PMREMGenerator, Color, Vector3 } from 'three';

export function shrineEnvironments(renderer, o = {}) {
  const pm = new PMREMGenerator(renderer);
  const sunDir = (o.sunDir || new Vector3(0.4, 0.75, 0.5)).clone().normalize();
  const make = (night) => {   // 0 day, 1 night, 2 a room
    const sc = new Scene();
    const mat = new ShaderMaterial({
      side: BackSide, depthWrite: false,
      uniforms: {
        uSun: { value: sunDir }, uNight: { value: night }, uWallTop: { value: o.wallTop ?? 0.2 },
        uTile: { value: new Color(o.tile ?? '#16233f') }, uFrame: { value: new Color(o.frame ?? '#8f9aa6') },
        uFloor: { value: new Color(o.floor ?? '#a19d95') }, uGold: { value: new Color(o.gold ?? '#c08a3a') },
        uLampCol: { value: new Color(o.lamp ?? '#ffd08a') },
      },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uSun, uTile, uFrame, uFloor, uGold, uLampCol; uniform float uNight, uWallTop; varying vec3 vD;
        void main(){
          vec3 d = normalize(vD); float y = d.y, az = atan(d.z, d.x);
          vec3 c;
          if (uNight < 0.5) {
            // a hot clear sky: deep blue overhead, milky and pale toward the horizon, brighter on the sun's side
            c = mix(vec3(${(o.sky?.[0] ?? [1.25, 1.27, 1.3]).map((v) => v.toFixed(3)).join(', ')}), vec3(${(o.sky?.[1] ?? [0.4, 0.54, 0.9]).map((v) => v.toFixed(3)).join(', ')}), pow(clamp(y, 0.0, 1.0), 0.55));
            c *= 0.85 + 0.35 * max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0);
            // the arcades round the horizon: dark tile, pale frames every few degrees, other gold now and then
            float top = uWallTop + 0.025 * sin(az * 5.0) + 0.05 * smoothstep(0.75, 0.95, sin(az * 2.0 + 0.7));
            float wall = 1.0 - smoothstep(top - 0.012, top + 0.012, y);
            vec3 t = mix(uTile, uFrame, smoothstep(0.55, 0.95, sin(az * 44.0)) * 0.55);
            t = mix(t, uGold, smoothstep(0.93, 0.995, sin(az * 3.0 + 2.0)) * 0.85);
            t *= 0.75 + 0.45 * smoothstep(0.0, uWallTop, y);
            c = mix(c, t, wall);
            if (y < -0.04) c = mix(c, uFloor${o.floorVary ? ` * mix(${(1 - o.floorVary).toFixed(2)}, ${(1 + o.floorVary * 0.7).toFixed(2)}, smoothstep(-0.35, 0.55, sin(az * 3.0 + 0.4) * 0.6 + sin(az * 7.0 + 1.3) * 0.5))` : ''}, smoothstep(0.0, 0.25, -y - 0.04));
            float s = max(dot(d, uSun), 0.0);
            c += vec3(1.0, 0.95, 0.85) * (pow(s, 700.0) * 50.0 + pow(s, 18.0) * 1.1 + pow(s, 3.0) * 0.22);
          } else if (uNight > 1.5) {
            // pale mirror-work walls broken into bright and dim panels, a dark dado, lamps in clusters above
            c = mix(vec3(0.42, 0.42, 0.41), vec3(0.62, 0.58, 0.50), smoothstep(-0.1, 0.7, y));
            c *= 0.22 + 0.95 * smoothstep(-0.7, 0.9, sin(az * 9.0 + y * 7.0) * sin(az * 4.0 - y * 13.0 + 1.0));
            c = mix(c, vec3(0.30, 0.29, 0.24), smoothstep(0.02, -0.25, y));
            float cl = pow(max(0.0, sin(az * 4.0 + 0.6)), 10.0) * smoothstep(0.28, 0.42, y) * smoothstep(0.75, 0.55, y);
            c += vec3(1.0, 0.86, 0.62) * (cl * 6.0 + pow(max(y, 0.0), 14.0) * 5.0);
          } else {
            c = mix(vec3(0.02, 0.028, 0.055), vec3(0.004, 0.007, 0.018), clamp(y, 0.0, 1.0));
            float band = smoothstep(-0.02, 0.03, y) * (1.0 - smoothstep(0.08, uWallTop + 0.05, y));
            c += band * (uTile * 0.9 + uLampCol * pow(max(0.0, sin(az * 23.0)), 28.0) * 3.2);
            c += uLampCol * pow(max(0.0, sin(az * 7.0 + 1.0)), 60.0) * band * 3.5;
            if (y < 0.0) c = mix(uLampCol * 0.45, uFloor * 0.18, clamp(-y * 1.6, 0.0, 1.0));
          }
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    sc.add(new Mesh(new SphereGeometry(10, 64, 32), mat));
    const rt = pm.fromScene(sc, 0, 0.1, 100);
    mat.dispose();
    return rt.texture;
  };
  const env = { day: make(0), night: make(1), room: make(2) };
  pm.dispose();
  return env;
}
