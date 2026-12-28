import fs from 'fs'
import { b, novo } from './base.mjs'
const p=await novo('p',{viewport:{width:1200,height:700}},''); await p.fill('.pm input','Ana'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await p.waitForTimeout(500)
await p.evaluate(()=>{const j=__jogo.J;for(const n of ['ferreiro','herborista','escriba','alquimista','mineradora','encantadora'])j.h.npcs[n]=1;j.x=0;j.z=4;j.chao=[0,4];__jogo.mudarZona(0)}); await p.waitForTimeout(4000)
const pts=JSON.parse(process.argv[3]||'[[0,4,190]]'); let i=0
for(const [x,z,zo] of pts){ await p.evaluate(([x,z,zo])=>{const j=__jogo.J;j.x=x;j.z=z;j.chao=[x,z];__jogo.cfg.zoom=zo;document.querySelector('#hud').style.visibility='hidden'},[x,z,zo]); await p.waitForTimeout(6000)
console.log(JSON.stringify(await p.evaluate(()=>[__jogo.J.x,__jogo.J.z,__jogo.cam.top,__jogo.cam.position])))
fs.writeFileSync((process.argv[2]||'/tmp/v')+(i++)+'.jpg',Buffer.from((await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(document.querySelector('#tela').toDataURL('image/jpeg',.88)))))).split(',')[1],'base64')) }
await b.close(); process.exit()
