import { b, novo } from './base.mjs'
const p = await novo('X', { viewport: { width: 520, height: 700 } }); await p.goto(p.url().replace(/\?.*/, '').replace(/\/$/, '') + '/amostra/'); await p.waitForTimeout(1500)
for (const [i, h] of [[0, 5], [3, 1], [5, 14], [2, 0]]) { await p.click(`#a button:nth-child(${i + 1})`); await p.click(`#h button:nth-child(${h + 1})`); await p.waitForTimeout(i === 3 ? 620 : 700); await p.screenshot({ path: `/tmp/r${i}.png`, clip: { x: 0, y: 30, width: 520, height: 420 } }) }
await b.close(); process.exit()
