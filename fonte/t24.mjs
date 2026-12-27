import { novo, foto, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)); const p=await novo('p',{viewport:{width:1280,height:720}},'')
await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
const ir=async(x,z,n)=>{await p.evaluate(([x,z])=>{const j=__jogo.J;j.x=x;j.z=z;j.chao=[x,z]},[x,z]);await W(2200);await foto(p,n)}
await p.evaluate(()=>{__jogo.cfg.zoom=150}); await ir(-17,-16,'entrada_longe'); await p.evaluate(()=>{__jogo.cfg.zoom=100}); await ir(-17,-23.6,'entrada_perto'); console.log(await p.evaluate(()=>document.querySelector('#b-acao').textContent))
await p.evaluate(()=>__jogo.agir()); await W(2500); console.log('zona', await p.evaluate(()=>__jogo.J.zona))
await b.close(); process.exit()
