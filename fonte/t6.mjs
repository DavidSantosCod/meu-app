import { b, novo, foto } from './base.mjs'; import * as D from './src/dados.js'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x)
const p=await novo('p',{viewport:{width:1100,height:640}},'')
// heroi antigo (v2) vindo do localStorage
await p.evaluate(()=>{localStorage.setItem('rpgcoop.v1',JSON.stringify({atual:0,herois:[{id:'velho1',v:2,nome:'ApoLo',genero:0,classe:0,nivel:9,xp:20,total:3000,ouro:777,pocoes:4,andar:4,itens:[{tipo:'arma',classe:0,q:2,nivel:5,nome:'Espada velha',base:14}],equip:{arma:{tipo:'arma',classe:0,q:1,nivel:4,nome:'Espada',base:11},armadura:{tipo:'armadura',classe:0,q:1,nivel:3,nome:'Peitoral',base:9}},mat:{ferro:7,runa:2},hab:[2,1,1,0,0],atalhos:[0,1,2]}]}))}); await p.reload(); await p.waitForFunction(()=>window.__jogo&&!document.querySelector('#carga'))
await p.click('.pm .j'); await p.waitForFunction(()=>__jogo.J?.hv); await W(2200)
let h=await p.evaluate(()=>__jogo.J.h); ok('save antigo',h.nivel===9&&h.ouro===777&&h.mat.ferro===7&&h.v===3,JSON.stringify({it:h.itens.length,eq:Object.keys(h.equip),hab:h.hab,at:h.atalhos,npcs:h.npcs})); await foto(p,'aviso_mudou'); await p.evaluate(()=>document.querySelector('.fechar')?.click())
await p.evaluate(()=>{const j=__jogo.J;j.protegido=1e9;Object.assign(j.h,{nivel:25});document.querySelector('#avisos').style.opacity=.0})
const m=await p.evaluate(()=>{const m=__jogo.mapa();return {pontes:m.pontes,lago:m.lago,seg:m.segredos.map(s=>[s.id,s.x,s.z,s.reg]),baus:m.baus.map(q=>[q.x,q.z,!!q.ilha]),col:m.coletas.length,nin:m.ninhos?.length}}); console.log(JSON.stringify(m).slice(0,900))
for(const [n,x,z] of [['bosque',-50,0],['praia',10,52],['picos',0,-50],['queimada',50,0]]){ const r=await p.evaluate(([x,z])=>{const j=__jogo.J,m=__jogo.mapa(); let a=x,c=z; for(let i=0;i<60&&(!m.dentro(a,c)||m.blocos.some(q=>Math.hypot(q[0]-a,q[1]-c)<q[2]+1));i++){a=x+Math.random()*14-7;c=z+Math.random()*14-7} j.x=a;j.z=c;j.chao=[a,c];return [m.regiao(a,c)]},[x,z]); await W(2600); await foto(p,'reg_'+n); console.log(n,r) }
// rio: pular e cair
await p.evaluate(()=>{const j=__jogo.J,l=__jogo.mapa().lago; window.L=l}); console.log(await p.evaluate(()=>JSON.stringify(window.L)))
await b.close(); process.exit()
