import { b, novo } from './base.mjs'; import fs from 'fs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), out=[]
for (const [nome, arq] of [['atual', null], ['anime', 'skin/out_anime_h.glb'], ['animearm', 'skin/out_animearm_h.glb']]) {
  const c=await b.newContext({viewport:{width:1100,height:620},deviceScaleFactor:2}), p=await c.newPage(); p.setDefaultTimeout(90000); p.on('pageerror',e=>console.log(nome,'ERRO',e.message))
  if (arq) await p.route(u=>/skin_dragao_0\.glb/.test(u.href),r=>r.fulfill({contentType:'model/gltf-binary',body:fs.readFileSync(arq)}))
  await p.goto(`http://localhost:8080/?peer=localhost:9000&demo=dragao&g=0&c=0`,{waitUntil:'domcontentloaded'}); await p.waitForSelector('.pm .j'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); 
  if (arq) await p.waitForFunction(()=>__jogo.J?.hv?.pele); else await p.evaluate(()=>{const j=__jogo.J;j.h.equip={arma:j.h.equip.arma};__jogo.vestir()})
  await p.evaluate(()=>{__jogo.cfg.zoom=52;const j=__jogo.J;j.x=-1.5;j.z=.5;j.chao=[-1.5,.5];j.r=.5;j.hv.r=.5}); await W(2500)
  const f=async s=>{const a=`/tmp/am_${nome}_${s}.jpg`;await p.screenshot({path:a,type:'jpeg',quality:90,clip:{x:370,y:110,width:360,height:380}});out.push(a)}
  await f('parado'); await p.evaluate(()=>{const j=__jogo.J;j.r=2.4;j.hv.r=2.4}); await W(900); await f('costas'); await p.evaluate(()=>{const j=__jogo.J;j.r=.9;j.hv.r=.9;__jogo.atacar()}); await W(230); await f('golpe'); await c.close() }
console.log(out.join(' ')); await b.close(); process.exit()
