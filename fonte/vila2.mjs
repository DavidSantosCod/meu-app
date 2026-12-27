import { mapaVila, mapaSecreta } from './src/mapa.js'
const m = mapaVila(), perto = (x, z, r, me) => m.blocos.filter(b => !(Math.abs(b[0]-x)<.01&&Math.abs(b[1]-z)<.01) && Math.hypot(b[0] - x, b[1] - z) < b[2] + r)
for (const s of m.segredos.filter(s => /oferta|mem|tambor|mare|corr/.test(s.id))) { let ok = 0; for (let a = 0; a < 6.3; a += .2) for (const d of [1, 1.3]) { const x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (d < s.raio && m.dentro(x, z) && !m.blocos.some(b => Math.hypot(b[0]-x,b[1]-z) < b[2]+.35)) ok++ } console.log(s.id, s.k ?? '', s.x, s.z, m.regiao(s.x, s.z), 'livres', ok) }
for (const o of m.ocultos) console.log(o.id, o.x, o.z, m.regiao(o.x, o.z), m.dentro(o.x, o.z + 1.2), 'vizinhos', perto(o.x, o.z, 1).length)
for (const z in m.entradas) console.log('entrada', z, m.entradas[z], m.regiao(...m.entradas[z]), m.dentro(...m.entradas[z]), perto(...m.entradas[z], .8).length)
const ci = m.segredos.find(s => s.id === 'corrIni'), cf = m.segredos.find(s => s.id === 'corrFim'); console.log('corrida distancia', Math.hypot(ci.x - cf.x, ci.z - cf.z).toFixed(0))
for (const z of [901, 902, 903]) { const d = mapaSecreta(7, z), t = d.baus.find(b => b.tesouro); console.log(z, d.tema.nome, 'baus', d.baus.length, 'ninhos', d.ninhos.length, 'tesouro dentro', d.dentro(t.x, t.z), 'acoes', d.acoes.map(a => a.texto).join()) }
