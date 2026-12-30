// A test bench for the people library, outside the scenes: tools/people-demo.mjs builds it into dist-people/.
//   ?view=crowd (default) | near (2 m) | far (20 m) | poses | outfits    &theme=day|night   &pal=shrine|city|beach|winter|village
//   &n=200 (crowd size)   &who=<outfit> &pose=<pose> (near: one person)   &lod=near|far (force)   &still=1
import {
  Vector3, Color, Mesh, PlaneGeometry, BoxGeometry, CylinderGeometry, MeshStandardMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace,
  PointLight, MathUtils, Fog,
} from 'three';
import { mount } from '../../engine.js';
import { makePeople as libPeople } from '../people.js';
import { OUTFITS } from './outfits.js';

const q = new URLSearchParams(location.search);
// &roof=1: everyone under a roof; &roof=half: those left of the middle
const ROOF = q.get('roof') === 'half' ? (x) => (x < 0 ? 1 : 0) : q.get('roof') ? true : undefined, makePeople = (o) => libPeople({ indoors: ROOF, ...(q.get('feet') ? { feet: q.get('feet') === 'mix' ? { socks: 0.7, bare: 0.3 } : q.get('feet') } : {}), ...(q.get('mohr') ? { tablets: true } : {}), ...o, ...(q.get('mid') ? { lod: { close: 0.1, near: 60, far: 80, middle: +q.get('mid') } } : {}) });   // &feet=socks|bare|mix  &mohr=1: clay tablets   &mid=420: levels by size, the level `middle` for whoever is seen lower than so many points (0: never)
const view = q.get('view') || 'crowd', pal = q.get('pal') || 'shrine', N = +(q.get('n') ?? 200);

