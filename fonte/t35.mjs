import { novo, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), n=process.argv[2]
const p=await novo('p',{viewport:{width:1100,height:620},deviceScaleFactor:2},''); await p.fill('.pm input','A'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv)
await p.evaluate(()=>{const j=__jogo.J;j.x=-6;j.z=11;j.chao=[-6,11];j.r=.5;j.hv.r=.5}); await W(2500); await p.screenshot({path:`/tmp/out_${n}_a.jpg`,type:'jpeg',quality:90,clip:{x:150,y:60,width:800,height:480}})
await p.evaluate(()=>{__jogo.cfg.zoom=60;const j=__jogo.J;j.x=20;j.z=-4;j.chao=[20,-4]}); await W(2000); await p.screenshot({path:`/tmp/out_${n}_b.jpg`,type:'jpeg',quality:90,clip:{x:250,y:110,width:600,height:400}})
await b.close(); process.exit()
