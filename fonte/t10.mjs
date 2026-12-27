import { b, novo, foto } from './base.mjs'; import * as D from './src/dados.js'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x), ate=async(p,f,ms=9000)=>{for(let i=0;i<ms/100;i++){if(await p.evaluate(f))return true;await W(100)}return false}
const A=await novo('PC',{viewport:{width:1100,height:620}},''), B=await novo('CEL',{viewport:{width:844,height:390},hasTouch:true,isMobile:true},'&toque')
await A.fill('.pm input','David'); await A.click('.pm .ok'); await A.click('.pm .j'); await ate(A,()=>__jogo.J?.codigo); const cod=await A.evaluate(()=>__jogo.J.codigo)
await B.fill('.pm input','Esposa'); await B.click('.pm .ok'); await B.click('.pm .e'); await B.fill('.cod',cod); await B.click('.ok'); await ate(A,()=>__jogo.J.jog.size===1)
const it=(t,q,c)=>D.fazerItem(t,c,q,9,{est:'magma'}); await A.evaluate(l=>{const j=__jogo.J;j.h.itens=l;j.h.ouro=500;j.x=0;j.z=14},[it('elmo',3,0),it('capa',2,0),it('arma',4,2)]); await B.evaluate(l=>{const j=__jogo.J;j.h.itens=l;j.h.ouro=80;j.h.mat={ferro:5,cristal:2};j.x=1.2;j.z=14.5},[it('anel',2,0)])
ok('acao trocar',await ate(A,()=>/Trocar com Esposa/.test(document.querySelector('#b-acao').textContent)&&!document.querySelector('#b-acao').hidden)); await A.keyboard.press('KeyF'); ok('pedido chega',await ate(B,()=>!!document.querySelector('#pedido'))); await foto(B,'pedido')
await B.tap('#pedido .s'); ok('abre nos dois',await ate(A,()=>!!document.querySelector('.trc'))&&await ate(B,()=>!!document.querySelector('.trc')))
await A.click('.tm .slot:nth-child(3)'); await A.click('.to button:nth-child(3)'); await B.tap('.tm .slot:nth-child(1)'); await B.tap('.abas button:nth-child(2)'); await B.tap('.tm .slot:nth-child(1)'); await B.tap('.tm .slot:nth-child(1)'); await W(500)
await A.click('.tr>.bt'); await ate(B,()=>document.querySelectorAll('.tb .ok').length===1); await B.tap('.tm .slot:nth-child(1)'); await W(500); ok('mudar a oferta desfaz a confirmacao',await A.evaluate(()=>document.querySelectorAll('.tb .ok').length)===0)
await B.tap('.tb .slot'); await W(400); ok('ver item dela nao remove',1); await foto(A,'troca_pc'); await foto(B,'troca_cel')
await A.click('.tr>.bt'); await W(400); await B.evaluate(()=>[...document.querySelectorAll('.tr>.bt')].find(b=>/Voltar/.test(b.textContent))?.click()); await B.tap('.tr>.bt:last-child'); await W(900)
const f=()=>({n:__jogo.J.h.itens.map(i=>i.tipo),o:__jogo.J.h.ouro,m:__jogo.J.h.mat,ab:document.querySelector('#janela').hidden}); const a=await A.evaluate(f), c=await B.evaluate(f); ok('troca',a.o===400&&c.o===180&&a.n.join()==='elmo,capa,anel'&&c.n.join()==='arma'&&a.m.ferro===3&&c.m.ferro===2&&a.ab&&c.ab,JSON.stringify([a,c]))
ok('gravou nos dois',await A.evaluate(()=>JSON.parse(localStorage.getItem('rpgcoop.v1')).herois.some(h=>h.ouro===400))&&await B.evaluate(()=>JSON.parse(localStorage.getItem('rpgcoop.v1')).herois.some(h=>h.ouro===180)))
// cancelar nao mexe em nada; pedir pelo retrato
await W(1500)
await B.evaluate(()=>document.querySelector('#grupo>div').click()); await ate(A,()=>!!document.querySelector('#pedido')); await A.click('#pedido .s'); await ate(B,()=>!!document.querySelector('.trc')); await A.click('.tm .slot'); await W(300); await A.keyboard.press('Escape'); ok('cancelar fecha dos dois',await ate(B,()=>!document.querySelector('.trc'))&&(await A.evaluate(()=>__jogo.J.h.itens.length))===3)
await b.close(); process.exit()
