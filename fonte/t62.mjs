// menu inicial em varios formatos
import { b, novo, foto } from './base.mjs'
for (const [n, o] of (process.argv[2] ? l => l.filter(q => q[0] === process.argv[2]) : l => l)([['PC', { viewport: { width: 1366, height: 768 } }], ['LARGO', { viewport: { width: 1900, height: 790 } }], ['CEL', { viewport: { width: 851, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ['PE', { viewport: { width: 393, height: 851 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]])) {
  const p = await novo(n, o), W = ms => p.waitForTimeout(ms); await p.fill('input', 'Apolo'); await p.click('.ok'); await W(4000); await foto(p, 'menu_' + n)
  if (n === 'PC') { await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv); await W(2500); await foto(p, 'menu_jogo'); await p.evaluate(() => __jogo.sair()); await W(2500); await foto(p, 'menu_volta') }
  await p.close()
}
await b.close(); process.exit()
