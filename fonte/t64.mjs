// antes e depois do personagem cartum: base (3 classes, 2 generos) e conjuntos, no menu e no jogo
import { b, foto } from './base.mjs'
for (const on of [0, 1]) { const c = await b.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5, serviceWorkers: 'block' })
  for (const [n, q] of [['dragao', 'demo=dragao&g=0&c=0'], ['fenix', 'demo=fenix&g=1&c=2'], ['bosque', 'demo=bosque&g=1&c=1'], ['base', '']]) {
    const p = await c.newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) console.log(m.text().slice(0, 600)) }); await p.addInitScript(on => { window.__semAto = 1; if (on) window.__cartum = 1 }, on); await p.goto('http://localhost:8080/?peer=localhost:9000&' + q); await p.waitForFunction(() => window.__jogo && !document.querySelector('#carga'), null, { timeout: 90000 })
    if (!q && await p.$('input')) { await p.fill('input', 'Apolo'); await p.click('.ok') } await p.waitForTimeout(5000); await p.screenshot({ path: `fotos_v4/ct_${n}_${on}.png`, clip: { x: 740, y: 230, width: 380, height: 400 } })
    await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv); await p.waitForTimeout(3000); await p.evaluate(() => { __jogo.J.r = .78; __jogo.J.hv.r = .78 }); await p.waitForTimeout(400); await p.screenshot({ path: `fotos_v4/ct_${n}_${on}j.png`, clip: { x: 533, y: 234, width: 300, height: 300 } }); await p.close() } await c.close() }
await b.close(); process.exit()