function paving() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#b9b2a6'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = 168 + ((i * 7 + j * 13) % 9) * 4; x.fillStyle = `rgb(${v},${v - 6},${v - 14})`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
  }
  for (let k = 0; k < 4000; k++) { const v = 150 + Math.random() * 60; x.fillStyle = `rgba(${v},${v - 5},${v - 12},0.25)`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(40, 40); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const demo = {
  id: 'people-demo',
  build(ctx) {
    const { scene, lights } = ctx;
    scene.fog = new Fog(new Color('#cfd6dc'), 40, 260);
    const ground = new Mesh(new PlaneGeometry(240, 240), new MeshStandardMaterial({ map: paving(), roughness: 0.92 }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const stone = new MeshStandardMaterial({ color: '#c9bfae', roughness: 0.85 });
    const lamps = [];
    let cam, people, extras = [];
    const add = (o) => { scene.add(o); extras.push(o); return o; };

    if (view === 'crowd') {
      cam = { pos: new Vector3(0, 1.7, 9), look: new Vector3(0, 0.9, -10), fov: 42 };
      people = makePeople({ count: N, palette: pal, seed: 3, ...(q.get('only') ? { mix: { [q.get('only')]: 1 }, poses: { [q.get('onlyPose') || 'stand']: 1 }, groups: {}, variants: 1 } : {}), area: { x: [-13, 13], z: [-34, 5] }, camera: cam.pos, qibla: 0, still: q.get('still') === '1', ...(q.get('sun') ? { sunShadow: true } : {}), ...(q.get('clear') ? { keepClear: { x: 0, z: 0, r: +q.get('clear') } } : {}), lod: q.get('lod') ? { fixed: q.get('lod') } : undefined });
      for (const [x, z] of [[-6, -4], [6, -9], [-4, -20], [7, -26], [0, 2]]) lamps.push([x, z]);
    } else if (view === 'plaza') {   // as a scene sees people: from a raised spot, 15-70 m away
      cam = { pos: new Vector3(0, 5, 22), look: new Vector3(0, 0, -20), fov: 42 };
      people = makePeople({ count: N, palette: pal, seed: 3, ...(q.get('only') ? { mix: { [q.get('only')]: 1 }, poses: { [q.get('onlyPose') || 'stand']: 1 }, groups: {}, variants: 1 } : {}), area: { x: [-22, 22], z: [-45, 6] }, camera: cam.pos, qibla: 0, still: q.get('still') === '1', lod: q.get('lod') ? { fixed: q.get('lod') } : undefined });
      for (const [x, z] of [[-8, -5], [8, -12], [-6, -25], [9, -32], [0, 3]]) lamps.push([x, z]);
    } else if (view === 'near') {
      const who = q.get('who'), pose = q.get('pose') || 'stand';
      const list = who ? who.split(',') : ['chador', 'manteau', 'shirt'];
      const pts = list.map((of, i) => ({ x: (i - (list.length - 1) / 2) * 0.78, y: 0, z: 0, rot: 0, outfit: of, pose, variant: 0, scale: 1 }));
      people = makePeople({ palette: pal, seed: +(q.get('seed') || 5), points: pts, lod: { fixed: q.get('lod') || 'near' }, still: true });
      const h = +(q.get('h') || 1.45);
      cam = { pos: new Vector3(0, h, 2.0), look: new Vector3(0, h - 0.18, 0), fov: 42 };
      lamps.push([1.5, 2.5]);
    } else if (view === 'face') {
      const who = q.get('who') || 'shirt';
      people = makePeople({ palette: pal, seed: +(q.get('seed') || 5), points: [{ x: 0, y: 0, z: 0, rot: 0, outfit: who, pose: q.get('pose') || 'stand', variant: 0, scale: 1 }], lod: { fixed: 'near' }, still: true });
      const p = people.people[0], hy = { man: 1.61, oldman: 1.57, woman: 1.5, oldwoman: 1.45, boy: 1.17, girl: 1.17 }[p.body];
      cam = { pos: new Vector3(0, hy, 0.75), look: new Vector3(0, hy - 0.02, 0), fov: 30 };
      lamps.push([1.0, 1.5]);
    } else if (view === 'turn') {   // each of `who` (outfit[:pose[:body[:variant]]],...) seen from several sides: &ang=0,45,90,180 &dist= &h= &aim= &fov= &gap= &sun=degrees &ph=walk phase for each angle
      const A = (q.get('ang') || '0,45,90,180').split(',').map(Number), gap = +(q.get('gap') || 0.95), L = (q.get('who') || 'chador').split(','), dist = +(q.get('dist') || 5), h = +(q.get('h') || 1.5), n = L.length * A.length;
      const look = L.map((s, i) => { const [outfit, , body = Object.keys(OUTFITS[outfit].bodies)[0]] = s.split(':'), r = makePeople({ palette: pal, seed: +(q.get('seed') || 5) + i, points: [{ x: 0, y: 0, z: 0, outfit, body }] }).people[0]; return { body, colors: r.colors }; });
      const pts = L.flatMap((s, i) => A.map((a, j) => { const [outfit, pose = 'stand', , variant] = s.split(':'), x = (i * A.length + j - (n - 1) / 2) * gap; return { x, y: pose === 'sitLedge' ? 0.45 : 0, z: 0, rot: a * Math.PI / 180 + (q.get('flat') ? 0 : Math.atan2(x, dist)), outfit, pose, ...look[i], variant: +(variant ?? (q.get('vary') ? j : 0)), scale: 1, ...(q.get('ph') ? { phase: +(q.get('ph').split(',')[j] ?? 0) } : {}) }; }));
      people = makePeople({ palette: pal, seed: +(q.get('seed') || 5), points: pts, lod: q.get('lod') === 'auto' ? undefined : { fixed: q.get('lod') || 'near' }, still: true });
      
      cam = { pos: new Vector3(0, h, dist), look: new Vector3(0, +(q.get('aim') || 0.9), 0), fov: +(q.get('fov') || 30) };
      people.setLOD?.(cam.pos); lamps.push([1.5, 2.5], [-2.5, 1.5]);
    } else if (view === 'far' || view === 'outfits') {
      const ofs = Object.keys(OUTFITS), far = view === 'far';
      const pts = ofs.map((of, i) => ({ x: (i - (ofs.length - 1) / 2) * 0.85, y: 0, z: 0, rot: (i % 3 - 1) * 0.5, outfit: of, pose: i % 2 ? 'walk' : 'stand', scale: 1 }));
      people = makePeople({ palette: pal, seed: 4, points: pts, lod: { fixed: q.get('lod') || (far ? 'far' : 'near') }, still: true });
      cam = far ? { pos: new Vector3(0, 1.6, 20), look: new Vector3(0, 0.85, 0), fov: 42 } : { pos: new Vector3(0, 1.3, 9.5), look: new Vector3(0, 0.85, 0), fov: 42 };
      lamps.push([0, 3]);
    } else {   // poses
      const of = q.get('who') || 'shirt';
      const poses = ['stand', 'walk', 'phone', 'prayStand', 'ruku', 'sujud', 'sitCross', 'sitLedge', 'lean', 'holdChild'];
      const pts = poses.map((p, i) => ({ x: (i - (poses.length - 1) / 2) * 1.15, y: p === 'sitLedge' ? 0.45 : 0, z: 0, rot: p === 'lean' ? Math.PI : p === 'sujud' || p === 'ruku' ? Math.PI / 2 : 0.3, outfit: of, pose: p, scale: 1 }));
      pts.push({ x: pts[9].x + 0.44, y: 0, z: 0, rot: 0.3, outfit: 'boy', pose: 'holdParent', scale: 1 });
      people = makePeople({ palette: pal, seed: 6, points: pts, lod: { fixed: q.get('lod') || 'near' }, still: true });
      const ledge = add(new Mesh(new BoxGeometry(0.9, 0.45, 0.5), stone)); ledge.position.set(pts[7].x, 0.225, -0.12);
      const lx = pts[8].x, rail = add(new Mesh(new BoxGeometry(0.9, 0.06, 0.08), new MeshStandardMaterial({ color: '#3a3d42', roughness: 0.5, metalness: 0.6 })));
      rail.position.set(lx, 1.0, -0.42);
      for (const dx of [-0.4, 0.4]) { const post = add(new Mesh(new CylinderGeometry(0.02, 0.02, 1.0, 8), rail.material)); post.position.set(lx + dx, 0.5, -0.42); }
      cam = { pos: new Vector3(0, 1.6, 7.5), look: new Vector3(0, 0.75, 0), fov: 42 };
      lamps.push([0, 2.5]);
    }
    scene.add(people.group);
    if (q.get('hide')) for (const m of people.group.children) m.visible = q.get('hide') === 'shadow' ? !m.name.includes('shadow') : false;
    window.__people = people;
    // warm lamps for the night (a courtyard's lights), off by day
    const pl = lamps.map(([x, z]) => { const l = new PointLight(0xffc98a, 0, 18, 1.6); l.position.set(x, 3.2, z); scene.add(l); return l; });
    const sky = new Color(), gDay = new Color('#8f8676'), gNight = new Color('#1a1712');
    return {
      camera: cam, flock: { yMin: 18, yMax: 30, zMin: -90, zMax: -40 },
      update(t, dt, camera) { people.update(t, dt, camera); },
      applyColors(col, night) {
        const { hemi, back, key } = lights;
        hemi.color.copy(col.sky2).lerp(new Color('#3a4a66'), night); hemi.groundColor.copy(gDay).lerp(gNight, night);
        hemi.intensity = MathUtils.lerp(1.15, 0.5, night);
        key.position.set(-30, 45, 25); key.color.set('#fff3e0').lerp(new Color('#9fb3d6'), night); key.intensity = MathUtils.lerp(3.2, 0.35, night);
        back.intensity = MathUtils.lerp(0.6, 0.1, night);
        for (const l of pl) l.intensity = 26 * MathUtils.smoothstep(night, 0.3, 1.0);
        scene.fog.color.copy(col.sky3);
        people.applyColors(col, night); if (q.get('sun')) people.setSun(key.position, 1 - night);
      },
    };
  },
};

const stage = document.getElementById('stage');
const v = mount(stage, demo, { theme: q.get('theme') === 'night' ? 'night' : 'day', still: q.get('still') === '1', preserve: true });
window.__view = v; window.__demo = { makePeople };
const s = window.__people.stats();
document.getElementById('info').textContent = `${s.people} people · ${s.draws} draws · ${(s.tris / 1000).toFixed(0)}k tris`;
