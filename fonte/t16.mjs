import { b, novo, foto } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), [g,c,n,luta]=process.argv.slice(2)
const p=await novo('p',{viewport:{width:1100,height:620},deviceScaleFactor:process.env.Z?2:1},`&demo=dragao&g=${g}&c=${c}`); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv?.pele); await p.evaluate(z=>{__jogo.cfg.zoom=z;__jogo.J.r=.6;__jogo.J.hv.r=.6},+process.env.Z||100); await W(900); process.env.Z?await p.screenshot({path:'fotos_v4/arm_'+n+'_vila.jpg',type:'jpeg',quality:88,clip:{x:330,y:90,width:440,height:400}}):await foto(p,'arm_'+n+'_vila')
if(luta){ await p.evaluate(()=>{const j=__jogo.J;j.protegido=1e9;__jogo.mudarZona(7)}); await W(2500); await p.evaluate(()=>{const j=__jogo.J,m=[...j.mon.values()][0];if(m){j.x=m.x-2.5;j.z=m.z;j.r=Math.PI/2}__jogo.atacar()}); await W(280); await foto(p,'arm_'+n+'_luta'); await p.evaluate(()=>__jogo.abrirMochila()); await W(500); await foto(p,'arm_'+n+'_inv') }
await b.close(); process.exit()
