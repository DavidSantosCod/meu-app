import { b } from './base.mjs'
const c=await b.newContext(), p=await c.newPage(); p.on('pageerror',e=>console.log('ERRO',e.message)); p.on('console',m=>console.log('>',m.text().slice(0,200)))
await p.goto('http://localhost:8080/som_teste.html'); await p.waitForFunction(()=>window.fim,null,{timeout:120000}); console.log(JSON.stringify(await p.evaluate(()=>window.fim),null,0)); await b.close(); process.exit()
