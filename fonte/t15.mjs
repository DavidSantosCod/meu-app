import { b, novo, foto } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
const p=await novo('p',{viewport:{width:1200,height:680}},''); await p.fill('.pm input','Mestre'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
const id=process.argv[2]
await p.evaluate(()=>{const h=__jogo.J.h;h.nivel=100;h.pt=160;h.esp[0]=[0,1,2];for(let k=0;k<27;k++)h.hab[k]=5;h.atalhos=[0,9,18,null]}); await p.evaluate(i=>__jogo.conversar(i),id); await W(400); await foto(p,'ren1'); await p.click('text=Aceitar a prova'); await W(200); await p.evaluate(()=>__jogo.J.h.prova.o.forEach(o=>o.p=o.n)); await p.keyboard.press('Escape'); await p.evaluate(i=>__jogo.conversar(i),id); await W(300); await p.click('text=Concluir a prova'); await W(300); await foto(p,'ren2'); await p.click('.ren .bt:has-text("Mago")'); await p.click('.ren .bt:has-text("Mago")'); await W(900); await foto(p,'ren3')
const h=await p.evaluate(()=>{const h=__jogo.J.h;return [h.nivel,h.cls,h.hab[0],h.leg,__jogo.J.vida]}); ok('renasceu na tela',h[0]===1&&h[1].join()==='0,2'&&h[2]===5,JSON.stringify(h))
await p.keyboard.press('KeyK'); await W(300); await foto(p,'ren4'); await p.click('.no'); await p.click('.lado .bt.p'); await W(200); ok('aprendeu magia',await p.evaluate(()=>Object.keys(__jogo.J.h.hab).some(k=>k>=54)))
await p.reload(); await W(1500); await b.close(); process.exit()
