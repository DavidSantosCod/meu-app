import { novo, foto, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)); const p=await novo('p',{viewport:{width:1100,height:620}},'')
await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await foto(p,'menu_pc_novo'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
const ir=async(x,z,n)=>{await p.evaluate(([x,z])=>{const j=__jogo.J;j.x=x;j.z=z;j.chao=[x,z]},[x,z]);await W(1800);await foto(p,n)}
await ir(-10.2,6.6,'vila_moeda_pc'); await ir(-21,-19.5,'vila_ruinas'); await ir(11.6,19.6,'vila_acampamento'); await ir(-14,25,'vila_sino'); await ir(8.2,-24.6,'vila_bau')
await b.close(); process.exit()
