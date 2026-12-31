// raw/esp.glb -> site/m/esp.bin: posicoes em 16 bits + cor em 8 bits, tudo compactado (gzip). O jogo abre com DecompressionStream.
import { NodeIO } from '@gltf-transform/core'; import fs from 'fs'; import zlib from 'zlib'
const d = await new NodeIO().read('raw/esp.glb'), idx = [], partes = []; let off = 0; const srgb = v => { v = Math.max(0, Math.min(1, v)); return Math.round((v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055) * 255) }
for (const n of d.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const p = n.getTranslation(), g = []
  for (const q of m.listPrimitives()) { const P = q.getAttribute('POSITION'), C = q.getAttribute('COLOR_0'), I = q.getIndices(), N = I ? I.getCount() : P.getCount(), a = new Int16Array(N * 3), c = new Uint8Array(N * 3), v = []
    for (let i = 0; i < N; i++) { const k = I ? I.getScalar(i) : i; P.getElement(k, v); for (let j = 0; j < 3; j++) a[i * 3 + j] = Math.round(v[j] * 4096); C.getElement(k, v); for (let j = 0; j < 3; j++) c[i * 3 + j] = srgb(v[j]) }
    const b = Buffer.concat([Buffer.from(a.buffer), Buffer.from(c.buffer)]), pad = (4 - b.length % 4) % 4; partes.push(b, Buffer.alloc(pad)); g.push([off, N, q.getMaterial().getName() === 'brilho' ? 1 : 0]); off += b.length + pad }
  idx.push([n.getName(), p.map(x => +x.toFixed(4)), g]) }
const cab = Buffer.from(JSON.stringify(idx)); const L = Buffer.alloc(4); L.writeUInt32LE(cab.length); fs.writeFileSync('site/m/esp.bin', zlib.gzipSync(Buffer.concat([L, cab, Buffer.alloc((4 - (cab.length + 4) % 4) % 4), ...partes]), { level: 9 })); console.log(idx.length, (off / 1e6).toFixed(2), 'MB ->', fs.statSync('site/m/esp.bin').size)
