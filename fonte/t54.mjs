import { b, novo } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms))
for(const [n,w,h] of [['g',1280,720],['p',900,560]]){const A=await novo('PC',{viewport:{width:w,height:h},deviceScaleFactor:1.5}); await A.fill('.pm input','David'); await A.click('.pm .ok'); await A.click('.pm .j'); await W(3000)
await A.evaluate(()=>{const j=__jogo.J,h=j.h;h.nivel=20;h.mat.carga=149;h.atalhos=[0,1,null,null];j.rec[1]=j.t+30;j.recT=j.recT||{};j.recT[1]=40;j.x=18.5;j.z=-3.4;j.protegido=1e9;__jogo.vestir()}); await W(2000)
await A.screenshot({path:`fotos_v4/barra_${n}.png`}); console.log(await A.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),a=q('#acoes'),c=q('#cantos');return [a.left,a.right,a.bottom,c.left,c.bottom].map(Math.round)+''}))}
await b.close();process.exit()
