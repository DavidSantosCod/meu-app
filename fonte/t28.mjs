import { novo, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)); const p=await novo('p',{viewport:{width:900,height:600}},'')
await p.fill('.pm input','A'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500); await p.evaluate(()=>__jogo.abrirMapa()); await W(500)
console.log(await p.evaluate(()=>{const c=document.querySelector('#janela canvas'),q=c.getContext('2d');return JSON.stringify({font:q.font,al:q.globalAlpha,ta:q.textAlign,tr:q.getTransform().toString(),comp:q.globalCompositeOperation,fs:q.fillStyle,w:c.width})}))
await b.close(); process.exit()
