import { b, novo } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms))
const p=await novo('p',{viewport:{width:900,height:520}},''); await p.fill('.pm input','Novo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(1500)
console.log('fps',await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<3000?requestAnimationFrame(f):r(n/3)};f()})), await p.evaluate(()=>{const R=__jogo.R;return JSON.stringify(R.info.render)}))
await b.close(); process.exit()
