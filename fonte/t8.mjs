import { b, novo, foto } from './base.mjs'; import * as D from './src/dados.js'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x), ate=async(p,f,ms=15000)=>{for(let i=0;i<ms/100;i++){if(await p.evaluate(f))return true;await W(100)}return false}
const A=await novo('PC',{viewport:{width:960,height:540}},''), B=await novo('CEL',{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1},'&toque')
await A.fill('.pm input','David'); await A.click('.pm .ok'); await A.click('.pm .j'); ok('codigo',await ate(A,()=>__jogo.J?.codigo)); const cod=await A.evaluate(()=>__jogo.J.codigo)
await B.fill('.pm input','Esposa'); await B.click('.pm .g1'); await B.click('.classes button:nth-child(3)'); await B.click('.pm .ok'); await B.click('.pm .e'); await B.fill('.cod',cod); await B.click('.ok')
ok('entrou',await ate(B,()=>__jogo.J?.jog?.size===1)&&await ate(A,()=>__jogo.J.jog.size===1))
// ela troca de equipamento: ele ve a roupa nova
const eq={}; for(const t of [...D.PECAS_SET,'arma'])eq[t]=D.fazerItem(t,2,4,10,{est:'solar',forma:'cajado'}); for(const t of D.PECAS_SET)eq[t].set='solar'; eq.arma.mais=8; eq.arma.el={t:'gelo',n:3}
await B.evaluate(eq=>{const j=__jogo.J;Object.assign(j.h.equip,eq);j.h.nivel=30;for(let i=0;i<27;i++)j.h.hab[i]=2;j.h.atalhos=[8,12,17,24];j.protegido=1e9;__jogo.vestir()},eq)
await A.evaluate(()=>{__jogo.J.protegido=1e9})
ok('PC ve o conjunto dela',await ate(A,()=>[...__jogo.J.jog.values()][0]?.hv?.vis?.s==='solar'))
await A.evaluate(()=>{const j=__jogo.J;j.x=2;j.z=2}); await B.evaluate(()=>{const j=__jogo.J;j.x=4;j.z=1}); await W(1200); await foto(A,'dupla_pc'); await foto(B,'dupla_cel')
await B.tap('#a-pulo'); ok('PC ve o pulo',await ate(A,()=>[...__jogo.J.jog.values()][0].hv?.pulo>0,4000)); await W(1500); await B.tap('#a-esq'); ok('PC ve a esquiva',await ate(A,()=>!![...__jogo.J.jog.values()][0].hv?.rola,4000))
// dungeon juntos
await A.evaluate(()=>__jogo.mudarZona(6)); await B.evaluate(()=>__jogo.mudarZona(6)); await W(2500); const ib=await B.evaluate(()=>[...__jogo.J.mon.keys()]); ok('mesmos monstros',(await A.evaluate(()=>[...__jogo.J.mon.keys()])).filter(k=>ib.includes(k)).length>=1,JSON.stringify([ib,await A.evaluate(()=>[...__jogo.J.mon.keys()]),await A.evaluate(()=>[__jogo.J.x,__jogo.J.z]),await B.evaluate(()=>[__jogo.J.x,__jogo.J.z])]))
for(const p of [A,B])await p.evaluate(()=>{const j=__jogo.J;const o=[...j.mon.values()].find(o=>o.tipo==='matriarca');j.x=o.x-3-Math.random();j.z=o.z+3}); await W(1500); await B.tap('#a-h0'); await A.evaluate(()=>__jogo.atacar()); await W(1100); await foto(A,'chefe_dupla_pc'); await foto(B,'chefe_dupla_cel')
for(const k of [1,2,3]){await W(700);await B.evaluate(k=>{__jogo.J.rec={};__jogo.usar(k)},k)} await W(1500); ok('dano dela no chefe',await A.evaluate(()=>[...__jogo.J.mon.values()].find(o=>o.tipo==='matriarca')?.pct??0)<1)
await B.evaluate(()=>{__jogo.J.h.ouro=4321;dispatchEvent(new Event('visibilitychange'));__jogo.J.enviar({t:'copia',h:__jogo.J.h})}); ok('copia dela no PC',await ate(A,()=>__jogo.save.herois.some(h=>h.nome==='Esposa'&&h.ouro===4321)))
await B.goto('about:blank'); ok('saida',await ate(A,()=>__jogo.J.jog.size===0,15000))
await b.close(); process.exit()
