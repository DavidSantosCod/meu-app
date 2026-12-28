// tira a foto do mundo 3D e grava site/ui/mundo.webp (rodar sempre que o mapa mudar)
import { b, novo } from './base.mjs'; import fs from 'fs'; import { execSync } from 'child_process'
const p=await novo('p',{viewport:{width:700,height:400}},''); await p.fill('.pm input','Ana'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv)
await p.evaluate(()=>{const h=__jogo.J.h;for(const n of ['ferreiro','herborista','escriba','alquimista','mineradora','encantadora'])h.npcs[n]=1;h.est=Object.fromEntries(Array.from({length:12},(_,i)=>[i,1]));h.moe=Object.fromEntries(Array.from({length:10},(_,i)=>[i,1]));h.seg.galinha=1;__jogo.mudarZona(0)}); await p.waitForTimeout(1500)
const d=await p.evaluate(()=>__jogo.foto3d(3000,2598,.866)); fs.writeFileSync('/tmp/mundo3d.png',Buffer.from(d.split(',')[1],'base64')); await b.close(); console.log(execSync('python3 mapa_foto.py').toString()); process.exit()
