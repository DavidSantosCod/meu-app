// vila: tudo alcancavel a pe, prints da praca e lotes vazios
import { b, novo, foto } from './base.mjs'
for (const [n, o] of [['PC', { viewport: { width: 1366, height: 768 } }], ['CEL', { viewport: { width: 851, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const p = await novo(n, o), W = ms => p.waitForTimeout(ms); await p.fill('input', 'Ana'); await p.click('.ok'); await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv); await W(2500)
  await foto(p, 'vila_' + n + '_inicio')
  await p.evaluate(() => { const J = __jogo.J; J.x = -10.5; J.z = 7 }); await W(1800); await foto(p, 'vila_' + n + '_vazia')
  await p.evaluate(() => { const h = __jogo.J.h; for (const n of ['ferreiro', 'herborista', 'escriba', 'alquimista', 'mineradora', 'encantadora']) h.npcs[n] = 1; __jogo.mudarZona(0) }); await W(1200)
  if (n === 'PC') console.log(await p.evaluate(() => { const m = __jogo.mapa(), q = .4, R = 45, ja = new Set(), f = [[Math.round(m.inicio[0] / q), Math.round(m.inicio[1] / q)]], pode = (x, z) => Math.abs(x) < R && Math.abs(z) < R && m.dentro(x, z) && !m.blocos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + .42); while (f.length) { const [i, j] = f.pop(); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (i + a) + ',' + (j + c); if (!ja.has(k) && pode((i + a) * q, (j + c) * q)) { ja.add(k); f.push([i + a, j + c]) } } }
    const P = [...ja].map(k => k.split(',').map(v => v * q)), d = (x, z) => Math.min(...P.map(a => Math.hypot(a[0] - x, a[1] - z))), ruim = []; for (const g of __jogo.gente) if (Math.hypot(g.x, g.z) < 33 && d(g.x, g.z) > 2.2) ruim.push([g.n.nome, d(g.x, g.z)]); for (const s of m.segredos) if (Math.hypot(s.x, s.z) < 33 && d(s.x, s.z) > s.raio + .3) ruim.push([s.id, s.x, s.z, d(s.x, s.z)]); m.moedas.forEach((s, i) => { if (Math.hypot(s[0], s[1]) < 33 && d(...s) > 1.6) ruim.push(['moeda' + i, d(...s)]) }); for (const s of m.acoes) if (d(s.x, s.z) > 1.5) ruim.push([s.t]); return { alcancados: P.length, inicioLivre: pode(...m.inicio), ruim: JSON.stringify(ruim), pontes: m.pontes.slice(0, 4).map(a => d(a[0], a[1]) < 1.5) } }))
  for (const [k, u, v] of [['equip', -11.4, -2], ['pocao', 11.4, -2], ['encanta', -8.8, 11], ['missao', 8.6, 11.2]]) { await p.evaluate(([u, v]) => { const J = __jogo.J; J.x = (u + v) * Math.SQRT1_2; J.z = (v - u) * Math.SQRT1_2 }, [u, v]); await W(1500); await foto(p, `vila_${n}_${k}`) }
  await p.close()
}
await b.close(); process.exit()
