// junta o mapa de materiais na skin, compacta e poe no jogo. uso: node skin/instala.mjs [set]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions'; import { quantize } from '@gltf-transform/functions'; import fs from 'fs'
const L = '/home/claude/lote/', io = new NodeIO().registerExtensions(ALL_EXTENSIONS); let n = 0
for (const f of fs.readdirSync(L + 'jogo').filter(f => f.startsWith(process.argv[2] || ''))) { const d = await io.read(L + 'jogo/' + f), k = f.split('_')[0]; d.createExtension(EXTTextureWebP).setRequired(true); const t = d.createTexture('materiais').setMimeType('image/webp').setImage(fs.readFileSync(L + `pbr/${k}_mat.webp`)); for (const m of d.getRoot().listMaterials()) m.setMetallicRoughnessTexture(t).setMetallicFactor(1).setRoughnessFactor(1); await d.transform(quantize()); await io.write('site/m/skin_' + f, d); n += fs.statSync('site/m/skin_' + f).size }
console.log((n / 1e6).toFixed(1) + ' MB')
