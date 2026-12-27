import { b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), [w,h,n]=process.argv.slice(2)
const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:n==='cel',isMobile:n==='cel'}), p=await c.newPage(); p.setDefaultTimeout(90000); p.on('pageerror',e=>console.log('ERRO',e.message))
const f=k=>p.screenshot({path:`fotos_v4/intro_${n}_${k}.jpg`,type:'jpeg',quality:85})
await p.route(u=>/\.glb/.test(u.href),async r=>{await W(4000);r.continue()}); await p.goto('http://localhost:8080/',{waitUntil:'domcontentloaded'}); await W(1500); await p.evaluate(()=>{document.querySelector('#carga .bar i').style.width='62%'}); await W(400); await f('carga')
await p.waitForSelector('#intro .estudio canvas'); await W(1100); await f('estudio')
await p.waitForSelector('#intro .toque:not([hidden])'); await W(1700); await f('titulo')
await p.mouse.click(+w/2,+h/2); await W(1500); await f('menu'); console.log('ok intro some', !(await p.$('#intro')), 'menu visivel', await p.evaluate(()=>getComputedStyle(document.querySelector('#menu')).visibility))
await b.close(); process.exit()
