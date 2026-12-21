// Small carving helpers for the colossi's complete heads (gate-bull-head.js, gate-manbull-head.js): each returns
// ordinary solids for gate-sculpt.js in the figure frame of gate-figures.js (metres, +x forward, y up from the plinth
// top, +z toward the passage). Ridges as chains of round cones, rolled curls as a ring with a seed, a carved eye.
export const ell = (c,r,k=.02,reg=0) => ({t:'ell',c,r,k,reg});
export const box = (c,h,rr,k=.02,reg=0,m) => ({t:'box',c,h,rr,k,reg,m});
export const cap = (a,b,ra,rb=ra,k=.01,reg=0) => ({t:'cap',a,b,ra,rb,k,reg});
export const tor = (c,n,R,r,k=.004,reg=0) => ({t:'tor',c,n,R,r,k,reg});
export const cut = p => ({...p,op:'s'});
export const tilt = a => [Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1];

// Last coordinate of each station is the radius.
export function ridge(P,points,k=.008,reg=0,incise=false) {
  for(let i=1;i<points.length;i++) {
    const a=points[i-1], b=points[i];
    const p=cap(a.slice(0,3),b.slice(0,3),a[3],b[3],k,reg);
    P.push(incise ? cut(p) : p);
  }
}

// A rolled end, with an off-axis seed tucked against the outer turn.
export function curl(P,c,n,r,reg=1) {
  const [x,y,z]=c, [a,,b]=n;
  // Sink the outside turn into a rounded bed and open it to the seed.
  P.push(ell([x-.54*a*r,y,z-.54*b*r],[.93*r,.93*r,.93*r],.18*r,reg),
    tor([x-.065*r*a,y,z-.065*r*b],n,.668*r,.325*r,.09*r,reg),
    ell([x+r*(.113*a-.153*b),y-.092*r,z+r*(.113*b+.153*a)],
        [.45*r,.43*r,.45*r],.07*r,reg));
}

// Local axes run from tear duct to temple, up, and out. The two lids converge
// at the canthi. Leave the eye stone plain inside the raised outline.
export function eye(P,s,x,y,z,angle,w) {
  const u=Math.cos(angle), v=Math.sin(angle);
  function mark(t,h,d,r) {
    return [x+w*(d*u-t*v),y+w*h,s*(z+w*(d*v+t*u)),w*r];
  }
  const line=(pts,k)=> {
    const smooth=[];
    for(let i=0;i<pts.length-1;i++) {
      const a=pts[i-1]||pts[i], b=pts[i], c=pts[i+1], d=pts[i+2]||c;
      smooth.push(b,b.map((x,j)=>(9*(x+c[j])-a[j]-d[j])/16));
    }
    smooth.push(pts.at(-1));
    ridge(P,smooth.map(p=>mark(...p)),w*k*.35);
  };
  P.push(box(mark(0,.034,-.105,0).slice(0,3),[.302*w,.362*w,.886*w],
    .293*w,.097*w,7,[u,0,s*v,0,1,0,-s*v,0,u]));
  line([[-1,-.06,.015,.067],[-.66,.235,.2,.117],[-.27,.412,.25,.126],
        [.16,.433,.254,.123],[.59,.32,.215,.114],[1,.08,0,.075],[1.2,.1,-.09,.035]],.055);
  line([[-1,-.06,.01,.055],[-.57,-.261,.189,.09],[-.12,-.342,.235,.099],
        [.34,-.299,.22,.095],[.74,-.121,.144,.076],[1,.08,0,.055]],.046);
  line([[-1.28,.44,-.075,.23],[-.73,.77,.148,.264],[-.24,.895,.179,.273],
        [.36,.889,.114,.244],[.94,.68,-.02,.16],[1.42,.34,-.21,.075]],.16);
}
