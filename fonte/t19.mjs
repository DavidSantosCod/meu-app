import { b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), e=+process.argv[2]
const c=await b.newContext({viewport:{width:1100,height:620}}); await c.addInitScript(n=>{try{localStorage.setItem('rpgcoop.cfg',JSON.stringify({estilo:n,zoom:78}))}catch{}},e); const p=await c.newPage(); p.setDefaultTimeout(90000); p.on('pageerror',x=>console.log('ERRO',x.message)); p.on('console',m=>{if(m.type()==='error'&&!/404|GPU|GL Driver/.test(m.text()))console.log('con',m.text().slice(0,300))})
await p.goto('http://localhost:8080/?peer=localhost:9000&demo=fenix&g=1&c=0'); await p.waitForFunction(()=>window.__jogo&&!document.querySelector('#carga')); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv?.pele); await W(1500)
await p.screenshot({path:`fotos_v4/est_${e}_vila.jpg`,type:'jpeg',quality:88})
await p.evaluate(()=>{const j=__jogo.J;j.protegido=1e9;__jogo.mudarZona(4)}); await W(2600); await p.evaluate(()=>{const j=__jogo.J,m=[...j.mon.values()][0];if(m){j.x=m.x-2.5;j.z=m.z;j.r=Math.PI/2}__jogo.atacar()}); await W(300); await p.screenshot({path:`fotos_v4/est_${e}_luta.jpg`,type:'jpeg',quality:88})
console.log('ok',e); await b.close(); process.exit()
