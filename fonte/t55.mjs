import { b, novo } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
const UA='Mozilla/5.0 (Linux; Android 15; 2311DRK48G) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/142.0.0.0 Mobile Safari/537.36'
const o={viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1}
const A=await novo('CHR',{...o,userAgent:UA},'&toque'); await A.fill('.pm input','David'); await A.click('.pm .ok'); await W(1500); await A.evaluate(()=>window.dispatchEvent(new Event('x')))
const t=await A.evaluate(()=>{const b=[...document.querySelectorAll('#menu .bt')].find(b=>/nstalar/.test(b.textContent));b?.click();return b?.textContent}); ok('botao',!!t,t); await W(500); await A.screenshot({path:'fotos_v4/apk1.png'})
const cod=await A.evaluate(()=>{const s=JSON.parse(localStorage['rpgcoop.v1']);s.herois[0].nivel=33;s.herois[0].total=999;return 'RPG1.'+btoa(unescape(encodeURIComponent(JSON.stringify(s.herois[0]))))})
const B=await novo('APP',{...o,userAgent:UA+' EldoriaApp/1'},'&toque'); await B.evaluate(c=>{location.hash='herois='+encodeURIComponent(c)},cod); await W(6000); ok('heroi chegou',await B.evaluate(()=>JSON.parse(localStorage['rpgcoop.v1']).herois[0]?.nivel)===33,await B.evaluate(()=>location.href)); ok('sem botao instalar',await B.evaluate(()=>![...document.querySelectorAll('#menu .bt')].some(b=>/nstalar/.test(b.textContent)))); await B.evaluate(()=>document.querySelector('.pm .j').click()); await W(3000); await B.evaluate(()=>__voltar()); ok('voltar abre ajustes',await B.evaluate(()=>!document.querySelector('#janela').hidden)); await B.evaluate(()=>__voltar()); ok('voltar fecha',await B.evaluate(()=>document.querySelector('#janela').hidden))
await b.close();process.exit()
