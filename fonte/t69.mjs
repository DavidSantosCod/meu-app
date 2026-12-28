// fusao, bau, sair e dificuldade
import { b, novo } from './base.mjs'; import * as D from './src/dados.js'
const ok = (n, v, x = '') => console.log(v ? 'ok   ' : 'FALHA', n, x)
// regras puras
{ const base = () => { const h = D.novoHeroi ? D.novoHeroi('T', 0, 0) : null; return h }; let h = base(); if (h) { D.atualizar?.(h); h.ouro = 1e6; for (const k in D.MATERIAIS) h.mat[k] = 999
  for (let q = 0; q < 5; q++) for (const t of ['arma', 'elmo', 'anel']) { let mau = 0; for (let n = 0; n < 60; n++) { const l = [0, 1, 2].map(() => D.fazerItem(q > 3 && t === 'anel' ? 'elmo' : t, 0, q, 10 + n % 9, q > 3 ? { est: 'dragao', set: 1 } : {})); h.itens = [...l]; h.ouro = 1e6; h.mat.estrela = 99; const r = D.fundir(h, l); if (!r || r.q !== q + 1 || h.itens.length !== 1 || !r.nome || !(D.valorItem(r) > 0) || !D.serve(h, r)) { mau++; if (mau < 2) console.log(q, t, r && [r.q, r.nome, r.tipo, r.classe]) } } ok(`fundir grau ${q} ${t}`, !mau, mau) } }
  else console.log('sem novoHeroi') }
for (const [n, o] of [['pc', { viewport: { width: 1366, height: 768 } }], ['cel', { viewport: { width: 851, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const p = await novo('p', o, ''), W = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), foto = k => p.screenshot({ path: `/tmp/v29_${n}_${k}.jpg`, type: 'jpeg', quality: 88 }); p.on('pageerror', e => console.log('ERRO', e.message))
  await p.fill('.pm input', 'ApoLo'); await p.click('.pm .ok'); await W(800); await foto('menu'); await p.click('.pm .j'); await p.waitForFunction(() => __jogo.J?.hv); await W(2500)
  const mo = [...Array(34)].map((_, i) => D.fazerItem(['arma', 'elmo', 'anel', 'botas', 'armadura', 'capa'][i % 6], 0, i < 14 ? 0 : i < 26 ? 1 : i < 31 ? 2 : 3, 1 + i * 5 % 20))
  await ev(mo => { const j = __jogo.J, h = j.h; j.protegido = 1e9; h.nivel = 20; h.ouro = 5e4; h.itens.push(...mo); const a = j.sala && 0 }, mo)
  await ev(() => { const a = __jogo.mapa()?.acoes?.find(a => a.t === 'cofre'); window.__c = a; if (a) { __jogo.J.x = a.x; __jogo.J.z = a.z + 1.4 } }); console.log('cofre', await ev(() => JSON.stringify(window.__c) || Object.keys(__jogo).join(' '))); await W(2500); await foto('praca'); await ev(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }))); await W(900)
  ok(n + ' abre o bau', await ev(() => !!document.querySelector('.bau2'))); await foto('bau0')
  const c = () => ev(() => [__jogo.J.h.itens.length, __jogo.J.h.bau.length]); const c0 = await c(); await p.click('.bl section:first-child .slot'); const c1 = await c(); ok(n + ' guarda 1', c1[0] === c0[0] - 1 && c1[1] === 1, c1); await p.click('.bau2 .fbs .bt:nth-child(1)'); const c2 = await c(); ok(n + ' guarda tudo', c2[0] === 0 && c2[1] === c0[0], c2); await foto('bau1'); await p.click('.bau2 .fbs .bt:nth-child(3)'); const c3 = await c(); ok(n + ' pega tudo', c3[1] === 0 && c3[0] === c0[0], c3); await p.click('.bl section:first-child .slot'); await W(1500)
  ok(n + ' bau gravado', await ev(() => JSON.parse(localStorage.getItem('rpgcoop.v1')).herois.some(h => h.bau?.length === 1))); await p.click('.fechar'); await W(300)
  await ev(() => __jogo.conversar('ferreiro')); await W(700); console.log('abas', await ev(() => [...document.querySelectorAll('.abas button,.aba')].map(x => x.innerText).join(' | ')))
  const ab = p.locator('button', { hasText: 'Fundir 3 em 1' }); if (await ab.count()) { await ab.first().click(); await W(400); await foto('fus0'); await p.click('.fbs .bt:nth-child(1)'); await W(200); await foto('fus1'); const a = await c(); await p.click('.fbs .bt:nth-child(2)'); await W(1500); await foto('fus2'); const z = await c(); ok(n + ' fundiu', z[0] === a[0] - 2, z) } else ok(n + ' aba fundir', 0)
  await p.context().close()
  const q = await novo('q', o, ''); await q.fill('.pm input', 'Bia'); await q.click('.pm .ok'); await q.waitForTimeout(500); await q.click('.sa'); await q.waitForTimeout(400); await q.screenshot({ path: `/tmp/v29_${n}_sair.jpg` }); await q.click('.jan .s'); await q.waitForTimeout(900).catch(() => {}); if (q.isClosed()) ok(n + ' fechou a janela', 1); else { ok(n + ' despedida', await q.evaluate(() => !!document.querySelector('#tchau'))); await q.screenshot({ path: `/tmp/v29_${n}_tchau.jpg` }) } await q.context().close().catch(() => {})
}
await b.close(); process.exit()
