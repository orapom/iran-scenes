// The colossi's undecorated hide, sampled while the solids are laid out (gate-bull-body.js, gate-manbull-body.js):
// the distances of gate-sculpt.js in plain JS, and skin(), which finds the surface along a ray from inside the stone.
const len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);
const clampTo=(x,a,b)=>Math.max(a,Math.min(b,x));
const clamp=x=>Math.max(0,Math.min(1,x));
export function distance(p,x,y,z) {
  if(p.t==='loft'){
    const S=p.st, s=clampTo(p.ax?y:x,S[0][0],S.at(-1)[0]), o=p.ax?x:y;
    let i=0; while(i<S.length-2&&s>S[i+1][0]) i++;
    const a=S[i], b=S[i+1], t=(s-a[0])/(b[0]-a[0]), v=k=>a[k]+(b[k]-a[k])*t;
    const ho=v(3),hz=v(4),r=(p.rf??.8)*Math.min(ho,hz), qo=Math.abs(o-v(1))-ho+r, qz=Math.abs(z-v(2))-hz+r;
    const d=len(Math.max(qo,0),Math.max(qz,0),0)+Math.min(Math.max(qo,qz),0)-r, e=Math.abs((p.ax?y:x)-s);
    return e>0?len(Math.max(d,0),e,0):d;
  }
  if(p.t==='poly'){
    let dd=Infinity,sign=1;
    const v=p.poly;
    for(let i=0,j=v.length-1;i<v.length;j=i++){
      const ax=v[i][0],ay=v[i][1],u=v[j][0]-ax,w=v[j][1]-ay;
      const dx=x-ax,dy=y-ay,t=clamp((dx*u+dy*w)/(u*u+w*w));
      dd=Math.min(dd,(dx-u*t)**2+(dy-w*t)**2);
      if((ay>y)!==(v[j][1]>y) && dx<u*dy/w) sign=-sign;
    }
    const a=sign*Math.sqrt(dd)+p.rr,b=Math.max(p.z0-z,z-p.z1)+p.rr;
    return Math.min(0,Math.max(a,b))+len(Math.max(a,0),Math.max(b,0),0)-p.rr;
  }
  const c=p.c;
  x-=c[0]; y-=c[1]; z-=c[2];
  if(p.t==='cap'){
    const [u,v,w]=p.ba, h=clamp((x*u+y*v+z*w)*p.inv);
    return len(x-u*h,y-v*h,z-w*h)-p.ra-h*(p.rb-p.ra);
  }
  if(p.t==='ell'){
    const [a,b,d]=p.r;
    x/=a; y/=b; z/=d;
    const l=len(x,y,z);
    return l ? (l-1)*l/len(x/a,y/b,z/d) : -Math.min(a,b,d);
  }
  if(p.t==='tor'){
    const [a,b,d]=p.n, h=x*a+y*b+z*d;
    return len(len(x-a*h,y-b*h,z-d*h)-p.R,h,0)-p.r;
  }
  const r=p.rr;
  if(p.t==='cyl'){
    const a=len(x,0,z)-p.r+r,b=Math.abs(y)-p.h+r;
    return Math.min(0,Math.max(a,b))+len(Math.max(0,a),Math.max(0,b),0)-r;
  }
  if(p.m){
    const m=p.m, X=m[0]*x+m[1]*y+m[2]*z, Y=m[3]*x+m[4]*y+m[5]*z;
    z=m[6]*x+m[7]*y+m[8]*z; x=X; y=Y;
  }
  const a=Math.abs(x)-p.h[0]+r,b=Math.abs(y)-p.h[1]+r,d=Math.abs(z)-p.h[2]+r;
  return len(Math.max(0,a),Math.max(0,b),Math.max(0,d))+Math.min(0,Math.max(a,b,d))-r;
}

export function prepare(p){
    let c=p.c, h;
    if(p.t==='cap'){
      p.ba=p.b.map((b,i)=>b-p.a[i]);
      p.inv=1/(len(...p.ba)**2);
      p.c=p.a;
      c=p.a.map((a,i)=>a+p.ba[i]/2);
      h=p.ba.map(d=>Math.abs(d)/2+Math.max(p.ra,p.rb));
    }else if(p.t==='box'){
      h=p.m ? [0,1,2].map(i=>p.h.reduce((a,v,j)=>a+Math.abs(p.m[i+3*j])*v,0)) : p.h;
    }else if(p.t==='tor'){
      const l=len(...p.n);
      p.n=p.n.map(v=>v/l);
      h=p.n.map(v=>p.r+p.R*Math.sqrt(Math.max(0,1-v*v)));
    }else if(p.t==='cyl') h=[p.r,p.h,p.r];
    else if(p.t==='poly'){
      const span=[0,1].map(i=>p.poly.map(pt=>pt[i])).concat([[p.z0,p.z1]]);
      c=span.map(v=>(Math.max(...v)+Math.min(...v))/2);
      h=span.map(v=>(Math.max(...v)-Math.min(...v))/2);
    }else if(p.t==='loft'){
      const S=p.st, mm=(k,h)=>[Math.min(...S.map(v=>v[k]-v[h])),Math.max(...S.map(v=>v[k]+v[h]))];
      const o=mm(1,3), z=mm(2,4), s=[S[0][0],S.at(-1)[0]], b=p.ax?[o,s,z]:[s,o,z];
      c=b.map(v=>(v[0]+v[1])/2); h=b.map(v=>(v[1]-v[0])/2);
    }else h=p.r;
    return {c,h};
}

// Freeze the undecorated mass. Find its skin along a horizontal ray starting
// in the stone, so the rows can roll under the brisket and over the hip.
export function skin(prims){
  // the great masses only: the lattices, the cuts and the small carving do not carry the hide
  const big=p=>p.t==='loft'||p.t==='poly'||(p.t==='box'?Math.min(...p.h):p.t==='ell'?Math.min(...p.r):p.t==='cap'?Math.max(p.ra,p.rb):0)>.055;
  const solids=prims.filter(p=>p.t!=='lat'&&p.op!=='s'&&big(p)).map(p=>({...p}));
  for(const p of solids){
    const {c,h}=prepare(p);
    if(p.t==='poly'){p.span=h[1]+p.k+.14; p.cy=c[1];}
  }
  return (x,y,z,u=0,w=1)=>{
    // Skip expensive wing outlines well outside this horizontal slice.
    const active=solids.filter(p=>p.t!=='poly'||Math.abs(p.cy-y)<p.span);
    let l=0,h=1.6;
    for(let j=0;j<13;j++){
      const t=(l+h)/2;
      let d=10;
      for(const p of active){
        const a=distance(p,x+t*u,y,z+t*w), b=p.k-Math.abs(a-d);
        d=Math.min(a,d)-(b>0?b*b*.25/p.k:0);
      }
      if(d<0) l=t; else h=t;
    }
    return [x+l*u,y,z+l*w];
  };
}
