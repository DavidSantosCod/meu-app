import { mapaVila } from './src/mapa.js'
const m = mapaVila(), perto = (x, z, r) => m.blocos.filter(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + r)
m.moedas.forEach(([x, z], k) => console.log('moeda', k, m.dentro(x, z), perto(x, z, .3).length))
// chegar perto de cada ponto de interacao: existe lugar livre a ate raio-0.3?
for (const s of m.segredos.filter(s => /vasc|sino|alvo|tocha|placa/.test(s.id))) { let ok = 0; for (let a = 0; a < 6.3; a += .2) for (const d of [.9, 1.2, 1.5]) { const x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d; if (d < s.raio && m.dentro(x, z) && !perto(x, z, .35).length) ok++ } console.log(s.id, s.k ?? '', s.x, s.z, 'livres', ok) }
m.baus.slice(-2).forEach(b => console.log('bau', b.x, b.z, m.dentro(b.x, b.z + 1.5), perto(b.x, b.z, 0).length))
// novos objetos em cima de arvores?
for (const [x, z] of [[-15.6, 11.6], [-5.6, 22.8], [-20.4, 24.6], [8.6, -23.6], [-3.8, -11.8], [12.4, 21.6], [13.6, 18.4], [11.2, 17], [-12.6, 24.4], [-17.4, -10.2], [1.8, 4.2], [9.4, -25.6], [-24.8, 16.4]]) { const c = perto(x, z, .5).filter(b => !(b[0] === x && b[1] === z)); if (c.length) console.log('choque', x, z, JSON.stringify(c)) }
