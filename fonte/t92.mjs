import { b, novo } from './base.mjs'; import * as D from './src/dados.js'
const p = await novo('p', { viewport: { width: 900, height: 600 } }, ''); await p.addInitScript(() => { const w = console.warn; console.warn = (...a) => { if (/color/.test(a[0] + a.join())) console.log('PILHA', new Error().stack.slice(0, 900)); w(...a) } }); await p.reload(); await p.fill('.pm input', 'M'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(() => __jogo.J?.hv); await p.waitForTimeout(800)
p.on('console', m => /PILHA/.test(m.text()) && console.log(m.text()))
const cj = est => ({ ...Object.fromEntries(D.PECAS_SET.map(t => [t, D.fazerItem(t, 0, 4, 28, { est, set: 1 })])), arma: D.fazerItem('arma', 0, 3, 28, { est, forma: 'espada' }) })
for (const est of ['xogum', 'xogum', 'bosque']) { console.log('==', est); await p.evaluate(eq => { __jogo.J.h.equip = eq; __jogo.vestir() }, cj(est)); await p.waitForTimeout(2500) }
await b.close(); process.exit()
