import { b, novo } from './base.mjs'; import * as D from './src/dados.js'
const p = await novo('p', { viewport: { width: 1000, height: 700 } }, ''), ev = (f, a) => p.evaluate(f, a), W = ms => p.waitForTimeout(ms); p.on('pageerror', e => console.log('ERRO', e.message))
await p.fill('.pm input', 'ApoLo'); await p.click('.pm .ok'); await p.click('.pm .j'); await p.waitForFunction(() => __jogo.J?.hv); await W(1200)
for (const s of Object.keys(D.SETS)) { const eq = Object.fromEntries(D.PECAS_SET.map(t => [t, { ...D.fazerItem(t, 0, 4, 20, { est: s, set: 1 }) }])); eq.arma = D.fazerItem('arma', 0, 3, 4, { est: 'base', forma: 'espada' })
  const l = await ev(async ([eq, s]) => { const j = __jogo.J; j.h.equip = eq; j.h.vis = 0; j.x = 2.2; j.z = 0; j.r = .785; __jogo.cfg.zoom = 60; __jogo.vestir(); await new Promise(r => setTimeout(r, 2600)); j.hv.r = j.r; return !!j.hv.escudo && j.hv.escudo.children.length }, [eq, s]); await W(500); await p.screenshot({ path: `/tmp/hs_${s}.png`, clip: { x: 380, y: 210, width: 240, height: 260 } }); if (!l) console.log('sem escudo', s) }
await b.close(); process.exit()
