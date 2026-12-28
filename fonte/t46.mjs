// desfile dos monstros novos + contagem de quadros e chamadas de desenho por regiao
import { novo, b } from './base.mjs'; const W=ms=>new Promise(r=>setTimeout(r,ms)); import fs from 'fs'
const p=await novo('p',{viewport:{width:1300,height:650}},''), ev=(f,a)=>p.evaluate(f,a)
await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
await ev(()=>{const j=__jogo.J;j.protegido=1e9;j.x=0;j.z=-3;j.chao=[0,-3];__jogo.cfg.zoom=95;document.querySelector('#hud').style.visibility='hidden';const Z=j.sala.zona(0);Z.mon.length=0;Z.volta=[];['gosmabrejo','plantabrejo','fatuo','golembrejo','caranguejo','gosmamar','marujo','golemcoral','gosmacristal','prisma','morcegocristal','golemcristal','escorpiao','gosmaareia','mumia','golemosso'].forEach((t,i)=>{const u=(i%8-3.5)*2.5,v=i<8?-2.5:3;j.sala.nascer(Z,{x:(u+v)/1.414,z:(v-u)/1.414-1,tipo:t,nivel:1})});for(const e of Z.mon)e.gelo=0;j.sala.passo0=j.sala.passo;j.sala.passo=dt=>{for(const e of Z.mon){e.x=e.ox;e.z=e.oz;e.r=.8;e.tonto=0;e.esp=99}j.sala.passo0(dt);for(const e of Z.mon){e.x=e.ox;e.z=e.oz;e.r=.8}}}); await W(9000)
fs.writeFileSync('/tmp/lin.jpg',Buffer.from((await ev(()=>new Promise(r=>requestAnimationFrame(()=>r(document.querySelector('#tela').toDataURL('image/jpeg',.9)))))).split(',')[1],'base64'))

const t=await ev(async()=>{const a=performance.now();__jogo.mudarZona(1);const b=performance.now();await new Promise(r=>setTimeout(r,500));const c=performance.now();__jogo.mudarZona(0);return [b-a,performance.now()-c].map(Math.round)});console.log('entrar dungeon / voltar ms',t)
await b.close();process.exit()
