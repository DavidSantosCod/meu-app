import { chromium } from 'playwright'; import exe from './chrome.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { PeerServer } from 'peer'
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' }
http.createServer((q, r) => { let p = 'site' + decodeURI(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; try { const d = fs.readFileSync(p); r.setHeader('content-type', mime[path.extname(p)] || 'application/octet-stream'); r.end(d) } catch { r.statusCode = 404; r.end() } }).listen(8080)
PeerServer({ port: 9000, path: '/', host: '127.0.0.1' })
const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] })
const novo = async (n, o, q = '') => { const c = await b.newContext({ ...o, permissions: ['microphone'] }), p = await c.newPage(); p.setDefaultTimeout(60000); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader/i.test(m.text())) console.log(n, m.text().slice(0, 300)) }); p.on('pageerror', e => console.log(n, 'ERRO', e.message)); await p.goto('http://localhost:8080/?peer=localhost:9000' + q); await p.waitForFunction(() => window.__jogo && !document.querySelector('#carga'), null, { timeout: 90000 }); return p }
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x), ate=async(p,f,ms=20000)=>{for(let i=0;i<ms/100;i++){if(await p.evaluate(f))return true;await W(100)}return false}
const cls=p=>p.evaluate(()=>document.querySelector('#b-voz').className)
const A=await novo('PC',{viewport:{width:960,height:540}}), B=await novo('CEL',{viewport:{width:844,height:390},hasTouch:true,isMobile:true},'&toque')
await A.fill('.pm input','David'); await A.click('.pm .ok'); await A.click('.pm .j'); await ate(A,()=>__jogo.J?.codigo); const cod=await A.evaluate(()=>__jogo.J.codigo)
await B.fill('.pm input','Esposa'); await B.click('.pm .ok'); await B.click('.pm .e'); await B.fill('.cod',cod); await B.click('.ok')
ok('entrou',await ate(B,()=>__jogo.J?.jog?.size===1)&&await ate(A,()=>__jogo.J.jog.size===1))
ok('comeca desligado',!(await cls(A))&&!(await cls(B)),JSON.stringify(await cls(A)))
// ele liga o microfone: ela passa a ouvir sem ter ligado o dela
await A.click('#b-voz'); ok('PC com microfone',await ate(A,()=>document.querySelector('#b-voz').classList.contains('on')))
ok('celular entra na voz sozinho',await ate(B,()=>document.querySelector('#b-voz').classList.contains('ativa')),await cls(B))
ok('celular ouve o PC',await ate(B,()=>document.querySelector('#b-voz').classList.contains('ouve')),await cls(B))
ok('celular nao esta com microfone',!(await cls(B)).includes('on')); await A.screenshot({path:'fotos_v4/voz_pc.jpg',type:'jpeg',quality:85}); await B.screenshot({path:'fotos_v4/voz_cel.jpg',type:'jpeg',quality:85})
ok('PC ainda nao ouve nada',!(await cls(A)).includes('ouve'),await cls(A))
await B.tap('#b-voz'); ok('celular liga o dela',await ate(B,()=>document.querySelector('#b-voz').classList.contains('on')))
ok('PC ouve o celular',await ate(A,()=>document.querySelector('#b-voz').classList.contains('ouve')),await cls(A))
await A.keyboard.press('KeyV'); ok('tecla V desliga o microfone do PC',await ate(A,()=>!document.querySelector('#b-voz').classList.contains('on')))
ok('celular para de ouvir',await ate(B,()=>!document.querySelector('#b-voz').classList.contains('ouve')),await cls(B)); ok('PC segue ouvindo',await ate(A,()=>document.querySelector('#b-voz').classList.contains('ouve'),4000))
// terceiro jogador: ouve o celular pelo anfitriao
const Cc=await novo('TRES',{viewport:{width:900,height:500}}); await Cc.fill('.pm input','Amigo'); await Cc.click('.pm .ok'); await Cc.click('.pm .e'); await Cc.fill('.cod',cod); await Cc.click('.ok'); await ate(Cc,()=>__jogo.J?.jog?.size===2)
ok('terceiro entra na voz ao chegar',await ate(Cc,()=>document.querySelector('#b-voz').classList.contains('ativa'))); ok('terceiro ouve o celular (repassado)',await ate(Cc,()=>document.querySelector('#b-voz').classList.contains('ouve')),await cls(Cc))
await B.tap('#b-voz'); ok('celular desliga: terceiro deixa de ouvir',await ate(Cc,()=>!document.querySelector('#b-voz').classList.contains('ouve')))
// sair da partida encerra tudo
await B.evaluate(()=>__jogo.sair?.()); await W(1500); ok('jogo segue no PC',await A.evaluate(()=>!!__jogo.J))
await b.close(); process.exit()
