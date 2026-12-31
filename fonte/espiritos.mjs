// desenha as 4 formas dos 5 espiritos em site/ui/espiritos.webp (5 colunas, 4 linhas). Rode depois de mudar src/aliados.js
import { b, novo } from './base.mjs'; import fs from 'fs'; const p = await novo('A', { viewport: { width: 500, height: 400 } }, '')
const d = await p.evaluate(async () => {
  const { T, Aliado } = __jogo, S = 192, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), c = document.createElement('canvas'), x = c.getContext('2d'); r.setSize(S, S); c.width = S * 5; c.height = S * 4
  const L = [['lobo', 1.62, 1.1], ['fatuo', 1.36, 1.5], ['golem', 1.68, 1.18], ['ave', 1.26, 1.65], ['dragao', 2.5, 2.3]]
  for (let i = 0; i < 5; i++) for (let F = 0; F < 4; F++) {
    const [t, h, y] = L[i], s = new T.Scene(), o = new Aliado('x', t, F), H = h * (1 + F * .1); s.add(new T.HemisphereLight('#fff8e6', '#7fae6a', 1.8)); const sol = new T.DirectionalLight('#fff0cf', 2.4); sol.position.set(4, 8, 3); s.add(sol, o.raiz)
    o.estado(0, 0, t === 'lobo' ? 1.45 : t === 'dragao' ? .95 : 1, 1, 0, 0); for (let k = 0; k < 40; k++) o.passo(.02); o.t = t === 'ave' ? 6.05 : t === 'dragao' ? 7.7 : 1; o.passo(.001); o.raiz.position.set(0, 0, 0); o.chao.visible = o.f.visible = o.b.visible = false
    const cam = new T.OrthographicCamera(-H, H, H, -H, .1, 90); cam.position.set(12, 9 + y, 12); cam.lookAt(0, y + (H - h) * .3, 0); r.setClearColor(0, 0); r.render(s, cam); x.drawImage(r.domElement, i * S, F * S)
  }
  return c.toDataURL('image/webp', .9)
}); fs.writeFileSync(process.argv[2] || 'site/ui/espiritos.webp', Buffer.from(d.split(',')[1], 'base64')); await b.close(); process.exit()
