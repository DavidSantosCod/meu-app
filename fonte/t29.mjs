import { novo, foto, b } from './base.mjs'; import * as D from './src/dados.js'
const W=ms=>new Promise(r=>setTimeout(r,ms))
for (const c of [0,1,2]) { const h=D.novoHeroi('x',0,c); h.nivel=20; const a=D.atributos(h); console.log(D.CLASSES[c].nome,'nv20 dano',a.dano,'crit',a.crit,'critD',a.critD,'| dano medio por golpe',Math.round(a.dano*(1+a.crit/100*(a.critD-1))),'por seg',Math.round(a.dano*(1+a.crit/100*(a.critD-1))/D.CLASSES[c].espera)) }
const p=await novo('p',{viewport:{width:900,height:600}},'')
await p.fill('.pm input','Mago'); await p.click('.pm .classes button:nth-child(3)'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await p.evaluate(()=>{__jogo.cfg.zoom=60}); await W(2500); await foto(p,'mago_chapeu')
await p.evaluate(it=>{const j=__jogo.J;j.h.equip.arma=it;j.h.cls=[0];j.h.classe=0;__jogo.vestir()},D.fazerItem('arma',0,2,5,{forma:'espadao'})); await W(2000); await foto(p,'espadao_parado'); await p.evaluate(()=>__jogo.atacar()); await W(260); await foto(p,'espadao_golpe')
await b.close(); process.exit()
