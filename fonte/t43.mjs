import { b, novo } from './base.mjs'; import * as D from './src/dados.js'
const ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x), W=ms=>new Promise(r=>setTimeout(r,ms))
const it=['arma','elmo','armadura','luvas','botas','capa'].map((t,k)=>{const i=D.fazerItem(t,0,1+k%4,12);i.mais=k;return i}), mo=[...'0123456789ab'].map((_,k)=>{const i=D.fazerItem(D.ESPACOS[k%8],0,k%5,10+k);i.mais=k%4;return i})
for(const [n,o,q] of [['cel',{viewport:{width:873,height:393},hasTouch:true,isMobile:true},'&toque'],['pc',{viewport:{width:1280,height:720}},'']]){
const p=await novo('p',o,q); await p.fill('.pm input','Ana'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(600)
await p.evaluate(([it,mo])=>{const h=__jogo.J.h;h.nivel=20;h.itens=mo;for(const i of it)h.equip[i.tipo]=i;h.ouro=9999;for(const k of ['e_arma','b_arma','d_arma','e_armadura','b_armadura','d_armadura'])h.mat[k]=9;__jogo.conversar('escriba')},[it,mo]); await W(400)
await p.evaluate(()=>[...document.querySelectorAll('#janela button')].find(t=>/^Encantar/.test(t.textContent)).click())
await W(500); await p.screenshot({path:`/tmp/g_${n}1.jpg`,type:'jpeg',quality:88})
ok(n+' 6 equipados + 12 na mochila',await p.evaluate(()=>document.querySelectorAll('.env .fig').length===6&&document.querySelectorAll('.enm .fig').length===12)); ok(n+' comeca no equipado',(await p.textContent('.enr .selo'))==='Equipado')
await p.evaluate(()=>document.querySelectorAll('.enm .slot')[5].click()); await W(300); ok(n+' selo mochila',(await p.textContent('.enr .selo'))==='Na mochila'); await p.screenshot({path:`/tmp/g_${n}2.jpg`,type:'jpeg',quality:88})
const antes=await p.evaluate(()=>JSON.stringify(Object.values(__jogo.J.h.equip).map(i=>i&&i.mais))); await p.evaluate(()=>[...document.querySelectorAll('.enb .opc button')][2].click()); await p.waitForSelector('.revela',{state:'detached'}); await W(200)
ok(n+' so a da mochila subiu',await p.evaluate(a=>JSON.stringify(Object.values(__jogo.J.h.equip).map(i=>i&&i.mais))===a&&__jogo.J.h.itens[5].mais===2,antes)); await p.context().close() }
await b.close(); process.exit()
