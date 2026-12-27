import { b } from './base.mjs'; import fs from 'fs'
const W=ms=>new Promise(r=>setTimeout(r,ms))
for (const est of [0,1]) { const c=await b.newContext({viewport:{width:1100,height:620},deviceScaleFactor:2}), p=await c.newPage(); p.setDefaultTimeout(90000)
  await p.addInitScript(e=>localStorage.setItem('rpgcoop.cfg',JSON.stringify({estilo:e})),est)
  await p.route(u=>/skin_dragao_1\.glb/.test(u.href),r=>r.fulfill({contentType:'model/gltf-binary',body:fs.readFileSync(process.argv[2]||'skin/out_meshy_m.glb')}))
  await p.goto(`http://localhost:8080/?peer=localhost:9000&demo=dragao&g=1&c=0`,{waitUntil:'domcontentloaded'}); await p.waitForSelector('.pm .j'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv?.pele)
  await p.evaluate(()=>{__jogo.cfg.zoom=40;const j=__jogo.J;j.x=-1.5;j.z=.5;j.chao=[-1.5,.5];j.r=.5;j.hv.r=.5}); await W(2500); await p.screenshot({path:`/tmp/est${est}.jpg`,type:'jpeg',quality:92,clip:{x:400,y:120,width:300,height:330}}); await c.close() }
await b.close(); process.exit()
