// ارگ کریم‌خان، شیراز. Metres. +x north along the entrance face, +z east.
import { Vector3, Group, Color, PCFShadowMap, Mesh, PlaneGeometry } from 'three';
import { assembly } from './arg-karim-khan/assembly.js';
import { surfaces } from './arg-karim-khan/surfaces.js';
import { garden } from './arg-karim-khan/garden.js';
import { build as eaves, courtRuns } from './arg-karim-khan/parts/eaves.js';
import { build as parapet, parapetRuns } from './arg-karim-khan/parts/brick-parapet.js';
import { build as columns, talarColumns } from './arg-karim-khan/parts/talar-column.js';
import { WINGS } from './arg-karim-khan/wing-layout.js';
import { build as wideWindows } from './arg-karim-khan/parts/wide-window.js';
import { build as doorBays } from './arg-karim-khan/parts/door-bay.js';
import { build as stepRails } from './arg-karim-khan/parts/step-rail.js';
import { build as carvedDado } from './arg-karim-khan/parts/carved-dado.js';
import { build as talarWalls } from './arg-karim-khan/parts/talar-walls.js';
import { build as orosiInside } from './arg-karim-khan/parts/orosi-inside.js';
import { build as roomVaults } from './arg-karim-khan/parts/room-vault.js';
import { build as roomWalls } from './arg-karim-khan/parts/room-walls.js';
import { build as roomDoors } from './arg-karim-khan/parts/room-door.js';
import { build as passageCeilings } from './arg-karim-khan/parts/passage-ceiling.js';
import { build as hashtiRibs } from './arg-karim-khan/parts/hashti-dome.js';
import { build as gateLeaves } from './arg-karim-khan/parts/gate-door.js';
import { build as gatePlaque } from './arg-karim-khan/parts/gate-plaque.js';
import { RANGES, basis } from './arg-karim-khan/parts/ranges.js';
import { build as bathColumns, BATH_COLUMNS } from './arg-karim-khan/parts/bath-column.js';
import { build as bathBands } from './arg-karim-khan/parts/bath-bands.js';
import { build as bathRelief } from './arg-karim-khan/parts/bath-relief.js';
import { build as awnings } from './arg-karim-khan/parts/rolled-awning.js';
import { build as spandrelTiles } from './arg-karim-khan/parts/spandrel-tiles.js';
import { build as lamps } from './arg-karim-khan/parts/court-lamps.js';
import { build as tableau } from './arg-karim-khan/parts/court-tableau.js';
import { build as towerInside } from './arg-karim-khan/parts/tower-inside.js';
import { build as plazaPaving } from './arg-karim-khan/parts/plaza-paving.js';
import { build as footingPit } from './arg-karim-khan/parts/footing-pit.js';
import { build as lanternPosts } from './arg-karim-khan/parts/lantern-post.js';
import { build as furniture } from './arg-karim-khan/parts/square-furniture.js';
import { build as squarePlanting } from './arg-karim-khan/parts/square-planting.js';
import { build as squarePeople } from './arg-karim-khan/parts/square-people.js';
import { LANTERNS, SEATS, BINS, BOLLARDS } from './arg-karim-khan/square-layout.js';
import { build as townBuildings } from './arg-karim-khan/parts/town-buildings.js';
import { build as townStreets } from './arg-karim-khan/parts/town-streets.js';
import { build as townLamps } from './arg-karim-khan/parts/town-lamps.js';
import { build as townTrees } from './arg-karim-khan/parts/town-trees.js';
import { townNear } from './arg-karim-khan/parts/town-near.js';
import { build as townCars } from './arg-karim-khan/parts/town-cars.js';
import { build as courtFlags } from './arg-karim-khan/parts/court-flags.js';
import { TOWERS, CENTRE } from './arg-karim-khan/tower-layout.js';
import { FLOOR } from './arg-karim-khan/wing-layout.js';
import { partHooks } from '../lib/part.js';
import { viewCull } from './arg-karim-khan/view-cull.js';
import { sunLight } from '../lib/sun-light.js';

const views={
  // Eye height 1.7 m, looking ~28° off the tower's lean (toward -x) so its
  // outer edge stands against the sky; the long wall and tile panel stay in view.
  street:[[-50.5,1.7,87],[-37,8.2,61.5],52],
  footing:[[-57.2,2.55,72.6],[-46.6,1.8,61.9],49.5],
  gate:[[-2.1,2.08,80],[0,5.45,62.3],44],
  garden:[[0,1.52,44.7],[0,3.24,4],48],
  rooms:[[13.5,2.7,-54.2],[11.4,4.3,-47.76],66],
  bath:[[-28.3,.83,50.8],[-31.16,.92,53.94],76],
  warm:[[-14.34,.7,49.16],[-14.3,1.83,54.6],75],
  aerial:[[-90,128,111],[0,3,0],47]
};

