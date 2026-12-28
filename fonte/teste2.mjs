import { chromium } from 'playwright'; import exe from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { PeerServer } from 'peer'
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' }
http.createServer((q, r) => { let p = 'site' + decodeURI(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; try { const d = fs.readFileSync(p); r.setHeader('content-type', mime[path.extname(p)] || 'application/octet-stream'); r.end(d) } catch { console.log('404', p); r.statusCode = 404; r.end() } }).listen(8080)
PeerServer({ port: 9000, path: '/', host: '127.0.0.1' })
fs.mkdirSync('fotos_final', { recursive: true })
const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] })
const novo = async (n, o, q) => { const c = await b.newContext(o), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader/i.test(m.text())) console.log(n, m.text().slice(0, 300)) }); p.on('pageerror', e => console.log(n, 'ERRO', e.message, e.stack?.split('\n')[1])); await p.goto('http://localhost:8080/?peer=localhost:9000' + q); await p.waitForFunction(() => window.__jogo && !document.querySelector('#carga'), null, { timeout: 90000 }); return p }
const foto = (p, n) => p.screenshot({ path: `fotos_final/${n}.jpg`, type: 'jpeg', quality: 82, timeout: 90000 })

const pc = await novo('PC', { viewport: { width: 1280, height: 720 } }, '')
await pc.fill('input','David'); await foto(pc,'1_criar'); await pc.click('.classes button:nth-child(2)'); await foto(pc,'2_arq'); await pc.click('.g1'); await pc.click('.classes button:nth-child(3)'); await foto(pc,'3_mago'); await pc.click('.g0'); await pc.click('.classes button:nth-child(2)'); await pc.click('.ok'); await pc.click('.j'); await pc.waitForFunction(()=>__jogo.J?.hv); await pc.waitForTimeout(1500); await foto(pc,'4_vila')
await pc.evaluate(()=>{__jogo.J.protegido=9e9;__jogo.J.x=19;__jogo.J.z=8}); await pc.waitForTimeout(1300); await pc.evaluate(()=>__jogo.atacar(false)); await pc.waitForTimeout(260); await foto(pc,'20_arqueiro')
await pc.evaluate(()=>__jogo.mudarZona(2)); await pc.waitForTimeout(1200)
const alvo=async t=>{await pc.evaluate(t=>{const J=__jogo.J,m=[...J.mon.values()].find(m=>m.tipo==t);J.x=m.ax+2.6;J.z=m.az+2.6},t);await pc.waitForTimeout(900)}
await alvo('fantasma'); await foto(pc,'21_fantasma'); await alvo('golem'); await foto(pc,'22_golem')
await pc.evaluate(()=>{const b=__jogo.mapa().baus.at(-1);__jogo.J.x=b.x+1.6;__jogo.J.z=b.z+1.2}); await pc.waitForTimeout(900); await pc.keyboard.press('KeyE'); await pc.waitForTimeout(900); await foto(pc,'23_bau')
await pc.evaluate(()=>{__jogo.J.h.nivel=20;__jogo.mudarZona(3)}); await pc.waitForTimeout(900); await pc.evaluate(()=>{const J=__jogo.J,m=[...J.mon.values()].find(m=>m.tipo=='rei');J.x=m.ax+5;J.z=m.az+3}); await pc.waitForTimeout(900); await foto(pc,'24_rei')
await b.close(); process.exit()