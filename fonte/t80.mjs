import { b, novo } from './base.mjs'
const p = await novo('p', { viewport: { width: 1366, height: 768 } }, ''), W = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a); p.on('pageerror', e => console.log('ERRO', e.message)); await p.fill('.pm input', 'Ana'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(() => __jogo.J?.hv)
await ev(() => { const h = __jogo.J.h; for (const n of ['ferreiro', 'herborista', 'escriba', 'alquimista', 'mineradora', 'encantadora']) h.npcs[n] = 1; __jogo.mudarZona(0) }); await W(2500)
for (const [n, u, v, z] of [['geral', 0, -1, 150], ['ferro', -5.5, -1, 85], ['pocao', 5.5, -1, 85], ['livro', -5.5, 6.6, 85], ['rolo', 5.5, 6.6, 85]]) { await ev(([u, v, z]) => { const j = __jogo.J; j.x = (u + v) * Math.SQRT1_2; j.z = (v - u) * Math.SQRT1_2; __jogo.cfg.zoom = z }, [u, v, z]); await W(2200); await p.screenshot({ path: `/tmp/tb_${n}.jpg`, type: 'jpeg', quality: 88 }) }
await b.close(); process.exit()
