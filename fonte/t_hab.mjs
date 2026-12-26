import { b, novo, foto } from './base.mjs'
const p = await novo('PC', { viewport: { width: 960, height: 540 } })
for (const k of [0, 1, 2]) {
  await p.evaluate(k => { const s = __jogo.save; s.herois = []; localStorage.clear() }, k); await p.reload(); await p.waitForFunction(() => window.__jogo && !document.querySelector('#carga'))
  await p.fill('input', 'T'); if (k == 2) await p.click('.g1'); await p.click(`.classes button:nth-child(${k + 1})`); await p.click('.ok'); await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv)
  await p.evaluate(() => { const J = __jogo.J; J.h.nivel = 30; J.h.hab = Object.fromEntries([...Array(9).keys()].map(i => [i, 3])); __jogo.mudarZona(2); J.protegido = 9e9 }); await p.waitForTimeout(1200)
  for (const i of k == 2 ? [0, 1, 3, 4, 5, 7] : [0, 1, 2, 4, 7]) {
    await p.evaluate(i => { const J = __jogo.J, m = [...J.mon.values()].sort((a, b) => a.id - b.id)[3] || [...J.mon.values()][0]; if (m) { J.x = m.ax + 2.4; J.z = m.az + 2.4; J.r = Math.PI * 1.25 } J.h.atalhos = [i, null, null]; J.rec = {} }, i); await p.waitForTimeout(700)
    const at = { '0:1': 420, '1:0': 420, '1:1': 700, '1:2': 1500, '1:7': 450, '2:0': 600, '2:1': 1250, '2:3': 450 }[k + ':' + i] || 260
    await p.evaluate(() => __jogo.usar(0)); await p.waitForTimeout(at); await foto(p, `hab_${k}_${i}`)
  }
}
console.log('ok'); await b.close(); process.exit()
