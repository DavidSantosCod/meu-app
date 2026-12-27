import { novo, foto, b } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)); const p=await novo('p',{viewport:{width:1280,height:720}},'')
await p.fill('.pm input','ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(500)
await p.evaluate(()=>{const h=__jogo.J.h;h.reg.bosque=1;h.reg.praia=1;__jogo.abrirMapa()}); await W(600); await foto(p,'mapa_mundo')
await p.evaluate(()=>{document.querySelectorAll('#janela .abas button, #janela [role=tab]')}); await p.click('#janela >> text=Dungeon'); await W(300); await foto(p,'mapa_dg_fora'); await p.keyboard.press('Escape'); await W(300)
await p.evaluate(()=>{__jogo.J.protegido=1e9;__jogo.mudarZona(1)}); await p.waitForFunction(()=>__jogo.J.zona===1&&__jogo.mapa().zona===1); await W(1500)
await p.evaluate(()=>{const j=__jogo.J,m=__jogo.mapa();j.x=m.inicio[0];j.z=m.inicio[1]-6}); await W(700); await p.evaluate(()=>{__jogo.J.h.mat.mapa=2;__jogo.abrirMapa()}); await W(600); await foto(p,'mapa_dg_nevoa')
await p.click('#janela .us'); await W(600); await foto(p,'mapa_dg_revelado'); console.log('mapas restantes', await p.evaluate(()=>__jogo.J.h.mat.mapa), 'botao', await p.textContent('#janela .us'))
await b.close(); process.exit()
