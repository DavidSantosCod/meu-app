import { b, novo } from './base.mjs'; import * as D from './src/dados.js'; import fs from 'fs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), p=await novo('p',{viewport:{width:480,height:360}},'')
await p.fill('.pm input','A'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv)
fs.mkdirSync('/tmp/h',{recursive:true}); const lista=[]
for(const cl of [0,1,2]){ const h=D.novoHeroi('A',cl===1?1:0,cl); Object.assign(h,{nivel:40,andar:9}); 
 await p.evaluate(([h,z])=>{const j=__jogo.J; for(const k in j.h)delete j.h[k]; Object.assign(j.h,h); Object.assign(j.sala.jog.get('eu').h,{classe:h.classe,genero:h.genero}); __jogo.mudarZona(z); document.querySelector('#hud').style.opacity=0;document.querySelector('#avisos').style.opacity=0},[h,7]); await W(2000)
 await p.evaluate(()=>{const j=__jogo.J; let m,d=1e9; for(const o of j.mon.values()){const q=Math.hypot(o.x-j.x,o.z-j.z); if(q<d){d=q;m=o}} j.x=m.x-3;j.z=m.z-2; j.protegido=1e9;__jogo.cfg.zoom=80})
 await W(500)
 await p.evaluate(()=>{const j=__jogo.J;j.ox=j.x;j.oz=j.z});for(let i=0;i<27;i++){ if(!D.HAB[cl][i].a)continue
  await p.evaluate(i=>{const j=__jogo.J; j.h.hab[i]=3; j.h.atalhos[0]=i; j.rec={}; j.b={}; j.bar=null; j.x=j.ox; j.z=j.oz; j.esp=0; j.rol=null; j.vida=j.at.vida; j.protegido=1e9; __jogo.usar(0)},i); await W(D.HAB[cl][i].ult?900:380); await p.screenshot({path:`/tmp/h/${cl}_${i}.jpg`,type:'jpeg'}); lista.push([cl,i,D.HAB[cl][i].nome]); await W(D.HAB[cl][i].t?1500:700)}}
fs.writeFileSync('/tmp/h/l.json',JSON.stringify(lista)); await b.close(); process.exit()
