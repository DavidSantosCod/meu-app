import { b } from './base.mjs'; import fs from 'fs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), out=[]
for (const [nome, arq, g] of [['meshy_h', 'skin/out_meshy_h.glb', 0], ['meshy_m', 'skin/out_meshy_m.glb', 1]]) {
  const c=await b.newContext({viewport:{width:1100,height:620},deviceScaleFactor:2}), p=await c.newPage(); p.setDefaultTimeout(90000); p.on('pageerror',e=>console.log(nome,'ERRO',e.message))
  if (arq) await p.route(u=>new RegExp('skin_dragao_'+g+'\\.glb').test(u.href),r=>r.fulfill({contentType:'model/gltf-binary',body:fs.readFileSync(arq)}))
  await p.goto(`http://localhost:8080/?peer=localhost:9000&demo=dragao&g=${g}&c=0`,{waitUntil:'domcontentloaded'}); await p.waitForSelector('.pm .j'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv)
  if (arq) await p.waitForFunction(()=>__jogo.J?.hv?.pele); else await p.evaluate(()=>{const j=__jogo.J;j.h.equip={arma:j.h.equip.arma};__jogo.vestir()})
  await p.evaluate(()=>{__jogo.cfg.zoom=52;const j=__jogo.J;j.x=-1.5;j.z=.5;j.chao=[-1.5,.5];j.r=.5;j.hv.r=.5}); await W(2500)
  const f=async s=>{const a=`/tmp/mg_${nome}_${s}.jpg`;await p.screenshot({path:a,type:'jpeg',quality:90,clip:{x:400,y:150,width:300,height:330}});out.push(a)}
  await f('parado'); await p.evaluate(()=>{const j=__jogo.J;j.r=2.4;j.hv.r=2.4}); await W(900); await f('costas'); await p.evaluate(()=>{const j=__jogo.J;j.r=.9;j.hv.r=.9;__jogo.atacar()}); await W(230); await f('golpe')
  await p.evaluate(()=>{const j=__jogo.J;j.r=1.2;j.hv.r=1.2;j.hv.v=7;j.hv.anda=1}); await p.keyboard.down('d'); await W(700); await f('andando'); await p.keyboard.up('d'); await c.close() }
console.log(out.length); await b.close(); process.exit()
