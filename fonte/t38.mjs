import { b, foto } from './base.mjs'
const W=ms=>new Promise(r=>setTimeout(r,ms)), ok=(n,v,x='')=>console.log(v?'ok   ':'FALHA',n,x), ate=async(p,f,ms=20000)=>{for(let i=0;i<ms/150;i++){if(await p.evaluate(f).catch(()=>0))return true;await W(150)}return false}
// nuvem de mentira com um "servidor" comum aos dois aparelhos (mapa no Node)
const BANCO={social:{},cartao:{}}
const FALSA=u=>`const U=${JSON.stringify(u)};export const nuvem={usuario:async()=>U,google:async()=>U,entrar:async()=>U,criar:async()=>U,esqueci:async()=>{},sair:async()=>{},baixar:async()=>[],subir:async()=>{},
social:()=>__nv('social',U.uid),socialGravar:s=>__nv('socialG',U.uid,s),cartao:c=>__nv('cartao',c),cartaoGravar:(c,d)=>__nv('cartaoG',c,{...d,uid:U.uid})}`
const novo=async(n,v,u,q='')=>{const c=await b.newContext({viewport:v,hasTouch:v.width<900,isMobile:v.width<900}),p=await c.newPage();p.setDefaultTimeout(90000);p.on('pageerror',e=>console.log(n,'ERRO',e.message));p.on('console',m=>{if(m.type()==='error'&&!/GPU|GL Driver|swiftshader|404/i.test(m.text()))console.log(n,m.text().slice(0,300))})
  await p.exposeFunction('__nv',(op,a,d)=>op==='social'?BANCO.social[a]||null:op==='socialG'?(BANCO.social[a]=d,null):op==='cartao'?BANCO.cartao[a]||null:(BANCO.cartao[a]=d,null))
  await p.route(x=>/nuvem\.js/.test(x.href),r=>r.fulfill({contentType:'text/javascript',body:FALSA(u)})); await p.addInitScript(`localStorage.setItem('rpgcoop.conta','on');localStorage.setItem('rpgcoop.notas','99')`)
  await p.goto('http://localhost:8080/?peer=localhost:9000'+q,{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>window.__jogo&&!document.querySelector('#carga'),null,{timeout:90000}); return p}
const A=await novo('PC',{width:1100,height:620},{uid:'a1',nome:'David',email:'a@t'})
await A.fill('.pm input','David'); await A.click('.pm .ok'); await W(800)
await foto(A,'menu_amigos'); ok('menu tem Amigos, Conta e Backup',await A.evaluate(()=>['.am','.ct','.b','.e','.n'].every(s=>document.querySelector('.pm '+s))))
await A.click('.pm .am'); ok('PC ganhou codigo de amigo',await ate(A,()=>/^[A-Z0-9]{6}$/.test(document.querySelector('.amg .meu b')?.textContent||''))); const codA=await A.evaluate(()=>document.querySelector('.amg .meu b').textContent)
ok('cartao publico criado',!!BANCO.cartao[codA]&&BANCO.cartao[codA].uid==='a1')
await A.fill('.amg input','ZZZZZZ'); await A.click('.amg .ok'); ok('codigo que nao existe avisa',await ate(A,()=>/Não achei/.test(document.querySelector('.amg .erro')?.textContent||'')))
await A.fill('.amg input',codA); await A.click('.amg .ok'); ok('proprio codigo avisa',await ate(A,()=>/seu próprio/.test(document.querySelector('.amg .erro')?.textContent||'')))
await A.click('#janela .fechar'); await A.click('.pm .j'); await ate(A,()=>__jogo.J?.codigo); const sala=await A.evaluate(()=>__jogo.J.codigo)
ok('presenca do PC com a partida',await (async()=>{for(let i=0;i<60;i++){if(BANCO.cartao[codA]?.sala===sala)return true;await W(200)}return false})(),JSON.stringify(BANCO.cartao[codA]))
await A.click('#b-sala'); await W(400); await foto(A,'convidar'); ok('painel de convite com codigo e WhatsApp',await A.evaluate(s=>document.querySelector('.codz')?.textContent===s&&!!document.querySelector('.conv .z'),sala))
const link=await A.evaluate(()=>{let u='';const o=window.open;window.open=x=>{u=x};document.querySelector('.conv .z').click();window.open=o;return decodeURIComponent(u)}); ok('link do WhatsApp leva a partida e o amigo',link.includes('?sala='+sala+'&amigo='+codA)&&link.startsWith('https://wa.me/?text='),link.slice(0,160)); await A.keyboard.press('Escape')
// a esposa toca no link: cria o heroi e cai direto na partida, e os dois viram amigos
const B=await novo('CEL',{width:844,height:390},{uid:'b1',nome:'Esposa',email:'b@t'},`&sala=${sala}&amigo=${codA}`)
await B.fill('.pm input','Ana'); await B.click('.pm .ok')
ok('entrou direto pelo link',await ate(B,()=>__jogo.J?.convidado&&__jogo.J.jog?.size===1,40000)); ok('link limpo depois de usar',!(await B.evaluate(()=>location.search)).includes('sala'))
ok('celular tem o PC na lista',await (async()=>{for(let i=0;i<60;i++){if(BANCO.social.b1?.lista?.some(a=>a.cod===codA))return true;await W(250)}return false})(),JSON.stringify(BANCO.social.b1))
ok('PC ganhou a esposa na lista sozinho',await (async()=>{for(let i=0;i<60;i++){if(BANCO.social.a1?.lista?.length===1)return true;await W(250)}return false})(),JSON.stringify(BANCO.social.a1))
// ela sai; no menu ve que ele esta jogando e entra pelo botao
await B.evaluate(()=>__jogo.sair?.()); await W(1200); const temMenu=await ate(B,()=>!document.querySelector('#menu').hidden&&document.querySelector('.pm .am')); ok('voltou ao menu',temMenu)
await B.tap('.pm .am'); ok('ve o amigo jogando agora',await ate(B,()=>/Jogando agora/.test(document.querySelector('.amg .am.on small')?.textContent||''))); await foto(B,'amigos_lista')
await B.tap('.amg .am.on .e'); ok('entrou pela lista de amigos',await ate(B,()=>__jogo.J?.convidado&&__jogo.J.jog?.size===1,40000))
// ele sai: a presenca apaga a partida
await A.evaluate(()=>__jogo.sair?.()); ok('ao sair a partida some do cartao',await (async()=>{for(let i=0;i<40;i++){if(BANCO.cartao[codA]?.sala==='')return true;await W(200)}return false})())
await b.close(); process.exit()
