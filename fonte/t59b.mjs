// folha com 3 momentos de cada habilidade. uso: node t59.mjs [classe]
import { b, novo } from './base.mjs'
import { HAB } from './src/dados.js'
const so = process.argv[2], lista = process.argv[3]?.split(',').map(Number)
for (const k of so != null ? [+so] : [0, 1, 2]) {
  const p = await novo('PC', { viewport: { width: 640, height: 420 } })
  await p.fill('input', 'T'); if (k == 2) await p.click('.g1'); await p.click(`.classes button:nth-child(${k + 1})`); await p.click('.ok'); await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv)
  await p.evaluate(() => { const J = __jogo.J; J.h.nivel = 60; J.protegido = 9e9; __jogo.mudarZona(5) }); await p.waitForTimeout(2500)
  await p.addStyleTag({ content: '#hud,.pc #acoes,#acoes,#avisos,.num{visibility:hidden!important}' })
  await p.evaluate(() => { const real = requestAnimationFrame; let q = [], t = performance.now(); window.requestAnimationFrame = f => { q.push(f); return 0 }; window.__anda = async (ms, passo = 33) => { for (let u = 0; u < ms; u += passo) { t += passo; const l = q; q = []; for (const f of l) f(t) } } ; window.__q = () => q.length })
  await p.waitForTimeout(500)
  for (let i = 0; i < 27; i++) { const s = HAB[k][i]; if (!s.a || (lista && !lista.includes(i))) continue
    await p.evaluate(async g => { const J = __jogo.J, p0 = window.__p0 ||= (l => [l.reduce((s,m)=>s+m.x,0)/l.length, l.reduce((s,m)=>s+m.z,0)/l.length])([...J.mon.values()].slice(0,3)); J.x = p0[0]; J.z = p0[1]; J.r = Math.PI * .25; J.vida = 9999; J.morto = false; J.h.hab = { [g]: 3 }; J.h.atalhos = [g, null, null]; J.rec = {}; J.b = {}; await __anda(700); await new Promise(r => setTimeout(r, 60)); __jogo.usar(0); await new Promise(r => setTimeout(r, 120)) }, k * 27 + i)
    let ant = 0; const T = s.k === 'chuva' ? [250, 1000, 1700] : s.k === 'zona' ? [250, 900, 1800] : s.atraso ? [250, 550, 950] : s.tiro ? [170, 420, 640] : [140, 330, 560]
    for (const [j, t] of T.entries()) { await p.evaluate(d => __anda(d), t - ant); ant = t; await p.screenshot({ path: `fotos_v4/hab/${k}_${String(i).padStart(2, 0)}_${j}.jpg`, type: 'jpeg', quality: 85, clip: { x: 160, y: 60, width: 320, height: 290 } }) }
    await p.evaluate(() => __anda(2500, 45))
  }
  await p.close()
}
console.log('ok'); await b.close(); process.exit()
