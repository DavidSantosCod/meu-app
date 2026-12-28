// brilho so na arma: espada +16 com elemento e escudo
import { b, novo } from './base.mjs'
const p = await novo('PC', { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5 }); await p.fill('input', 'Apolo'); await p.click('.ok'); await p.click('.j'); await p.waitForFunction(() => __jogo.J?.hv)
await p.evaluate(() => { const J = __jogo.J, a = J.h.equip.arma || (J.h.equip.arma = { tipo: 'arma', q: 3, nivel: 10, id: 'x', extra: [] }); a.mais = 16; a.el = ['raio', 3]; J.h.mat.carga_b = 50; __jogo.gravar?.(J, 1); __jogo.vestir(); __jogo.cfg.zoom = 60 }); await p.waitForTimeout(2500); await p.evaluate(() => { __jogo.J.r = __jogo.J.hv.r = .78 }); await p.waitForTimeout(500)
console.log(await p.evaluate(() => { const h = __jogo.J.hv; return { enc: h.enc?.cor, escudo: h.escudo.children.length, vis: JSON.stringify(h.vis) } })); await p.screenshot({ path: 'fotos_v4/escudo.png', clip: { x: 483, y: 184, width: 400, height: 400 } }); await b.close(); process.exit()
