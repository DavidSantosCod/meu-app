import { b, novo, foto } from './base.mjs'
const o = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 }
const p = await novo('CEL', o, '&toque')
await p.fill('input', 'Ana'); await p.tap('.classes button:nth-child(1)'); await p.tap('.ok'); await p.waitForTimeout(400); await foto(p, 'ui_0menu'); await p.evaluate(() => document.querySelector('.in').click()); await foto(p, 'ui_1instalar'); await p.tap('.jan .c')
await p.tap('.j'); await p.waitForFunction(() => __jogo.J?.hv); await p.evaluate(() => { const J = __jogo.J; J.h.nivel = 10; J.h.hab = { 0: 3, 1: 2, 2: 1, 6: 3 }; J.h.atalhos = [0, 1, 2]; J.protegido = 9e9 })
for (const [z, t] of [[3, 'rei'], [6, 'matriarca'], [9, 'colosso'], [12, 'ceifador']]) {
  await p.evaluate(z => __jogo.mudarZona(z), z); await p.waitForTimeout(900); await p.evaluate(t => { const J = __jogo.J, m = [...J.mon.values()].find(m => m.tipo == t); J.x = m.ax + 3; J.z = m.az + 3 }, t); await p.waitForTimeout(1500); await foto(p, 'ch_' + String(z).padStart(2, 0) + 'a')
  for (const k of 'bcdefg') { await p.waitForTimeout(700); await p.evaluate(k => { if (k == 'c') __jogo.usar(1); if (k == 'e') __jogo.esquivar(); if (k == 'f') __jogo.usar(0) }, k); await foto(p, 'ch_' + String(z).padStart(2, 0) + k) }
}
await b.close(); process.exit()
