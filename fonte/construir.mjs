import { build } from 'esbuild'; import fs from 'fs'
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'site/jogo.js' })
await build({ entryPoints: ['src/jogo.css'], bundle: true, minify: true, outfile: 'site/jogo.css', external: ['ui/*'], loader: { '.woff2': 'file', '.woff': 'empty' }, assetNames: 'fontes/[name]' })
fs.writeFileSync('site/manifest.json', JSON.stringify({ name: 'RPG Coop', short_name: 'RPG Coop', start_url: './', display: 'fullscreen', orientation: 'any', background_color: '#8fd16a', theme_color: '#7fc45c', icons: [{ src: 'icone.png', sizes: '512x512', type: 'image/png' }] }))
