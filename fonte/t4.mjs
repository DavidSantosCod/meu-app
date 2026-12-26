import { b, novo, foto } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), p=await novo('p',{viewport:{width:1100,height:640}},'')
await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv)
const D=await import('./src/dados.js')
const herois={}
for(const [z,cl,est] of [[1,0,'gosma'],[4,1,'bosque'],[7,2,'magma'],[10,0,'espectro'],[13,2,'solar']]){
 const h=D.novoHeroi('ApoLo',cl===1?1:0,cl); Object.assign(h,{nivel:30,andar:z,pocoes:9}); D.HAB[cl].forEach((_,i)=>h.hab&&0); for(const t of [...D.PECAS_SET,'arma'])h.equip[t]=D.fazerItem(t,cl,4,20,{est,forma:Object.entries(D.FORMAS).find(([,f])=>f.c===cl)[0]}); h.equip.arma.mais=11; for(const t of D.PECAS_SET)h.equip[t].set=est
 await p.evaluate(([h,z])=>{const j=__jogo.J; for(const k in j.h)delete j.h[k]; Object.assign(j.h,h); __jogo.mudarZona(z)},[h,z]); await W(2500)
 // vai ate monstros
 const r=await p.evaluate(()=>{const j=__jogo.J; let m,d=1e9; for(const o of j.mon.values()){const q=Math.hypot(o.x-j.x,o.z-j.z); if(q<d){d=q;m=o}} if(m){j.x=m.x-1.6;j.z=m.z-1.2} j.protegido=1e9; return [j.mon.size,m?.tipo,j.at?.vida,JSON.stringify(j.hv.vis)]}); console.log(z,r)
 await W(1200); await p.evaluate(()=>__jogo.atacar()); await W(260); await foto(p,'z'+z)
}
await b.close(); process.exit()
