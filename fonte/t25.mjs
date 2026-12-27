import { novo, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)); const p=await novo('p',{viewport:{width:1000,height:600}},'')
await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await W(3000)
const ver=()=>p.evaluate(()=>{const s=__jogo.som;return {estado:s.C?.state,sons:Object.keys(s.BUF).length,faixa:s.faixa,musicas:Object.entries(s.tocando).map(([k,e])=>k+':'+(e.a.paused?'parada':'tocando')+':'+e.a.currentTime.toFixed(1)+':'+e.a.readyState+':'+(e.a.error?.message||''))}})
console.log('menu',JSON.stringify(await ver())); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(4000); console.log('vila',JSON.stringify(await ver()))
await p.evaluate(()=>{for(const n of ['golpe','acerto','moeda','bau','passo','nivel','sino','magia'])__jogo.tocar(n,0)}); await p.evaluate(()=>__jogo.agir&&0); await p.evaluate(()=>{const j=__jogo.J;j.x=-17;j.z=-24.5;j.chao=[j.x,j.z]}); await W(800); await p.evaluate(()=>__jogo.agir()); await W(5000); console.log('dungeon',JSON.stringify(await ver()))
await b.close(); process.exit()
