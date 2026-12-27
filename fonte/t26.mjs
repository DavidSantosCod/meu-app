import { b, foto } from './base.mjs'; import * as D from './src/dados.js'
const W=ms=>new Promise(r=>setTimeout(r,ms)), h=D.novoHeroi('ApoLo',0,0); h.nivel=14
const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}), p=await c.newPage(); p.on('pageerror',e=>console.log('ERRO',e.message))
await p.addInitScript(`if(!localStorage.getItem('rpgcoop.v1')){localStorage.setItem('rpgcoop.v1',${JSON.stringify(JSON.stringify({herois:[h],atual:0}))});localStorage.setItem('rpgcoop.conta','local')}`)
await p.goto('http://localhost:8080/',{waitUntil:'domcontentloaded'}); await p.waitForSelector('#intro .toque:not([hidden])',{timeout:90000}); await W(500); await p.mouse.click(400,200); await W(1800); await foto(p,'notas_cel'); console.log('nota', !!(await p.$('#janela .notas')))
await p.tap('#janela .c'); await W(500); await foto(p,'menu_rosto'); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForSelector('#intro .toque:not([hidden])',{timeout:90000}); await W(500); await p.mouse.click(400,200); await W(1500); console.log('nota de novo (deve ser false)', !!(await p.$('#janela .notas')))
await b.close(); process.exit()
