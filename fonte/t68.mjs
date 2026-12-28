// chefe caiu + item na mesma hora: os textos nao se cobrem
import { b, novo, foto } from './base.mjs'
for (const [n, o] of [['PC', { viewport: { width: 1366, height: 768 } }], ['CEL', { viewport: { width: 851, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) { const p = await novo(n, o); await p.fill('input', 'Ana'); await p.click('.ok'); await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv); await p.waitForTimeout(3500)
  await p.evaluate(() => { __jogo.recebi({ mat: 'coroa', n: 1 }); for (const [t, g] of [['Rei Gosma caiu!', 'grande'], ['Trilha de monstros completa', '']]) { const q = document.createElement('p'); q.textContent = t; q.className = g; document.querySelector('#avisos').append(q) } }); await p.waitForTimeout(800)
  console.log(n, await p.evaluate(() => { const a = document.querySelector('#avisos').getBoundingClientRect(), d = document.querySelector('.destaque .di').getBoundingClientRect(); return { avisosFim: Math.round(a.bottom), destaqueInicio: Math.round(d.top) } })); await foto(p, 'dest_chefe_' + n); await p.close() }
await b.close(); process.exit()
