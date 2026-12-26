// Shaders linked twice though their text is the same: only the key a scene gave them differs (`customProgramCacheKey`), and a phone waits 75 ms for each. One key for one text.
//   node tools/twin-shaders.mjs <id> [port, 8102] [all: every shader with its surfaces]
import { chromium } from 'playwright'; const [id, port = '8102'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await p.goto(`http://localhost:${port}/${id}/?debug=1&date=2026-12-22&time=12:00`); await p.waitForFunction(() => window.__view && window.__ld?.stage === 'done', null, { timeout: 200000 });
const K = await p.evaluate(() => { const R=__view.renderer, gl=R.getContext(), by=new Map(); const src=q=>gl.getAttachedShaders(q.program).map(s=>gl.getShaderSource(s)).join('\n//\n').replace(/SHADER_NAME .*/g,'');
 const users={}; __view.scene.traverse(o=>{for(const m of [].concat(o.material||[])){const P=R.properties.get(m).programs; if(P) for(const q of P.values()) (users[q.id]||=new Set()).add((o.name||o.parent?.name||'?')+':'+(m.name||m.type));}});
 return R.info.programs.map(q=>({id:q.id,n:q.name,k:q.cacheKey,s:src(q),u:[...(users[q.id]||[])].slice(0,3).join(' '),t:q.usedTimes}))});
await b.close(); const M=new Map(); for(const q of K){const a=M.get(q.s)||[];a.push(q);M.set(q.s,a)}
console.log(id,'programs',K.length,'texts',M.size);
for(const a of M.values()) if(a.length>1){ console.log('SAME TEXT x'+a.length); for(const q of a.slice(0,3)) console.log('   ',q.n,q.t,q.u,'|key len',q.k.length); const [x,y]=a.map(q=>q.k); let i=0;while(x[i]===y[i])i++; console.log('    differ at',i,JSON.stringify(x.slice(Math.max(0,i-30),i+90)),JSON.stringify(y.slice(Math.max(0,i-30),i+90)));}
if(process.argv[4]) for(const q of K) console.log(q.n,q.t,q.s.length,q.u.slice(0,120));
