// The west bulls' heads as built (the complete state), added to bullPrims(): a squared jaw and chin, an incised
// mouth, flared nostrils, raised lids, cupped ears, paired horns sweeping out and up, a forelock in courses of curls,
// the mane in rolled curls behind the ears and the dewlap's locks. The faces are lost on all four bulls; the forms are
// an interpretation from the surviving bodies and the bull capitals, at the report's sizes (horns ~2.3 m apart).
import {ell,box,cap,tor,cut,tilt,ridge,curl,eye} from './gate-head-carving.js';

// Append to bullPrims(). The old poll reaches y=5.52, so the horns sweep
// sideways first, clearing the brow before their points turn up and in.
export function bullHeadPrims() {
  const P=[
    box([.205,4.845,0],[.36,.45,.638],.23,.16),
    box([.54,4.51,0],[.282,.557,.444],.159,.145,0,tilt(.49)),
    ell([.59,4.55,0],[.269,.487,.36],.13),
    // Deep jaw, a distinct chin and a broad, flattened nose leather
    box([.538,4.114,0],[.505,.288,.427],.133,.109,0,tilt(-.117)),
    box([.823,3.863,0],[.337,.172,.438],.091,.057),
    box([.912,4.085,0],[.286,.191,.477],.108,.076),
    ell([1.115,4.128,0],[.102,.157,.342],.054),
    ell([.13,3.834,0],[.228,.484,.356],.12)
  ];
  for(const s of [-1,1]) {
    const side=pts=>pts.map(([x,y,z,r])=>[x,y,s*z,r]);
    P.push(box([.094,4.417,s*.379],[.345,.419,.313],.208,.112,0,tilt(.097)),
           ell([.34,4.798,s*.483],[.211,.229,.183],.051));
    eye(P,s,.471,4.802,.599,.82,.179);
    // Malar ridge narrows into the side of the bridge.
    ridge(P,side([[.235,4.57,.644,.068],[.45,4.55,.504,.068],
      [.613,4.407,.392,.041],[.725,4.256,.39,.03]]),.046);
    ridge(P,side([[.09,5.042,.65,.074],[.35,5.039,.598,.091],
      [.521,4.995,.467,.089],[.623,4.865,.328,.046],[.783,4.566,.188,.029]]),.044);
    // Flared nostril set diagonally across the corner, with a rolled upper rim
    P.push(ell([1.064,4.145,s*.356],[.161,.164,.15],.039));
    ridge(P,side([[1.21,4.093,.313,.026],[1.218,4.175,.337,.032],
      [1.184,4.223,.406,.035],[1.115,4.218,.474,.031],[1.038,4.146,.478,.029]]),.022);
    ridge(P,side([[1.243,4.089,.352,.059],[1.194,4.139,.389,.071],
      [1.129,4.146,.446,.064],[1.061,4.113,.495,.031]]),.016,0,true);
    ridge(P,side([[1.185,3.965,0,.019],[1.18,3.954,.194,.02],
      [1.164,3.954,.34,.026],[1.149,3.956,.403,.026],[1.12,3.96,.44,.026],
      [1.067,3.964,.456,.022],[.899,3.973,.46,.022],
      [.735,3.99,.466,.02],[.626,4.022,.437,.012]]),.009,0,true);

    // Ear leaf, hollowed towards the viewer, below the horn socket.
    ridge(P,side([[-.169,4.807,.662,.126],[-.239,4.812,.899,.14],
      [-.35,4.878,1.06,.105],[-.526,4.986,1.178,.018]]),.037);
    ridge(P,side([[-.088,4.82,.857,.074],[-.165,4.848,.975,.094],
      [-.275,4.912,1.1,.065],[-.432,4.974,1.157,.02]]),.013,0,true);
    ridge(P,side([[-.285,5.14,.484,.179],[-.243,5.194,.716,.158],
      [-.145,5.205,.92,.135],[.004,5.224,1.075,.109],
      [.119,5.256,1.133,.095],[.235,5.31,1.15,.078],[.347,5.398,1.146,.055],[.457,5.555,1.075,.018]]),.025);
    P.push(tor([-.215,5.195,s*.78],[.42,.1,s*.9],.151,.021,.01));

    // Segmented mane follows the arc behind the ear. Project it beyond
    // the existing high point of the neck so it reads on the passage side.
    for(let i=0;i<12;i++) {
      const a=-1.02+i*.178, x=-.42-.757*Math.cos(a), y=4.324+.789*Math.sin(a);
      const z=[.944,.928,.902,.873,.85,.839,.838,.84,.843,.84,.831,.837][i];
      curl(P,[x,y,s*z],[0,0,s],.071);
      P.push(cap([x+.05,y,s*(z-.041)],[x+.195,y-.03,s*(z-.006)],.067,.056,.011,1));
    }
    ridge(P,side([[.389,3.975,.254,.064],[.248,3.787,.28,.065],
      [.132,3.585,.248,.043],[.07,3.484,.21,.036]]),.04);
  }
  // Forelock laid in diminishing courses over the square frontal bone.
  for(let j=0;j<4;j++) {
    const n=[5,6,7,6][j];
    for(let i=0;i<n;i++) {
      const z=(i-(n-1)/2)*.14;
      const x=[.606,.566,.52,.42][j]-.17*z*z;
      const y=5.015+j*.121+.27*z*z;
      const a=[.04,.21,.51,.91][j];
      P.push(ell([x-.065,y-.046,z],[.118,.101,.086],.025,1));
      curl(P,[x+.032,y+.021,z],[Math.cos(a),Math.sin(a),0],.075);
    }
  }
  for(let i=-2;i<=2;i++) {
    const z=i*.107;
    P.push(cap([.441-z*z,3.925,z],[.317-1.12*z*z,3.542+.8*z*z,z],.063,.053,.013,1));
    curl(P,[.359-1.12*z*z,3.575+.8*z*z,z],[1,0,0],.054);
  }
  return P;
}
