import { b, novo } from './base.mjs'; import * as D from './src/dados.js'
const ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x), W=ms=>new Promise(r=>setTimeout(r,ms))
const p=await novo('p',{viewport:{width:873,height:393},hasTouch:true,isMobile:true},'&toque'); await p.fill('.pm input','Ana'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(600)
const arma=D.fazerItem('arma',0,3,12); arma.mais=9
await p.evaluate(a=>{const h=__jogo.J.h;h.nivel=20;h.itens=[a];h.ouro=99999;for(const k of ['e_arma','b_arma','d_arma'])h.mat[k]=9;for(const k of ['ferro','madeira','couro','cristal','estrela','essencia','runa'])h.mat[k]=200;__jogo.conversar('escriba')},arma); await W(600)
if(!await p.$('.enb')) for(const t of await p.$$('#janela button')){ if(/Encant/.test(await t.innerText())){await t.click();await W(300);break} }
await p.evaluate(()=>document.querySelector('#janela .fila .slot')?.click()); await W(400); await p.screenshot({path:'/tmp/e1.jpg',type:'jpeg',quality:85})
const op=await p.$$('.enb .opc'); ok('tres opcoes de encanto',op.length===3); ok('divino diz 100%',/Divino: 100%/.test(await op[2]?.innerText()||''),(await op[2]?.innerText()||'').replace(/\n/g,' '))
await (await op[2].$('button')).click(); await W(250); ok('suspense nao entrega o resultado',await p.evaluate(()=>{const r=document.querySelector('.revela');return !!r&&!r.classList.contains('ok')&&!r.querySelector('b').textContent}))
await p.waitForSelector('.revela.ok'); await W(350); await p.screenshot({path:'/tmp/e2.jpg',type:'jpeg',quality:85}); ok('+9 virou +10 e gastou 1 divino',await p.evaluate(()=>__jogo.J.h.itens[0].mais===10&&__jogo.J.h.mat.d_arma===8)); await p.waitForSelector('.revela',{state:'detached'}); ok('animacao some sozinha',true)
// divino 6x ate +16: nunca falha
for(let k=0;k<6;k++){await p.evaluate(()=>[...document.querySelectorAll('.enb .opc button')][2].click());await W(60);await p.evaluate(()=>{const r=document.querySelector('.revela');r.click();document.querySelector('.revela')?.click()});await W(60)} ok('divino levou ate +16',await p.evaluate(()=>__jogo.J.h.itens[0]?.mais===16))
// quebra: forca o azar
await p.evaluate(()=>{__jogo.J.h.itens[0].mais=10;Math._r=Math.random}); await p.evaluate(()=>__jogo.conversar('escriba')); await W(400); if(!await p.$('.enb')) for(const t of await p.$$('#janela button')){ if(/Encant/.test(await t.innerText())){await t.click();await W(300);break} }
await p.evaluate(()=>document.querySelector('#janela .fila .slot')?.click()); await W(300); await p.evaluate(()=>{Math.random=()=>.999;const b=document.querySelector('.enb .opc button');b.click();b.click();Math.random=Math._r}); await p.waitForSelector('.revela.quebra'); await W(250); await p.screenshot({path:'/tmp/e3.jpg',type:'jpeg',quality:85}); ok('quebra tira a peca',await p.evaluate(()=>__jogo.J.h.itens.length===0)); await p.waitForSelector('.revela',{state:'detached'})
// forja
await p.evaluate(()=>__jogo.conversar('ferreiro')); await W(500); await p.evaluate(()=>[...document.querySelectorAll('#janela button')].find(b=>/^Forjar$/.test(b.textContent))?.click()); ok('forja mostra a animacao',!!await p.waitForSelector('.revela.ok',{timeout:4000}).catch(()=>0)); await W(300); await p.screenshot({path:'/tmp/e4.jpg',type:'jpeg',quality:85}); ok('peca forjada na mochila',await p.evaluate(()=>__jogo.J.h.itens.length===1))
await b.close(); process.exit()
