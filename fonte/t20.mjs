import { b, novo, foto } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), n=process.argv[2]||'antes', V=(process.argv[3]||'844x390').split('x').map(Number)
const p=await novo('p',{viewport:{width:V[0],height:V[1]},hasTouch:true,isMobile:true},'&toque')
await foto(p,'acao_'+n+'_menu')
await p.fill('.pm input','ApoLo'); await p.tap('.pm .ok'); await W(300); await foto(p,'acao_'+n+'_menu2'); await p.tap('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(800)
await p.evaluate(()=>{const j=__jogo.J,m=__jogo.mapa(),s=m.segredos.find(s=>s.id==='poco');j.x=s.x+1.2;j.z=s.z+1.2;j.chao=[j.x,j.z]}); await W(1500)
await foto(p,'acao_'+n+'_hud'); console.log(await p.evaluate(()=>{const r=document.querySelector('#b-acao').getBoundingClientRect();return [document.querySelector('#b-acao').hidden,r.x|0,r.y|0,r.width|0,r.height|0]}))
await b.close(); process.exit()
