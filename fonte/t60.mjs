import { b, novo, foto } from './base.mjs'
const p = await novo('PC', { viewport: { width: 1280, height: 720 } }), W = ms => p.waitForTimeout(ms)
await p.fill('input', 'T'); await p.click('.ok'); await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv); await W(1500)
await p.evaluate(() => { const J = __jogo.J, q = __jogo.gente.find(q => !q.preso); J.x = q.x + 1; J.z = q.z + 1.2; J.h.hab = { 2: 3 }; J.h.atalhos = [2, null, null]; J.rec = {} }); await W(1500)
console.log('botao:', await p.textContent('#b-acao'), '| barra:', await p.$$eval('#acoes .a-h kbd', l => l.map(k => k.textContent).join(' '))); await foto(p, 'tecla')
await p.keyboard.press('f'); await W(400); console.log('F usou habilidade:', await p.evaluate(() => !!__jogo.J.rec[2]), 'janela aberta:', await p.evaluate(() => !document.querySelector('#janela').hidden))
await p.evaluate(() => { __jogo.J.rec = {} }); await p.keyboard.press('e'); await W(600); console.log('E abriu:', await p.evaluate(() => !document.querySelector('#janela').hidden), 'usou hab:', await p.evaluate(() => !!__jogo.J.rec[2]))
await b.close(); process.exit()
