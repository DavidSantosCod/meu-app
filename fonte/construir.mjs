import { build } from 'esbuild'; import fs from 'fs'; import crypto from 'crypto'
// Versao nos enderecos: o navegador nunca mistura arquivos novos com antigos guardados.
const vh = crypto.createHash('sha1'); for (const d of ['src', 'site/m', 'site/ui']) for (const f of fs.readdirSync(d)) vh.update(fs.readFileSync(d + '/' + f)); const VER = vh.digest('hex').slice(0, 8)
fs.writeFileSync('site/index.html', fs.readFileSync('site/index.html', 'utf8').replace(/jogo\.(js|css)(\?v=\w+)?/g, `jogo.$1?v=${VER}`))
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'site/jogo.js', define: { VER: JSON.stringify(VER) } })
await build({ entryPoints: ['src/nuvem.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'site/nuvem.js' })
await build({ entryPoints: ['src/jogo.css'], bundle: true, minify: true, outfile: 'site/jogo.css', external: ['ui/*'], loader: { '.woff2': 'file', '.woff': 'empty' }, assetNames: 'fontes/[name]' })
fs.writeFileSync('site/manifest.json', JSON.stringify({ id: '/meu-app/', name: 'Eldoria', short_name: 'Eldoria', description: 'RPG de aventura para jogar em dupla.', lang: 'pt-BR', start_url: './?app=1', scope: './', display: 'standalone', display_override: ['fullscreen', 'standalone'], orientation: 'landscape', background_color: '#8fd16a', theme_color: '#7fc45c', categories: ['games'], related_applications: [{ platform: 'webapp', url: 'https://davidsantoscod.github.io/meu-app/manifest.json' }], icons: [{ src: 'icone192.png', sizes: '192x192', type: 'image/png' }, { src: 'icone.png', sizes: '512x512', type: 'image/png' }, { src: 'icone_mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }))
// Service worker: o jogo abre instalado e ate sem internet (sozinho). Codigo busca a versao nova primeiro.
const lista = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? lista(d + '/' + f.name) : [d + '/' + f.name]), arq = lista('site').filter(f => !/sw\.js$|\.apk$/.test(f)), pre = arq.filter(f => !/m\/skin_|s\/m_/.test(f)), h = crypto.createHash('sha1'); arq.forEach(f => h.update(fs.readFileSync(f)))
fs.writeFileSync('site/sw.js', `const V='rpg-${h.digest('hex').slice(0, 10)}',A=${JSON.stringify(['./', ...pre.map(f => f.slice(5))])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rpg-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const nav=e.request.mode==='navigate',guardado=()=>nav?caches.match('./'):caches.match(e.request,{ignoreSearch:true});
// mesma versao: abre direto do aparelho. Resto: rede, mas sem esperar mais que alguns segundos.
if(u.searchParams.get('v')===${JSON.stringify(VER)}){e.respondWith(guardado().then(r=>r||fetch(e.request).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put(e.request,c))}return x})));return}
e.respondWith(new Promise(ok=>{let foi=0;const usa=r=>{if(r&&!foi){foi=1;ok(r)}};const t=setTimeout(()=>guardado().then(usa),nav?2500:4000);
fetch(nav?new Request(u.href,{cache:'no-cache',credentials:'same-origin'}):new Request(e.request,{cache:'no-cache'})).then(r=>{clearTimeout(t);r.ok?usa(r):guardado().then(g=>usa(g||r))}).catch(()=>{clearTimeout(t);guardado().then(g=>usa(g||Response.error()))})}))})`)
