import { b, novo } from './base.mjs'
const p = await novo('X', { viewport: { width: 460, height: 700 } }), base = p.url().replace(/\?.*/, '').replace(/\/$/, '') + '/amostra/', L = process.argv.slice(2)
for (const [k, q] of L.entries()) { await p.goto(base + '?' + q); await p.waitForTimeout(1100); await p.screenshot({ path: `/tmp/q${k}.png`, clip: { x: 0, y: 40, width: 460, height: 480 } }) }
await b.close(); process.exit()
