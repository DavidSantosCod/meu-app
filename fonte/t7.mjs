import { b, novo, foto } from './base.mjs'; import * as D from './src/dados.js'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
const p=await novo('p',{viewport:{width:900,height:520}},''), ev=(f,a)=>p.evaluate(f,a), ate=async(f,ms=9000)=>{for(let i=0;i<ms/100;i++){if(await p.evaluate(f))return true;await W(100)}return false}
await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
await ev(()=>{__jogo.J.protegido=1e9})
// andar, correr
await ev(()=>{const j=__jogo.J;j.x=0;j.z=10}); await p.keyboard.down('KeyS'); await W(1500); const v1=await ev(()=>__jogo.J.v); await p.keyboard.down('ShiftLeft'); await W(900); const v2=await ev(()=>[__jogo.J.v,__jogo.J.fol,__jogo.J.corre]); await p.keyboard.up('ShiftLeft'); await p.keyboard.up('KeyS'); ok('correr',v2[2]&&v2[0]>v1*1.2,[v1,...v2].join(' '))
// esquiva com toque curto em shift, pulo
await W(800); await p.keyboard.press('ShiftLeft'); ok('esquiva',await ev(()=>!!__jogo.J.rol)); await W(1200)
await p.keyboard.press('Space'); ok('pulo',await ev(()=>!!__jogo.J.pulo)); await W(1500)
const z0=await ev(()=>__jogo.cfg.zoom); await p.mouse.move(400,250); await p.mouse.wheel(0,300); ok('zoom',await ev(()=>__jogo.cfg.zoom)>z0)
// pular do lago para a agua e voltar
const r=await ev(()=>{const j=__jogo.J,m=__jogo.mapa(),[X,Z,R]=m.lago; for(let a=0;a<6.3;a+=.1)for(let d=R+3;d>2;d-=.2){const x=X+Math.sin(a)*d,z=Z+Math.cos(a)*d;if(!m.agua(x,z))continue;const bx=X+Math.sin(a)*(d+.7),bz=Z+Math.cos(a)*(d+.7);if(m.dentro(bx,bz)&&!m.blocos.some(q=>Math.hypot(q[0]-bx,q[1]-bz)<q[2]+.6)){j.x=bx;j.z=bz;j.chao=[bx,bz];return [bx,bz,a]}break}}); console.log('margem',r)
// chega na ilha pelas pedras: anda pelo grafo com pulos
const alc=await ev(()=>{const j=__jogo.J,m=__jogo.mapa(),q=[[j.x,j.z]],vi=new Set(),b=m.baus.find(b=>b.ilha);let c=0;while(q.length&&c++<60000){const [x,z]=q.shift();if(Math.hypot(x-b.x,z-b.z)<2.6)return true;for(let i=0;i<16;i++){const a=i*Math.PI/8;for(const D of [.6,2.2,3.4]){const n=[x+Math.sin(a)*D,z+Math.cos(a)*D],k=Math.round(n[0]*2)+','+Math.round(n[1]*2);if(!vi.has(k)&&m.dentro(...n)){vi.add(k);q.push(n)}}}}return false}); ok('ilha alcancavel pulando',alc)
// coleta
await ev(()=>{const j=__jogo.J,c=__jogo.mapa().coletas[0];j.x=c.x+1;j.z=c.z+1}); await W(700); await foto(p,'coleta'); const m0=await ev(()=>JSON.stringify(__jogo.J.h.mat)); await p.keyboard.press('KeyE'); await W(1500); ok('coleta',await ev(()=>JSON.stringify(__jogo.J.h.mat))!==m0,await ev(()=>JSON.stringify(__jogo.J.h.mat)))
// menires na ordem
for(const el of D.ORDEM_MENIR){ await ev(el=>{const j=__jogo.J,s=__jogo.mapa().segredos.find(s=>s.id==='menir'&&s.el===el);j.x=s.x+.9;j.z=s.z+.9},el); await W(500); await p.keyboard.press('KeyE'); await W(400) } ok('segredo dos menires',await ev(()=>!!__jogo.J.h.seg.menires&&Object.keys(__jogo.J.h.rec).length===1)); await foto(p,'segredo')
// dungeon: resgate
await ev(()=>{__jogo.J.h.andar=1;__jogo.mudarZona(1)}); await W(1000); ok('npc no andar 1',await ev(()=>__jogo.mapa().npc?.id)); await ev(()=>{const j=__jogo.J,n=__jogo.mapa().npc;j.x=n.x+1.3;j.z=n.z+1.3}); await W(900); await foto(p,'gaiola'); await p.keyboard.press('KeyE'); await W(900); ok('resgate',await ev(()=>!!__jogo.J.h.npcs.ferreiro&&__jogo.J.h.histP>=1)); await foto(p,'resgate'); await p.keyboard.press('Escape')
await ev(()=>{const j=__jogo.J,c=__jogo.mapa().baus[0];j.x=c.x+1.2;j.z=c.z+1.2}); await W(600); await p.keyboard.press('KeyE'); ok('bau',await ate(()=>!!__jogo.J.baus[0]))
// clicar ataca e mata
await ev(()=>{const j=__jogo.J;j.h.nivel=20;const m=[...j.mon.values()].filter(m=>m.tipo!='pilar')[0];j.x=m.x-1.2;j.z=m.z}); const x0=await ev(()=>__jogo.J.h.total); await p.mouse.move(500,260); await p.mouse.down(); ok('matar com clique',await ate(()=>__jogo.J.h.total>400,9000),x0); await p.mouse.up()
// chefes
for(const [z,n] of [[3,'rei'],[6,'matriarca'],[9,'colosso'],[12,'ceifador'],[15,'guardiao']]){ await ev(z=>{const j=__jogo.J;j.h.andar=z;__jogo.mudarZona(z);j.protegido=1e9},z); await W(1200); const t=await ev(()=>{const j=__jogo.J;for(const o of j.mon.values())if(o.raiz&&o.tipo&&['rei','matriarca','colosso','ceifador','guardiao'].includes(o.tipo)){j.x=o.x-4;j.z=o.z+2;return o.tipo}}); await W(600); await ev(()=>__jogo.atacar()); await W(6500); await foto(p,'chefe_'+n); ok('chefe',t===n,t) }
// vila com todos
await ev(()=>{const j=__jogo.J;for(const k of ['ferreiro','herborista','alquimista','mineradora','escriba','encantadora'])j.h.npcs[k]=1;__jogo.mudarZona(0);j.x=0;j.z=6;__jogo.cfg.zoom=170}); await W(2500); await foto(p,'vila_cheia')
await b.close(); process.exit()
