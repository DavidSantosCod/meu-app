import { b, novo, foto } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms))
const alvo=process.argv.slice(2)
for(const [n,o,q] of [['pc',{viewport:{width:1366,height:768}},''],['cel',{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2},'&toque']]){ if(alvo.length&&!alvo.includes(n))continue
 const p=await novo(n,o,q); await foto(p,n+'_menu0'); await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await W(600); await foto(p,n+'_menu'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(1500); await foto(p,n+'_vila')
 await p.evaluate(async()=>{const j=__jogo.J,h=j.h; h.nivel=22;h.ouro=9000;h.pocoes=5;h.andar=6; for(const k of ['ferreiro','herborista','alquimista','mineradora','escriba','encantadora'])h.npcs[k]=1; h.mudou=1; window.__h=h; __jogo.darReceita(1); })
 await p.evaluate(()=>{const h=__jogo.J.h; __jogo.premiar({ouro:300,mat:{couro:3,ferro:4,cristal:2},xp:10})}); await W(300); await foto(p,n+'_feed')
 await p.evaluate(()=>__jogo.abrirMochila()); await W(900); await foto(p,n+'_mochila'); await p.evaluate(()=>__jogo.abrirArvore()); await W(400); await foto(p,n+'_arvore'); await p.keyboard.press('Escape'); await p.evaluate(()=>__jogo.abrirMapa()); await W(500); await foto(p,n+'_mapa')
 for(const k of ['mercador','ferreiro','escriba','encantadora','capita']){await p.evaluate(k=>__jogo.conversar(k),k); await W(300); await foto(p,n+'_'+k)}
 await p.click('.fechar'); await p.click('#b-sair'); await W(300); await foto(p,n+'_ajustes')
}
await b.close(); process.exit()
