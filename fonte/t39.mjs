import { b, novo } from './base.mjs'
for (const [n,w,h] of [['deitado_barra',873,312],['deitado',873,393],['em_pe',393,760]]) { const p=await novo(n,{viewport:{width:w,height:h},hasTouch:true,isMobile:true},'&toque'); if (await p.$('.pm input')) { await p.fill('.pm input','Ana'); await p.click('.pm .ok') } await p.waitForTimeout(900)
 console.log(n, await p.evaluate(()=>{const e=document.querySelector('.pm .in');if(!e)return 'sem botao';const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.top|0,r.bottom|0,innerHeight,'clicavel:'+(t===e||e.contains(t))].join(' ')})); await p.screenshot({path:`/tmp/i_${n}.jpg`,type:'jpeg',quality:80}) }
await b.close(); process.exit()
