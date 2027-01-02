import { b, novo } from './base.mjs'
const p = await novo('CEL', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, '&toque'); p.on('pageerror', e => console.log('ERRO', e.message))
await p.fill('#nome', 'David'); await p.tap('[data-a=bots]'); await p.waitForTimeout(900)
const q = () => p.evaluate(() => [...document.querySelectorAll('#sala .ro')].slice(0, 6).map(e => getComputedStyle(e).backgroundPosition + ' ' + getComputedStyle(e).transform.slice(0, 30)).join(' | '))
const v = new Set(); for (let i = 0; i < 40; i++) { const s = await p.evaluate(() => getComputedStyle(document.querySelector('#sala .ro.gde')).backgroundPosition); v.add(s); await p.waitForTimeout(180) } console.log('quadros do boneco grande:', [...v].join(' ; ')); console.log(await q()); await p.waitForTimeout(6000 * 0 + 300); await p.screenshot({ path: '/tmp/s1.png' }); await b.close(); process.exit()
