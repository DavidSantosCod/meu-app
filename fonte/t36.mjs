import { novo, foto, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
const p=await novo('p',{viewport:{width:1100,height:620}},''); await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
await p.evaluate(()=>{const j=__jogo.J;j.h.ouro=3000;j.x=11.2;j.z=6.1;j.chao=[j.x,j.z]}); await W(1500); await foto(p,'armeira_vila'); ok('oferece conversa',(await p.textContent('#b-acao')).includes('Armas'),await p.textContent('#b-acao'))
await p.evaluate(()=>__jogo.agir()); await W(600); await foto(p,'armeira_loja'); const n0=await p.evaluate(()=>[__jogo.J.h.itens.length,__jogo.J.h.ouro,__jogo.J.h.loja.itens.length])
await p.click('#janela .rec .bt'); await W(300); const n1=await p.evaluate(()=>[__jogo.J.h.itens.length,__jogo.J.h.ouro,__jogo.J.h.loja.itens.length]); ok('comprou',n1[0]===n0[0]+1&&n1[1]<n0[1]&&n1[2]===n0[2]-1,n0+' -> '+n1)
await p.click('#janela >> text=Vender'); await W(300); await foto(p,'armeira_vender'); await p.click('#janela .rec .bt'); await W(300); const n2=await p.evaluate(()=>[__jogo.J.h.itens.length,__jogo.J.h.ouro]); ok('vendeu',n2[0]===n1[0]-1&&n2[1]>n1[1],n2)
await p.keyboard.press('Escape'); await W(300); await p.evaluate(()=>__jogo.abrirMochila()); await W(1500); await foto(p,'inventario_3d'); ok('inventario abre em 3D',await p.evaluate(()=>!document.querySelector('#janela .pal canvas').hidden))
await b.close(); process.exit()