export default {
  id:'arg-karim-khan',
  sitemap:()=>import('./arg-karim-khan/sitemap.js'),
  label:{province:'فارس',city:'شیراز',place:'ارگ کریم‌خان'},
  sky:{date:'2026-12-22',time:'13:25'},   // it opens on the hour it was composed for: the winter sun in the south-south-west, 33 degrees up
  *build(ctx) {   // stops at each yield: the page goes on while the citadel is made
    const {scene,renderer,lights:{key,back,hemi}}=ctx;
    const params=new URLSearchParams(location.search), requested=params.get('view');
    const [pos,look,fov]=Object.hasOwn(views,requested)?views[requested]:views.street;
    const root=new Group(); root.name='Arg-e Karim Khan'; scene.add(root);
    const night={value:0}, M=surfaces(night); yield;
    const solids=assembly(root,M); yield;
    root.add(eaves(ctx,courtRuns()));yield;root.add(parapet(ctx,parapetRuns()));yield;root.add(columns(ctx,talarColumns()));yield;root.add(stepRails(ctx,WINGS));yield;root.add(orosiInside(ctx,WINGS));yield;
    root.add(hashtiRibs(ctx,[0,6.05,53.1]));yield;root.add(gatePlaque(ctx,basis(RANGES.east,0,3.52,-.3)));
    // today's display, at the back of the first room south of the west talar
    const scene0=basis(RANGES.west,-WINGS.west.bays.find(b=>b.s===1&&b.j===1).u,FLOOR,-8.51);
    root.add(awnings(ctx,WINGS));yield;root.add(spandrelTiles(ctx,WINGS));yield;root.add(lamps(ctx,true));yield;root.add(tableau(ctx,scene0));
    root.add(bathColumns(ctx,BATH_COLUMNS,M)); yield; root.add(bathRelief(ctx,true,M));yield;root.add(bathBands(ctx,true,M));
    const leaves=gateLeaves(ctx,true); root.add(leaves); solids.push(leaves); yield;
    for(const part of [wideWindows,doorBays,carvedDado,talarWalls,roomVaults,roomWalls,roomDoors,passageCeilings]) { const o=part(ctx,WINGS,M); root.add(o); solids.push(o); yield; }
    const towers=towerInside(ctx,true); root.add(towers); yield; const shut=Object.values(towers.userData.solids); solids.push(...shut.map(s=>s[0]));
    const storey=(k,i)=>towers.userData.floors[k][i];
    const flags=courtFlags(ctx,true,M); yield; const plaza=plazaPaving(ctx,true,M); yield; const pit=footingPit(ctx,true,M); yield; root.add(flags,plaza,pit); solids.push(pit.getObjectByName('Pit wall'),pit.getObjectByName('Lamp boxes'));
    const posts=garden(root,M); yield;
    const lanterns=lanternPosts(ctx,LANTERNS), things=furniture(ctx,{seats:SEATS,bins:BINS,bollards:BOLLARDS},M); yield; const planting=squarePlanting(ctx,true,M); yield; root.add(lanterns,things,planting,squarePeople(ctx,true)); yield;
    posts.push(...lanterns.userData.posts,...things.userData.posts,...planting.userData.posts);
    // The low rims are within a single step. Keep feet out of the basins
    // while allowing the rest of the paving to be explored.
    posts.push([-30.7,53.2,1.28]);
    for(let i=0;i<=15;i++) posts.push([scene0.elements[12]-2.25+.3*i,scene0.elements[14]+2.95,.16]);   // its rope
    for(const [x,z] of BATH_COLUMNS) posts.push([x,z,.3]);
    for(const {m} of talarColumns()) posts.push([m.elements[12],m.elements[14],.42]);
    for(let i=-2;i<=2;i++) posts.push([11+i*.85,53.1,1.15]);   // the basin in the room north of the hashti
    for(const x of [-10.12,-18.48]) for(const z of [52.47,53.025,53.58]) posts.push([x,z,.9]);
    // Draw the large occluders (walls, towers, paving) first and the leaf cards
    // last, so leaves and rooms hidden behind the walls fail the depth test
    // before shading. Opaque only: the picture is unchanged.
    for(const o of root.children) if(['brick','tower','ashlar','limestone','lime','chalk'].includes(o.name)) o.renderOrder=-1;
    for(const k of ['Orchard and street planting','Orange trees']) root.getObjectByName(k).renderOrder=1;
    for(const o of [...flags.children,...plaza.children]) o.renderOrder=-1;
    const surround=new Mesh(new PlaneGeometry(200,232).rotateX(-Math.PI/2),M.paving);
    const tex=surround.geometry.attributes.uv;
    for(let i=0;i<tex.count;i++) tex.setXY(i,50*tex.getX(i),58*tex.getY(i));
    surround.position.y=-1.3; scene.add(surround);
    const cars=townCars(ctx); yield; const lamps2=townLamps(ctx), trees2=townTrees(ctx); yield; posts.push(...cars.userData.posts,...lamps2.userData.posts,...trees2.userData.posts);
    root.add(townBuildings(ctx)); yield; root.add(townStreets(ctx),trees2,lamps2,cars,townNear()); yield;   // beyond the paved square
    const cold=new Color(0x8ca6d7);
    ctx.camera.near=.12; ctx.camera.far=2000; ctx.camera.updateProjectionMatrix();
    scene.fog.near=90; scene.fog.far=530;
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=PCFShadowMap;
    renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
    // the real sun, by night the moon (src/lib/sun-light.js)
    key.shadow.mapSize.set(4096,4096); key.shadow.normalBias=.046; scene.add(key.target);
    const light=sunLight(ctx,key,{north:309.74,box:[[-62,-2,-66],[62,17,72]],dir:new Vector3(-145,97,42),bias:.035});
    const hooks=partHooks(root);
    // Only what can be seen is drawn (after the hooks are collected; the people walk and the display hides itself).
    if(!params.has('nocull')) { const out=['People on the square','Town streets','Town buildings','Town lamps','Lantern posts'].map(k=>root.getObjectByName(k)); scene.userData.cull=viewCull(scene,renderer,root,{keep:[...out,root.getObjectByName('Wax-figure scene')],outside:out,
      near:{'Room vaults':16,'Room walls':75,'Room doors':95,'Passage ceilings':20,'Hashti dome ribs':25,'Bath plasterwork':20,'Bath band net':20,'Bath reliefs':20,arabesque:20,bathBand:20,bathScroll:20}}); }
    return {
      camera:{pos:new Vector3(...pos),look:new Vector3(...look),fov},
      sky:{ndc:[-.84,.74]},
      flock:{yMin:26,yMax:38,zMin:7,zMax:35},
      explore:{
        bounds:[[-77,-89],[76,-89],[76,106],[-77,106]],ground:[...plaza.userData.ground,...pit.userData.ground,...flags.userData.ground,root.getObjectByName('floor'),root.getObjectByName('stair'),root.getObjectByName('bathfloor'),root.getObjectByName('warmfloor'),...Object.keys(TOWERS).map(k=>storey(k,0))].filter(Boolean),solids:()=>solids,posts,
        // the roofs and the walk behind the breastwork, joined to the ground floor by the stairs beside the three talars and those in the towers
        levelId:'g',levels:[{id:'roof',ground:[...['roof','brick','stair','wallstair','tower'].map(k=>root.getObjectByName(k)),...Object.keys(TOWERS).map(k=>storey(k,2))],solids:()=>[...solids,...shut.map(s=>s[3]),root.getObjectByName('Brick parapet')],posts:[]},
          // the two upper storeys of each tower that can be entered
          ...Object.entries(TOWERS).flatMap(([k,t])=>[1,2].map(i=>({id:k+i,ground:[storey(k,i-1),storey(k,i)],solids:()=>[towers.userData.solids[k][i]],posts:[],
            bounds:[[-3.6,-3.6],[3.6,-3.6],[3.6,3.6],[-3.6,3.6]].map(([x,z])=>[t.x*CENTRE[0]+x,-t.y*CENTRE[1]+z])})))],
        fly:{maxY:175,up:38},cell:.11, debug:params.has('debug')
      },
      update(t,dt,cam){
        hooks.update(t,dt,cam);
        // From high up nothing is close: a farther near plane keeps the asphalt's few centimetres apart from the ground under it.
        const near=cam.position.y>60?1.6:cam.position.y>19?.6:.12;
        if(cam.near!==near){ cam.near=near; cam.updateProjectionMatrix(); }
        if(pos===views.street[0]&&cam.aspect<.86) cam.lookAt(-45.9,7.6,60.8);
        if(M.water.normalMap) M.water.normalMap.offset.set(t*.011,t*.007);
      },
      applyColors(col,n,sky){
        light.follow(sky,n);
        night.value=n; hooks.applyColors(col,n);
        key.color.set(0xfff6e9).lerp(cold,n);
        key.intensity=(3.49-3.2*n)*light.k; back.intensity=.24-.14*n;
        hemi.intensity=(1.5-1.16*n)*light.open;
        hemi.groundColor.set(0xe8d6bd).lerp(cold,n);
        M.sash.emissiveIntensity=.78-.57*n;
        M.sky.emissiveIntensity=1.55-1.3*n;
        M.glass.emissive.set(0x402514).multiplyScalar(.68*n);
        M.water.userData.sky.value.copy(col.sky2).lerp(col.sky3,.6).multiplyScalar(1-.55*n);
      }
    };
  }
};
