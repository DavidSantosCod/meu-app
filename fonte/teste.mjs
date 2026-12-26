import { chromium } from 'playwright'; import exe from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { PeerServer } from 'peer'
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' }
http.createServer((q, r) => { let p = 'site' + decodeURI(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; try { const d = fs.readFileSync(p); r.setHeader('content-type', mime[path.extname(p)] || 'application/octet-stream'); r.end(d) } catch { console.log('404', p); r.statusCode = 404; r.end() } }).listen(8080)
PeerServer({ port: 9000, path: '/', host: '127.0.0.1' })
fs.mkdirSync('fotos_final', { recursive: true })
const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] })
const novo = async (n, o, q) => { const c = await b.newContext(o), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader/i.test(m.text())) console.log(n, m.text().slice(0, 300)) }); p.on('pageerror', e => console.log(n, 'ERRO', e.message, e.stack?.split('\n')[1])); await p.goto('http://localhost:8080/?peer=localhost:9000' + q); await p.waitForFunction(() => window.__jogo && !document.querySelector('#carga'), null, { timeout: 90000 }); return p }
const foto = (p, n) => p.screenshot({ path: `fotos_final/${n}.jpg`, type: 'jpeg', quality: 82, timeout: 90000 })
const pc = await novo('PC', { viewport: { width: 1280, height: 720 } }, ''), cel = await novo('CEL', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, '&toque')
await pc.fill('input', 'David'); await foto(pc, '1_criar'); await pc.click('.ok'); await foto(pc, '2_menu')
await cel.fill('input', 'Ana'); await cel.tap('.g1'); await cel.tap('.classes button:nth-child(3)'); await foto(cel, '3_criar_cel'); await cel.tap('.ok')
await pc.click('.j'); await pc.waitForFunction(() => __jogo.J?.codigo); const cod = await pc.evaluate(() => __jogo.J.codigo); console.log('codigo', cod)
await cel.tap('.e'); await cel.fill('.cod', cod); await cel.tap('.ok'); await cel.waitForFunction(() => __jogo.J?.hv && __jogo.J.jog.size); await pc.waitForFunction(() => __jogo.J.jog.size)
console.log('conectados'); await pc.waitForTimeout(1500); await foto(pc, '4_vila_pc'); await foto(cel, '5_vila_cel')
await pc.evaluate(() => { __jogo.J.x = 13; __jogo.J.z = 5; __jogo.J.protegido = 9e9 }); await cel.evaluate(() => { __jogo.J.x = 12; __jogo.J.z = 8.5; __jogo.J.protegido = 9e9 }); await pc.waitForTimeout(1500)
for (let i = 0; i < 14; i++) { await pc.evaluate(() => __jogo.atacar(false)); await cel.evaluate(i => __jogo.atacar(i == 4), i); if (i == 4) { await foto(pc, '6_luta_pc'); await foto(cel, '7_luta_cel') } await pc.waitForTimeout(450) }
const est = p => p.evaluate(() => ({ h: { ...__jogo.J.h, itens: __jogo.J.h.itens.length }, vida: __jogo.J.vida, zona: __jogo.J.zona, mon: __jogo.J.mon.size, loot: __jogo.J.loot.size, calls: __jogo.R.info.render.calls, tris: __jogo.R.info.render.triangles }))
console.log('PC', JSON.stringify(await est(pc))); console.log('CEL', JSON.stringify(await est(cel)))
await pc.evaluate(() => __jogo.mudarZona(1)); await cel.evaluate(() => __jogo.mudarZona(1)); await pc.waitForTimeout(2500); await foto(pc, '8_dungeon_pc'); console.log('DG', JSON.stringify(await est(pc)))
// passeio ate a primeira luta da dungeon
await pc.evaluate(() => { const m = [...__jogo.J.mon.values()][0]; __jogo.J.x = m.ax + 1.5; __jogo.J.z = m.az + 1.5 }); await cel.evaluate(() => { const m = [...__jogo.J.mon.values()][0]; __jogo.J.x = m.ax + 3; __jogo.J.z = m.az }); await pc.waitForTimeout(900); await pc.evaluate(() => __jogo.atacar(true)); await cel.evaluate(() => __jogo.atacar(false)); await pc.waitForTimeout(150); await foto(pc, '9_dungeon_luta'); await foto(cel, '10_dungeon_cel')
await pc.evaluate(() => { __jogo.J.h.andar = 3; __jogo.mudarZona(3) }); await pc.waitForTimeout(1500); await pc.evaluate(() => { const m = [...__jogo.J.mon.values()].find(m => m.tipo == 'rei'); __jogo.J.x = m.ax + 3; __jogo.J.z = m.az + 3; __jogo.J.h.nivel = 14 }); await pc.waitForTimeout(1200); await pc.evaluate(() => __jogo.atacar(false)); await pc.waitForTimeout(250); await foto(pc, '11_chefe')
for (let i = 0; i < 40; i++) { await pc.evaluate(() => { const m = [...__jogo.J.mon.values()].find(m => m.tipo == 'rei'); if (m) { __jogo.J.x = m.x + 2; __jogo.J.z = m.z + 1 } __jogo.J.esp = 0; __jogo.atacar(false) }); await pc.waitForTimeout(160) }
await foto(pc, '12_loot'); await pc.evaluate(() => { for (const l of __jogo.J.loot.values()) if (l.item) __jogo.J.enviar({ t: 'pegar', id: l.id }) }); await pc.waitForTimeout(700); console.log('CHEFE', JSON.stringify(await est(pc)))
await pc.keyboard.press('KeyI'); await pc.click('.grade .slot'); await foto(pc, '13_mochila'); await pc.keyboard.press('Escape')
await cel.tap('#b-mochila'); await foto(cel, '14_mochila_cel'); await cel.tap('.fechar')
console.log('copia no PC:', await pc.evaluate(() => __jogo.save.herois.map(h => h.nome + ' ' + h.nivel + (h.visita ? ' visita' : '')).join()))
// ela sai; ele evolui a copia dela; ela volta e recebe a versao nova
await cel.evaluate(() => { document.querySelector('#b-sair').click(); document.querySelector('.jan .s').click() }); await pc.waitForFunction(() => !__jogo.J.jog.size)
await pc.evaluate(() => { const h = __jogo.save.herois.find(h => h.nome == 'Ana'); h.nivel = 9; h.total = 99999; __jogo.save.gravar() })
await cel.tap('.e'); await cel.fill('.cod', cod); await cel.tap('.ok'); await cel.waitForSelector('.jan h2'); await foto(cel, '15_evoluiu'); await cel.tap('.jan .s'); console.log('CEL depois', JSON.stringify(await est(cel)).slice(0, 160))
const pt = await novo('PT', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, '&toque&sala=' + cod); await pt.fill('input', 'Teste'); await pt.tap('.classes button:nth-child(2)'); await foto(pt, '16_retrato_menu'); await pt.tap('.ok'); await pt.tap('.j'); await pt.waitForTimeout(3000); await foto(pt, '17_retrato_jogo')
await b.close(); process.exit()
