import { b, novo, foto } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
const p=await novo('p',{viewport:{width:1366,height:768}},'&demo=dragao'); await W(1200); await foto(p,'demo_menu'); await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv?.pele); ok('demo veste a pele',1); ok('nada salvo',!(await p.evaluate(()=>localStorage.getItem('rpgcoop.v1'))))
await p.evaluate(()=>__jogo.abrirMochila()); await W(300); await p.click('.ivp .ld:first-child .slot'); await p.click('.ivd .bs .bt'); await W(300); ok('tirar o elmo volta ao normal',await p.evaluate(()=>!__jogo.J.hv.pele))
await p.dblclick('.ivg .slot'); await W(250); await foto(p,'brilho'); await W(600); ok('completar veste de novo',await p.evaluate(()=>!!__jogo.J.hv.pele))
await p.click('.chv'); await W(300); ok('desligar visual',await p.evaluate(()=>!__jogo.J.hv.pele)); await p.click('.chv'); await W(300); ok('ligar visual',await p.evaluate(()=>__jogo.J.hv.pele))
await p.keyboard.press('Escape'); await p.evaluate(()=>{const j=__jogo.J;j.protegido=1e9;__jogo.mudarZona(7);__jogo.cfg.zoom=65}); await W(2200); await p.evaluate(()=>{const j=__jogo.J;j.r=.8;__jogo.atacar()}); await W(300); await foto(p,'demo_luta'); await b.close(); process.exit()
