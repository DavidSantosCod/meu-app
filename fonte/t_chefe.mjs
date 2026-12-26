import { b, novo, foto } from './base.mjs'
const o = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 }
const p = await novo('CEL', o, '&toque')
await p.fill('input', 'Ana'); await p.tap('.classes button:nth-child(1)'); await p.tap('.ok'); await p.waitForTimeout(400); await foto(p, 'ui_0menu'); await p.evaluate(() => document.querySelector('.in').click()); await foto(p, 'ui_1instalar'); await p.tap('.jan .c')
await p.tap('.j'); await p.waitForFunction(() => __jogo.J?.hv); await p.waitForTimeout(3500); await foto(p, 'ui_2vila')
await p.evaluate(() => { const J = __jogo.J, h = J.h; h.nivel = 9; h.ouro = 2000; h.andar = 5; h.mat = { gosma: 9, esporo: 7, essencia: 3, runa: 9, ferro: 14, madeira: 9, couro: 8, cristal: 5, estrela: 2, coroa: 1 }; J.protegido = 9e9; J.x = -1.6; J.z = 16.6 }); await p.waitForTimeout(1200); await foto(p, 'ui_3ferreiro')
await p.tap('#b-hab'); await p.waitForTimeout(300); await foto(p, 'ui_4arvore'); await p.tap('.no:nth-of-type(7)'); await p.tap('.lado .bt'); await p.tap('.no:nth-of-type(3)').catch(() => {}); await p.tap('.lado .bt'); await p.waitForTimeout(200); await foto(p, 'ui_5arvore2'); await p.tap('.fechar')
await p.tap('#b-acao'); await p.waitForTimeout(200); await foto(p, 'ui_6forja'); for (const t of [1, 2, 3, 4, 5]) { await p.evaluate(t => document.querySelectorAll('.fila .slot')[t - 1].click(), t); await p.evaluate(() => { document.querySelectorAll('.rar')[1].click(); document.querySelector('.corpo>.bt').click() }); await p.evaluate(() => { document.querySelectorAll('.rar')[0].click(); document.querySelector('.corpo>.bt').click() }) }
await p.evaluate(() => document.querySelectorAll('.rar')[2].click()); await foto(p, 'ui_7lenda'); await p.evaluate(() => { const h = __jogo.J.h; for (const i of [...h.itens]) if (!h.equip[i.tipo]) { h.equip[i.tipo] = i; h.itens = h.itens.filter(o => o !== i) } document.querySelectorAll('.aba')[1].click() }); await p.evaluate(() => document.querySelector('.corpo>.bt').click()); await foto(p, 'ui_8melhorar'); await p.evaluate(() => document.querySelectorAll('.aba')[2].click()); await foto(p, 'ui_9alquimia'); await p.tap('.fechar')
await p.tap('#b-mochila'); await p.evaluate(() => document.querySelector('.grade .slot').click()); await foto(p, 'ui_A mochila'); await p.evaluate(() => document.querySelectorAll('.aba')[1].click()); await foto(p, 'ui_B materiais'); await p.tap('.fechar')
console.log(JSON.stringify(await p.evaluate(() => __jogo.J.h)))
for (const [z, t] of [[3, 'rei'], [6, 'matriarca'], [9, 'colosso'], [12, 'ceifador']]) {
  await p.evaluate(z => __jogo.mudarZona(z), z); await p.waitForTimeout(900); await p.evaluate(t => { const J = __jogo.J, m = [...J.mon.values()].find(m => m.tipo == t); J.x = m.ax + 3; J.z = m.az + 3 }, t); await p.waitForTimeout(1500); await foto(p, 'ch_' + z + 'a')
  for (const k of 'bcd') { await p.waitForTimeout(1300); await p.evaluate(() => { const J = __jogo.J; J.r = 3.9; __jogo.usar(k => 0) || __jogo.usar(0) }).catch(() => {}); await foto(p, 'ch_' + z + k) }
}
await b.close(); process.exit()
