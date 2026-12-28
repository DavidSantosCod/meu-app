// fotos dos conjuntos no inventario e na colecao
import { b, novo } from './base.mjs'; import * as D from './src/dados.js'
const W=ms=>new Promise(r=>setTimeout(r,ms)); const S=Object.keys(D.SETS); console.log(S.length,'sets')
const it=S.slice(0,9).flatMap(s=>D.PECAS_SET.map(t=>({...D.fazerItem(t,0,4,12),est:s,set:s})))
const p=await novo('p',{viewport:{width:1280,height:720}},''); await p.fill('.pm input','Ana'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
await p.evaluate(it=>{const h=__jogo.J.h;h.nivel=20;h.itens=it.slice(5);for(const i of it.slice(0,5))h.equip[i.tipo]=i;__jogo.abrirMochila()},it); await W(+process.argv[2]||2500); await p.screenshot({path:'/tmp/i1.jpg',type:'jpeg',quality:88})
await p.evaluate(()=>[...document.querySelectorAll('#janela button')].find(b=>/onjunto|Sets/.test(b.textContent))?.click()); await W(600); await p.screenshot({path:'/tmp/i2.jpg',type:'jpeg',quality:88}); await b.close(); process.exit()
