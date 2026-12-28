import { b, novo } from './base.mjs'
const ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x), V={viewport:{width:873,height:393},hasTouch:true,isMobile:true}
const UA=x=>`Mozilla/5.0 (Linux; Android 15; ${x}) AppleWebKit/537.36 (KHTML, like Gecko)`
const txt=p=>p.evaluate(()=>document.querySelector('#janela .cont')?.innerText||'')
let p=await novo('chrome',{...V,userAgent:UA('K')+' Chrome/143.0.0.0 Mobile Safari/537.36'},'&toque')
ok('botao ja na criacao do heroi',!!await p.$('.pm .in')); await p.screenshot({path:'/tmp/c1.jpg',type:'jpeg'}); await p.tap('.pm .in'); await p.waitForTimeout(400); ok('sem convite: mostra passos',/tela inicial/.test(await txt(p))); await p.screenshot({path:'/tmp/c2.jpg',type:'jpeg'}); await p.tap('#janela .c')
await p.evaluate(()=>{window.__pediu=0;const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{window.__pediu++};e.userChoice=Promise.resolve({});dispatchEvent(e)}); await p.tap('.pm .in'); await p.waitForTimeout(300); ok('com convite: chama a instalacao do Chrome',await p.evaluate(()=>__pediu)===1)
await p.evaluate(()=>dispatchEvent(new Event('appinstalled'))); await p.waitForTimeout(200); await p.tap('.pm .in'); await p.waitForTimeout(300); ok('depois de instalado explica onde esta',/já está instalado/.test(await txt(p)))
p=await novo('zap',{...V,userAgent:UA('POCO X6 Pro; wv')+' Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36'},'&toque'); await p.tap('.pm .in'); await p.waitForTimeout(300); ok('dentro de outro app: abrir no Chrome',!!await p.$('#janela .g'))
await b.close(); process.exit()
